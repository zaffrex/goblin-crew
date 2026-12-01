// 말풍선 가림 측정 (#598, #356 C-7). `cases/<화면 ID>.ts` 사례를 화면 크기마다 실제 클릭·탭으로 돌리고, 마지막 탭부터
// 말풍선이 떠 있는 동안 50ms마다 `#bubble` DOM 상자와 화면의 핫스팟(화자 자신 제외)을 교차해 **핫스팟별 최대 가림 비율**을 적는다.
// 핫스팟마다 가장 많이 가린 순간의 스크린샷을 남긴다(가림이 0이면 말풍선이 처음 뜬 순간 한 장).
// 비율은 히트 박스 기준이라 "가림 상한"이다. 장난감(`hintAbility` 없음)은 ⚠️만, 단서 물건을 가리면 ❌.
// 게이지 띠(#611)는 `gauge` 한 줄로 센다: 칸 5개(`GAUGE_SEGS`)와 이름표 DOM 가운데 가장 많이 가린 비율. 덮으면 ⚠️(장난감과 같다).
// 칸이 터지는 순간(`gauge` 이벤트)에는 말풍선이 없다(장면은 이벤트를 하나씩 재생하고, 감소는 첫 say 앞, #285). 말풍선이 덮는 건
// 이미 줄어든 채 멈춘 칸이라 단서만큼 비싸지 않다. 그 전제는 scene.test.ts "칸이 터지는 동안 말풍선이 없다"가 지킨다.
//
// 사용: node --import ./scripts/playtest/register.mjs scripts/playtest/cover.ts --screen park_fountain --url http://localhost:4173/ --no-sandbox [--only aha] [--out <폴더>]
// 결과: <out>/report.md, <out>/<사례>-<화면 크기>.png. <out> 기본값은 `playtest-out/cover/<화면 ID>`.
// CJK 글꼴이 없으면 글자가 네모로 그려져 말풍선 폭·줄바꿈이 달라지고 가림 비율도 크게 바뀐다(#1006 리뷰: `aha-s4-suck` M1 gap
// 30% → 0%). 그래서 리포트 머리에 글꼴 유무를 적고, 없으면 "판정에 쓰지 않는다"를 붙인다(종료 코드는 그대로).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { GAUGE_SEGS } from '../../src/core/hud.ts';
import type { ScreenData } from '../../src/core/puzzle/types.ts';
import { closeStartCard } from './card.ts';
import { CASES_BY_SCREEN, type FrameCase } from './cases/index.ts';
import { Browser, sleep, type Page } from './cdp.ts';
import { INTERNAL, internalToPage, type Rect } from './coords.ts';
import { planAction, type Input, type Layout } from './plan.ts';
import { CHECKLIST_VIEWS } from './views.ts';

const { values: args } = parseArgs({
  options: {
    url: { type: 'string', default: 'https://zaffrex.github.io/goblin-crew/' },
    out: { type: 'string', default: '' },
    screen: { type: 'string', default: 'park_fountain' },
    'no-sandbox': { type: 'boolean', default: false },
    only: { type: 'string', default: '' },
  },
});

/** #330 체크리스트 4개 화면 크기(ui-detail-checklist.md 1절, `views.ts`). 휴대폰은 탭. */
const VIEWPORTS = Object.values(CHECKLIST_VIEWS).map((v) => ({ ...v, input: (v.mobile ? 'touch' : 'mouse') as Input }));
type Viewport = (typeof VIEWPORTS)[number];

const SCREEN_ID = args.screen!;
const CASES: readonly FrameCase[] = (CASES_BY_SCREEN[SCREEN_ID] ?? []).filter((c) => c.action && c.id.includes(args.only!));
if (!/^[a-z0-9_]+$/.test(SCREEN_ID) || CASES.length === 0) throw new Error(`--screen ${SCREEN_ID}: 사례가 없음`);
const screen = JSON.parse(readFileSync(`content/screens/${SCREEN_ID}.json`, 'utf8')) as ScreenData;
/** ⚠️로만 치는 것: 장난감(`hintAbility` 없음)과 게이지 띠(#611). */
const TOYS = new Set([...Object.entries(screen.hotspots).filter(([, h]) => !h.hintAbility).map(([id]) => id), 'gauge']);

const layoutOf = (page: Page) => page.evaluate<Layout>('window.__gcLayout()');
/** 그림 속 단서 상자(형식 19절, #1093 C7). 핫스팟 상자 비율로는 몇 %인 작은 단서(낀 동전)를 따로 잰다. 훅이 없는 옛 빌드는 빈 목록. */
const pictureKeepsOf = (page: Page) =>
  page.evaluate<{ key: string; ids: string[]; box: Rect }[]>('typeof window.__gcPictureKeeps === "function" ? window.__gcPictureKeeps() : []');
