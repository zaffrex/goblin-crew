// M1 재생 도구 2부-b: 판정 1 재생 (#101, docs/team/m1-acceptance.md A1·A2·A3·A4·A6②).
// 배포 URL을 `?playtest=1`로 열고, scenarios.ts의 행동을 plan.ts로 탭 목록으로 바꿔 **실제 마우스 클릭·터치 탭**으로 보낸다.
// 게임 함수로 게임을 움직이지 않는다. 읽는 것은 읽기 전용 훅 `window.__gcLayout()`(#68)과 DOM `#bubble`뿐이다.
// A5(첫 화면)·A6①(세로 안내)은 smoke.ts가 본다.
// A7(임시 그림, #142): 재생 내내 실루엣·임시 방·임시 상자로 그린 것을 훅 `window.__gcFallbacks()`로 모은다. 판정 2 시작 조건.
//
// 사용: node --import ./scripts/playtest/register.mjs scripts/playtest/replay.ts [--url <URL>] [--out <폴더>] [--no-sandbox] [--require-art]
// 종료 코드: A1~A4 중 하나라도 실패면 1. A6②는 판정 절차대로 경고만. A7은 경고만이고, `--require-art`면 임시 그림이 하나라도 있을 때 1.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import type { ScreenData } from '../../src/core/puzzle/types.ts';
import { sayTextVariants } from '../../src/core/sayText.ts';
import { closeStartCard } from './card.ts';
import { Browser, sleep, type ConsoleError, type Page } from './cdp.ts';
import { bubbleCovers, internalToPage, type Rect } from './coords.ts';
import { planAction, type Input, type Layout } from './plan.ts';
import { checkStep, scenarios, selectedTarget, slopProbes, type Step } from './scenarios.ts';

const { values: args } = parseArgs({
  options: {
    url: { type: 'string', default: 'https://zaffrex.github.io/goblin-crew/' },
    out: { type: 'string', default: 'playtest-out/replay' },
    'no-sandbox': { type: 'boolean', default: false },
    'require-art': { type: 'boolean', default: false },
  },
});

const screen = JSON.parse(readFileSync('content/screens/magpie_nest.json', 'utf8')) as ScreenData;
const TEXT = JSON.parse(readFileSync('content/text/ja.json', 'utf8')) as Record<string, string>;
const textVariants = (id: string): string[] => sayTextVariants(TEXT, id);

/**
 * 관찰 전용: 말풍선 `#bubble`과 게이지 0 컷 `#faint`(#129)에 뜬 글을 차례로 적는다. 숨겨졌다가 같은 글이 다시 뜨면 다시 적는다.
 * 요소마다 따로 건다. `#faint`가 없는 옛 빌드에서도 말풍선 기록은 된다.
 */
const PROBE = `(() => {
  const said = (window.__ptSaid = []);
  const hook = (sel) => {
    const b = document.querySelector(sel);
    if (!b) return void requestAnimationFrame(() => hook(sel));
    let last = '';
    const note = () => {
      const t = b.hidden ? '' : (b.textContent || '');
      if (t && t !== last) said.push(t);
      last = t;
      // #683: 게이지 0 컷은 게임 화면(#game) 가운데여야 한다. 창 가운데면 667×375에서 26px 아래로 뜬다.
      if (sel === '#faint' && t) {
        const f = b.getBoundingClientRect();
        const g = document.querySelector('#game').getBoundingClientRect();
        window.__ptFaintOff = Math.max(Math.abs(f.left + f.width / 2 - (g.left + g.width / 2)), Math.abs(f.top + f.height / 2 - (g.top + g.height / 2)));
      }
    };
    new MutationObserver(note).observe(b, { attributes: true, childList: true, characterData: true, subtree: true });
    note();
  };
  hook('#bubble');
  hook('#faint');
})();`;

interface Viewport {
  name: string;
  width: number;
  height: number;
  dpr: number;
  input: Input;
}

