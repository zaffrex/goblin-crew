// 느린 PC에서 게임 시간이 늦어지는지 잰다 (#286 4번 (b)).
// CDP `Emulation.setCPUThrottlingRate`로 CPU를 n배 느리게 하고, 바닥을 실제 클릭해서 지금 캐릭터가
// 화면을 가로질러 걷는 동안 (1) 벽시계 대비 걷기 속도 (2) 프레임 간격을 잰다.
// 게임은 고정 틱(60Hz)이라 프레임이 느려져도 틱 수는 따라잡아야 하지만, `engine/loop.ts`가
// 한 프레임에 최대 MAX_STEPS_PER_FRAME 틱만 돌고 남은 시간은 버린다. 그 상한에 걸리면 게임 시간이 벽시계보다 늦어진다.
// 사용: node --import ./scripts/playtest/register.mjs scripts/playtest/pace.ts [--url <URL>] [--out <폴더>] [--rates 1,4,8,16] [--no-sandbox]
// 자동 판정 없음(측정 도구). 결과는 <out>/pace.md, pace.json.
//
// 연출 모드(#1574 FE 꼬리): `--screen <id> --cases <사례 ID,...>`를 주면 걷기 대신 `cases/<id>.ts` 사례를 재생한다.
// `pre`와 마지막 탭 전까지는 감속 없이 누르고, 감속을 건 뒤 마지막 탭부터 연출이 끝날 때(busy 풀림)까지 rAF 간격과
// 걸린 시간을 잰다. 같은 뷰포트·사례의 ×1 시간 대비 비율이 "연출이 벽시계로 얼마나 늘어났나"다(1이면 안 늘어남).
// 결과는 <out>/pace-show.md, pace-show.json.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import type { ScreenData } from '../../src/core/puzzle/types.ts';
import { closeStartCard } from './card.ts';
import { CASES_BY_SCREEN, type FrameCase } from './cases/index.ts';
import { Browser, sleep, type Page } from './cdp.ts';
import { internalToPage, type Rect } from './coords.ts';
import { planAction, type Layout as PlanLayout } from './plan.ts';
import { MAX_STEPS_PER_FRAME, TICK_MS, WALK_AREA, WALK_SPEED } from '../../src/core/config.ts';
import { consumeFrame } from '../../src/core/fixedStep.ts';


// 테스트가 순수 함수만 불러갈 때 명령줄을 읽지 않도록 main에서만 푼다.
const parseCli = () => parseArgs({
  options: {
    url: { type: 'string', default: 'https://zaffrex.github.io/goblin-crew/' },
    out: { type: 'string', default: 'playtest-out' },
    rates: { type: 'string', default: '1,4,8,16,32' },
    /** 연출 모드: 사례 파일 화면 ID. 배포본에 없는 화면은 로컬 빌드 URL로 연다. */
    screen: { type: 'string', default: '' },
    /** 연출 모드: 잴 사례 ID(쉼표). 정확히 같은 ID만. */
    cases: { type: 'string', default: '' },
    'no-sandbox': { type: 'boolean', default: false },
  },
}).values;
type Cli = ReturnType<typeof parseCli>;

/** 관찰 전용: rAF 간격만 적는다. 게임 코드를 부르지 않는다. 자체 rAF 하나가 더는 부하는 그리기에 비해 무시할 만하다. */
const FRAME_PROBE = `(() => {
  const iv = (window.__ptFrameIv = []);
  let last = 0;
  const f = (now) => { if (window.__ptRec && last) iv.push(now - last); last = now; requestAnimationFrame(f); };
  requestAnimationFrame(f);
})();`;

interface Viewport {
  name: string;
  width: number;
  height: number;
  dpr: number;
  mobile: boolean;
}

// 데스크톱 dpr 1(캔버스가 작음), 휴대폰 가로 dpr 3(장치 픽셀이 많아 그리기가 무거움).
const VIEWPORTS: Viewport[] = [
  { name: 'desktop-1280x720', width: 1280, height: 720, dpr: 1, mobile: false },
  { name: 'mobile-844x390', width: 844, height: 390, dpr: 3, mobile: true },
];

