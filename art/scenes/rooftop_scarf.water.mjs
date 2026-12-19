// 스테이지 4 `rooftop_scarf` 물 고리 물건: 관(+공)·대야 멈춘 모습과 새 칸 S4·S5 (#1584, 설계 docs/design/screens/rooftop_scarf.md 6-1절).
//
// 새 칸 둘(설계 6-1 상한 7 안):
//   S4 = 공 빠짐 + 첫 물줄기 한 칸. R2(대야가 밑에 있을 때 プピ가 관을 울림)와 T7(대야가 아직 탱크 위)이 같이 쓴다.
//        관 끝에서 물이 쏴 나오며 공을 밀어낸 순간이다. 공은 관 끝 아래로 4px 빠져 있고, 그 사이를 물줄기가 메운다(물이 공을 민다 = 원인이 그림).
//   S5 = 물 찬 대야. R2 결과, R4 대상, `basin_drop_fill`. 빈 대야와 몸은 같고 **입구 색만** 다르다: 빈 대야는 어두운 구멍(tealD), 찬 대야는 밝은 물(aqua).
//        1배·흑백에서도 "비었다 → 찼다"가 명도 180 차로 갈린다.
// 0칸(새로 그리지 않음): 관 막힘·열림, 빈 대야는 멈춘 모습(장면 몫, 칸에 안 셈). 대야에 뜬 공(`ball.in_basin`, 결정 525029e6)은 S5 위에 공을 합성하고,
//   둥둥은 그 공을 1px 올린 같은 그림이다. 공이 떨어지는 길은 공 그림을 길 위에 찍는다. 관 끝 똑똑은 `prop: 'wet'`(엔진).
//
// 자리 숫자는 구도 시안(docs/design/screens/rooftop_scarf-bg-sketch.mjs)과 같다. 화면 JSON이 생기면 그쪽이 진실이다.
// 색: 관은 쇠 회색(lav 몸 + lint 왼쪽 빛, 관 끝 테 dusk), 공은 노랑(빨강은 스카프 하나만, #1589 Q9), 대야는 teal 플라스틱(왼쪽 tealM 빛, 오른쪽 tealD 그늘).
// 만질 수 있는 물건이라 바깥 1px ink 외곽선(ADR-0007 3-1)은 outlined()가 두른다. 물줄기·물방울은 연출이라 외곽선이 없다.
//
// 아직 빌드(art/build.mjs)에 넣지 않는다: 화면 JSON과 물건 시트가 같이 들어가는 PR에서 붙인다(배포 번들 밖).
// 미리보기·검사: node docs/design/screens/rooftop_scarf-water-preview.mjs

import { C, EMPTY, Image } from '../lib/pixel.mjs';
import { stamp, outlined } from '../lib/texture.mjs';
import { TANK } from './rooftop_scarf.mjs';

/** 관 세로 줄 가운데 x(관 폭 5: x 232~236). 탱크 왼쪽 옆구리에 바로 붙는다. */
export const PIPE_X = 234;
/** 관 끝 테 아래 y(테는 y 204~205). 막힌 공은 그 바로 밑으로 반쯤 삐져나와 있다. */
export const PIPE_END = 206;
/** 관이 탱크에서 나오는 y(가로 이음 5줄). */
const PIPE_TOP = 166;
/** 대야 상자 [x, y, w, h](외곽선 뺀 그림). 탱크 위 왼쪽 가장자리에 똑바로 걸침(걸친 폭 9/22, 시안 E). */
export const BASIN_TOP = [223, 126, 22, 10];
/** 떨어진 뒤 자리: 관 끝 바로 밑 바닥. 대야 가운데 x 234 = 관 x(곧게 떨어짐). */
export const BASIN_LANDED = [223, 214, 22, 10];

