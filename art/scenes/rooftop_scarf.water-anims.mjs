// 스테이지 4 `rooftop_scarf` 물건 시트 2/2-a: 물 고리 anim 9개(대야 7 · 관 2) (#1584, 설계 docs/design/screens/rooftop_scarf.md 3-2·4-1·4-3·6-2절).
//
// 손으로 새로 그린 칸은 0이다. 전부 S4(공 빠짐 + 첫 물줄기)·S5(물 찬 대야)·빈 대야·관 그림을 자리·색·1px만 바꿔 다시 찍는다(설계 6-2 "0칸" 줄).
// 형식 4-2절: 상태를 바꾸는 anim은 첫 칸 = 출발 모습, 마지막 칸 = 도착 멈춘 모습이다. 1px 흔들림 anim은 마지막 칸 = 지금 멈춘 모습.
//
// 화면 JSON과 한 줄 다른 곳: R2 `pipe_spill_fill`에 `basin.fill`(with)을 더한다.
//   대야에 자기 anim이 없으면 보이는 플래그가 첫 anim(プピ 쥐어짜기) 끝에 바뀌어서, 관 공이 아직 낀 채 (그때) `fx rattle` 30틱 동안 대야가 먼저 물 찬 모습이었다
//   (실측: 쥐어짜기 끝 t61 → `pipe.pop_fill` t91). `basin.fill`이 `pipe.pop_fill`과 같은 틱에 시작해서 공 하나가 관 → 대야로 이어진다.
// T7(대야가 아직 위에 있을 때 관을 울림) 뒤 바닥 웅덩이 + 공은 `pipe` 멈춘 모습 줄이 그린다(결정 525029e6 "나중에 떨어진 대야에 깔려 안 보인다").
//   `basin_drop_fill`에서 관은 자기 anim이 없어 쿵 끝에 웅덩이를 지우고, 같은 틱에 `basin.drop_fill`이 웅덩이 + 공을 깔고 떨어지기 시작한다.
//
// 미리보기·검사: node docs/design/screens/rooftop_scarf-water-anims-preview.mjs

import { C } from '../lib/pixel.mjs';
import { W, H } from './rooftop_scarf.mjs';
import {
  BASIN_TOP, BASIN_LANDED, PIPE_X, basinEmpty, basinWith, pipeStuck, pipeOpen, pipePop, floorPuddle, floorSpill, ballAt, FLOOR_BALL_AT, stream,
} from './rooftop_scarf.water.mjs';

const full = (make) => (img) => img.blit(make(W, H), 0, 0);
const at = (dx, dy, [x, y] = BASIN_TOP) => [x + dx, y + dy];
const FALL = BASIN_LANDED[1] - BASIN_TOP[1]; // 88

// ───────────── 떨어짐 (R1 `basin.drop`, T7 뒤 `basin.drop_fill`) ─────────────
/**
 * 곧게 떨어지는 길(설계 6-3 6번 "엎지 않고 똑바로"): 가장자리에서 미끄러지는 2px → 가속 → 바닥에 닿아 1px 더 눌림 → 제자리.
 * 칸 사이 21px 안이라 `MOTION_ALLOW`가 필요 없다(G3). 처음 두 칸은 탱크 위 접촉 그늘을 지운 빈 대야다(이미 떠남).
 */
export const DROP_DY = [2, 9, 26, 47, 68, FALL + 1, FALL];
export const DROP_MS = [50, 50, 50, 50, 50, 50, 150];
/** 낙하선(외곽선 없음, 연출): 대야 위 2px 띄우고 세로 6px 두 줄. 빨라진 칸(dy ≥ 26)에만. dusk(Y87)는 뒤 탱크 옆 lav(131)·lint·cotton·yelL·white(178~249)와 44 차 이상. */
function fallLines(img, [x, y]) {
  for (const lx of [x + 5, x + 16]) for (let ly = y - 8; ly < y - 2; ly++) img.set(lx, ly, C.dusk);
}
/** 착지 먼지(외곽선 없음): 바닥 양옆 white 2점씩. 뒤 바닥 lint(Y178)와 71 차. */
function landPuffs(img, [x, y]) {
  const fy = y + 9;
  for (const [dx, dy] of [[-3, 0], [-5, -1], [24, 0], [26, -1]]) img.set(x + dx, fy + dy, C.white);
}
/** 착지 물보라(웅덩이 위로 떨어질 때, 외곽선 없음): 웅덩이 물이 양옆으로 튐. aqua(Y233)·white. */
function landSplash(img, [x, y]) {
  const fy = y + 9;
  for (const [dx, dy, c] of [[-3, -1, C.aqua], [-5, -3, C.white], [-2, -4, C.aqua], [24, -1, C.aqua], [26, -3, C.white], [23, -4, C.aqua]]) img.set(x + dx, fy + dy, c);
}