interface Sample {
  t: number;
  x: number;
  busy: boolean;
}

export interface PaceResult {
  viewport: string;
  rate: number;
  fromX: number;
  toX: number;
  walkedPx: number;
  wallMs: number;
  /** 벽시계 기준 걷기 속도(px/s). 정상은 WALK_SPEED × 60 = 90. */
  pxPerSec: number;
  /** 게임 시간 / 벽시계. 1이면 늦어지지 않음. */
  ratio: number;
  frames: number;
  frameMedianMs: number;
  frameP90Ms: number;
  /** 같은 프레임 간격을 `consumeFrame`에 넣었을 때 예상 비율(측정과 맞으면 원인이 상한이다). */
  predictedRatio: number;
}

const canvasRect = (page: Page) =>
  page.evaluate<Rect>(`(() => { const b = document.querySelector('#game').getBoundingClientRect(); return { left: b.left, top: b.top, width: b.width, height: b.height }; })()`);

async function send(page: Page, v: Viewport, at: { x: number; y: number }): Promise<void> {
  const p = internalToPage(at, await canvasRect(page));
  if (v.mobile) await page.tap(p);
  else await page.click(p);
}

type Box = { left: number; top: number; width: number; height: number };
interface Layout {
  active: string;
  busy: boolean;
  chars: Record<string, Box>;
  hotspots: Record<string, Box>;
  spots: Record<string, Box>;
}
const layoutOf = (page: Page) => page.evaluate<Layout>('window.__gcLayout()');

const inside = (b: Box, p: { x: number; y: number }) => p.x >= b.left && p.x < b.left + b.width && p.y >= b.top && p.y < b.top + b.height;

/** 지금 캐릭터 반대쪽 바닥에서 어떤 상자에도 안 걸리는 점. 바닥 클릭 = 걷기만. */
export function floorTarget(l: Layout, fromX: number): { x: number; y: number } {
  const y = WALK_AREA.bottom - 4;
  const xs = fromX < 240 ? [440, 420, 400, 380, 360] : [40, 60, 80, 100, 120];
  const boxes = [...Object.values(l.chars), ...Object.values(l.hotspots), ...Object.values(l.spots)];
  const x = xs.find((cx) => !boxes.some((b) => inside(b, { x: cx, y })));
  if (x === undefined) throw new Error('비어 있는 바닥 점을 못 찾음');
  return { x, y };
}

const centerX = (b: Box) => b.left + b.width / 2;

export function quantile(xs: number[], q: number): number {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))]!;
}

/** 프레임 간격들을 실제 루프 규칙(`consumeFrame`, 상한 MAX_STEPS_PER_FRAME)에 넣었을 때 게임 시간 / 벽시계. */
export function predictRatio(intervals: number[], maxSteps = MAX_STEPS_PER_FRAME): number {
  let acc = 0;
  let steps = 0;
  let wall = 0;
  for (const ms of intervals) {
    const r = consumeFrame(acc, ms, TICK_MS, maxSteps);
    acc = r.remainderMs;
    steps += r.steps;
    wall += ms;
  }
  return wall > 0 ? (steps * TICK_MS) / wall : NaN;
}

/** 샘플에서 움직이기 시작한 시각(마지막 정지 샘플)과 멈춘 시각(처음 도착 샘플). 50ms 간격이라 오차는 ±50ms. */
export function walkSpan(samples: Sample[]): { fromX: number; toX: number; wallMs: number } | null {
  if (samples.length < 3) return null;
  const fromX = samples[0]!.x;
  const toX = samples[samples.length - 1]!.x;
  const startIdx = samples.findIndex((s) => s.x !== fromX);
  const endIdx = samples.findIndex((s) => s.x === toX);
  if (startIdx <= 0 || endIdx < startIdx) return null;
  return { fromX, toX, wallMs: samples[endIdx]!.t - samples[startIdx - 1]!.t };
}

