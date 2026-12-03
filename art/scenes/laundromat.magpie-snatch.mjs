// 빨래방 v3 「カササギとハンガー」 R4' 까치 낚아채기 1칸 (#1181, docs/design/screens/laundromat-v3-story.md 7-1·7-2절, 15칸 중 15칸째).
// 7-1 표 "낚아채기(날며 무는 칸)": 날개를 든 날기 포즈 `MAGPIE_FLY.up`(화면 1 재사용) + 부리 끝에 매단 열쇠 `BEAK_KEY`(고리 5×5 + 자루).
//   열쇠는 바구니에서 문 열쇠(`magpieSitKey`)와 같은 그림이라, 날아 돌아와 앉아도 같은 물건으로 읽힌다.
//   고리 윗테가 부리 끝 바로 밑에 붙고, 열쇠를 외곽선째 먼저 그린 뒤 까치를 위에 찍어 부리 ink가 고리 위 외곽선이 된다("물었다").
//   손그림 픽셀은 0이다(날기 포즈·부리 열쇠 둘 다 있는 그림). 합성 한 장이라 7-1 셈으로 1칸이다(자는 까치 + 문 옷걸이와 같은 셈).
//
// 이 칸을 쓰는 anim(`magpie`, 키는 v3 JSON 그대로):
//   peek: 바구니에서 딴청(smug, 오른쪽 봄) → 내려다보기 포즈를 **좌우 뒤집어** 왼쪽 아래(벽에 기댄 열쇠 쪽)를 본다(0칸).
//         v2 `MAGPIE_SIT.peek`은 오른쪽 아래를 봐서 그대로 쓰면 열쇠 반대쪽을 본다.
//   snatch: 날기 포즈를 뒤집어(왼쪽 봄) 바구니 → 열쇠까지 세 자리(0칸) → 이 칸(뒤집음)을 갈고리 고리 자리에 16ms(1틱), hold.
//           16ms는 열쇠가 부리와 갈고리에 둘 다 보이는 틈을 한 틱으로 줄인다(7-2 R4_steal). 다음 `gap.lean_fall`이 갈고리 열쇠를 지운다.
//   fly_basket: 이 칸(안 뒤집음, 오른쪽 봄)을 열쇠 자리 → 바구니 쪽으로 세 자리 옮김(0칸) → 열쇠 문 앉은 까치(멈춘 모습과 같은 그림).
// 좌우 뒤집기는 엔진이 아니라 이 코드가 칸을 구울 때 flipAx로 한다(결정 7eddc391).
// 아직 빌드(art/build.mjs)에 연결하지 않았다. v3 anim 시트 PR에서 Theo가 `SNATCH_ANIM`을 `magpie` anims에 붙인다(결정 5e098725).
// 미리보기·검사: node docs/design/screens/laundromat-v3-snatch-preview.mjs

import { Image } from '../lib/pixel.mjs';
import { stamp, outlined } from '../lib/texture.mjs';
import { MAGPIE_FLY, MAGPIE_LEGEND } from './magpie_nest.objects.mjs';
import { MAGPIE_SIT_POSES, BEAK_KEY_ROWS, BEAK_KEY_LEGEND, magpieSitKey } from './laundromat.objects.mjs';
import { LEAN_KEY } from './laundromat.lean-hanger.mjs';

/** 선반 빈 바구니 위 앉은 까치 상자(20×18, 결정 58832d3a). art/scenes/laundromat.mjs SHELF_SIT과 같은 값 */
export const SHELF_SIT = { x: 231, y: 134 };
/** 날기 포즈 `up`에서 부리 열쇠 고리 왼쪽 위(포즈 상자 기준). 부리 끝 (23,7) 바로 밑에 고리 윗테(21~23, 8)가 온다 */
export const FLY_KEY_AT = { x: 20, y: 8 };
/** 날며 문 칸 판 크기(외곽선 포함): 포즈 24 + 열쇠가 오른쪽으로 2px + 외곽선 1 = 26, 열쇠 아래 끝 17 + 외곽선 1 = 19 */
export const FLY_KEY_BOX = { w: 26, h: 19 };

/** 날며 열쇠를 문 까치 판(26×19, 오른쪽 봄). 열쇠(외곽선째) → 까치 순서 */
function flyKeyTile() {
  const k = new Image(FLY_KEY_BOX.w, FLY_KEY_BOX.h);
  stamp(k, FLY_KEY_AT.x, FLY_KEY_AT.y, BEAK_KEY_ROWS, BEAK_KEY_LEGEND);
  const t = outlined(k);
  stamp(t, 0, 0, MAGPIE_FLY.up, MAGPIE_LEGEND);
  return t;
}
const FLY_KEY_TILE = flyKeyTile();

