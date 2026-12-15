// 스테이지 4 `rooftop_scarf` 물건 시트 2/2-b: 스카프 5 · 수건 3 · 깔판 3 = anim 11개 (#1584, 설계 docs/design/screens/rooftop_scarf.md 3·4-1·6절).
//
// 손으로 새로 그린 칸은 0이다. 전부 S1·S2(펄럭)·S3(처짐)·S6·S7(물 튐)·건조대 수건·바닥 더미(빨래방 N3·N12)·장대 끝 수건을
// 자리·1px·색만 바꿔 다시 찍는다(설계 6-2 "0칸" 줄). T5 긴 물기둥은 같은 함수를 rise 67로 다시 구운 것이다(splash.mjs 머리 주석).
// 형식 4-2절: 상태를 바꾸는 anim은 첫 칸 = 출발 모습(+ 연출), 마지막 칸 = 도착 멈춘 모습. 흔들림 anim은 마지막 칸 = 지금 멈춘 모습.
// G3(결정 7475f7ce): 이웃 칸 그린 상자 뜀 21px 안. 날기 셋은 자리 사이를 6·6·12걸음으로 나눠 MOTION_ALLOW에 안 올린다.
//
// 미리보기·검사: node docs/design/screens/rooftop_scarf-cloth-anims-preview.mjs

import { C, EMPTY } from '../lib/pixel.mjs';
import { W, H, SPOT } from './rooftop_scarf.mjs';
import { SCARF_S1, SCARF_S2, SCARF_S3, SCARF_PIN, SCARF_DROOP_PIN, SCARF, scarfAt } from './rooftop_scarf.scarf.mjs';
import { rackTowel } from './rooftop_scarf.towel.mjs';
import { splashRise, splashSpread, WRING_SRC } from './rooftop_scarf.splash.mjs';
import { floorTowel, soakedPile, soakPuddle, PILE_W } from './laundromat.towel.mjs';

const full = (make) => (img) => img.blit(make(W, H), 0, 0);
const put = (img, x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) img.set(x, y, c); };

// ═════════════ 스카프 ═════════════

/** 펄럭 칸 하나를 매듭 점(화면 좌표)에. */
const flutter = (cell, [x, y]) => (img) => scarfAt(img, cell, [x, y]);

/**
 * 쫓길 때 바람 선(설계 6-2 Luna 6번 "스카프 꼬리 쪽 짧은 두 줄, 처음 두 칸만"). 외곽선 없음(연출).
 * 꼬리 끝 위·아래로 5px 가로줄 둘. lav(Y131)는 하늘(233)·벽 cotton(222)·건조대 뒤 lint 띠(178)와 47 이상 차라 어디서 날아도 읽힌다
 * (처음 쓴 lint는 건조대 → 환기관 둘째 칸에서 lint 띠 위라 0 차였다, 미리보기 검사 2).
 * prop-fx 바람(곧은 선, 결정 5161087e)과 같은 말이고 방향도 같아서 プピ 바람과 겹쳐도 갈래가 없다.
 */
function windLines(img, [x, y]) {
  const tail = x - SCARF_PIN[0] + SCARF.w - 2; // 꼬리 술 끝 x
  for (const [dy, x0] of [[-6, tail - 6], [5, tail - 4]]) for (let i = 0; i < 5; i++) put(img, x0 + i, y + dy, C.lav);
}

/**
 * 날기 길: from → to를 n걸음으로. lift = 가운데에서 위로 솟는 높이(px, sin 곡선). 처음 칸은 출발 자리 그대로.
 * 칸마다 S1·S2를 번갈아 찍어 날면서도 펄럭인다. 끝 칸 = 도착 자리 S1(멈춘 모습 반복의 첫 칸).
 */
export function flightPath(from, to, n, lift) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([Math.round(from[0] + (to[0] - from[0]) * t), Math.round(from[1] + (to[1] - from[1]) * t - lift * Math.sin(Math.PI * t))]);
  }
  return pts;
}

/**
 * 환기관 → 안테나: 위로 솟아 화면 위 끝에 닿았다가 위에서 내려앉는다(설계 6-3 2번 "화면 밖 → 위에서").
 * 화면 밖으로 반쯤 나가는 칸은 ink가 가장자리 줄에 닿아 빌드가 막는다(형식 8절 개정 10). 그래서 꼭대기 칸 ink 위 끝 = y 1.
 */
/** 꼭대기 매듭 y: S1 ink 위 끝이 y 1에 오게. */
const inkTop = (cell) => { for (let y = 0; y < cell.h; y++) for (let x = 0; x < cell.w; x++) if (cell.get(x, y) !== EMPTY) return y; return 0; };
const APEX_PIN_Y = 1 + SCARF_PIN[1] - Math.min(inkTop(SCARF_S1), inkTop(SCARF_S2));

