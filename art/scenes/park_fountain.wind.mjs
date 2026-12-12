// 화면 2 `park_fountain` v2 바람 기둥·꼭대기 부스러기 칸 (#802, 설계 docs/design/screens/park_fountain-v2.md 6절 N7·N8·N9, 드래프트 PR #1437).
//
// 봉지 줄(N1~N4·N6, park_fountain.bag.mjs)에 이어 3칸을 그린다. N5 `パン！`(소리 글자 fx)만 남는다.
//   N7 꼭대기 부스러기: 돌우산 왼쪽 경사에 얹힌 빵 부스러기. 6번 끝 모습이고, T5에서는 같은 점 무늬를 ズッシー 머리 위에 옮겨 찍는다.
//   N8·N9 세로 바람 기둥: プピ 부리에서 꼭대기 높이까지 곧게 서는 바람(`sound.puff`). 6번과 T8. 칸 0 훅 → 칸 1 퍼짐.
//
// 둘 다 만질 수 없는 것이라 외곽선(ink) 없음(ADR-0007 3-1). 꼭대기 부스러기는 비둘기 몫이고 ノビー 장대가 안 닿는다.
// 바람 기둥은 성질 효과 시트(art/ui/prop-fx.mjs) 규칙을 따른다: white + lint 두 단, `pin: source`(결정 682a4a40·c1e980a8).
// 곧은 선만은 바꿨다: 분수 위로 곧게 솟는 흰 줄은 물줄기로 읽혀서, 가는 줄을 굽이치게 한다(아래 WIND_COLUMN 주석).
//
// 빌드 연결(화면 JSON PR #1499):
//   - 바람 기둥은 `WIND_COLUMN_FX`가 art/ui/prop-fx.mjs PROP_FX 목록에 들어가 있다(`wind_column`).
//   - 꼭대기 부스러기는 물건 시트의 장식 물건 `crumbs_top`(`ids: []`) 모습 줄이고(결정 0d74c83f), 솟는 길은 `crumbs_rim.rise`다.
// 미리보기·검사: node docs/design/screens/park_fountain-wind-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { stamp } from '../lib/texture.mjs';

// ───────────── N7 꼭대기 부스러기 ─────────────
/**
 * 돌우산 윗면(배경 lint Y178)은 왼쪽 위로 계단처럼 내려간다: 윗면 위 끝 y = x 199~200 → 44, 201~203 → 43, 204~208 → 42, 209~214 → 41.
 * 부스러기는 그 계단 바로 위 1~2줄에 얹힌다. 뒤가 하늘(aqua Y233)이라
 *   woodL(Y149, 하늘과 84) 점이 몸, tan(Y195) 1px이 왼쪽 위 빛, 맨 아래 wood(Y103)가 그늘이다.
 * wood 그늘을 더한 까닭: 돔 윗면은 설계 표의 cotton이 아니라 lint라 woodL과 명도 차 29, 앞 띠 lav와는 18이다(ADR-0007 3-4의 30 미만).
 * 돔에 닿는 맨 아래 점을 전부 wood(lint와 75)로 두면 돔과 부스러기 경계가 1배에서도 갈린다. x 199~200은 윗면이 아니라 앞 띠 lav(Y131) 위라
 * wood와도 28이어서 비우고 x 201부터 얹는다.
 * wood는 N6 부스러기 더미에서도 빵 껍질 색이라, 꼭대기에서 같은 빵으로 읽힌다. x 207은 비워 두 덩이로 흩어 놓는다.
 * 10×4, 왼쪽 위 = (201, 39). t tan · l woodL · d wood
 */
export const TOP_CRUMBS_ROWS = [
  '.......tl.',
  '...tl..ldd',
  'tllddd.d..',
  'ddd.......',
];
export const TOP_CRUMBS = { w: 10, h: 4 };
export const TOP_CRUMBS_AT = [201, 39];
const CRUMB_LEGEND = { t: C.tan, l: C.woodL, d: C.wood };

/** 꼭대기 부스러기 한 칸을 (x, y)에 찍는다(배경 투명). T5 머리 위도 같은 칸이다. */
export function topCrumbs(img, x, y) {
  stamp(img, x, y, TOP_CRUMBS_ROWS, CRUMB_LEGEND);
}
/** N7: 돌우산 왼쪽 경사. 재킷 상자 [212, 27, 24, 24] 왼쪽 밖, 비둘기 착지 197·208과 같은 쪽. */
export function topCrumbsOnDome(img) { topCrumbs(img, ...TOP_CRUMBS_AT); }