/**
 * 날며 열쇠를 문 까치 한 장(새 칸 1). (x, y) = 26×19 판 왼쪽 위. flip: 판 가운데 세로줄(x + 13)로 좌우 뒤집기(0칸, 왼쪽 봄).
 */
export function magpieFlyKey(img, x, y, { flip = false } = {}) {
  img.blit(FLY_KEY_TILE, x, y, flip ? { flipAx: FLY_KEY_BOX.w / 2 } : {});
}

/** 날기 포즈 한 장(재사용 0칸). 포즈 판 24 폭 가운데(x + 12)로 뒤집는다 */
export function magpieFlyPose(img, pose, x, y, { flip = false } = {}) {
  const rows = MAGPIE_FLY[pose];
  const t = new Image(rows[0].length, rows.length);
  stamp(t, 0, 0, rows, MAGPIE_LEGEND);
  img.blit(t, x, y, flip ? { flipAx: t.w / 2 } : {});
}

/** 앉은 까치 포즈를 아무 자리에(20×18 상자, 가운데 x + 10으로 뒤집기). v2 열쇠 자리 비움은 안 건다(v2 둥지 전용, 결정 c21eff40) */
export function magpieSitPose(img, pose, { x, y, flip = false }) {
  const t = new Image(20, 18);
  stamp(t, 0, 0, MAGPIE_SIT_POSES[pose], MAGPIE_LEGEND);
  img.blit(t, x, y, flip ? { flipAx: 10 } : {});
}

/**
 * 채 가는 자리: 뒤집은 판의 부리 열쇠 고리(판 x 1~5, y 8~12)를 벽에 기댄 열쇠 고리(LEAN_KEY 184,207 8×8) 안에 두고 2px 들어 올린다.
 *   고리 가운데 (188, 208)는 기댄 고리 가운데 (187.5, 210.5)에서 위로 2.5px·오른쪽 0.5px. 갈고리에서 막 뽑아 올린 자리다.
 *   1px 오른쪽은 고리 아래 이 yelD가 세탁기 테 lint(차 29) 위에 오지 않게 한 것이다(plum 앞으로).
 */
export const SNATCH_AT = { x: LEAN_KEY.x + 1, y: LEAN_KEY.y - 2 - FLY_KEY_AT.y };

/**
 * 바구니 → 열쇠 날기 세 자리(왼쪽 봄, 날갯짓 down → up → down, 그다음 이 칸 up). 포즈 판 왼쪽 위.
 *   바구니(231,134)에서 왼쪽 아래로 약 20px씩. 셔터 판(x ≤ 152)·벽에 기댄 옷걸이 철사(x 172~196) 위를 안 지난다(마지막 자리만 옷걸이 위 끝 앞).
 */
export const SNATCH_PATH = [
  { pose: 'down', x: 219, y: 146 },
  { pose: 'up', x: 205, y: 166 },
  { pose: 'down', x: 192, y: 186 },
];
/** 열쇠 → 바구니 날기 세 자리(오른쪽 봄, 이 칸). 판 왼쪽 위. 마지막에 바구니 열쇠 문 앉은 까치로 내려앉는다 */
export const BASKET_PATH = [
  { x: 192, y: 186 },
  { x: 204, y: 165 },
  { x: 216, y: 146 },
];

/**
 * `magpie` anim 셋(키는 v3 JSON `gap_hook` show 그대로, 최종 ms는 v3 anim 시트 PR replay에서 Theo).
 *   peek: smug 80 → 뒤집은 내려다보기 900(왼쪽 아래 = 열쇠 쪽). 끝 칸에서 바로 snatch로 이어 날아오른다(smug로 안 돌아감). 합 980ms.
 *   snatch: 날기 70 × 3 + 채 감 16(1틱) = 226ms, hold. 다음 같은 대상 anim(fly_basket)이 붙듦을 푼다.
 *   fly_basket: 이 칸 70 × 3 + 바구니 앉음 100 = 310ms. 끝 칸 = 멈춘 모습(sitShelfKey)과 같은 그림.
 */
export const SNATCH_ANIM = {
  peek: {
    ms: [80, 900],
    frames: [(img) => magpieSitPose(img, 'smug', SHELF_SIT), (img) => magpieSitPose(img, 'peek', { ...SHELF_SIT, flip: true })],
  },
  snatch: {
    ms: [70, 70, 70, 16],
    frames: [
      ...SNATCH_PATH.map((p) => (img) => magpieFlyPose(img, p.pose, p.x, p.y, { flip: true })),
      (img) => magpieFlyKey(img, SNATCH_AT.x, SNATCH_AT.y, { flip: true }),
    ],
    hold: true,
  },
  fly_basket: {
    ms: [70, 70, 70, 100],
    frames: [...BASKET_PATH.map((p) => (img) => magpieFlyKey(img, p.x, p.y)), (img) => magpieSitKey(img, SHELF_SIT)],
  },
};