async function measure(args: Cli, browser: Browser, v: Viewport, rate: number): Promise<PaceResult> {
  const page = await browser.newPage();
  await page.setViewport(v);
  await page.addInitScript(FRAME_PROBE);
  const url = new URL(args.url!);
  url.searchParams.set('playtest', '1');
  await page.goto(url.toString());
  await closeStartCard(page, (at) => send(page, v, at));
  // 진입 연출이 끝날 때까지
  for (let i = 0; (await layoutOf(page)).busy; i++) {
    if (i > 400) throw new Error('진입 연출이 20초 넘게 안 끝남');
    await sleep(50);
  }
  await page.send('Emulation.setCPUThrottlingRate', { rate });
  await sleep(500); // 느려진 상태가 자리 잡을 때까지
  const l = await layoutOf(page);
  const fromX = centerX(l.chars[l.active]!);
  const target = floorTarget(l, fromX);
  await page.evaluate('(window.__ptFrameIv.length = 0, window.__ptRec = true)');
  await send(page, v, target);

  const samples: Sample[] = [];
  const deadline = Date.now() + 90_000;
  let still = 0;
  for (;;) {
    const s = await page.evaluate<{ t: number; x: number; busy: boolean }>(
      `(() => { const l = window.__gcLayout(); const b = l.chars[l.active]; return { t: performance.now(), x: b.left + b.width / 2, busy: l.busy }; })()`,
    );
    samples.push(s);
    const prev = samples[samples.length - 2];
    still = prev && prev.x === s.x && s.x !== fromX ? still + 1 : 0;
    if (still >= 6 && !s.busy) break; // 도착 뒤 0.3초 이상 그대로
    if (Date.now() > deadline) throw new Error(`${v.name} ×${rate}: 90초 안에 도착 못 함`);
    await sleep(50);
  }
  const intervals = await page.evaluate<number[]>('(window.__ptRec = false, window.__ptFrameIv.slice())');
  await page.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  if (page.errors.length > 0) console.warn(`${v.name} ×${rate}: 콘솔 에러 ${page.errors.length}개: ${page.errors[0]!.text}`);

  const span = walkSpan(samples);
  if (!span) throw new Error(`${v.name} ×${rate}: 걷기를 못 잼 (샘플 ${samples.length}개)`);
  const walkedPx = Math.abs(span.toX - span.fromX);
  const pxPerSec = walkedPx / (span.wallMs / 1000);
  return {
    viewport: v.name,
    rate,
    fromX: span.fromX,
    toX: span.toX,
    walkedPx,
    wallMs: Math.round(span.wallMs),
    pxPerSec: Math.round(pxPerSec * 10) / 10,
    ratio: Math.round((pxPerSec / (WALK_SPEED * 1000 / TICK_MS)) * 100) / 100,
    frames: intervals.length,
    frameMedianMs: Math.round(quantile(intervals, 0.5) * 10) / 10,
    frameP90Ms: Math.round(quantile(intervals, 0.9) * 10) / 10,
    predictedRatio: Math.round(predictRatio(intervals) * 100) / 100,
  };
}

function report(args: Cli, rows: PaceResult[]): string {
  const lines = [
    '# 느린 PC 게임 시간 측정 (#286 4번 (b))',
    '',
    `URL: ${args.url} · 정상 걷기 속도 ${WALK_SPEED * 1000 / TICK_MS}px/s · 한 프레임 최대 ${MAX_STEPS_PER_FRAME}틱(${Math.round(MAX_STEPS_PER_FRAME * TICK_MS * 10) / 10}ms)`,
    '',
    '| 뷰포트 | CPU 감속 | 걸은 px | 걸린 시간 | px/s | 게임/벽시계 | 프레임 중앙 | 프레임 p90 | 루프 규칙 예상 |',
    '|---|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.viewport} | ×${r.rate} | ${r.walkedPx} | ${(r.wallMs / 1000).toFixed(2)}초 | ${r.pxPerSec} | ${r.ratio} | ${r.frameMedianMs}ms | ${r.frameP90Ms}ms | ${r.predictedRatio} |`),
    '',
    '- 게임/벽시계 = 측정 px/s ÷ 정상 px/s. 샘플 간격 50ms라 ±약 3% 오차.',
    '- 루프 규칙 예상 = 기록한 프레임 간격을 `consumeFrame`에 넣은 값. 측정과 같으면 늦어지는 원인이 프레임당 틱 상한이다.',
  ];
  return lines.join('\n') + '\n';
}

