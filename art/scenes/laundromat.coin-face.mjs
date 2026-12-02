// 빨래방 v3 「カササギとハンガー」 100엔 앞면 1칸 + 100엔 문 앉은 까치 1칸 (#1181, docs/design/screens/laundromat-v3-story.md 2-1절 R5·R6, 7-1절, 15칸 중 10·11칸째).
//
// 100엔 앞면(새 칸 1): 몸 7×7 + 외곽선 = 9×9. 한 그림을 세 곳에 쓴다(7-1 "같은 그림").
//   ① 반환구에 걸친 거스름돈(R5 원인 칸, `coin` 멈춘 모습): 자판기 잔돈 반환구(5×4 어두운 입) 아래 턱 위로 동전 위 끝 2줄이 들어가
//      입 밖으로 앞면이 나와 걸쳐 있다. 입보다 넓은 동전이라, 턱 줄보다 위는 입 안(테 lav 줄 아래, 입 폭 안)에서만 보인다.
//      입 안에서는 ink 외곽선을 안 그리고 은색 몸만 보인다(ink ↔ 입 plum은 명도 차가 작아 테두리가 입에 묻힌다).
//      그래서 어두운 입 속에 은색 윗테가 빛나고 그 아래로 앞면이 걸쳐 나온 모양이 된다. 보이는 몸 7×7(설계 G1 R5 "앞면 ≥ 6×6").
//   ② 장대 끝 carry(R6 원인 칸, 배지도 이 칸 그대로): 9×9 통째. `CARRY_MAX` 20×20 안, 배지 자리 26×24 안.
//   ③ 100엔을 문 앉은 까치(새 칸 1, 아래).
// 은색이다(금색은 열쇠 전용 약속, 그리고 진짜 100엔도 은색). v2 굴러가는 동전(서기 3×5·눕기 5×3)과 같은 lint · white · lav · dusk 단이다.
//   v2 동전은 옆모습이라 R5 원인 칸 "짧은 변 ≥ 6"을 못 채워서 앞면을 새로 그렸다. 떨어져 구르는 박자는 v2 `spill_coin` 칸 재사용(0칸).
// 병뚜껑(같은 7×7 은색)과 가르는 것: 병뚜껑은 외곽선이 톱니로 튀어나오고 반짝이 왼쪽 위 덩어리다. 동전은 외곽선이 매끈한 원이고,
//   테 안쪽에 lav 홈 고리가 한 바퀴 돌아 "테 + 가운데 면"이 보인다(동전 그림의 약속). 가운데 면에 white 1점을 둔다.
//   첫 시안(가운데 dusk 점 1개)은 4배에서 볼트 머리·단추로 읽혀서 버렸다. 홈 고리 없는 시안은 쇠구슬로 읽혔다.
//
// 100엔을 문 앉은 까치(새 칸 1, 합성): smug 앉음 + 100엔 앞면. R6 셋째 anim `magpie.bite_coin`(hold, 결정 efe78680)의 칸이고
//   R6 뒤 바구니 자리 멈춘 모습이다. 부리가 오른쪽 위로 치켜든 smug 그대로라, 100엔을 부리 끝에 들어 "뽐낸다"(v3.1 V8 거래 성립).
//   부리 끝(상자 19열 0줄)이 동전 왼쪽 아래 몸 1px를 덮는다(동전 → 까치 순서로 찍어 부리 ink가 위). 동전은 머리와 안 겹친다.
//   열쇠 문 까치처럼 동전을 부리 밑에 매달면 동전이 머리에 붙어 "눈 위 안경"으로 읽혀서 버렸다(4배 시안 4장 중).
// 아직 빌드(art/build.mjs)에 연결하지 않았다. v3 화면 JSON이 `coin` 핫스팟·`magpie` 선반 줄을 만들면 물건 시트에 붙인다(결정 90a1246f).
// 미리보기·검사: node docs/design/screens/laundromat-v3-coin-preview.mjs

import { C, Image, EMPTY } from '../lib/pixel.mjs';
import { stamp, outlined } from '../lib/texture.mjs';
import { VEND_COIN_RETURN } from './laundromat.vending.mjs';
import { magpieSitHolding } from './laundromat.objects.mjs';