// ───────────── 공 ─────────────
/**
 * 관에 낀 공 6×5(외곽선 뺀). 노랑 몸 + 가운데 세로 pur 띠 2px + 왼쪽 위 yelL 빛 + white 반짝 1점.
 * 반짝은 Mia 묶음 1(#1673) 두 회차 다 공을 공으로 못 읽어서 더했다(1-1 「黄色い光・しずく」, 1-2 공 없이 「パイプからポタポタ」, #1584 8-1절 X3).
 * 그때 더한 ink 솔기(S자)로도 묶음 3 두 회차 다 「黄色いもの」였고, 바닥 웅덩이에서는 솔기가 눈처럼 보여 "병아리"로 읽혔다(F8-a).
 * 그래서 솔기를 빼고 두 색 띠 공(장난감 고무공)으로 다시 칠한다(#1584 묶음 3 고침 ⑤, 새 칸 0: 같은 공 그림을 다시 칠함).
 * 물방울·불빛은 두 색이 아니니 띠가 "공" 표지다. 띠 색 pur(Y116)는 yel(Y208)과 92 차라 흑백 1배에서도 갈린다.
 * 빨강 계열은 안 쓴다(빨강은 스카프 하나, #1589 Q9). teal·aqua는 물 색이라 안 쓴다.
 * 맨 윗줄은 관 끝 테가 문다(pipeRim). 띠는 다섯 줄 다라 막힌 모습(아래 두 줄 1px 기울임)에서도 보인다.
 */
const BALL_ROWS = ['.rRRr.', 'rWRRrr', 'rLRRrr', 'rrRRrr', '.rRRr.'];
const BALL_KEY = { r: C.yel, L: C.yelL, W: C.white, R: C.pur };
/** 공 줄의 한 칸이 공 그림인지('.'·줄 밖은 아님). */
const isBall = (ch) => ch !== undefined && ch !== '.';
/**
 * 막힌 공만 1px 비스듬히(#1584 8-1절 M3 ②, Q14): 아래 두 줄을 오른쪽으로 1px. 관 입구에 비뚜름히 끼어 "막혔다"로 읽히게 한다.
 * 관 끝 테(x 231~237)는 위 두 줄 자리라 겹치지 않는다. 빠진 뒤(S4·대야·웅덩이)는 똑바른 공이다.
 */
const BALL_STUCK_ROWS = BALL_ROWS.map((r, i) => (i >= 3 ? `.${r.slice(0, -1)}` : r));
export const BALL = { w: 6, h: 5 };
function ballRaw(img, x, y, rows = BALL_ROWS) {
  stamp(img, x, y, rows, BALL_KEY);
}

// ───────────── 관 ─────────────
/** 엘보가 탱크 옆벽 안으로 들어가는 길이(px)와 와셔 테 x. 와셔 테는 탱크 면 위(배경 앞)에 물건으로 그린다. */
export const PIPE_INTO_TANK = 6;
const FLANGE_X = TANK[0] + PIPE_INTO_TANK;
/**
 * 관 몸(외곽선 전): 탱크 옆벽에서 나오는 엘보(가로 이음 + 와셔 테) + 세로 관 + 끝 테.
 * 옛 가로 이음은 x 232~235라 세로 관 폭 안에 숨어 길이가 0이었다. 1배 흑백에서 관이 탱크와 안 이어진 "옆 장대"로 읽혀서
 * (#1584 이름 맞히기 5번) 이음을 탱크 옆벽 안 6px까지 끌어 넣고, 탱크 면에 세로 7px 와셔 테를 단다. 꺾이는 바깥 모서리 1px은 비워 둥글게.
 */