/** 떨어지는 칸 하나. under = 대야보다 먼저 깔 그림(바닥 웅덩이 + 공). */
function dropCell(dy, { under = null, splash = false } = {}) {
  return (img) => {
    if (under) under(img);
    const p = at(0, dy);
    img.blit(basinEmpty(W, H, p), 0, 0);
    if (dy >= 26 && dy < FALL) fallLines(img, p);
    if (dy === FALL + 1) (splash ? landSplash : landPuffs)(img, at(0, FALL));
  };
}

/** 대야 입구에 물이 한 줄만 고인 칸(똑, 똑 → S5 사이, 설계 4-3 "시간이 흐른 것처럼", 0칸). 입구 안 아래 줄만 aqua. */
function basinTrickle(img) {
  img.blit(basinEmpty(W, H, BASIN_LANDED), 0, 0);
  const [x, y] = BASIN_LANDED;
  for (let i = 1; i < 21; i++) img.set(x + i, y + 2, C.aqua);
}

// ───────────── 관 공 빠짐 (R2 `pipe.pop_fill` · T7 `pipe.pop_spill`) ─────────────
/**
 * 빠짐 전 관 떨림(설계 8-1 M3 ①, 묶음 1 R2 × 두 번): 막힌 관을 ±2px 옮겨 찍은 4칸 200ms.
 * 전에는 화면 JSON의 공용 `fx rattle`(2·2·1·1px 0.4초, 엔진이 따로 돌림)이었다. 묶음 1 두 회차 다 R2 "왜" 줄에 떨림이 안 나와서(M3),
 * 떨림을 빠짐 anim 첫 4칸으로 붙여 "떨림 → 바로 공이 빠짐"을 한 줄로 잇는다. 스테이지 5 우체통(`RATTLE_DX`, 결정 3b6235be)과 같은 폭·칸 수다.
 * 손그림 0칸(막힌 관을 ±2 옮겨 찍은 두 장, R1 장부 +2). 관 그림 전체(엘보·와셔 포함)를 옮기는 건 fx `rattle`이 하던 것과 같다.
 */
export const PIPE_RATTLE_DX = [2, -2, 2, -2];
const RATTLE_MS = PIPE_RATTLE_DX.map(() => 50);
const RATTLE = PIPE_RATTLE_DX.map((dx) => (img) => img.blit(pipeStuck(W, H), dx, 0));
const S4 = full(pipePop);
const open = full(pipeOpen);
/** 대야 테(y 214)까지 꽂히는 물줄기(R2). thin = 끝물. */
const pourInto = (thin = false) => (img) => { open(img); stream(img, BASIN_LANDED[1] + 1, { thin }); };
/** 바닥까지 쏟아지는 물줄기(T7). ballY = 떨어지는 공 위 줄(null이면 공 없음), puddle = 웅덩이 있음. */
const pourFloor = ({ ballY = null, puddle = false, thin = false, splash = false } = {}) => (img) => {
  open(img);
  if (puddle) floorPuddle(img);
  stream(img, puddle ? 220 : 222, { thin });
  if (ballY !== null) img.blit(ballAt(W, H, [FLOOR_BALL_AT[0], ballY]), 0, 0);
  if (splash) for (const [x, y, c] of [[PIPE_X - 7, 218, C.aqua], [PIPE_X - 9, 216, C.white], [PIPE_X + 8, 218, C.aqua], [PIPE_X + 10, 215, C.white]]) img.set(x, y, c);
};

/** T7 뒤 관 멈춘 모습(웅덩이 + 공) 반복: 관 끝 물방울이 웅덩이로 똑. prop `wet`은 그린 칸 상자 아래(웅덩이 밑)에 붙어서 대신 칸으로 그린다. */
const drip = (y) => (img) => { open(img); floorSpill(img); if (y !== null) for (const dy of [0, 1]) img.set(PIPE_X, y + dy, C.aqua); };
export const PIPE_SPILL_STILL = drip(null);
export const PIPE_SPILL_LOOP = { ms: [900, 80, 80], frames: [drip(null), drip(207), drip(213)] };

/** 대야 둥둥(멈춘 모습 반복과 같은 그림) 짧게. */
const basinAt = (opts, p = BASIN_LANDED) => full((w, h) => basinWith(w, h, p, opts));