// ── 연출 모드 ──────────────────────────────────────────────────────────

export interface ShowResult {
  viewport: string;
  rate: number;
  caseId: string;
  /** 마지막 탭부터 busy가 풀린 첫 샘플까지(ms). 50ms 샘플이라 ±50ms. */
  showMs: number;
  /** 같은 뷰포트·사례 ×1의 showMs ÷ 이 값. 1이면 연출이 벽시계로 안 늘어남. ×1 줄이 없으면 null. */
  ratio: number | null;
  frames: number;
  frameMedianMs: number;
  frameP90Ms: number;
  frameMaxMs: number;
  /** 33.4ms(두 프레임) 넘는 간격 수. 눈에 띄는 끊김 후보. */
  longFrames: number;
  predictedRatio: number;
  error: string | null;
}

/** 탭 뒤 샘플에서 연출 시간: busy가 한 번 켜진 뒤 처음 꺼진 샘플의 시각 − 첫 샘플 시각. 한 번도 안 켜졌으면 null. */
export function showSpan(samples: { t: number; busy: boolean }[]): number | null {
  const on = samples.findIndex((s) => s.busy);
  if (on < 0) return null;
  const off = samples.findIndex((s, i) => i > on && !s.busy);
  if (off < 0) return null;
  return samples[off]!.t - samples[0]!.t;
}

/** 같은 뷰포트·사례의 ×1 줄을 기준으로 ratio를 채운다. */
export function fillShowRatios(rows: ShowResult[]): ShowResult[] {
  return rows.map((r) => {
    const base = rows.find((b) => b.viewport === r.viewport && b.caseId === r.caseId && b.rate === 1 && !b.error);
    return { ...r, ratio: base && !r.error && r.showMs > 0 ? Math.round((base.showMs / r.showMs) * 100) / 100 : null };
  });
}

const planLayoutOf = (page: Page) => page.evaluate<PlanLayout>('window.__gcLayout()');

async function waitIdle(page: Page, timeoutMs = 60_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while ((await planLayoutOf(page)).busy) {
    if (Date.now() > deadline) throw new Error(`${timeoutMs}ms 안에 연출이 안 끝남`);
    await sleep(50);
  }
}

/** 몸 상자가 연속 4번(약 240ms) 같으면 멈춘 것(frames.ts `waitStill`과 같은 규칙, 바닥 걷기는 busy가 아니라서). */
async function waitStill(page: Page, timeoutMs = 10_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let last = '';
  for (let same = 0; same < 4; ) {
    if (Date.now() > deadline) throw new Error(`${timeoutMs}ms 안에 캐릭터가 안 멈춤`);
    const now = JSON.stringify((await planLayoutOf(page)).chars);
    same = now === last ? same + 1 : 0;
    last = now;
    await sleep(60);
  }
}