// 판정 절차 "뷰포트 2개"(D1·M3) + 가장 작은 실제 배율 M1(#339: 고리 말풍선이 둥지를 가리는지, ui-detail-checklist 1절).
const VIEWPORTS: Viewport[] = [
  { name: 'desktop', width: 1280, height: 720, dpr: 1, input: 'mouse' },
  { name: 'mobile', width: 844, height: 390, dpr: 3, input: 'touch' },
  { name: 'mobile-667x375', width: 667, height: 375, dpr: 2, input: 'touch' },
];

interface StepResult {
  scenario: string;
  check: Step['check'];
  label: string;
  taps: string[];
  said: string[];
  gauge: number | null;
  problems: string[];
  warnings: string[];
  shots: string[];
}

interface ProbeResult {
  label: string;
  expected: string | null;
  selected: string | null;
  ok: boolean;
  shot: string;
}

interface ViewportResult {
  viewport: Viewport;
  steps: StepResult[];
  probes: ProbeResult[];
  errors: ConsoleError[];
  /** A7: 임시 그림 이름(`bg`, `box:<id>`, `char:<캐릭터>:<자세>`). 훅이 없는 옛 빌드면 null. */
  fallbacks: string[] | null;
}

/** A7 모음. `hook`: 훅 `__gcFallbacks`가 한 번이라도 답했나(옛 빌드 구별). */
interface ArtSeen {
  names: Set<string>;
  hook: boolean;
}

const layoutOf = (page: Page) => page.evaluate<Layout>('window.__gcLayout()');
/** C-7(#356): 말풍선이 덮으면 실패인 목표 물건. 화면 1의 목표(둥지 속 열쇠)와 그걸 지키는 까치. */
const GOAL_TARGETS = new Set(['nest', 'magpie']);
/** 지금 뜬 말풍선 상자와 화자(`data-speaker`, #356). 숨겨졌거나 화자 표시가 없는 옛 빌드면 null. */
const bubbleBoxOf = (page: Page) =>
  page.evaluate<{ rect: Rect; speaker: string | null; text: string } | null>(`(() => { const b = document.querySelector('#bubble'); if (!b || b.hidden) return null; const r = b.getBoundingClientRect(); return { rect: { left: r.left, top: r.top, width: r.width, height: r.height }, speaker: b.dataset.speaker ?? null, text: b.textContent || '' }; })()`);
const saidCount = (page: Page) => page.evaluate<number>('window.__ptSaid.length');
const fallbacksOf = (page: Page) => page.evaluate<string[] | null>(`typeof window.__gcFallbacks === 'function' ? window.__gcFallbacks() : null`);
const canvasRect = (page: Page) =>
  page.evaluate<Rect>(`(() => { const b = document.querySelector('#game').getBoundingClientRect(); return { left: b.left, top: b.top, width: b.width, height: b.height }; })()`);

function playtestUrl(raw: string): string {
  const u = new URL(raw);
  u.searchParams.set('playtest', '1');
  return u.href;
}

/** 훅이 생기고, 시작 카드(#285)를 닫고, 처음 연출(onEnter)이 끝날 때까지. 카드가 떠 있는 동안 장면은 멈춰 있다. */
async function openGame(page: Page, v: Viewport): Promise<void> {
  await page.setViewport({ width: v.width, height: v.height, dpr: v.dpr, mobile: v.input === 'touch' });
  await page.goto(playtestUrl(args.url!));
  for (let i = 0; i < 100; i++) {
    if (await page.evaluate<boolean>(`typeof window.__gcLayout === 'function'`)) {
      await closeStartCard(page, (at) => send(page, v, at));
      await waitIdle(page, async () => {});
      return;
    }
    await sleep(50);
  }
  throw new Error('5초 안에 window.__gcLayout 훅이 생기지 않음 (?playtest=1 빌드인가?)');
}

/** busy가 거짓이 될 때까지 기다린다(ui-interaction 10절 4). 새 말풍선이 뜰 때마다 onBubble. */
async function waitIdle(page: Page, onBubble: () => Promise<void>, timeoutMs = 60_000): Promise<Layout> {
  const deadline = Date.now() + timeoutMs;
  let seen = await saidCount(page);
  for (;;) {
    const l = await layoutOf(page);
    const n = await saidCount(page);
    if (n > seen) {
      seen = n;
      await onBubble();
    }
    if (!l.busy) return l;
    if (Date.now() > deadline) throw new Error(`${timeoutMs}ms 지나도 연출이 끝나지 않음`);
    await sleep(50);
  }
}

