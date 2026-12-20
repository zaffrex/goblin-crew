// 특기 연출 프레임 캡처 (#284·#285 재판정 조건, docs/team/m1-acceptance.md "PM 프레임 스크린샷 확인").
// 판정 1 재생(replay.ts)은 말풍선 DOM 글로 통과를 봐서, 사장님 눈에 "걸어가서 서기만 함"으로 읽히는 연출을 놓쳤다(#257 2차).
// 이 도구는 처음 상태(셋 다 바닥)에서 세 사람 특기를 대상마다 **실제 클릭·탭**으로 쓰고, 마지막 탭부터 일정 간격으로
// 화면을 찍어 사례별 한 장짜리 모음(contact sheet)을 만든다. 통과/실패는 사람이 모음을 보고 정한다(자동 판정 없음).
//
// 사례 목록은 화면별 파일 `cases/<화면 ID>.ts`에 있다(#466 2부). `--screen`으로 고르고 `?screen=<id>`로 연다.
//
// 사용: node --import ./scripts/playtest/register.mjs scripts/playtest/frames.ts [--screen magpie_nest] [--url <URL>] [--out <폴더>] [--every 120] [--tail 1500] [--view D1|D4|M3|M1 | --mobile] [--no-sandbox] [--only <사례 ID 일부>] [--no-bubble] [--mouse-out]
// 결과: <out>/<사례>/f00.png…, <out>/<사례>.png(모음), <out>/report.md(사례별 말풍선 글·게이지·프레임 수).
// <out> 기본값은 `playtest-out/frames/<화면 ID>`(`--no-bubble`이면 `<화면 ID>-nobubble`).
// `--no-bubble`은 말풍선 `#bubble`·클리어 컷 줄·클리어 카드 `#clear`를 숨긴다(게이지 0 컷은 남김, 글은 report.md "말풍선" 칸에 남음).
// `--mouse-out`은 마지막 탭 직후 마우스를 캔버스 밖으로 옮겨 `idle` 칸에 호버 라벨·외곽선이 안 뜨게 한다(마우스 크기만, ADR-1801 3절).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types.ts';
import { closeStartCard } from './card.ts';
import { CASES_BY_SCREEN, type FrameCase } from './cases/index.ts';
import { Browser, sleep, type Page } from './cdp.ts';
import { internalToPage, type Rect } from './coords.ts';
import { planAction, type Input, type Layout } from './plan.ts';
import { caseShowLines, lineShots, showLinesCell, startShots, type LineShot, type PlaySpan } from './showlines.ts';
import { pickView } from './views.ts';

const { values: args } = parseArgs({
  options: {
    url: { type: 'string', default: 'https://zaffrex.github.io/goblin-crew/' },
    out: { type: 'string', default: '' },
    /** 찍을 화면 ID(`content/screens/<id>.json`, `cases/<id>.ts`). 배포본에 없는 화면은 로컬 빌드 URL로 연다. */
    screen: { type: 'string', default: 'magpie_nest' },
    every: { type: 'string', default: '120' },
    tail: { type: 'string', default: '1500' },
    /** 체크리스트 1절 크기 이름 하나(`views.ts`). 기본 D1, `--mobile`만 주면 M3. 둘을 같이 주면 에러. */
    view: { type: 'string' },
    mobile: { type: 'boolean', default: false },
    'no-sandbox': { type: 'boolean', default: false },
    /** 사례 ID에 이 글자가 든 것만 찍는다(예: `--only move`). */
    only: { type: 'string', default: '' },
    /**
     * 말풍선(`#bubble`, 꼬리 포함)·클리어 컷 줄(`#faint`에 실린 `<id>.clear`)·클리어·끝 카드(`#clear`)를 안 보이게 하고
     * 찍는다(#1181 "왜" 관문, B' 사진 셈). 그림만으로 원인 → 결과가 읽히는지 볼 때 쓴다. 클리어 컷·카드도 숨기는 건
     * 까치 둥지 클리어 「やったー！…あれ？」처럼 반전 글이 컷에 실리는 판이 있어서다(#1574 p2-3).
     * 글은 그대로 기록돼서 report.md "말풍선" 칸에 남는다. 판정자는 모음 PNG를 먼저 보고 report.md는 나중에 연다.
     * 이름 라벨(`#label`)·게이지 0 컷(`#faint`의 `ui.faint`)은 그대로 둔다(라벨은 우리 판의 "보이는 것" 길 중 하나라서).
     */
    'no-bubble': { type: 'boolean', default: false },
    /**
     * 마지막 탭(행동이 없는 사례는 시작 카드 닫기) 직후 마우스를 캔버스 밖으로 옮긴다. 마우스를 누른 자리에 두면 연출이
     * 끝나는 첫 `idle` 칸부터 누른 물건 이름 라벨·호버 외곽선이 다시 떠서, ADR-1801 3절 1번(라벨 없는 칸)과 2번(줄 끝 첫
     * `idle` 칸)이 서로 부딪힌다(#1584 Luna 12/19). 기본은 꺼 둔다: 라벨은 우리 판의 "보이는 것" 길 중 하나라 B' 사진 셈에서는
     * 남긴다(`--no-bubble` 주석). 터치 크기(M3·M1)에는 호버가 없어서 같이 주면 에러다.
     */
    'mouse-out': { type: 'boolean', default: false },
  },
});