function pipeRaw(img) {
  img.rect(PIPE_X - 2, PIPE_TOP, FLANGE_X - (PIPE_X - 2), 5, C.lav); // 가로 이음(탱크 안 와셔까지)
  img.rect(PIPE_X - 1, PIPE_TOP, FLANGE_X - (PIPE_X - 1), 1, C.lint); // 윗면 빛
  img.rect(PIPE_X + 3, PIPE_TOP + 4, FLANGE_X - (PIPE_X + 3), 1, C.dusk); // 이음 밑 그늘
  img.rect(PIPE_X - 2, PIPE_TOP + 1, 5, PIPE_END - PIPE_TOP - 1, C.lav); // 세로 관
  img.rect(PIPE_X - 2, PIPE_TOP + 1, 1, PIPE_END - PIPE_TOP - 1, C.lint); // 왼쪽 빛
  img.rect(PIPE_X + 2, PIPE_TOP + 5, 1, PIPE_END - PIPE_TOP - 5, C.dusk); // 오른쪽 그늘
  img.rect(FLANGE_X, PIPE_TOP - 1, 2, 7, C.dusk); // 와셔 테(탱크 면 위)
  img.rect(FLANGE_X, PIPE_TOP - 1, 1, 7, C.lav);
  img.set(FLANGE_X, PIPE_TOP - 1, C.lint); // 테 왼쪽 위 빛
}
function pipeRim(img) {
  img.rect(PIPE_X - 3, PIPE_END - 2, 7, 2, C.dusk); // 관 끝 테(공 윗줄을 문다)
  img.set(PIPE_X - 3, PIPE_END - 2, C.lav); // 테 왼쪽 위 빛 1px
}

/**
 * 막힌 공 둘레에 배어 나온 물 자국(#1584 8-1절 X5, Luna (ㄱ)): 관 끝 테와 공 사이 이음매 바로 밖에 물 3점.
 * 노리는 읽기는 "관 안에 물이 차 있는데 공이 막고 있다"까지다. "울려서 뺀다"는 말하지 않는다.
 * 떨어지는 방울은 그리지 않는다: 그리면 Mia 1-1 「しずく」 읽기를 키운다. 그래서 세 점 다 테·공 외곽선(ink)에 붙어 있다.
 * 자리: 오른쪽은 테 외곽선 밑 · 공 외곽선 옆 오목한 구석(공이 1px 기울어 생긴 틈)에 aqua 위 + teal 아래 두 점(물줄기 S4와 같은 두 색),
 * 왼쪽은 테·공 외곽선이 만나는 줄 바깥에 teal 한 점. S4 튀는 물방울(x 229)과 같은 자리라 "배어 나던 물이 쏴" 로 이어진다.
 * 외곽선 안(공 몸 yel 옆)에 두지 않는다: aqua(Y233)와 yel(Y208)은 25 차라 녹는다. 뒤 바닥 lint(Y178)와 teal 92·aqua 55 차.
 * 떨림 칸(pipeStuckAt)이 이 그림을 그대로 옮긴다.
 */
export const PIPE_SEEP = [
  [PIPE_X + 4, PIPE_END, C.aqua], // 오른쪽 구석(테 외곽선 밑, 공 외곽선 옆) 빛
  [PIPE_X + 4, PIPE_END + 1, C.teal], // 그 밑 물 몸(공 외곽선에 붙음)
  [PIPE_X - 5, PIPE_END, C.teal], // 왼쪽 이음매 바깥(공 외곽선에 붙음)
];

/** 관 막힘(멈춘 모습, 0칸): 공이 관 끝 밖으로 반쯤 삐져나옴. 테를 공 뒤에 그려 공 윗줄을 문다. 공 둘레에 물 자국 3점(X5). 화면 크기 그림. */
export function pipeStuck(w, h) {
  const t = new Image(w, h);
  pipeRaw(t);
  ballRaw(t, PIPE_X - 3, PIPE_END - 1, BALL_STUCK_ROWS);
  pipeRim(t);
  const out = outlined(t);
  for (const [x, y, c] of PIPE_SEEP) out.set(x, y, c);
  return out;
}