async function send(page: Page, v: Viewport, at: { x: number; y: number }): Promise<void> {
  const p = internalToPage(at, await canvasRect(page));
  if (v.input === 'touch') await page.tap(p);
  else await page.click(p);
}

/**
 * 게이지 0 컷 상자 가운데 탭(#1022 Luna ②): busy가 끝난 뒤 컷이 아직 떠 있어야 하고, 상자 탭은 컷만 내리고 게임으로 안 새야 한다.
 * 컷이 남는 시간은 말풍선 공식(21자 3.8초)이라 `waitIdle` 뒤에도 약 2.8초 남는다. 문제 목록을 돌려준다.
 */
async function faintBoxTap(page: Page, v: Viewport, shot: () => Promise<void>): Promise<string[]> {
  const at = await page.evaluate<{ x: number; y: number } | null>(
    `(() => { const f = document.querySelector('#faint'); if (!f || f.hidden) return null; const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`,
  );
  if (at === null) return ['게이지 0 컷이 busy가 끝나자 이미 사라짐 (#1022 컷 시간)'];
  await shot();
  const before = await layoutOf(page);
  if (v.input === 'touch') await page.tap(at);
  else await page.click(at);
  await sleep(150);
  const after = await layoutOf(page);
  const hidden = await page.evaluate<boolean>(`document.querySelector('#faint').hidden`);
  const problems: string[] = [];
  if (!hidden) problems.push('컷 상자 탭이 게이지 0 컷을 안 내림 (#1022)');
  if (after.busy || after.selected !== before.selected || after.active !== before.active || JSON.stringify(after.chars) !== JSON.stringify(before.chars)) {
    problems.push(`컷 상자 탭이 게임으로 샘(선택 ${before.selected}→${after.selected}, busy ${after.busy}) (#1022)`);
  }
  return problems;
}

