// 스테이지 5 `shop_tree` 차양 위 양말 A(`sock_awning`, N8)와 튀는 유리 장식(장식 물건 `ornaments`, N7') (#1585).
// 설계: docs/design/screens/shop_tree.md 6-1절(새 칸 N7'·N8 = 2, 누적 12/12), 2-4절(그림 물건 표), 3-3절(`sock_awning.slide`·`ornaments.burst` 길이).
//
// 자리는 구도 시안(docs/design/screens/shop_tree-bg-sketch.mjs, #1628·#1640)과 같다.
//   차양 끝 AWN.x0 294 · 차양 윗면 y 138 · 차양 위 양말 자리 시안 SOCK_AWNING (298, 131) · 떨어진 물통 [286, 220, 16, 13].
//
// 모습(전부 480×270 투명 화면에 제자리로, 빌드가 잘라 at을 넣는다. 형식 기록 3절):
//   sock_awning  N8       차양 윗면에 누운 양말. 고무단은 차양 쪽(오른쪽), 뒤꿈치가 차양 끝 모서리에서 꺾여 발이 끝 밖으로 늘어짐
//                         = "발끝이 차양 끝에 걸침"(R5 원인 낱말 `걸쳐짐`). 정답지 R5 그림 줄 "차양 끝에 발끝이 걸친 양말(N8)"
//                rattle[] T6 "양말만 통 튀었다 제자리": N8 위로 3px → 1px(0칸, 다음 틱에 멈춘 모습 N8로 돌아옴)
//                slide[]  R5·R5' 버팀 N8 왼쪽으로 1 → 2 → 3px(한 방향만) + 떨어짐 flySock 3자리 + 물통 입구 끝 칸(0칸, 설계 3-3)
//   ornaments    N7'      유리 공 5개 + 반짝 2점 한 칸. 왼쪽 무리 3개 · 오른쪽 무리 2개(트리 축 양쪽)
//                burst.short[]  T2 쿵 "장식 우수수": 원뿔 가운데 단 가장자리 → 16~19px 아래·4px 바깥(0칸, 칸 사이 21px 안)
//                burst.fly[]    R4 회전 "장식도 같이 튐": 원뿔 가운데 단 가장자리 → 17px 바깥·8px 위(0칸, 칸 사이 21px 안)
//                         두 길은 같은 칸을 무리별로 옮겨 구운 것이다(물통 fall과 같은 셈). 트리에 달린 장식 수는 안 바꾼다(설계 6-1).
//
// 외곽선(ADR-0007 3-1): 양말은 만질 수 있는 것(핫스팟)이라 ink 외곽선. 장식은 장식 물건 + 연출이라 외곽선 없음.
//   공은 외곽선 대신 몸 아래·오른쪽 한 단 그늘(광원 왼쪽 위, 3-3)로 둥글게, 위에 lav 고리 1px(트리에 달린 공과 같은 말).
// 분홍(pink·pinkL)은 양말에만 쓴다(설계 3-1 "분홍 = 양말" 약속). 장식 공은 aqua·white·yel(트리 장식과 같은 셋).
//
// 아직 빌드(art/build.mjs)에 넣지 않는다: 화면 JSON(content/screens/shop_tree.json)과 물건 시트가 같이 들어가는 PR에서 붙인다.
// 미리보기·검사: node docs/design/screens/shop_tree-awning-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { stamp, outlined } from '../lib/texture.mjs';
import { flySock } from './laundromat.objects.mjs';
import { W, H, AWN } from './shop_tree.mjs';
import { TREE_X } from './shop_tree.tree.mjs';
import { BUCKET_LANDED } from './shop_tree.bucket.mjs';

// ───────────── 차양 위 양말 N8 ─────────────

// 16×8, 왼쪽 위가 (SOCK_AWN_X, SOCK_AWN_Y). 열 6 = 차양 끝 x 294. 줄 3 = y 137(차양 윗면 바로 위, 다리 밑면).
//   열 12~15 고무단(white 결 + pink 골) · 열 4~11 누운 다리(윗면 pinkL, 밑면 pink) · 열 2~5 꺾인 뒤꿈치 → 줄 4~7 늘어진 발.
//   발은 차양 끝(열 6) 바깥 열 1~5에만 있다: 차양 앞 막대 끝(x 292~293)을 덮고 허공에 달랑.
const N8_ROWS = [
  '...ppppppppPwPwP',
  '..pppppppppPwPwP',
  '..ppppppppPPwPwP',
  '..pppPPPPPP.PPPP',
  '..pppP..........',
  '..pppP..........',
  '.ppppP..........',
  '.PPPP...........',
];
const SOCK_KEY = { w: C.white, p: C.pinkL, P: C.pink };
export const SOCK_AWN_X = AWN.x0 - 6; //                      288
export const SOCK_AWN_Y = AWN.top - 4; //                      134: 다리 밑면 y 137이 차양 윗면(138) 바로 위
/** N8 그린 상자(외곽선 포함). 핫스팟 상자는 화면 JSON PR에서 이 상자를 덮게 잡는다(24×24 최소, ADR-0007 6절). */
export const N8_BOX = [SOCK_AWN_X, SOCK_AWN_Y - 1, N8_ROWS[0].length + 1, N8_ROWS.length + 2];

function sockN8(dx = 0, dy = 0) {
  const t = new Image(W, H);
  stamp(t, SOCK_AWN_X + dx, SOCK_AWN_Y + dy, N8_ROWS, SOCK_KEY);
  return outlined(t);
}