const EVERY = Number(args.every);
/** 연출(busy)이 끝난 뒤에도 말풍선이 남아 있는 동안 더 찍는 시간(ms). */
const TAIL = Number(args.tail);
/**
 * 한 사례를 찍는 최대 시간(ms). 연출이 안 끝나는 버그에서 멈추지 않게.
 * 예전엔 프레임 수(100장) 상한이라 `every: 100` 사례가 9.9초에서 끊겼다(#1440, 빨래방 `aha-6-hook`의 `fly_basket` 못 찍음).
 * 상한에 닿았는데 연출 + TAIL이 안 끝났으면 결과에 `truncatedAt`을 남기고 report에 ⚠ 잘림으로 적는다.
 */
const MAX_MS = 30_000;

const SCREEN_ID = args.screen!;
const CASES: readonly FrameCase[] = CASES_BY_SCREEN[SCREEN_ID] ?? [];
if (!/^[a-z0-9_]+$/.test(SCREEN_ID) || CASES.length === 0) {
  throw new Error(`--screen ${SCREEN_ID}: 사례 파일이 없음 (있는 화면: ${Object.keys(CASES_BY_SCREEN).join(', ')})`);
}
const screen = JSON.parse(readFileSync(`content/screens/${SCREEN_ID}.json`, 'utf8')) as ScreenData;
const characters = JSON.parse(readFileSync('content/characters.json', 'utf8')) as CharactersData;