/**
 * 관 떨림 칸 dx(#1584 8-1절 M3 ①): 공용 `fx rattle`(한 박자) 대신 막힌 관을 ±2px로 4칸 50ms씩 = 200ms, 빠짐(S4) 바로 앞.
 * 스테이지 5 우체통 `RATTLE_DX`(결정 3b6235be)와 같은 폭·같은 박자라 "울려서 떨린다"가 두 판에서 같은 그림 말이다.
 * 그림은 ±2 두 장(빌드가 같은 그림을 합침), 손으로 새로 그린 칸 0.
 */
export const PIPE_RATTLE_DX = [2, -2, 2, -2];
export const PIPE_RATTLE_MS = PIPE_RATTLE_DX.map(() => 50);
/** 떨리는 막힌 관(공 포함) 화면 크기 그림. */
export function pipeStuckAt(w, h, dx) {
  const t = new Image(w, h);
  t.blit(pipeStuck(w, h), dx, 0);
  return t;
}

/** 관 열림(멈춘 모습, 0칸): 공 없음. 관 끝 똑똑은 이 모습 줄의 `prop: 'wet'`(엔진)이 얹는다. */
export function pipeOpen(w, h) {
  const t = new Image(w, h);
  pipeRaw(t);
  pipeRim(t);
  return outlined(t);
}

/** S4가 공을 관 끝에서 몇 px 아래에 두나. 3이면 관 끝 테와 공 사이 물줄기가 2px라 1배에서 안 보여서 4. */
export const S4_DROP = 4;

/**
 * S4 (새 칸): 공 빠짐 + 첫 물줄기. 화면 크기 그림.
 * 관·공은 외곽선, 물은 외곽선 없이 그 위에 얹는다(테 밑 외곽선 한 줄을 물이 뚫고 나옴 = 관에서 나오는 물).
 * 물줄기: 가운데 aqua 1px(빛) + 양옆 teal(몸). 뒤 바닥 lint(Y178)와 aqua 55·teal 92 차. tealL(Y188)은 바닥과 10 차라 안 쓴다.
 * 머리: 공 윗면에 닿는 줄은 5px로 퍼진다(물이 공을 민다). 관 끝 양옆으로 튀는 물방울 넷(aqua·white)은 "쏴" 박자.
 */
export function pipePop(w, h) {
  const t = new Image(w, h);
  pipeRaw(t);
  pipeRim(t);
  const by = PIPE_END - 1 + S4_DROP; // 공 윗줄 y
  ballRaw(t, PIPE_X - 3, by);
  const out = outlined(t);
  for (let y = PIPE_END; y < by; y++) {
    const head = y === by - 1;
    for (let dx = head ? -2 : -1; dx <= (head ? 2 : 1); dx++) out.set(PIPE_X + dx, y, dx === 0 ? C.aqua : C.teal);
  }
  for (const [x, y, c] of [[PIPE_X - 5, PIPE_END, C.aqua], [PIPE_X - 6, PIPE_END + 2, C.white], [PIPE_X + 5, PIPE_END + 1, C.aqua], [PIPE_X + 6, PIPE_END - 1, C.white]]) out.set(x, y, c);
  return out;
}
/** S4 공 상자(외곽선 뺀) 왼쪽 위. 공이 떨어지는 길은 여기서부터 공 그림을 찍는다. */
export const S4_BALL_AT = [PIPE_X - 3, PIPE_END - 1 + S4_DROP];

// ───────────── 대야 ─────────────
// 옆에서 조금 위로 본 대야: 위 4줄이 입구(뒤 테 → 안 → 앞 테), 아래 6줄이 아래로 좁아지는 몸.
// 입구 안(O)만 빈/찬으로 갈린다. 몸·테 그림은 같아서 "같은 대야가 찼다"로 읽힌다.
//   O 빔: tealD(Y53, 안쪽 그늘 = 구멍) / 참: aqua(Y233) 물 + 앞쪽 tealL 한 줄(물 깊이) + white 반짝 2px
const BASIN_ROWS = [
  '..bbbbbbbbbbbbbbbbbb..', // 뒤 테
  '.bOOOOOOOOOOOOOOOOOOb.', // 입구 안
  'bOOOOOOOOOOOOOOOOOOOOb',
  'flllllllllllllllllllld', // 앞 테(왼쪽 white 빛, 오른쪽 그늘)
  'MMTTTTTTTTTTTTTTTTTTDD', // 몸
  '.MTTTTTTTTTTTTTTTTTTD.',
  '.MTTTTTTTTTTTTTTTTTTD.',
  '..MTTTTTTTTTTTTTTTDD..',
  '..MTTTTTTTTTTTTTTTD...',
  '...MMTTTTTTTTTTTTD....',
];
const BASIN_BASE = { b: C.lint, l: C.lint, f: C.white, d: C.lav, M: C.tealM, T: C.teal, D: C.tealD };

