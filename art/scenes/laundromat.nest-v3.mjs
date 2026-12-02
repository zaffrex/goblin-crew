// 빨래방 v3 「カササギとハンガー」 옷걸이로 엮은 둥지 + 병뚜껑 반짝이 1칸 (#1181, docs/design/screens/laundromat-v3-story.md 2-1절 R4', 7-1절, 15칸 중 9칸째).
// 덕트 가로 구간 윗면(y 52) 위, 형광등 밑 벽(cotton) 앞. 둥지 계획 196,41 29×12(결정 58832d3a)를 외곽선까지 채운다.
// 이 둥지가 말하는 것 둘(행동 전 화면에 보이는 성질, G2):
//   ① 이 새는 철사 옷걸이를 모은다: 잔가지 사이로 은색 철사 세 가닥이 들락날락 엮여 있고, 왼쪽 끝에 옷걸이 갈고리 하나가 "?"처럼 솟는다.
//      R1에서 자는 까치가 문 세모 옷걸이(laundromat.magpie-doze-hanger.mjs)와 같은 lint 심 + ink 외곽선이라 "같은 물건"으로 읽힌다.
//   ② 이 새는 반짝이는 걸 가져간다(R4' 원인 낱말 "반짝이 좋아함"): 둥지 왼쪽 앞에 빨간 왕관 병뚜껑(v2 O5 `bottleCap` 실루엣, `tone: 'red'` 색만 바꿈 0칸)이 꽂혀 있고,
//      대기 반복에서 그 위로 `sparkStar`(둥지 열쇠·`gap.glint`와 같은 별, 0칸)가 천천히 반짝인다.
//      은색이면 별 없는 2.6초 동안 회색 돌로 읽혀(PR #1222 리뷰, "왜" 관문은 before.png 한 장 판정) 별 없이도 "병뚜껑"으로 읽히게 빨강 + white 톱니로 했다.
// 병뚜껑과 별은 자는 까치(210,26 20×18)·ギャッ 칸에 안 가리는 둥지 왼쪽(x ≤ 208)에 둔다. 까치가 R1 전부터 둥지에 앉아 있어서
//   prop-fx `shine`(pin top-right, 결정 cc464616)을 쓰면 별이 칸 상자 오른쪽 위 = 자는 까치 머리 위에 뜬다. 그래서 별은 칸에 합성한다.
// 손그림 새 칸은 둥지 몸(잔가지 + 철사 + 갈고리) 하나뿐이다. 병뚜껑·별은 재사용.
// 아직 빌드(art/build.mjs)에 연결하지 않았다. v3 화면 JSON이 장식 물건 `nest`를 두면 물건 시트에 붙인다(결정 90a1246f).
// 미리보기·검사: node docs/design/screens/laundromat-v3-nest-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { hash, outlined } from '../lib/texture.mjs';
import { bottleCap, sparkStar } from './laundromat.objects.mjs';

/** 둥지 계획 상자(외곽선 포함). 아래 외곽선 y 52 = 덕트 윗면(DUCT.runY)이라 덕트에 얹힌다 */
export const NEST_V3 = { x: 196, y: 41, w: 29, h: 12 };
/** 잔가지 몸(외곽선 안) 왼쪽 위 */
const BODY_AT = { x: NEST_V3.x + 1, y: NEST_V3.y + 1 };
// 27×10. 고른 짜임(첫 시안: 줄마다 대각 무늬 반복)은 4배에서 선반 빵 바구니로 읽혀서(R6 까치가 앉는 진짜 바구니와 헷갈림) 버렸다.
// 지금은 어두운 몸(woodD·wood 섞음) 위에 밝은 잔가지 막대(tan·woodL)를 두 방향(/ \)으로 엇갈려 꽂고, 몇 개는 윗단 위로 1~2px 삐져나온다.
// 빛은 왼쪽 위(배경과 같음): 윗단 막대 tan, 아래 막대 woodL, 몸은 아래로 갈수록 woodD.
/** 줄마다 몸이 차는 열 [왼쪽, 오른쪽] (몸 왼쪽 위 기준). 아래로 좁아지는 사발 */
const BODY_SPAN = [[1, 25], [0, 26], [0, 26], [0, 26], [0, 26], [0, 26], [1, 25], [2, 24], [4, 22], [7, 19]];
/** 잔가지 막대 [x0, y0, x1, y1] (몸 왼쪽 위 기준, y < 0은 윗단 위로 1~2px 삐져나와 테두리를 들쭉날쭉하게) */
const STICKS = [
  [0, 3, 5, 1], [4, 0, 9, 3], [3, -1, 5, 1], [7, 4, 12, 1], [10, -2, 13, 2], [12, 3, 17, 6], [15, 1, 18, -2],
  [16, 4, 21, 2], [20, 0, 24, 3], [22, -2, 25, 1], [1, 6, 6, 8], [6, 8, 11, 6], [13, 8, 18, 6], [19, 5, 23, 7], [24, 4, 26, 6],
];
/** 옷걸이 철사 구간 [x0, y0, x1, y1]. 첫 픽셀은 white 빛, 나머지 lint 심. 병뚜껑(열 2~10) 오른쪽에만 둔다 */
const WIRES = [[11, 2, 17, 4], [18, 5, 25, 3], [11, 6, 19, 7]];
/** 철사 위를 다시 덮는 막대(엮임: 철사가 잔가지 밑으로 들어갔다 나온다) */
const OVER = [[14, 1, 15, 5], [21, 3, 22, 6], [15, 6, 16, 8]];
const linePts = (x0, y0, x1, y1) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  return Array.from({ length: n + 1 }, (_, i) => [Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)]);
};
const inBody = (x, y) => y >= 0 && y < BODY_SPAN.length && x >= BODY_SPAN[y][0] && x <= BODY_SPAN[y][1];