// ───────────── N8·N9 세로 바람 기둥 ─────────────
/**
 * 14×172. 기준 = 아래 가운데(부리), 위로 분다. anchor [7, 171]: 부리 (201, 214)이면 기둥은 x 194~207, y 43~214.
 * 높이(#1499 Luna 실측): 6번 プピ는 `walkUpX` 220에 서지만 y는 걷기 띠(발 244)라, 삑 신호 칸 부리가 (201, 214)다.
 * 설계 고침 2의 128px는 발을 y 200(`fountain_seat`)으로 짐작한 값이었고, 그 높이면 기둥 끝이 y 87에서 끊겨 빵이 마지막 44px를 혼자 날았다.
 * T8(바닥 부스러기 × プピ)도 같은 걷기 띠에서 부니 위 끝이 같은 높이(꼭대기)에 온다.
 * x 7 = 폭 14의 반. 엔진은 왼쪽 보기를 `w − anchor x`로 뒤집으니(결정 c1e980a8) 반이어야 プピ가 어느 쪽을 봐도
 * 기둥 가운데가 부리에 온다(6이면 왼쪽 보기에서 2px 왼쪽으로 치우침, #1487 Theo 리뷰).
 * 위 끝 y 43이 N7 맨 아래 줄과 같은 높이라 "바람이 꼭대기 부스러기 자리까지 닿았다"로 읽힌다.
 * 분수에서 곧게 솟는 흰 줄은 **물줄기**로 읽힌다(첫 그림에서 그랬다). 그래서 가로 `wind`의 곧은 선 대신
 * 1px 가는 줄을 좌우로 1~2px 굽이치게 하고(세 줄의 굽이를 엇갈림), 줄을 마디로 끊는다. 물줄기는 곧고 굵고, 바람은 가늘고 휜다.
 * 색은 가로 `wind`와 같은 white + 오른쪽 lint 두 단. 칸 0 → 1에서 마디와 굽이가 같이 위로 6px 밀려 "올라간다".
 */
export const WIND_COLUMN = { w: 14, h: 172 };
export const WIND_COLUMN_ANCHOR = [7, WIND_COLUMN.h - 1];

/**
 * 굽이치는 세로 마디 줄 하나. 아래 `bottom`에서 위 `top`까지, 주기 len+gap마다 len px만 그린다(phase만큼 위로 밀림).
 * 가로 자리는 x + 사인 굽이(진폭 amp, 주기 period, wphase). 삼각파는 꺾인 모가 서서 번개로 읽혀서 둥근 굽이로 둔다. 한 점마다 white + 오른쪽 1px lint, 마디 위 끝 1px은 white만(가늘게 빠짐).
 */
function waveLine(img, x, bottom, top, { len, gap, phase = 0, amp, period, wphase = 0 }) {
  const P = len + gap;
  for (let y = bottom; y >= top; y--) {
    const m = (((bottom - y + phase) % P) + P) % P;
    if (m >= len) continue;
    const t = ((((bottom - y + wphase) % period) + period) % period) / period;
    const off = Math.round(amp * Math.sin(2 * Math.PI * t));
    img.set(x + off, y, C.white);
    if (m !== len - 1 && y !== top) img.set(x + off + 1, y, C.lint);
  }
}

/**
 * 칸 0(N8, 훅): 가운데 줄은 이미 꼭대기까지 서고(설계 G3 "칸 2개라 한 번에 섬"), 옆 두 줄은 부리 앞 아래쪽만 짧게 감긴다.
 * 칸 1(N9, 퍼짐): 세 줄 다 꼭대기까지, 마디·굽이가 위로 6px 밀린다. 옆 줄 끝은 꼭대기에서 바깥으로 1px 꺾여 "부딪혀 퍼짐".
 */
function windColumn(k) {
  const img = new Image(WIND_COLUMN.w, WIND_COLUMN.h);
  const B = WIND_COLUMN.h - 1; // 부리 줄
  const shift = k * 6;
  waveLine(img, 6, B, 0, { len: 18, gap: 4, phase: shift, amp: 2, period: 32, wphase: shift });
  if (k === 0) {
    waveLine(img, 2, B - 2, B - 40, { len: 10, gap: 5, amp: 1, period: 16, wphase: 8 });
    waveLine(img, 10, B - 4, B - 30, { len: 9, gap: 6, amp: 1, period: 16 });
  } else {
    waveLine(img, 2, B - 2, 3, { len: 12, gap: 6, phase: shift + 9, amp: 1, period: 16, wphase: shift + 8 });
    waveLine(img, 10, B - 4, 3, { len: 10, gap: 7, phase: shift + 3, amp: 1, period: 16, wphase: shift });
    img.set(1, 2, C.white); img.set(0, 1, C.lint);
    img.set(12, 2, C.white); img.set(13, 1, C.lint);
  }
  return img;
}
export const drawWindColumn = windColumn;

/**
 * prop-fx 목록에 붙은 한 줄(art/ui/prop-fx.mjs PROP_FX). 시간은 가로 `wind`와 같게 둬서 H5 셈 +0이다.
 * 부스러기가 올라가는 시간은 칸 1 동안 겹쳐 시작하는 물건 줄(결정 c1e980a8)이 맡는다.
 */
export const WIND_COLUMN_FX = {
  name: 'wind_column', draw: windColumn, ms: [100, 260], loop: false, anchor: WIND_COLUMN_ANCHOR, pin: 'source',
  property: 'sound.puff 바람(세로 기둥, 화면 2 6번·T8)',
};
