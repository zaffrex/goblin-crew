// 스테이지 4 `rooftop_scarf` 짜기 물 튐: 새 칸 S6·S7 (#1584, 설계 docs/design/screens/rooftop_scarf.md 3-1·6-1절).
//
// R7 ★(B' 자리): ズッシー가 깔판 위 흠뻑 수건을 밟으면 짜낸 물이 바로 위로 솟아 건조대 스카프를 맞힌다.
//   S6 = 솟음. 수건에서 물기둥이 곧게 솟고 머리가 둥글게 부푼 칸. 밑동 양옆으로 짜인 물방울이 낮게 튄다.
//   S7 = 퍼짐. 기둥 꼭대기가 우산처럼 갈라져 양옆으로 쏟아지는 칸. 옥상 바람(왼쪽 → 오른쪽, 결정 d181e562)이라
//        오른쪽 갈래가 더 멀리 간다(24px vs 왼쪽 19px). 오른쪽 갈래가 건조대 스카프 자리(x 181~212, y 171~186)를 지난다.
// 같은 두 칸을 R7·T6(빈 건조대)·`mat_wring_wet_scarf`가 같은 자리에서 쓴다(설계 6-1). T5(바닥에 둔 수건)는 아래 "T5 자리" 참고.
//
// 색: 물은 연출이라 외곽선·ink가 없다(ADR-0007 3-1). 뒤 벽이 cotton(Y222)이라 aqua(Y233)·white(Y249)는 몸으로 못 쓴다(차 11·27).
//   몸 = teal(Y86, 벽과 136 차), 왼쪽 빛 = tealM(Y132, 90 차). 광원 왼쪽 위(3-3)라 기둥 왼쪽 가장자리가 밝다.
//   white는 갈래 윗줄 햇빛 한 줄로만 쓴다: 붉은 스카프(red Y104) 앞에서는 teal이 18 차로 녹아서, 스카프를 지나는 갈래는 white 줄이 읽힌다.
//   aqua는 기둥 안쪽 1px 빛줄기(teal 사이라 안 녹음)로만.
//
// T5 자리: 바닥에 내려놓은 수건은 깔판 수건보다 27px 낮다(꼭대기 y 237). 같은 RISE로 찍으면 위 끝이 197이라
//   "위 끝 y 170±4"(결정 525029e6)를 못 지킨다. 그래서 두 함수가 rise를 받는다(시트 2/2-b, `rooftop_scarf.cloth-anims.mjs` T5_RISE 67).
//   머리·왕관·갈래·물방울은 같은 모양이고 기둥 몸 줄만 길어진다. 손으로 찍은 칸이 아니라 같은 함수를 다시 굽는 것이라 새 칸 0으로 센다
//   (S4를 엘보 관에 다시 구운 것과 같은 셈, 결정 983f64f3).
//
// 아직 빌드(art/build.mjs)에 넣지 않는다: 화면 JSON과 물건 시트가 같이 들어가는 PR에서 붙인다(배포 번들 밖).
// 미리보기·검사: node docs/design/screens/rooftop_scarf-splash-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { line } from '../lib/texture.mjs';

/**
 * 깔판 위 흠뻑 수건 꼭대기 가운데(화면 좌표). 수건 더미(N3, 32×12)를 깔판(x 162~211, 윗면 y 212) 가운데에 얹으면
 * 더미 상자 171,209 → 꼭대기 줄 y 210, 가운데 x 187. 시트 PR에서 더미 자리가 바뀌면 이 점만 옮긴다.
 */
export const WRING_SRC = [187, 210];
/** 수건 꼭대기에서 물 위 끝까지(px). 깔판 자리에서 위 끝 y 170(설계 6-1 "위 끝 y 170±4"). */
export const RISE = 40;
/** 칸 시간(ms, 50ms 배수). 솟음은 짧게, 퍼짐은 스카프에 닿는 걸 볼 만큼. 합 250ms(R7 H5 덧붙임 90틱 안의 작은 몫). */
export const SPLASH_MS = [100, 150];
/** S7 갈래 길이(px, 기둥 가운데에서). 바람이 오른쪽으로 부니 오른쪽이 더 멀리 간다. */
export const ARC_REACH = { left: 19, right: 24 };