function nestBody(t) {
  const o = BODY_AT;
  BODY_SPAN.forEach(([a, b], y) => { for (let x = a; x <= b; x++) {
    const h = hash(x + o.x, y + o.y, 71);
    t.set(o.x + x, o.y + y, y >= 7 ? (h < 0.7 ? C.woodD : C.wood) : y <= 1 ? (h < 0.35 ? C.woodD : C.wood) : h < 0.5 ? C.woodD : C.wood);
  } });
  const stick = ([x0, y0, x1, y1]) => { for (const [x, y] of linePts(x0, y0, x1, y1)) if (x >= 0 && x <= 26 && (inBody(x, y) || y < 0)) t.set(o.x + x, o.y + y, y <= 2 ? C.tan : C.woodL); };
  STICKS.forEach(stick);
  for (const w of WIRES) linePts(...w).forEach(([x, y], i) => { if (inBody(x, y)) t.set(o.x + x, o.y + y, i === 0 ? C.white : C.lint); });
  OVER.forEach(stick);
}

/** 옷걸이 갈고리(둥지 왼쪽 윗단에서 솟음). 목 x 198, 위로 말려 x 201에서 끝난다. 외곽선은 둥지와 함께 */
const HOOK = [[198, 41], [198, 40], [198, 39], [198, 38], [199, 37], [200, 37], [201, 38], [201, 39]];
const HOOK_GLINT = [199, 37];
/** 병뚜껑 몸(7×7, 외곽선 안) 왼쪽 위. 외곽선 포함 199~207 × 43~51 */
export const NEST_CAP_AT = { x: 200, y: 44 };
/** 반짝 별 가운데 = 병뚜껑 왼쪽 위 빛(white) 자리 */
export const NEST_V3_SPARK = { x: 201, y: 46 };

/**
 * 옷걸이로 엮은 둥지 + 병뚜껑. spark: 'small' | 'big' | null(별 없음 = 멈춘 모습)
 * @param {Image} img
 * @param {{ spark?: 'small' | 'big' | null }} [o]
 */
export function nestV3(img, { spark = null } = {}) {
  const t = new Image(img.w, img.h);
  nestBody(t);
  for (const [x, y] of HOOK) t.set(x, y, C.lint);
  t.set(HOOK_GLINT[0], HOOK_GLINT[1], C.white);
  img.blit(outlined(t), 0, 0);
  bottleCap(img, NEST_CAP_AT.x, NEST_CAP_AT.y, { tone: 'red' });
  if (spark) sparkStar(img, NEST_V3_SPARK.x, NEST_V3_SPARK.y, spark);
}

/**
 * 대기 반복 제안: 멈춤 → 작은 별 → 큰 별 → 작은 별. 한 바퀴 3초.
 * v2 둥지 반짝(1.76초)보다 늦게 둔다: v2에서 빈 둥지 반짝이 눈을 끌어 지웠던 일(#1106, 설계 8절 6번). 최종 ms는 화면 JSON replay에서 Theo.
 */
export const NEST_V3_LOOP = {
  ms: [2600, 100, 200, 100],
  frames: [(img) => nestV3(img), (img) => nestV3(img, { spark: 'small' }), (img) => nestV3(img, { spark: 'big' }), (img) => nestV3(img, { spark: 'small' })],
};