/** 대야 몸(외곽선 전). full이면 입구를 물로 칠한다. */
function basinRaw(img, [x, y], full) {
  const O = full ? C.aqua : C.tealD;
  stamp(img, x, y, BASIN_ROWS, { ...BASIN_BASE, O });
  if (!full) return;
  img.rect(x + 2, y + 2, 18, 1, C.tealL); // 앞쪽 물 깊이 한 줄
  img.set(x + 4, y + 1, C.white); img.set(x + 5, y + 1, C.white); // 반짝(왼쪽 위 해)
}

/** 빈 대야(멈춘 모습, 0칸). at = BASIN_TOP 또는 BASIN_LANDED의 [x, y]. 화면 크기 그림. */
export function basinEmpty(w, h, at) {
  const t = new Image(w, h);
  basinRaw(t, at, false);
  const out = outlined(t);
  if (at[0] === BASIN_TOP[0] && at[1] === BASIN_TOP[1]) basinTopShadow(out);
  return out;
}

/**
 * 탱크 위에 걸친 대야의 접촉 그늘(외곽선 없음, 멈춘 모습에 합성, 0칸). 빛이 왼쪽 위라 그늘은 대야 바닥 **오른쪽** 탱크 윗면 빛 줄(y 137)에
 * dusk 5px. 탱크 밖으로 나간 왼쪽 밑은 하늘로 비워 "반쯤 걸침"을 보인다(#1584 이름 맞히기 4번, Kai·Ben 안).
 */
export const BASIN_TOP_SHADOW = [BASIN_TOP[0] + 18, BASIN_TOP[1] + 11, 5, 1];
function basinTopShadow(img) {
  const [x, y, w] = BASIN_TOP_SHADOW;
  for (let i = 0; i < w; i++) if (img.get(x + i, y) === EMPTY) img.set(x + i, y, C.dusk);
}

/** 대야에 뜬 공 x(대야 왼쪽 기준). 가운데(dx 8)를 비켜 오른쪽: 가운데면 물 위 코처럼 읽힌다. */
export const FLOAT_DX = 12;
/** 뜬 공: 위 4줄만 물 위(아래 1줄은 물속). 둥둥 위 칸(bob 1)은 5줄 다 물 위로 올라온다. 물에 닿는 줄은 같다. */
const floatRows = (bob) => BALL_ROWS.slice(0, 4 + bob);

/**
 * S5 (새 칸): 물 찬 대야. ball이면 R2 길(`ball.in_basin`)의 떠 있는 공을 합성한다(0칸), bob 1은 둥둥 위 칸(0칸).
 * 공은 외곽선 안에 같이 들어가고(대야 테 위로 솟은 곳은 바깥 외곽선이 두름), 물에 닿는 줄 양옆은 white 잔물결 1px씩:
 * 공 yel(Y208)과 물 aqua(Y233)는 25 차라 붙으면 녹는다. white(Y249)는 공과 41 차.
 */
export function basinFull(w, h, at, { ball = false, bob = 0 } = {}) {
  return basinWith(w, h, at, { full: true, ball, bob });
}