async function runScenarios(browser: Browser, v: Viewport, outDir: string, errors: ConsoleError[], art: ArtSeen): Promise<StepResult[]> {
  const results: StepResult[] = [];
  for (const sc of scenarios(screen)) {
    const page = await browser.newPage();
    await page.addInitScript(PROBE);
    try {
      await openGame(page, v);
      for (const [i, step] of sc.steps.entries()) {
        const base = `${v.name}-${sc.id}-${String(i + 1).padStart(2, '0')}`;
        const r: StepResult = { scenario: sc.id, check: step.check, label: step.label, taps: [], said: [], gauge: null, problems: [], warnings: [], shots: [] };
        results.push(r);
        const shot = async (suffix: string) => {
          const file = `${base}${suffix}.png`;
          await page.screenshot(join(outDir, file));
          r.shots.push(file);
        };
        // C-7(#356): 새 말풍선마다 화면 물건(화자 자신 빼고)을 덮었는지 본다. 위·아래가 가리면 게임이 옆으로 옮긴다.
        // 목표 물건(둥지·까치)은 0이어야 하고(❌), 장난감은 옆에 동료가 있으면 옛 자리에 남을 수 있어 경고(⚠️)만 한다.
        const onBubble = async (suffix: string) => {
          await shot(suffix);
          const b = await bubbleBoxOf(page);
          if (!b) return;
          const covers = bubbleCovers(b.rect, b.speaker, (await layoutOf(page)).hotspots, await canvasRect(page));
          for (const c of covers) {
            const msg = `C-7 말풍선 \`${b.text.replace(/\n/g, ' / ')}\`이 ${c.id}를 ${Math.round(c.ratio * 100)}% 가림 (${suffix})`;
            (GOAL_TARGETS.has(c.id) ? r.problems : r.warnings).push(msg);
          }
        };
        try {
          const before = await layoutOf(page);
          const plan = planAction(screen, before, step.action, v.input);
          r.warnings.push(...plan.warnings);
          const from = await saidCount(page);
          for (const t of plan.taps) {
            if (t.skipIfSelected && (await layoutOf(page)).selected === t.skipIfSelected) continue; // 이미 골라져 있음(#710)
            r.taps.push(`${t.id}(${t.at.x},${t.at.y})`);
            await send(page, v, t.at);
            await sleep(80); // 한두 프레임: 탭이 처리되고 연출이 시작될 시간
            let b = 0;
            await waitIdle(page, () => onBubble(`-b${++b}`));
          }
          const after = await layoutOf(page);
          r.said = (await page.evaluate<string[]>('window.__ptSaid')).slice(from);
          r.gauge = after.gauge;
          r.problems.push(...checkStep(screen, step, after, r.said, textVariants));
          if (step.expect?.faint) {
            const off = await page.evaluate<number | null>('window.__ptFaintOff ?? null');
            if (off === null) r.problems.push('게이지 0 컷 `#faint` 자리를 못 잼');
            else if (off > 1.5) r.problems.push(`게이지 0 컷이 게임 화면 가운데에서 ${off.toFixed(1)}px 벗어남 (#683)`);
            r.problems.push(...(await faintBoxTap(page, v, () => shot('-cut'))));
          }
          await shot('');
        } catch (e) {
          r.problems.push(`재생 중단: ${(e as Error).message}`);
          await shot('-error').catch(() => {});
          break; // 상태가 시나리오와 어긋났으니 이 시나리오의 나머지는 의미가 없다.
        }
      }
      // A7: 이 시나리오에서 본 임시 그림을 모은다(A2·A3 실패 연출까지 들어간다).
      const seen = await fallbacksOf(page);
      if (seen) {
        art.hook = true;
        for (const name of seen) art.names.add(name);
      }
    } finally {
      errors.push(...page.errors);
    }
  }
  return results;
}

async function runProbes(browser: Browser, v: Viewport, outDir: string, errors: ConsoleError[]): Promise<ProbeResult[]> {
  const out: ProbeResult[] = [];
  const page = await browser.newPage();
  await page.addInitScript(PROBE);
  try {
    for (const [i, p] of slopProbes(screen).entries()) {
      await openGame(page, v);
      await send(page, v, p.at);
      await sleep(150);
      const selected = selectedTarget((await layoutOf(page)).selected);
      const expected = p.selects ? p.target : null;
      const shot = `${v.name}-A6-${String(i + 1).padStart(2, '0')}.png`;
      await page.screenshot(join(outDir, shot));
      out.push({ label: p.label, expected, selected, ok: selected === expected, shot });
    }
  } finally {
    errors.push(...page.errors);
  }
  return out;
}

function verdict(r: ViewportResult, check: Step['check'] | 'A4' | 'A6' | 'A7'): string {
  if (check === 'A4') return r.errors.length === 0 ? '✅' : `❌ ${r.errors.length}개`;
  if (check === 'A7') return r.fallbacks === null ? '— (훅 없음)' : r.fallbacks.length === 0 ? '✅' : `⚠️ ${r.fallbacks.length}개`;
  if (check === 'A6') return r.probes.length === 0 ? '—' : r.probes.every((p) => p.ok) ? '✅' : '⚠️';
  const steps = r.steps.filter((s) => s.check === check);
  if (steps.length === 0) return '—';
  return steps.every((s) => s.problems.length === 0) ? '✅' : '❌';
}

/** A7 표: 임시 그림 이름마다 어느 뷰포트에서 봤는지. 실루엣 자세 목록이 곧 남은 그림 목록이다. */
function fallbackTable(results: ViewportResult[]): string[] {
  const names = [...new Set(results.flatMap((r) => r.fallbacks ?? []))].sort();
  if (names.length === 0) return [];
  const L = ['### A7 임시 그림 (`bg` 임시 방 / `box:` 임시 상자 / `char:캐릭터:자세` 실루엣)', '', '| 이름 | ' + results.map((r) => r.viewport.name).join(' | ') + ' |', '|---|' + results.map(() => '---').join('|') + '|'];
  for (const n of names) L.push(`| \`${n}\` | ${results.map((r) => (r.fallbacks?.includes(n) ? '⚠️' : '')).join(' | ')} |`);
  return L;
}