/** T6 `sock_awning.rattle`: 위로 통 튀었다 내려옴. 끝나면 멈춘 모습 N8. */
export const RATTLE_DY = [-3, -1];
export const RATTLE_MS = [50, 50];

/** R5·R5' `sock_awning.slide` 버팀: 차양 끝 쪽(왼쪽)으로 한 방향만. 설계 3-3 200·150·150. */
export const SLIDE_BRACE_DX = [-1, -2, -3];
/**
 * 떨어짐: flySock(12×7) 몸 왼쪽 위 자리 3곳 + 끝 칸(물통 입구). 끝 칸은 발이 아래로 꺾인 쪽(오른쪽 끝)이 물통 입구 안쪽 tealD 줄(y 221)에
 * 닿게 둔다. 다음 틱 `bucket.catch`의 N9(발끝이 왼쪽 테에 걸침)로 넘어간다. 칸 사이 위 끝 움직임은 21px 안(미리보기 검사).
 */
const [BX, BY] = BUCKET_LANDED;
export const SLIDE_FALL = [[SOCK_AWN_X - 2, 153], [SOCK_AWN_X - 3, 173], [SOCK_AWN_X - 2, 194], [BX + 2, BY - 5]];
/** 버팀 3칸 + 떨어짐 4칸 = 200·150·150 + 50·50·50·50 = 700ms = 42틱(설계 3-3 고정). */
export const SLIDE_MS = [200, 150, 150, 50, 50, 50, 50];

function fallingSock([x, y]) {
  const t = new Image(W, H);
  flySock(t, x, y, { flip: true }); // 뒤집으면 고무단이 오른쪽, 발이 왼쪽 아래로: N8(고무단 오른쪽)에서 떨어져 나온 같은 짝
  return t;
}

// ───────────── 튀는 유리 장식 N7' ─────────────

// 공 하나 3×3(트리 장식과 같은 실루엣): 왼쪽 빛, 오른쪽·아래 그늘, 위에 lav 고리.
// 그늘은 트리 위 공보다 두 단 어둡게: 튀어나간 공 뒤는 밝은 인도·벽(lint Y178·purL Y177)이라 트리 공 그늘(tealL·lint·yelD)은 묻힌다(미리보기 검사).
const BALL_SHADE = { [C.aqua]: C.teal, [C.white]: C.lav, [C.yel]: C.wood };
const BALL_LIGHT = { [C.aqua]: C.white, [C.white]: C.white, [C.yel]: C.yelL };
function ball(img, x, y, c) {
  stamp(img, x, y, ['.#.', '###', '.#.'], { '#': c });
  img.set(x, y + 1, BALL_LIGHT[c]);
  img.set(x + 2, y + 1, BALL_SHADE[c]);
  img.set(x + 1, y + 2, BALL_SHADE[c]); // 가운데·위는 몸 색 그대로
  img.set(x + 1, y - 1, C.lav);
}
/** 반짝 한 점(+ 모양 3px, white). 튀는 순간 유리가 부딪힌 빛. */
function glint(img, x, y) { img.set(x, y, C.white); img.set(x - 1, y, C.lint); img.set(x + 1, y, C.lint); }

// 무리 안 자리(무리 기준점에서 dx, dy). 왼쪽 무리는 바깥(−x)으로, 오른쪽 무리는 +x로 퍼지게 높이를 엇갈렸다.
const LEFT = [[0, 0, C.aqua], [-5, 8, C.white], [-1, 17, C.yel]];
const RIGHT = [[0, 3, C.white], [4, 13, C.aqua]];
const GLINTS = { left: [-3, 4], right: [4, 9] };

function ornamentsAt([lx, ly], [rx, ry]) {
  const t = new Image(W, H);
  for (const [dx, dy, c] of LEFT) ball(t, lx + dx, ly + dy, c);
  for (const [dx, dy, c] of RIGHT) ball(t, rx + dx, ry + dy, c);
  glint(t, lx + GLINTS.left[0], ly + GLINTS.left[1]);
  glint(t, rx + GLINTS.right[0], ry + GLINTS.right[1]);
  return t;
}

/** 무리 기준점 [왼쪽, 오른쪽] 길. short = T2(아래 단 가장자리 → 바닥 앞), fly = R4(가운데 단 가장자리 → 바깥 위). */
export const BURST_PATHS = {
  short: [[[TREE_X - 36, 153], [TREE_X + 27, 150]], [[TREE_X - 40, 172], [TREE_X + 31, 166]]],
  fly: [[[TREE_X - 30, 128], [TREE_X + 28, 126]], [[TREE_X - 47, 120], [TREE_X + 45, 118]]],
};
/** `ornaments.burst` 칸 시간: 설계 3-3 60·60을 50ms 배수로(ADR-0007 5절). 양말 날기(약 250~280ms)보다 짧아 R4 덧붙임 0틱. */
export const BURST_MS = [100, 100];

// ───────────── 내보내기 ─────────────

export const AWNING_FULL = {
  N8: sockN8(),
  rattle: RATTLE_DY.map((dy) => sockN8(0, dy)),
  slide: [...SLIDE_BRACE_DX.map((dx) => sockN8(dx, 0)), ...SLIDE_FALL.map(fallingSock)],
};
export const ORNAMENTS_FULL = {
  "N7'": ornamentsAt(...BURST_PATHS.fly[0]),
  short: BURST_PATHS.short.map((p) => ornamentsAt(...p)),
  fly: BURST_PATHS.fly.map((p) => ornamentsAt(...p)),
};