export function ventToAntennaPath() {
  const [vx, vy] = SPOT.vent, [ax, ay] = SPOT.antenna;
  const TOP = APEX_PIN_Y;
  const UP = 6, DOWN = 6, n = UP + DOWN;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = Math.round(vx + ((ax - vx) * i) / n);
    const y = i <= UP ? Math.round(vy + ((TOP - vy) * i) / UP) : Math.round(TOP + ((ay - TOP) * (i - UP)) / DOWN);
    pts.push([x, y]);
  }
  return pts;
}

function flightAnim(pts, stepMs) {
  const frames = pts.map((p, i) => {
    const last = i === pts.length - 1;
    const cell = last || i % 2 === 0 ? SCARF_S1 : SCARF_S2;
    return (img) => { scarfAt(img, cell, p); if (i < 2) windLines(img, p); };
  });
  return { ms: pts.map((_, i) => (i === pts.length - 1 ? 100 : stepMs)), frames };
}

export const FLIGHT = {
  // T1·T2·T4 첫 자리(안테나 → 건조대). 80·70px, 6걸음(칸당 ≤ 21px). 바람에 실려 조금 솟았다가 봉에 걸린다.
  fly_to_rack: flightPath(SPOT.antenna, SPOT.rack, 6, 10),
  // 건조대 → 환기관. 100·60px, 6걸음. 탱크 앞을 지나 꼭지에 걸린다.
  fly_to_vent: flightPath(SPOT.rack, SPOT.vent, 6, 8),
  // 환기관 → 안테나. 180px 왼쪽, 위로 화면 밖 → 내려앉기. 12걸음.
  fly_to_antenna: ventToAntennaPath(),
};

/**
 * T3 `flap_hard`(ズッシー 쿵): 같은 두 칸을 100·100ms로 빨리 돌리고 칸마다 1px 위아래로 떤다(결정 d181e562). 매듭 자리도 같이 떨린다
 * (옥상 전체가 흔들림). 끝 칸 = 그 자리 S1. 세 자리 갈래.
 */
const flapHard = (p) => ({
  ms: [100, 100, 100, 100],
  frames: [flutter(SCARF_S2, [p[0], p[1] - 1]), flutter(SCARF_S1, [p[0], p[1] + 1]), flutter(SCARF_S2, p), flutter(SCARF_S1, p)],
});

/**
 * R7 `droop`: 물 맞은 S1(몸에 white·aqua 물방울 5점) → S3 + 아래로 떨어지는 물방울 → S3(멈춘 모습, 그 뒤 prop wet).
 * 설계 3-1 "한순간에 ∩로 축 처짐": 처짐은 한 칸에 바뀐다(사이 칸 없음). 짧게 둬서 R7 H5 덧붙임을 아낀다.
 */
const SCARF_HIT = [[8, 6, C.white], [13, 8, C.aqua], [17, 5, C.white], [21, 9, C.aqua], [24, 7, C.white]];
function scarfSoaked(img) {
  scarfAt(img, SCARF_S1, SPOT.rack);
  const [x0, y0] = [SPOT.rack[0] - SCARF_PIN[0], SPOT.rack[1] - SCARF_PIN[1]];
  for (const [dx, dy, c] of SCARF_HIT) put(img, x0 + dx, y0 + dy, c);
}
function droopDrip(img) {
  scarfAt(img, SCARF_S3, SPOT.rack, SCARF_DROOP_PIN);
  const [x, y] = SPOT.rack;
  for (const [dx, dy] of [[-4, 9], [2, 12], [-1, 15]]) { put(img, x + dx, y + dy, C.aqua); put(img, x + dx, y + dy + 1, C.teal); }
}
const droopStill = (img) => scarfAt(img, SCARF_S3, SPOT.rack, SCARF_DROOP_PIN);

export const SCARF_ANIMS = {
  'scarf.fly_to_rack': flightAnim(FLIGHT.fly_to_rack, 60),
  'scarf.fly_to_vent': flightAnim(FLIGHT.fly_to_vent, 60),
  'scarf.fly_to_antenna': flightAnim(FLIGHT.fly_to_antenna, 50),
  'scarf.flap_hard': {
    ...flapHard(SPOT.antenna),
    variants: [
      { when: { flags: { 'scarf.on_rack': true } }, ...flapHard(SPOT.rack) },
      { when: { flags: { 'scarf.on_vent': true } }, ...flapHard(SPOT.vent) },
    ],
  },
  'scarf.droop': { ms: [100, 150, 100], frames: [scarfSoaked, droopDrip, droopStill] },
};

// ═════════════ 수건 ═════════════

/** 바닥 수건 자리(물건 시트 OBJECTS와 같은 값). 엔진이 내려놓은 자리로 anim까지 같이 옮긴다(`placedShifts`). */
export const TOWEL_FLOOR = [256, 236];
/** 바닥 수건 꼭대기 가운데 = T5 물 튐 원점. 더미 상자 왼쪽 위 + (반 폭, 1). */
export const FLOOR_SRC = [TOWEL_FLOOR[0] + PILE_W / 2, TOWEL_FLOOR[1] + 1];
/** T5 물기둥 높이: 위 끝을 R7과 같은 y 170에 맞춘다(결정 525029e6). */
export const T5_RISE = FLOOR_SRC[1] - (WRING_SRC[1] - 40);