const canvasRect = (page: Page) =>
  page.evaluate<Rect>(`(() => { const b = document.querySelector('#game').getBoundingClientRect(); return { left: b.left, top: b.top, width: b.width, height: b.height }; })()`);
const bubbleState = (page: Page) =>
  page.evaluate<{ text: string; speaker: string; rect: Rect; gaugeTag: Rect | null } | null>(`(() => {
    const b = document.querySelector('#bubble');
    if (!b || b.hidden || !b.textContent) return null;
    const r = b.getBoundingClientRect();
    const g = document.querySelector('.hudtag[data-id="gauge"]');
    const gr = g && !g.hidden ? g.getBoundingClientRect() : null;
    return { text: b.textContent, speaker: b.dataset.speaker || '', rect: { left: r.left, top: r.top, width: r.width, height: r.height },
      gaugeTag: gr && gr.width > 0 ? { left: gr.left, top: gr.top, width: gr.width, height: gr.height } : null };
  })()`);

/**
 * 말풍선 글꼴로 「あ」를 그린 픽셀이 어떤 글꼴에도 없을 글자(U+10FFFD, 네모)와 같으면 CJK 글꼴이 없는 것.
 * 화면 크기와 상관없는 브라우저 성질이라 한 번만 잰다.
 */
const hasCjkFont = (page: Page) =>
  page.evaluate<boolean>(`(() => {
    const font = getComputedStyle(document.querySelector('#bubble') || document.body).fontFamily;
    const draw = (t) => { const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d');
      x.font = '32px ' + font; x.textBaseline = 'top'; x.fillText(t, 2, 2); return x.getImageData(0, 0, 40, 40).data.join(','); };
    return draw('\u3042') !== draw('\u{10FFFD}');
  })()`);

async function waitBusy(page: Page, busy: boolean, timeoutMs = 60_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while ((await layoutOf(page)).busy !== busy) {
    if (Date.now() > deadline) throw new Error(`${timeoutMs}ms 안에 busy=${busy}가 되지 않음`);
    await sleep(50);
  }
}

function covered(b: Rect, k: Rect): number {
  const w = Math.min(b.left + b.width, k.left + k.width) - Math.max(b.left, k.left);
  const h = Math.min(b.top + b.height, k.top + k.height) - Math.max(b.top, k.top);
  return w <= 0 || h <= 0 ? 0 : (w * h) / (k.width * k.height);
}

/** 물건마다 `<물건>:keep` 한 줄. 같은 물건 상자가 여럿이면 가장 많이 덮인 것. */
function keepRatios(keeps: readonly { key: string; box: Rect }[], ratio: (box: Rect) => number): Array<[string, number]> {
  const out = new Map<string, number>();
  for (const k of keeps) out.set(`${k.key}:keep`, Math.max(out.get(`${k.key}:keep`) ?? 0, ratio(k.box)));
  return [...out];
}

interface Result {
  texts: string[];
  /** 핫스팟별 최대 가림 비율과 그때 스크린샷 파일. */
  worst: Record<string, { ratio: number; file: string }>;
  error: string | null;
  /** 이 페이지에 CJK 글꼴이 있는지(`hasCjkFont`). 카드 전에 실패하면 null. */
  cjk: boolean | null;
}