/** replay.ts와 같은 관찰 전용 말풍선 기록기. */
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
    };
    new MutationObserver(note).observe(b, { attributes: true, childList: true, characterData: true, subtree: true });
    note();
  };
  hook('#bubble');
  hook('#faint');
  hook('#clear');
})();`;

/**
 * 그림 줄 기록기(#1440): rAF마다 `__gcPlaying()`(지금 도는 anim·fx 줄)을 보고 줄마다 시작·끝 시각을 남긴다.
 * 사진 간격(100~120ms)보다 짧은 줄도 잡아서 "사진 사이로 지나감"을 알린다. 훅이 없는 옛 빌드면 아무것도 안 남긴다.
 * 이 기록기는 게임 루프보다 먼저 rAF를 걸어 한 프레임 늦게 본다. 그래서 바로 앞 rAF 시각(`from`)을 같이 남긴다(실제 시작은 그 뒤).
 */
const PLAY_PROBE = `(() => {
  const spans = (window.__ptPlays = []);
  const open = new Map();
  let last = performance.now();
  const tick = () => {
    const f = window.__gcPlaying;
    const now = performance.now();
    if (f) {
      const live = new Set();
      for (const p of f()) {
        live.add(p.seq);
        if (!open.has(p.seq)) { const s = { line: p.line, from: last, start: now, end: null }; open.set(p.seq, s); spans.push(s); }
      }
      for (const [k, s] of open) if (!live.has(k)) { s.end = now; open.delete(k); }
    }
    last = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();`;

/** 게이지 0 컷 글. `#faint`는 이 글과 클리어 컷 줄(L32, 화면 `<id>.clear`)을 같이 싣는다(`main.ts` `layout.cut`). */
const FAINT_TEXT = (JSON.parse(readFileSync('content/text/ja.json', 'utf8')) as Record<string, string>)['ui.faint'] ?? '';

/**
 * `--no-bubble`: 페이지를 연 직후 붙인다. `visibility`라 `hidden` 속성·글은 안 건드리고 PROBE 기록은 그대로다.
 * - `#bubble`(말풍선)·`#clear`(클리어·끝 카드)는 CSS로 늘 숨긴다.
 * - `#faint`는 글이 게이지 0 컷(`ui.faint`)이 아닐 때, 곧 클리어 컷 줄(까치 둥지 「やったー！…あれ？」)일 때만 숨긴다.
 *   게이지 0 컷은 지금처럼 남긴다(#1574 p2-3). 글이 바뀔 때마다 `data-pt-cut`을 다시 단다.
 */
const HIDE_BUBBLE = `(() => {
  const s = document.createElement('style');
  s.textContent = '#bubble, #clear, #faint[data-pt-cut] { visibility: hidden !important; }';
  document.head.appendChild(s);
  const faint = document.querySelector('#faint');
  if (!faint) return;
  const mark = () => faint.toggleAttribute('data-pt-cut', (faint.textContent || '') !== ${JSON.stringify(FAINT_TEXT)});
  new MutationObserver(mark).observe(faint, { childList: true, characterData: true, subtree: true });
  mark();
})()`;

const PICKED = pickView(args.view, args.mobile!);
const VIEWPORT = { ...PICKED, input: (PICKED.mobile ? 'touch' : 'mouse') as Input };
if (args['mouse-out'] && VIEWPORT.input === 'touch') throw new Error(`--mouse-out은 마우스 크기(D1·D4)만: ${VIEWPORT.name}은 터치라 호버가 없음`);

const layoutOf = (page: Page) => page.evaluate<Layout>('window.__gcLayout()');
const canvasRect = (page: Page) =>
  page.evaluate<Rect>(`(() => { const b = document.querySelector('#game').getBoundingClientRect(); return { left: b.left, top: b.top, width: b.width, height: b.height }; })()`);

/**
 * 캔버스 밖 점(CSS px). 캔버스가 창을 다 채우면(D4 1920×1080 = 480×270 × 4) 창 안에 빈 곳이 없어서 창 왼쪽 위 밖 (-1, -1)로 보낸다.
 * 어느 쪽이든 Chrome이 캔버스 `pointerleave`를 내서 `main.ts`가 `lastMouse = null`로 두고, 다음 `idle`에서 호버를 다시 안 잰다.
 */
function outsidePoint(r: Rect): { x: number; y: number } {
  if (r.left >= 2) return { x: 1, y: Math.round(r.top + r.height / 2) };
  if (r.top >= 2) return { x: Math.round(r.left + r.width / 2), y: 1 };
  return { x: -1, y: -1 };
}

async function waitBusy(page: Page, busy: boolean, timeoutMs = 60_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while ((await layoutOf(page)).busy !== busy) {
    if (Date.now() > deadline) throw new Error(`${timeoutMs}ms 안에 busy=${busy}가 되지 않음`);
    await sleep(50);
  }
}

/**
 * 캐릭터 몸 상자가 멈출 때까지 기다린다(PR #580 Luna 리뷰). 바닥 걷기는 queue에 안 들어가서 `busy`가 아니다
 * (`scene.ts` `isBusy`는 queue만 본다). 그래서 `waitBusy`만으로는 걷는 도중에 다음 탭이 나가 서는 자리가 달라진다.
 * 연속 4번(약 240ms) 같은 값이면 멈춘 것으로 본다. queue를 타는 행동 뒤에는 바로 끝난다.
 */
async function waitStill(page: Page, timeoutMs = 10_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let last = '';
  let same = 0;
  while (same < 4) {
    if (Date.now() > deadline) throw new Error(`${timeoutMs}ms 안에 캐릭터가 멈추지 않음`);
    const now = JSON.stringify((await layoutOf(page)).chars);
    same = now === last ? same + 1 : 0;
    last = now;
    await sleep(60);
  }
}

interface CaseResult {
  id: string;
  why: string;
  /** `at`: 찍기 직전 페이지 `performance.now()`(그림 줄 기록과 같은 시계). 화면은 그 뒤 몇 틱 안에 잡힌다(`CAPTURE_MS`). */
  frames: { file: string; ms: number; busy: boolean; at: number }[];
  /** 마지막 탭 뒤 시작한 그림 줄(`PLAY_PROBE`). 훅이 없는 빌드면 null. */
  plays: PlaySpan[] | null;
  /** 상한(MAX_MS)에 닿아 연출 + TAIL 전에 찍기를 멈춘 시각(ms). 안 잘렸으면 null. */
  truncatedAt: number | null;
  /** 마지막 탭 **직전** 한 장(`before.png`). 행동이 없는 사례(진입·대기)는 null. */
  before: string | null;
  said: string[];
  gauge: number | null;
  error: string | null;
}

async function runCase(browser: Browser, c: FrameCase, outDir: string): Promise<CaseResult> {
  const r: CaseResult = { id: c.id, why: c.why, frames: [], plays: null, truncatedAt: null, before: null, said: [], gauge: null, error: null };
  const dir = join(outDir, c.id);
  mkdirSync(dir, { recursive: true });
  const page = await browser.newPage();
  await page.addInitScript(PROBE);
  await page.addInitScript(PLAY_PROBE);
  try {
    await page.setViewport({ width: VIEWPORT.width, height: VIEWPORT.height, dpr: VIEWPORT.dpr, mobile: VIEWPORT.input === 'touch' });
    const u = new URL(args.url!);
    u.searchParams.set('playtest', '1');
    u.searchParams.set('screen', SCREEN_ID);
    await page.goto(u.href);
    for (let i = 0; !(await page.evaluate<boolean>(`typeof window.__gcLayout === 'function'`)); i++) {
      if (i > 100) throw new Error('5초 안에 window.__gcLayout 훅이 생기지 않음');
      await sleep(50);
    }
    // 시작 카드를 닫기 전이라 첫 프레임 전에 붙는다.
    if (args['no-bubble']) await page.evaluate(HIDE_BUBBLE);
    const send = async (at: { x: number; y: number }) => {
      const p = internalToPage(at, await canvasRect(page));
      if (VIEWPORT.input === 'touch') await page.tap(p);
      else await page.click(p);
    };
    // 행동이 없는 사례(진입·대기)는 시작 카드를 닫는 탭부터 찍는다.
    let from = 0;
    const pageNow = () => page.evaluate<number>('performance.now()');
    let tapAt = 0;
    if (!c.action) {
      from = await page.evaluate<number>('window.__ptSaid.length');
      tapAt = await pageNow();
      await closeStartCard(page, send);
      if (args['mouse-out']) await page.mouseMove(outsidePoint(await canvasRect(page)));
    } else {
      await closeStartCard(page, send); // 시작 카드(#285): 닫아야 장면이 돈다
      await waitBusy(page, false); // 처음 연출(onEnter)
      const opts = c.floor ? { floorPoint: { x: c.floor[0], y: c.floor[1] } } : {};
      for (const a of c.pre ?? []) {
        for (const t of planAction(screen, await layoutOf(page), a, VIEWPORT.input, opts).taps) {
          await send(t.at);
          await sleep(80);
          await waitBusy(page, false);
        }
        await waitStill(page); // 바닥 걷기(pre floor)는 busy가 아니라 따로 기다린다
      }
      const plan = planAction(screen, await layoutOf(page), c.action, VIEWPORT.input, opts);
      // 마지막 탭 전까지는 그냥 누르고 연출이 끝나길 기다린다(전환·무장).
      for (const t of plan.taps.slice(0, -1)) {
        await send(t.at);
        await sleep(80);
        await waitBusy(page, false);
      }
      // "왜" 관문(#1181, #1186 ○ 조건): 원인이 행동 **전** 그림에 있나를 볼 칸. `f00`은 마지막 탭 뒤라
      // (`pointerdown`에서 바로 처리) 행동 전 칸이 아니다. 걷기 같은 queue 밖 움직임도 멈춘 뒤 찍는다.
      await waitStill(page);
      await page.screenshot(join(dir, 'before.png'));
      r.before = 'before.png';
      from = await page.evaluate<number>('window.__ptSaid.length');
      tapAt = await pageNow();
      await send(plan.taps[plan.taps.length - 1]!.at);
      // 누른 뒤에 옮긴다: 게임은 `pointerdown`에서 바로 처리하니 행동은 이미 들어갔다.
      if (args['mouse-out']) await page.mouseMove(outsidePoint(await canvasRect(page)));
    }
    const every = c.every ?? EVERY;
    const minMs = c.minMs ?? 0;
    const maxFrames = Math.ceil(Math.max(MAX_MS, minMs + TAIL) / every) + 1;
    const pad = Math.max(2, String(maxFrames - 1).length);
    const t0 = Date.now();
    let idleAt: number | null = null;
    let done = false;
    for (let n = 0; n < maxFrames; n++) {
      const ms = Date.now() - t0;
      const { busy, at } = await page.evaluate<{ busy: boolean; at: number }>('({ busy: window.__gcLayout().busy, at: performance.now() })');
      if (!busy && idleAt === null && ms > 200) idleAt = ms;
      if (idleAt !== null && ms - idleAt > TAIL && ms >= minMs) {
        done = true;
        break;
      }
      const file = `f${String(n).padStart(pad, '0')}.png`;
      await page.screenshot(join(dir, file));
      r.frames.push({ file, ms, busy, at });
      const next = t0 + (n + 1) * every;
      await sleep(Math.max(0, next - Date.now()));
    }
    if (!done) r.truncatedAt = r.frames.at(-1)?.ms ?? 0;
    r.said = (await page.evaluate<string[]>('window.__ptSaid')).slice(from);
    const plays = await page.evaluate<PlaySpan[] | null>('typeof window.__gcPlaying === "function" ? window.__ptPlays : null');
    r.plays = plays && plays.filter((p) => p.start >= tapAt);
    r.gauge = (await layoutOf(page)).gauge;
  } catch (e) {
    r.error = (e as Error).message;
  } finally {
    await page.close();
  }
  return r;
}

/** 프레임을 4분의 1 크기로 줄여 한 장에 모은다. Chrome으로 HTML을 그려 찍는다(의존성 없음). */
async function contactSheet(browser: Browser, r: CaseResult, outDir: string, starts: ReadonlySet<string>): Promise<string | null> {
  if (r.frames.length === 0) return null;
  const cols = 6;
  const cell = (src: string, caption: string) => `<figure><img src="${r.id}/${src}" width="${w}" height="${h}"><figcaption>${caption}</figcaption></figure>`;
  const w = Math.round(VIEWPORT.width / 4);
  const h = Math.round(VIEWPORT.height / 4);
  const rows = Math.ceil((r.frames.length + (r.before ? 1 : 0)) / cols);
  const cells =
    (r.before ? cell(r.before, 'before (pre-tap)') : '') + r.frames.map((f) => cell(f.file, `${starts.has(f.file) ? '▶ ' : ''}${f.ms}ms${f.busy ? '' : ' · idle'}`)).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#222;color:#eee;font:12px monospace;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:4px;padding:4px}
figure{margin:0}img{display:block;image-rendering:pixelated}figcaption{padding:1px 2px}
</style>${cells}`;
  const htmlFile = join(outDir, `${r.id}.html`);
  writeFileSync(htmlFile, html);
  const page = await browser.newPage();
  const png = `${r.id}.png`;
  try {
    await page.setViewport({ width: cols * (w + 4) + 4, height: rows * (h + 22) + 4, dpr: 1, mobile: false });
    await page.goto(pathToFileURL(resolve(htmlFile)).href);
    await page.screenshot(join(outDir, png));
  } finally {
    await page.close();
  }
  return png;
}

async function main(): Promise<number> {
  const outDir = args.out || join('playtest-out', 'frames', args['no-bubble'] ? `${SCREEN_ID}-nobubble` : SCREEN_ID);
  mkdirSync(outDir, { recursive: true });
  const browser = await Browser.launch({ noSandbox: args['no-sandbox'] });
  const L = [`# 특기 연출 프레임 \`${SCREEN_ID}\` (${new Date().toISOString()})`, '', `- URL: ${args.url} \`?screen=${SCREEN_ID}\` (${VIEWPORT.name} ${VIEWPORT.width}×${VIEWPORT.height})`, `- 마지막 탭(행동이 없는 사례는 시작 카드 닫기)부터 ${EVERY}ms마다(사례별 간격이 있으면 그 값), 연출이 끝난 뒤 ${TAIL}ms까지(한 사례 최대 ${MAX_MS / 1000}초, 넘으면 프레임 칸에 ⚠ 잘림)`, '- 행동이 있는 사례는 마지막 탭 **직전** 한 장(`before.png`)을 모음 맨 앞 칸에 둔다(#1181 "왜" 관문: 원인이 행동 전 그림에 있나)', '- 판정은 사람이 모음 그림을 보고 한다: **말풍선을 안 읽어도 특기를 썼다는 게 보이는가**', ...(args['no-bubble'] ? ['- **말풍선 끔**(`--no-bubble`): 모음 PNG에는 말풍선·클리어 컷 줄·클리어 카드가 없다. 아래 "말풍선" 칸(컷·카드 글 포함)은 모음을 보고 납득 한 줄을 적은 **뒤에** 읽는다(#1181)'] : []), ...(args['mouse-out'] ? ['- **마우스 밖**(`--mouse-out`): 마지막 탭 직후 마우스를 캔버스 밖으로 옮겼다. `idle` 칸에 호버 라벨·외곽선이 없다'] : []), '- 단서 대조(#468)의 판정자는 이 표의 "보는 것" 칸을 읽기 전에 모음 PNG만 보고 한 줄을 적는다', '- "설계 show 줄"은 코어 `step`으로 다시 돌린 그 반응의 anim·fx 줄이다(`say` 뺌, #1440). 웃음 자리 사진 셈 때 줄마다 모음에서 보였으면 ☐ → ☑, 안 보이면 ☒로 적는다', '- 줄 끝 `▶f07`은 그 줄이 처음 보이는 사진이다(모음 칸에도 ▶). 줄이 찍기 직전 바로 뒤(50ms 안)에 시작해 어느 장에 먼저 잡혔는지 모르면 `▶f07/f08`로 두 장을 달고, 둘 중 하나에 처음 보인다. 그 뒤에 `⚠f08엔 없음`(anim은 `끝 모습만`)이 붙으면 뒤 장 전에 끝난 줄이라, 앞 장에 없으면 사이로 지나간 것이다. `⚠f08엔 없을 수 있음`(anim은 `끝 모습만일 수 있음`)은 뒤 장 찍기 직후(50ms 안)에 끝나 두 장 다 빠질 수도 있는 줄이다. 확대해서 열 사진은 이 칸들이다. `(1칸 줄, 끝 모습)`은 시트에서 원래 한 칸인 짧은 줄이라 끝 모습만 보면 된다. `⚠f07 끝 모습만(…사이로 지나감)`·`⚠f07 지나간 뒤(…)`는 1칸보다 긴데 사진 사이로 빠진 줄이다. 도는 칸이 중요하면 `--every`를 줄여 다시 찍는다. `(브라우저에서 안 돎)`은 설계에는 있는데 화면에서 안 돈 줄이다(#1440)', '', '| 사례 | 보는 것 | 프레임 | 말풍선 | 게이지 | 설계 show 줄 | 모음 |', '|---|---|---|---|---|---|---|'];
  let failed = false;
  try {
    for (const c of CASES.filter((x) => x.id.includes(args.only))) {
      const r = await runCase(browser, c, outDir);
      const show = caseShowLines(screen, characters, c);
      const shots: LineShot[] | undefined = r.plays ? lineShots(show.lines, r.plays, r.frames) : undefined;
      const starts = startShots(shots ?? []);
      const sheet = await contactSheet(browser, r, outDir, starts);
      const said = r.said.map((t) => t.replace(/\n/g, ' / ')).join(' ⏵ ') || '-';
      if (r.error) failed = true;
      // 잘린 사례의 show 줄은 모음에 끝까지 안 찍혀서 ☒로 세면 안 된다(#1440).
      const cut = r.truncatedAt !== null ? ` ⚠ 잘림(${r.truncatedAt}ms에서 상한, 연출이 덜 끝남: 뒤쪽 줄은 ☒로 세지 않는다)` : '';
      L.push(`| ${r.id} | ${r.why} | ${r.frames.length}${r.before ? ' + before' : ''}${cut} | ${said} | ${r.gauge ?? '-'} | ${showLinesCell(show, shots)} | ${sheet ?? '-'}${r.error ? ` ❌ ${r.error}` : ''} |`);
    }
  } finally {
    await browser.close();
  }
  const md = L.join('\n') + '\n';
  writeFileSync(join(outDir, 'report.md'), md);
  console.log(md);
  return failed ? 1 : 0;
}

process.exitCode = await main();