/**
 * 대야 + (공) 공통. full false + ball은 시트 2/2 `basin.fill` 둘째 칸(빈 대야에 공이 퐁당, 0칸)이다:
 * 빈 입구(tealD) 위에 같은 자리 뜬 공을 얹고, 잔물결 대신 white 물방울 넷을 테 위로 튀긴다(아직 물이 없어 "퐁"만).
 */
export function basinWith(w, h, at, { full = true, ball = false, bob = 0, plop = false } = {}) {
  const t = new Image(w, h);
  basinRaw(t, at, full);
  if (!ball) return outlined(t);
  const rows = floatRows(bob);
  const bx = at[0] + FLOAT_DX - 3, by = at[1] - 2 - bob; // 공 아래 줄(물에 닿는 줄)이 입구 안 첫 줄 y+1
  const out0 = outlined(t);
  // 대야 외곽선을 두른 뒤 공(자기 외곽선 포함)을 얹는다. 공 외곽선은 빈 곳·대야 외곽선 자리에만 그린다.
  const outB = new Image(w, h);
  ballRaw(outB, bx, by, rows);
  const ballOut = outlined(outB);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = ballOut.get(x, y);
    if (c === EMPTY) continue;
    if (c === C.ink && out0.get(x, y) !== EMPTY && out0.get(x, y) !== C.ink) continue; // 공 외곽선은 대야 그림 위로는 안 그린다(물·테를 안 먹음)
    out0.set(x, y, c);
  }
  ballRaw(out0, bx, by, rows); // 몸 다시 찍기: 공 몸(띠 포함)이 대야 외곽선 위에서 빠지지 않게
  const wy = by + rows.length - 1; // 물에 닿는 줄(at y + 1, bob과 상관없이 같다)
  if (full) {
    for (let x = bx - 1; x <= bx + 6; x++) if (!isBall(rows[rows.length - 1][x - bx])) out0.set(x, wy, C.white); // 잔물결
  }
  if (plop) for (const [dx, dy] of [[-3, -2], [-2, -5], [8, -4], [9, -1]]) out0.set(bx + dx, by + dy, C.white);
  return out0;
}

// ───────────── 바닥 웅덩이 + 공 (T7, 대야가 아직 탱크 위일 때 관을 울림) ─────────────
// 결정 525029e6: 공은 바닥 웅덩이로 떨어지고, 나중에 떨어진 대야에 깔려 안 보인다. 그래서 웅덩이·공은 **떨어진 대야 몸 안**에 들어가게 둔다:
// 웅덩이 19×4(x 225~243, y 218~221)는 대야 4~7줄(+외곽선) 폭 안, 공 위 3줄(+외곽선 x 230~237, y 215~218)은 대야 1~4줄 안.
// F8-a(#1584): 옛 웅덩이 15×3은 공이 가운데를 덮어 보이는 물이 양옆 어두운 teal 20px뿐이라, 노란 공 + 솔기 눈 + 어두운 발 = "병아리"로 읽혔다(묶음 2 두 회차).
//   그래서 물을 밝게(aqua 가운데 + teal 테 + white 반짝 2점) 키우고, 공은 아래 두 줄을 물에 잠가 "물에 빠진 공"으로 둔다.
//   대야에 뜬 공(결정 9b7e43c7)과 같은 그림 말: 물 닿는 줄 양옆 white 잔물결, 잠긴 몸은 물속 그늘(teal).
// 색: 물 aqua(Y233), 테 teal(Y86)·tealD(Y53). 바닥 lint(Y178)와 55·92·125 차. tealL(Y188)은 바닥과 10 차라 안 쓴다.
// 외곽선 없음(물), 공만 외곽선(만질 수 있는 공과 같은 그림). 새 칸 0: 같은 웅덩이·공 그림을 다시 칠함.
const FLOOR_PUDDLE_ROWS = [
  '...DTTTTTTTTTTTD...',
  '.DTMAAMMMMMMMAAMTD.',
  'DTMMMAAMMMMMAAMMMTD',
  '..DTTTTTTTTTTTTTD..',
];
const FLOOR_PUDDLE_KEY = { T: C.teal, D: C.tealD, M: C.tealM, A: C.aqua };
export const FLOOR_PUDDLE_AT = [225, 218];
export const FLOOR_PUDDLE = { w: FLOOR_PUDDLE_ROWS[0].length, h: FLOOR_PUDDLE_ROWS.length };
/** 반짝 2점(왼쪽 위 해, 잠긴 공 왼쪽 물 위). */
const FLOOR_PUDDLE_GLINT = [[229, 219], [230, 220]];
export const FLOOR_BALL_AT = [PIPE_X - 3, 216];
/** 바닥 공이 물 위로 내놓는 줄 수(아래 두 줄은 물속). 물 닿는 줄 = 공 위 끝 + 2 = 웅덩이 첫 줄. */
const FLOOR_BALL_SHOWN = 3;
/** 바닥 웅덩이만(외곽선 없음). */
export function floorPuddle(img) {
  stamp(img, ...FLOOR_PUDDLE_AT, FLOOR_PUDDLE_ROWS, FLOOR_PUDDLE_KEY);
  for (const [x, y] of FLOOR_PUDDLE_GLINT) img.set(x, y, C.white);
}
/** 웅덩이에 앉은 공(외곽선 포함) 화면 크기 그림. at = 공 왼쪽 위(외곽선 뺀). 떨어지는 길(웅덩이 없음)에 쓴다. */
export function ballAt(w, h, [x, y]) {
  const t = new Image(w, h);
  ballRaw(t, x, y);
  return outlined(t);
}
/**
 * 웅덩이에 반쯤 잠긴 공: 위 3줄만 물 위, 외곽선은 물 위로는 안 그린다(물을 안 먹음).
 * 물 닿는 줄 양옆은 white 잔물결(공 yel Y208과 물 aqua Y233은 25 차라 붙으면 녹는다), 잠긴 몸 2줄은 물속 그늘 teal.
 */