async function runCase(browser: Browser, c: FrameCase, vp: Viewport, outDir: string): Promise<Result> {
  const r: Result = { texts: [], worst: {}, error: null, cjk: null };
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: vp.width, height: vp.height, dpr: vp.dpr, mobile: vp.input === 'touch' });
    const u = new URL(args.url!);
    u.searchParams.set('playtest', '1');
    u.searchParams.set('screen', SCREEN_ID);
    await page.goto(u.href);
    for (let i = 0; !(await page.evaluate<boolean>(`typeof window.__gcLayout === 'function'`)); i++) {
      if (i > 100) throw new Error('5초 안에 window.__gcLayout 훅이 생기지 않음');
      await sleep(50);
    }
    const send = async (at: { x: number; y: number }) => {
      const p = internalToPage(at, await canvasRect(page));
      if (vp.input === 'touch') await page.tap(p);
      else await page.click(p);
    };
    await closeStartCard(page, send);
    r.cjk = await hasCjkFont(page);
    await waitBusy(page, false);
    const opts = c.floor ? { floorPoint: { x: c.floor[0], y: c.floor[1] } } : {};
    for (const a of c.pre ?? []) {
      for (const t of planAction(screen, await layoutOf(page), a, vp.input, opts).taps) {
        await send(t.at);
        await sleep(80);
        await waitBusy(page, false);
      }
      await sleep(600);
    }
    const plan = planAction(screen, await layoutOf(page), c.action!, vp.input, opts);
    for (const t of plan.taps.slice(0, -1)) {
      await send(t.at);
      await sleep(80);
      await waitBusy(page, false);
    }
    await send(plan.taps[plan.taps.length - 1]!.at);
    const t0 = Date.now();
    let idleAt: number | null = null;
    let first = true;
    while (Date.now() - t0 < 20_000) {
      const [layout, rect, b, keeps] = [await layoutOf(page), await canvasRect(page), await bubbleState(page), await pictureKeepsOf(page)];
      if (!layout.busy && idleAt === null && Date.now() - t0 > 200) idleAt = Date.now();
      if (idleAt !== null && !b && Date.now() - idleAt > 500) break;
      if (b) {
        if (!r.texts.includes(b.text)) r.texts.push(b.text);
        const scale = rect.width / INTERNAL.width;
        const toPage = (box: Rect): Rect => {
          const tl = internalToPage({ x: box.left, y: box.top }, rect);
          return { left: tl.x, top: tl.y, width: box.width * scale, height: box.height * scale };
        };
        const gauge = Math.max(0, ...GAUGE_SEGS.map((s) => covered(b.rect, toPage(s))), b.gaugeTag ? covered(b.rect, b.gaugeTag) : 0);
        const targets: Array<[string, number]> = [
          ...Object.entries(layout.hotspots).filter(([id]) => id !== b.speaker).map(([id, box]): [string, number] => [id, covered(b.rect, toPage(box))]),
          ['gauge', gauge],
          // 단서 무게라 TOYS에 없다 → 덮으면 ❌. 같은 물건 상자가 여럿이면 가장 많이 덮인 것.
          ...keepRatios(keeps.filter((k) => !k.ids.includes(b.speaker)), (box) => covered(b.rect, toPage(box))),
        ];
        for (const [id, ratio] of targets) {
          const prev = r.worst[id]?.ratio ?? 0;
          if (ratio > prev + 0.005 || (first && !r.worst[id])) {
            const file = `${c.id}-${vp.name}${ratio > 0 ? `-${id}` : ''}.png`;
            if (ratio > prev + 0.005 || first) await page.screenshot(join(outDir, file));
            r.worst[id] = { ratio, file };
          }
        }
        first = false;
      }
      await sleep(50);
    }
  } catch (e) {
    r.error = (e as Error).message;
  } finally {
    await page.close();
  }
  return r;
}

async function main(): Promise<number> {
  const outDir = args.out || join('playtest-out', 'cover', SCREEN_ID);
  mkdirSync(outDir, { recursive: true });
  const browser = await Browser.launch({ noSandbox: args['no-sandbox'] });
  const L = [`# 말풍선 가림 \`${SCREEN_ID}\` (${new Date().toISOString()})`, '', `- URL: ${args.url}`, '- 핫스팟별 최대 가림 비율(히트 박스 기준, 화자 제외). `<물건>:keep`은 그림 속 단서 상자(형식 19절). 단서 물건 > 0 → ❌, 장난감·`gauge`(게이지 칸·이름표) > 0 → ⚠️', '', `| 사례 | ${VIEWPORTS.map((v) => v.name).join(' | ')} |`, `|---|${VIEWPORTS.map(() => '---').join('|')}|`];
  let failed = false;
  let cjk: boolean | null = null;
  try {
    for (const c of CASES) {
      const cells: string[] = [];
      for (const vp of VIEWPORTS) {
        const r = await runCase(browser, c, vp, outDir);
        cjk ??= r.cjk;
        if (r.error) {
          failed = true;
          cells.push(`❗ ${r.error}`);
          continue;
        }
        const hits = Object.entries(r.worst).filter(([, w]) => w.ratio > 0).sort((a, b) => b[1].ratio - a[1].ratio);
        const bad = hits.some(([id]) => !TOYS.has(id));
        const mark = bad ? '❌' : hits.length ? '⚠️' : '✅';
        cells.push(`${mark} ${hits.map(([id, w]) => `${id} ${Math.round(w.ratio * 100)}%`).join(', ') || '-'}`);
      }
      L.push(`| ${c.id} | ${cells.join(' | ')} |`);
      console.log(L[L.length - 1]);
    }
  } finally {
    await browser.close();
  }
  const fontLine =
    cjk === null ? '- CJK 글꼴: 확인 못 함(모든 사례가 카드 전에 실패)'
    : cjk ? '- CJK 글꼴: 있음'
    : '- CJK 글꼴: **없음**. 글자가 네모로 그려져 말풍선 크기가 달라요. 이 표의 비율은 판정에 쓰지 않아요(`fonts-noto-cjk`를 깔고 다시 재요)';
  L.splice(3, 0, fontLine);
  if (cjk === false) console.warn(fontLine);
  writeFileSync(join(outDir, 'report.md'), L.join('\n') + '\n');
  return failed ? 1 : 0;
}

process.exitCode = await main();