const pile = (dy = 0, o = {}) => (img) => floorTowel(img, TOWEL_FLOOR[0], TOWEL_FLOOR[1] + dy, o);
/** 떨어지는 더미 위 낙하선(외곽선 없음): 더미 위 2px 띄우고 세로 4px 두 줄, lint. */
const pileFall = (dy) => (img) => {
  pile(dy)(img);
  const [x, y] = TOWEL_FLOOR;
  for (const lx of [x + 8, x + 23]) for (let ly = y + dy - 6; ly < y + dy - 2; ly++) put(img, lx, ly, C.lint);
};

export const TOWEL_ANIMS = {
  // T10 プピ × 건조대 수건: 앞 자락만 1px 펄럭(봉 위 접힌 단은 그대로 = 걸쳐서 안 날아감). 바람 칸 1에 겹쳐 시작한다(결정 c1e980a8). 400ms.
  'towel.flap_pinned': {
    ms: [100, 100, 100, 100],
    frames: [full((w, h) => rackTowel(w, h, { sway: 1 })), full(rackTowel), full((w, h) => rackTowel(w, h, { sway: 1 })), full(rackTowel)],
  },
  // プピ × 바닥 마른 수건: 휙 떠올랐다(4px) 낙하선과 같이 제자리에 떨어져 1px 튐(설계 4-1, 상태 그대로). 380ms.
  'towel.hop': { ms: [60, 80, 60, 80, 100], frames: [pile(-3), pile(-4), pileFall(-2), pile(1), pile(0)] },
  // T5 ズッシー × 바닥 흠뻑 수건: 솟음(S6) → 퍼짐(S7), 위 끝은 R7과 같은 y 170. 웅덩이는 짜는 순간 꺼진다(빨래방 N12와 같은 말). 끝 = 젖은 더미.
  'towel.splash': {
    ms: [100, 150, 100],
    frames: [
      (img) => { soakedPile(img, ...TOWEL_FLOOR); img.blit(splashRise(W, H, FLOOR_SRC, T5_RISE), 0, 0); },
      (img) => { pile(0, { wet: true })(img); img.blit(splashSpread(W, H, FLOOR_SRC, T5_RISE), 0, 0); },
      pile(0, { wet: true }),
    ],
  },
};

// ═════════════ 깔판 ═════════════
// 깔판 그림·더미 자리는 objects.mjs가 넘긴다(순환 import 막기). matAnims(parts)로 만든다.

/**
 * @param {{ matBody: Function, pileOn: (dy: number) => Function, puddle: Function }} p
 *   matBody = 빈 깔판, pileOn(dy) = 깔판 위 젖은 더미(dy만큼 위아래), puddle = 깔판 앞 웅덩이(결정 c5f82f64).
 */
export function matAnims({ matBody, pileOn, puddle }) {
  const mat = (...tops) => (img) => { matBody(img); for (const t of tops) t(img); };
  const splashAt = (make) => (img) => img.blit(make(W, H, WRING_SRC), 0, 0);
  return {
    // R5 ノビー가 흠뻑 수건을 깐다: 장대 끝에서 더미가 떨어져(6 → 2px 위) 깔판에 닿고, 물이 판 틈으로 빠져 앞에 고인다. 끝 = 흠뻑 멈춘 모습. 300ms.
    'mat.lay': { ms: [80, 80, 140], frames: [mat(pileOn(-6)), mat(pileOn(-2)), mat(pileOn(0), puddle)] },
    // ノビー가 깔판 수건을 집어 앞으로 내림: 더미가 2 → 6px 들리고 빈 깔판. 수건은 바닥 자리 멈춘 모습으로 넘어간다. 250ms.
    'mat.lift': {
      ms: [80, 80, 90],
      frames: [mat(pileOn(-2)), mat(pileOn(-6)), matBody],
      variants: [{ when: { flags: { 'towel.soaked': true } }, ms: [80, 80, 90], frames: [mat(pileOn(-2), puddle), mat(pileOn(-6), puddle), matBody] }],
    },
    // R7 ★·T6·mat_wring_wet_scarf: 솟음(S6, 웅덩이 아직) → 퍼짐(S7, 짜낸 뒤라 웅덩이 꺼짐) → 젖은 더미.
    // 물은 스카프 앞에 보여야 한다. front 층이면 깔판이 앞에 선 ズッシー 다리를 덮어서, 대신 OBJECTS에서 깔판을 뒤층 맨 끝에 둔다.
    'mat.splash': {
      ms: [100, 150, 50],
      frames: [mat(pileOn(0), puddle, splashAt(splashRise)), mat(pileOn(0), splashAt(splashSpread)), mat(pileOn(0))],
    },
  };
}

export { soakPuddle };