const put = (img, x, y, c) => {
  if (x >= 0 && y >= 0 && x < img.w && y < img.h) img.set(x, y, c);
};

/** 기둥 한 줄: 왼쪽 끝 tealM(빛), 몸 teal, 왼쪽에서 두 번째 aqua(폭 5 이상일 때만). */
function columnRow(img, cx, y, hw) {
  for (let dx = -hw; dx <= hw; dx++) {
    const c = dx === -hw ? C.tealM : dx === -hw + 1 && hw >= 2 ? C.aqua : C.teal;
    put(img, cx + dx, y, c);
  }
}

/** 밑동에서 짜여 옆으로 낮게 튀는 물방울(수건 바로 옆, 설계 "바로 아래·옆을 적신다"). */
function baseSpray(img, sx, sy, spread) {
  for (const s of [-1, 1]) {
    put(img, sx + s * (4 + spread), sy - 2, C.tealM);
    put(img, sx + s * (5 + spread), sy - 3, C.teal);
    put(img, sx + s * (7 + spread), sy - 2, C.teal);
    put(img, sx + s * (8 + spread), sy - 1, C.tealM);
  }
}

/**
 * S6 (새 칸): 솟음. 화면 크기 그림. src = 수건 꼭대기 가운데.
 * 기둥은 밑동 폭 3 → 꼭대기 폭 7로 넓어지고, 위 5줄은 둥근 머리(폭 5 → 9 → 7)라 "솟구치는 덩어리"로 읽힌다.
 * 위 끝 = src y − RISE + 2 (S7보다 2px 낮다: 아직 올라가는 중).
 */
export function splashRise(w, h, [sx, sy] = WRING_SRC, rise = RISE) {
  const img = new Image(w, h);
  const top = sy - rise + 2;
  const headTop = top, neck = top + 5;
  for (let y = sy - 1; y >= neck; y--) {
    const t = (sy - 1 - y) / (sy - 1 - neck);
    columnRow(img, sx, y, 1 + Math.round(t * 2));
  }
  // 머리: 폭 5 / 7 / 9 / 9 / 7. 맨 윗줄은 햇빛(white 가운데 3 + tealM 양끝).
  const head = [2, 3, 4, 4, 3];
  head.forEach((hw, i) => {
    const y = headTop + i;
    if (i === 0) {
      for (let dx = -hw; dx <= hw; dx++) put(img, sx + dx, y, Math.abs(dx) <= 1 ? C.white : C.tealM);
      return;
    }
    columnRow(img, sx, y, hw);
    if (i === 1) put(img, sx - 1, y, C.white); // 머리 왼쪽 위 반짝
  });
  // 머리 둘레 물방울: 왼쪽 위로 튀는 것 둘, 오른쪽 하나(위 끝보다 1px만 위).
  put(img, sx - 6, headTop + 2, C.tealM);
  put(img, sx - 5, headTop - 1, C.teal);
  put(img, sx + 6, headTop + 1, C.teal);
  put(img, sx + 7, headTop + 3, C.tealM);
  baseSpray(img, sx, sy, 0);
  return img;
}

/**
 * 갈래 한 쪽: 꼭대기에서 바깥으로 포물선(아래로 굽음). 안쪽 60%는 이어진 물줄(윗줄 white/tealM 빛 + 아래 teal 1~2줄),
 * 바깥 40%는 줄이 끊겨 2×2 물방울로 흩어진다. 첫 시안은 끝까지 가는 1px 줄이라 우산살·가로등으로 읽혀서 바꿨다.
 */