function sunkBall(img) {
  const [bx, by] = FLOOR_BALL_AT;
  const rows = BALL_ROWS.slice(0, FLOOR_BALL_SHOWN);
  for (let dx = 0; dx < BALL.w; dx++) if (isBall(BALL_ROWS[BALL.h - 1][dx])) img.set(bx + dx, by + FLOOR_BALL_SHOWN, C.teal); // 물속 그늘 한 줄(공 밑 4px)
  const t = new Image(img.w, img.h);
  ballRaw(t, bx, by, rows);
  const out = outlined(t);
  const water = new Image(img.w, img.h);
  floorPuddle(water);
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const c = out.get(x, y);
    if (c === EMPTY) continue;
    if (c === C.ink && water.get(x, y) !== EMPTY) continue; // 공 외곽선은 물 위로 안 그린다(뒤 그림과 상관없이 웅덩이 자리로 가름)
    img.set(x, y, c);
  }
  ballRaw(img, bx, by, rows); // 몸 다시 찍기: 공 몸(띠 포함)을 물 닿는 줄에서도 남긴다
  const wy = by + FLOOR_BALL_SHOWN - 1;
  for (const x of [bx - 1, bx + BALL.w]) img.set(x, wy, C.white); // 잔물결
}
/** 웅덩이 + 공(T7 뒤 멈춘 모습에 합성). */
export function floorSpill(img, { ball = true } = {}) {
  floorPuddle(img);
  if (ball) sunkBall(img);
}

/** 물줄기(외곽선 없음): 관 끝(y PIPE_END)에서 y1-1까지. 가운데 aqua 1px + 양옆 teal(S4와 같은 색), thin이면 가운데 aqua 한 줄만. */
export function stream(img, y1, { thin = false } = {}) {
  for (let y = PIPE_END; y < y1; y++) for (let dx = thin ? 0 : -1; dx <= (thin ? 0 : 1); dx++) img.set(PIPE_X + dx, y, dx === 0 ? C.aqua : C.teal);
}