export const WATER_ANIMS = {
  // R1: ズッシー 쿵 → 탱크 흔들림 → 대야가 곧게 떨어져 관 밑에 딱(설계 3-2 R1 "착지 1px"). 450ms.
  'basin.drop': { ms: DROP_MS, frames: DROP_DY.map((dy) => dropCell(dy)) },
  // T7 뒤 쿵(관이 이미 열림): 바닥 웅덩이 + 공을 깔고 떨어져 덮고(물보라), 관 끝 똑똑을 받아 한 줄 → S5(설계 4-3, 공은 대야 밑이라 안 보임). 900ms.
  'basin.drop_fill': {
    ms: [...DROP_MS.slice(0, -1), 200, 200, 150],
    frames: [
      ...DROP_DY.slice(0, -1).map((dy) => dropCell(dy, { under: dy < FALL ? floorSpill : null, splash: true })),
      dropCell(FALL),
      basinTrickle,
      basinAt({ full: true }),
    ],
  },
  // R2 짝(with): 관 S4 동안 빈 대야 → 공 퐁당(빈 입구 + 물방울) → 물이 차며 공이 뜸 → 둥 떠오름(멈춘 모습 반복 위 칸). 600ms = pop_fill과 같은 길이.
  // 앞 200ms 빈 대야는 관 떨림 4칸과 맞춘 자리다(설계 8-1 "그림 넣는 조건", 결정 680c27fe `with`).
  'basin.fill': {
    ms: [...RATTLE_MS, 150, 150, 150, 150],
    frames: [...RATTLE_MS.map(() => basinAt({ full: false })), basinAt({ full: false }), basinAt({ full: false, ball: true, plop: true }), basinAt({ ball: true }), basinAt({ ball: true, bob: 1 })],
  },
  // ズッシー × 바닥 빈 대야: 1px 튐(찌그러짐 막기, 설계 4-1). 250ms.
  'basin.bounce': { ms: [80, 80, 90], frames: [basinAt({ full: false }, at(0, -1, BASIN_LANDED)), basinAt({ full: false }), basinAt({ full: false })] },
  // ノビー × 탱크 위 대야(T8): 장대가 테를 걸어 왼쪽으로 1px 끌다 덜컹 제자리. 접촉 그늘은 끌린 칸에서도 그대로(탱크 위). 350ms.
  'basin.tug': {
    ms: [120, 100, 130],
    frames: [full((w, h) => basinEmpty(w, h, BASIN_TOP)), full((w, h) => basinEmpty(w, h, at(-1, 0))), full((w, h) => basinEmpty(w, h, BASIN_TOP))],
  },
  // ズッシー × 물 찬 대야: 물이 출렁(물방울 둘이 테 위로, 공이 있으면 공도 1px 까딱). 330ms. 끝 칸 = 멈춘 모습.
  'basin.slosh': {
    ms: [110, 110, 110],
    frames: [slosh(false, 0), slosh(false, 1), basinAt({ full: true })],
    variants: [{ when: { flags: { 'ball.in_basin': true } }, ms: [110, 110, 110], frames: [slosh(true, 0), slosh(true, 1), basinAt({ ball: true })] }],
  },
  // プピ × 물 찬 대야: 잔물결(반짝 2px이 오른쪽으로 옮겨 갔다 돌아옴, 공 있으면 1px 둥). 300ms.
  'basin.ripple': {
    ms: [100, 100, 100],
    frames: [ripple(false, 4), ripple(false, 9), basinAt({ full: true })],
    variants: [{ when: { flags: { 'ball.in_basin': true } }, ms: [100, 100, 100], frames: [ripple(true, 4), ripple(true, 9), basinAt({ ball: true })] }],
  },
  // R2: プピ 울림 → 관 떨림 ±2px 4칸 → S4(물이 공을 밀어냄) → 대야 테까지 물줄기 → 끝물 → 열림(prop wet 똑똑). 800ms.
  'pipe.pop_fill': { ms: [...RATTLE_MS, 150, 150, 150, 150], frames: [...RATTLE, S4, pourInto(), pourInto(true), open] },
  // T7: 관 떨림 ±2px 4칸 → S4 → 공이 물줄기와 같이 떨어짐 → 바닥 웅덩이에 철퍼덕(물보라) → 끝물 → 웅덩이 + 공 멈춘 모습. 800ms.
  'pipe.pop_spill': {
    ms: [...RATTLE_MS, 150, 100, 150, 100, 100],
    frames: [...RATTLE, S4, pourFloor({ ballY: 212 }), pourFloor({ ballY: FLOOR_BALL_AT[1], puddle: true, splash: true }), pourFloor({ ballY: FLOOR_BALL_AT[1], puddle: true, thin: true }), PIPE_SPILL_STILL],
  },
};

/** 출렁: 물 위 반짝을 반대쪽으로 옮기고, 테 위로 aqua·white 물방울 둘. step 1은 반대쪽. */
function slosh(ball, step) {
  return full((w, h) => {
    const img = basinWith(w, h, BASIN_LANDED, { ball, bob: ball ? step : 0 });
    const [x, y] = BASIN_LANDED;
    const side = step === 0 ? [[x + 3, y - 2, C.aqua], [x + 5, y - 4, C.white]] : [[x + 18, y - 2, C.aqua], [x + 16, y - 4, C.white]];
    for (const [px, py, c] of side) img.set(px, py, c);
    return img;
  });
}

/** 잔물결: 반짝 white 2px(멈춘 모습은 x+4·5)을 sx로 옮긴다. 공이 있으면 첫 칸만 1px 뜬다. */
function ripple(ball, sx) {
  return full((w, h) => {
    const img = basinWith(w, h, BASIN_LANDED, { ball, bob: ball && sx === 4 ? 1 : 0 });
    const [x, y] = BASIN_LANDED;
    img.set(x + 4, y + 1, C.aqua); img.set(x + 5, y + 1, C.aqua);
    for (const dx of [sx, sx + 1]) if (img.get(x + dx, y + 1) === C.aqua) img.set(x + dx, y + 1, C.white);
    return img;
  });
}