function arc(img, sx, top, side, reach) {
  const a = 26 / (reach * reach); // reach에서 26px 내려옴
  const solid = Math.ceil(reach * 0.6);
  let prev = null;
  for (let i = 1; i <= reach; i++) {
    const x = sx + side * i, y = top + Math.round(a * i * i);
    if (i <= solid) {
      if (prev && y - prev[1] > 1) line(img, prev[0], prev[1] + 1, x, y, C.teal); // 가파른 곳 이음(teal)
      put(img, x, y, i <= Math.ceil(reach * 0.4) ? C.white : C.tealM); // 꼭대기 쪽은 햇빛, 굽어 내려가면 그늘 쪽 빛
      put(img, x, y + 1, C.teal);
      if (i <= 6) put(img, x, y + 2, C.teal); // 갈라지는 목은 두껍게
    } else if ((i - solid) % 3 === 1) {
      // 끊긴 물방울 2×2: 왼쪽 위 tealM, 나머지 teal
      put(img, x, y, C.tealM); put(img, x + side, y, C.teal);
      put(img, x, y + 1, C.teal); put(img, x + side, y + 1, C.teal);
    }
    prev = [x, y];
  }
  // 갈래 끝 아래로 떨어지는 방울(2px 세로 줄 셋, 바깥으로 갈수록 더 아래)
  const [ex, ey] = prev;
  for (const [dx, dy] of [[-side * 2, 5], [side * 1, 9], [-side * 1, 14]]) {
    put(img, ex + dx, ey + dy, C.tealM);
    put(img, ex + dx, ey + dy + 1, C.teal);
  }
}

/**
 * S7 (새 칸): 퍼짐. 화면 크기 그림. src = 수건 꼭대기 가운데.
 * 기둥은 가늘어지며 아래쪽이 토막 나고 밑동이 수건에서 3px 떨어진다(다 짜냈다). 꼭대기(위 끝 = src y − RISE)에서 양옆 갈래로
 * 쏟아지고, 갈래 바깥쪽은 물방울로 흩어진다.
 * S6과 그린 상자 움직임은 G3 21px 안(결정 7475f7ce).
 */
export function splashSpread(w, h, [sx, sy] = WRING_SRC, rise = RISE) {
  const img = new Image(w, h);
  const top = sy - rise;
  // 기둥: 위 10줄은 이어지고(폭 5 → 3), 그 밑은 밑동에서부터 고르지 않은 토막으로 끊긴다(다 짜내서 힘이 빠짐).
  // 끝까지 이어진 기둥 + 가는 갈래는 첫 시안에서 "T자 가로등"으로, 같은 간격 토막은 점선으로 읽혔다.
  // 27부터는 T5 긴 기둥(rise > RISE)에서만 닿는다. 같은 박자(2줄 빔 · 5줄 · 1줄 빔 · 5줄)를 이어 간다.
  const GAPS = new Set([2, 3, 8, 14, 15, 21, 27, 28, 33, 39, 40, 46, 52, 53]); // 밑동(sy − 4)에서 센 빈 줄
  for (let y = sy - 4; y >= top + 1; y--) {
    const fromTop = y - top;
    if (fromTop > 10 && GAPS.has(sy - 4 - y)) continue;
    columnRow(img, sx, y, fromTop <= 3 ? 2 : 1);
  }
  // 꼭대기 왕관: 폭 7 한 줄(white 가운데 3) — 갈래 두 줄이 여기서 갈라진다
  for (let dx = -3; dx <= 3; dx++) put(img, sx + dx, top, Math.abs(dx) <= 1 ? C.white : C.tealM);
  arc(img, sx, top, -1, ARC_REACH.left);
  arc(img, sx, top, 1, ARC_REACH.right);
  // 꼭대기 위로 튀는 잔방울(위 끝보다 2px 위까지만: 위 끝 y 170±4 안)
  put(img, sx - 3, top - 2, C.tealM);
  put(img, sx + 4, top - 1, C.teal);
  baseSpray(img, sx, sy, 2);
  return img;
}