async function measureShow(args: Cli, browser: Browser, v: Viewport, rate: number, screen: ScreenData, c: FrameCase): Promise<ShowResult> {
  const r: ShowResult = {
    viewport: v.name, rate, caseId: c.id, showMs: 0, ratio: null, frames: 0,
    frameMedianMs: NaN, frameP90Ms: NaN, frameMaxMs: NaN, longFrames: 0, predictedRatio: NaN, error: null,
  };
  if (!c.action) {
    r.error = '행동 없는 사례(진입·대기)는 연출 모드 밖';
    return r;
  }
  const page = await browser.newPage();
  try {
    await page.setViewport(v);
    await page.addInitScript(FRAME_PROBE);
    const url = new URL(args.url!);
    url.searchParams.set('playtest', '1');
    url.searchParams.set('screen', args.screen!);
    await page.goto(url.toString());
    for (let i = 0; !(await page.evaluate<boolean>(`typeof window.__gcLayout === 'function'`)); i++) {
      if (i > 100) throw new Error('5초 안에 window.__gcLayout 훅이 안 생김');
      await sleep(50);
    }
    const input = v.mobile ? 'touch' : 'mouse';
    await closeStartCard(page, (at) => send(page, v, at));
    await waitIdle(page);
    const opts = c.floor ? { floorPoint: { x: c.floor[0], y: c.floor[1] } } : {};
    for (const a of c.pre ?? []) {
      for (const t of planAction(screen, await planLayoutOf(page), a, input, opts).taps) {
        await send(page, v, t.at);
        await sleep(80);
        await waitIdle(page);
      }
      await waitStill(page);
    }
    const plan = planAction(screen, await planLayoutOf(page), c.action, input, opts);
    for (const t of plan.taps.slice(0, -1)) {
      await send(page, v, t.at);
      await sleep(80);
      await waitIdle(page);
    }
    await waitStill(page);
    await page.send('Emulation.setCPUThrottlingRate', { rate });
    await sleep(500);
    await page.evaluate('(window.__ptFrameIv.length = 0, window.__ptRec = true)');
    const t0 = await page.evaluate<number>('performance.now()');
    await send(page, v, plan.taps[plan.taps.length - 1]!.at);
    const samples: { t: number; busy: boolean }[] = [{ t: t0, busy: false }];
    const deadline = Date.now() + 120_000;
    for (;;) {
      const s = await page.evaluate<{ t: number; busy: boolean }>('({ t: performance.now(), busy: window.__gcLayout().busy })');
      samples.push(s);
      const span = showSpan(samples);
      if (span !== null) break;
      if (!s.busy && s.t - t0 > 2000 && !samples.some((x) => x.busy)) throw new Error('탭 뒤 2초 동안 연출이 안 시작됨');
      if (Date.now() > deadline) throw new Error('120초 안에 연출이 안 끝남');
      await sleep(50);
    }
    const intervals = await page.evaluate<number[]>('(window.__ptRec = false, window.__ptFrameIv.slice())');
    await page.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    if (page.errors.length > 0) console.warn(`${v.name} ×${rate} ${c.id}: 콘솔 에러 ${page.errors.length}개: ${page.errors[0]!.text}`);
    r.showMs = Math.round(showSpan(samples)!);
    r.frames = intervals.length;
    r.frameMedianMs = Math.round(quantile(intervals, 0.5) * 10) / 10;
    r.frameP90Ms = Math.round(quantile(intervals, 0.9) * 10) / 10;
    r.frameMaxMs = Math.round(Math.max(...intervals) * 10) / 10;
    r.longFrames = intervals.filter((ms) => ms > 2 * TICK_MS + 0.1).length;
    r.predictedRatio = Math.round(predictRatio(intervals) * 100) / 100;
  } catch (e) {
    r.error = (e as Error).message;
  } finally {
    await page.close();
  }
  return r;
}