/** 100엔 앞면 몸 7×7. W white(빛) · c lint(면) · d lav(홈 고리·그늘) · D dusk(오른쪽 아래 테 그늘) */
export const COIN_FACE_ROWS = [
  '..WWc..',
  '.Wdddc.',
  'Wdcccdd',
  'WdWccdD',
  'cdcccdD',
  '.cdddD.',
  '..dDD..',
];
export const COIN_FACE_LEGEND = { W: C.white, c: C.lint, d: C.lav, D: C.dusk };
/** 외곽선 포함 크기 */
export const COIN_FACE = { w: 9, h: 9 };

/** 100엔 앞면 한 장. (x, y) = 외곽선 포함 9×9 상자 왼쪽 위. ② 장대 끝 carry·배지는 이 칸 그대로다. */
export function coinFace(img, x, y) {
  const t = new Image(COIN_FACE.w, COIN_FACE.h);
  stamp(t, 1, 1, COIN_FACE_ROWS, COIN_FACE_LEGEND);
  img.blit(outlined(t), x, y);
}

/** ① 반환구 입(아래 턱 줄 = 입 위 끝 + h − 1)보다 위로 들어가는 동전 줄 수(외곽선 1 + 몸 윗테 1) */
const RETURN_TUCK = 2;
/**
 * ① 반환구에 걸친 100엔 상자(화면 좌표). vx, vy = 자판기 상자 왼쪽 위.
 * 가로는 입 가운데(5px 입의 가운데 열)에 동전 가운데를 맞춘다.
 */
export function coinInReturnBox(vx, vy) {
  const R = VEND_COIN_RETURN;
  return {
    x: vx + R.x + Math.floor(R.w / 2) - Math.floor(COIN_FACE.w / 2),
    y: vy + R.y + R.h - 1 - RETURN_TUCK,
    w: COIN_FACE.w,
    h: COIN_FACE.h,
  };
}
/**
 * ① 반환구에 걸친 100엔(R5 `coin` 멈춘 모습). 입 아래 턱 줄보다 위에 오는 동전 픽셀은 입 안(테 줄 아래, 입 폭 안)에서만,
 * 그것도 ink 외곽선 빼고 몸만 보인다.
 * 자판기는 자기 물건이 그대로 그리니 여기서는 동전만 찍는다(자판기 위 층).
 */
export function coinInReturn(img, vx, vy) {
  const R = VEND_COIN_RETURN;
  const b = coinInReturnBox(vx, vy);
  const t = new Image(COIN_FACE.w, COIN_FACE.h);
  coinFace(t, 0, 0);
  const lipY = vy + R.y + R.h - 1;
  const mx0 = vx + R.x, mx1 = vx + R.x + R.w - 1;
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      const c = t.get(x, y);
      if (c === EMPTY) continue;
      const X = b.x + x, Y = b.y + y;
      if (Y < lipY && (c === C.ink || !(X >= mx0 && X <= mx1 && Y > vy + R.y))) continue;
      img.set(X, Y, c);
    }
}

/** ③ 앉은 까치 상자(20×18) 왼쪽 위에서 본 100엔 몸(외곽선 안) 왼쪽 위. 몸 (19, 0)이 부리 끝(19, 0)과 겹친다 */
export const COIN_IN_BEAK = { x: 19, y: -3 };
/**
 * ③ 100엔을 문 앉은 까치. (x, y) = 20×18 앉은 까치 상자 왼쪽 위(바구니 자리 231,134, 결정 584e8abb).
 * 동전이 상자 위로 4px(외곽선 포함), 오른쪽으로 7px 나간다. flip: 까치 + 동전을 함께 상자 가운데 세로줄로 뒤집기(0칸, 결정 7eddc391).
 */
export function magpieSitCoin(img, x, y, { flip = false } = {}) {
  magpieSitHolding(img, (t, ox, oy) => stamp(t, ox + COIN_IN_BEAK.x, oy + COIN_IN_BEAK.y, COIN_FACE_ROWS, COIN_FACE_LEGEND), { x, y, flip });
}