function toMarkdown(results: ViewportResult[], sha: string): string {
  const L: string[] = [`# playtest replay (${new Date().toISOString()})`, '', `- URL: ${playtestUrl(args.url!)}`, `- 시나리오·화면 데이터: 로컬 \`${sha}\` (배포본과 다르면 결과가 어긋날 수 있음)`, ''];
  L.push('| # | ' + results.map((r) => r.viewport.name).join(' | ') + ' |', '|---|' + results.map(() => '---').join('|') + '|');
  for (const c of ['A1', 'A2', 'A3', 'A4', 'A6', 'A7'] as const) L.push(`| ${c} | ${results.map((r) => verdict(r, c)).join(' | ')} |`);
  L.push('', 'A5(첫 화면)·A6①(세로 안내)은 `smoke.ts` 결과를 본다. A7(임시 그림)은 판정 2 시작 조건이다(#142).', '');
  L.push(...fallbackTable(results), '');
  for (const r of results) {
    L.push(`## ${r.viewport.name} (${r.viewport.width}×${r.viewport.height}, ${r.viewport.input})`, '');
    L.push('| 시나리오 | 칸 | 행동 | 탭 | 말풍선 | 게이지 | 결과 |', '|---|---|---|---|---|---|---|');
    for (const s of r.steps) {
      const said = s.said.map((t) => t.replace(/\n/g, ' / ')).join(' ⏵ ') || '-';
      const res = s.problems.length === 0 ? '✅' : `❌ ${s.problems.join('; ')}`;
      L.push(`| ${s.scenario} | ${s.check} | ${s.label} | ${s.taps.length} | ${said} | ${s.gauge ?? '-'} | ${res}${s.warnings.length ? ` ⚠️ ${s.warnings.join('; ')}` : ''} |`);
    }
    if (r.probes.length > 0) {
      L.push('', '| A6② 탭 | 기대 선택 | 실제 선택 | 결과 |', '|---|---|---|---|');
      for (const p of r.probes) L.push(`| ${p.label} | ${p.expected ?? '없음'} | ${p.selected ?? '없음'} | ${p.ok ? '✅' : '⚠️'} |`);
    }
    for (const e of r.errors) L.push(`- 콘솔(${e.source}): ${e.text}`);
    L.push('');
  }
  return L.join('\n');
}

async function main(): Promise<number> {
  const outDir = args.out!;
  mkdirSync(outDir, { recursive: true });
  let sha = 'unknown';
  try {
    sha = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    // git 밖에서 실행
  }
  const browser = await Browser.launch({ noSandbox: args['no-sandbox'] });
  const results: ViewportResult[] = [];
  try {
    for (const v of VIEWPORTS) {
      const errors: ConsoleError[] = [];
      const art: ArtSeen = { names: new Set(), hook: false };
      const steps = await runScenarios(browser, v, outDir, errors, art);
      const probes = v.input === 'touch' ? await runProbes(browser, v, outDir, errors) : [];
      results.push({ viewport: v, steps, probes, errors, fallbacks: art.hook ? [...art.names].sort() : null });
    }
  } finally {
    await browser.close();
  }
  const md = toMarkdown(results, sha);
  writeFileSync(join(outDir, 'report.md'), md);
  writeFileSync(join(outDir, 'report.json'), JSON.stringify({ url: args.url, sha, results }, null, 2));
  console.log(md);
  const failed = results.some((r) => r.errors.length > 0 || r.steps.some((s) => s.problems.length > 0));
  // --require-art: 판정 2 시작 조건 확인용. 훅이 없는 옛 빌드도 통과로 치지 않는다.
  const artMissing = args['require-art'] && results.some((r) => r.fallbacks === null || r.fallbacks.length > 0);
  return failed || artMissing ? 1 : 0;
}

process.exitCode = await main();