function showReport(args: Cli, rows: ShowResult[]): string {
  const cell = (n: number) => (Number.isNaN(n) ? '-' : `${n}ms`);
  return [
    `# 연출 중 프레임 측정 (${args.screen}, #1574)`,
    '',
    `URL: ${args.url} · 한 프레임 최대 ${MAX_STEPS_PER_FRAME}틱(${Math.round(MAX_STEPS_PER_FRAME * TICK_MS * 10) / 10}ms) · 끊김 = 간격 ${Math.round(2 * TICK_MS * 10) / 10}ms 초과`,
    '',
    '| 사례 | 뷰포트 | CPU 감속 | 연출 시간 | ×1 대비 | 프레임 수 | 중앙 | p90 | 최대 | 끊김 | 루프 규칙 예상 | 오류 |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.caseId} | ${r.viewport} | ×${r.rate} | ${r.error ? '-' : (r.showMs / 1000).toFixed(2) + '초'} | ${r.ratio ?? '-'} | ${r.frames} | ${cell(r.frameMedianMs)} | ${cell(r.frameP90Ms)} | ${cell(r.frameMaxMs)} | ${r.longFrames} | ${Number.isNaN(r.predictedRatio) ? '-' : r.predictedRatio} | ${r.error ?? ''} |`),
    '',
    '- 연출 시간 = 마지막 탭부터 busy가 풀린 첫 샘플까지(50ms 샘플, ±50ms). ×1 대비 = ×1 연출 시간 ÷ 이 값(1이면 안 늘어남).',
    '- 루프 규칙 예상 = 기록한 프레임 간격을 `consumeFrame`에 넣은 게임 시간 / 벽시계. ×1 대비와 같으면 늘어난 원인이 프레임당 틱 상한이다.',
    '',
  ].join('\n');
}

async function mainShow(args: Cli, rates: number[]): Promise<void> {
  const id = args.screen!;
  const all = CASES_BY_SCREEN[id];
  if (!/^[a-z0-9_]+$/.test(id) || !all) throw new Error(`--screen ${id}: 사례 파일 없음 (있는 화면: ${Object.keys(CASES_BY_SCREEN).join(', ')})`);
  const ids = args.cases!.split(',').filter(Boolean);
  if (ids.length === 0) throw new Error('--cases <사례 ID,...>가 필요함');
  const picked = ids.map((cid) => all.find((c) => c.id === cid) ?? (() => { throw new Error(`사례 없음: ${cid}`); })());
  const screen = JSON.parse(readFileSync(`content/screens/${id}.json`, 'utf8')) as ScreenData;
  const browser = await Browser.launch({ noSandbox: args['no-sandbox'] });
  const rows: ShowResult[] = [];
  try {
    for (const c of picked) {
      for (const v of VIEWPORTS) {
        for (const rate of rates) {
          const r = await measureShow(args, browser, v, rate, screen, c);
          console.log(`${c.id} ${v.name} ×${rate}: ${r.error ?? `${r.showMs}ms, 프레임 중앙 ${r.frameMedianMs}ms p90 ${r.frameP90Ms}ms 최대 ${r.frameMaxMs}ms 끊김 ${r.longFrames}`}`);
          rows.push(r);
        }
      }
    }
  } finally {
    await browser.close();
  }
  const filled = fillShowRatios(rows);
  writeFileSync(join(args.out!, 'pace-show.json'), JSON.stringify(filled, null, 2));
  writeFileSync(join(args.out!, 'pace-show.md'), showReport(args, filled));
  console.log(`→ ${join(args.out!, 'pace-show.md')}`);
}

async function main(): Promise<void> {
  const args = parseCli();
  const rates = args.rates!.split(',').map(Number);
  mkdirSync(args.out!, { recursive: true });
  if (args.screen) return mainShow(args, rates);
  const browser = await Browser.launch({ noSandbox: args['no-sandbox'] });
  const rows: PaceResult[] = [];
  try {
    for (const v of VIEWPORTS) {
      for (const rate of rates) {
        const r = await measure(args, browser, v, rate);
        console.log(`${v.name} ×${rate}: ${r.walkedPx}px ${r.wallMs}ms → ${r.pxPerSec}px/s (게임/벽시계 ${r.ratio}, 예상 ${r.predictedRatio}), 프레임 중앙 ${r.frameMedianMs}ms`);
        rows.push(r);
      }
    }
  } finally {
    await browser.close();
  }
  writeFileSync(join(args.out!, 'pace.json'), JSON.stringify(rows, null, 2));
  writeFileSync(join(args.out!, 'pace.md'), report(args, rows));
  console.log(`→ ${join(args.out!, 'pace.md')}`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
