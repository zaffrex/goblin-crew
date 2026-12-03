// 빨래방 v3 R2 덕트 흔들림 `dryer_3.duct_shake` (#1181, docs/design/screens/laundromat-v3.md 10-2 K1 그림 조건, PR #1251 Luna 리뷰).
// 3번 건조기가 덜컹(`rattle dryer_3`)하면 흔들림이 세로 덕트를 타고 올라가 가로 덕트를 따라 왼쪽으로 흘러, 걸린 옷걸이 밑에서 툭 튄다.
//   그다음 `hanger.drop`이 옷걸이를 떨어뜨린다. 그림이 "건조기 → 덕트 → 옷걸이"를 한 줄로 말해서 원인 낱말 "흔들림"이 대사 밖에도 보인다.
//   K1(건조기를 밟아도 R2)에서는 눈이 건조기(x 약 368)에 있고 옷걸이는 왼쪽 위 약 140px 밖이라, 이 줄이 눈을 옷걸이까지 끌고 가는 길이다.
// 손그림 0칸: 덕트는 배경 그림(laundromat.room.mjs `duct`)을 그대로 옮겨 찍는다. 걸이·판자 구멍·테이프는 벽에 고정이라 안 움직인다.
// 덕트는 배경에 그대로 있다. 장식 물건 `duct`(`ids: []`, 평소 `draw: null`)가 anim 동안만 "흔들린 덕트 + 비켜난 자리의 빈 벽"을 덮어 그린다.
//   칸에는 배경과 다른 픽셀만 넣는다(나머지는 투명이라 배경 덕트가 그대로 비친다). 그래서 둥지·걸린 옷걸이·까치는 그 위에 그대로 그려진다.
// 미리보기·검사: node docs/design/screens/laundromat-v3-duct-shake-preview.mjs

import { Image, EMPTY } from '../lib/pixel.mjs';
import { W, H, DUCT, duct } from './laundromat.room.mjs';

/** 가로 구간에서 흔들리지 않는 왼쪽 끝(판자 구멍에 박힌 쪽). endX + 8 */
export const DUCT_FIXED_LEFT = DUCT.endX + 8;

/** 가로 구간의 혹 하나: 가운데 c, 반폭 hw, 높이 a(px, 위로). 판자 쪽 끝은 0 */
export const bump = (c, a, hw = 36) => (x) =>
  x < DUCT_FIXED_LEFT ? 0 : -Math.round(a * Math.max(0, 1 - Math.abs(x - c) / hw));

/**
 * 흔들림 자리 넷(건조기 쪽 → 옷걸이 쪽). vx = 세로 구간 가로 옮김, run = 가로 구간 혹.
 *   ① 세로 덕트가 오른쪽으로 2px 튐(건조기 덜컹 직후) ② 왼쪽으로 1px 되튀며 모서리 옆에 혹
 *   ③ 혹이 가로 덕트 가운데(걸이 316 옆)로 ④ 혹이 걸린 옷걸이 갈고리 밑(x 232, 갈고리 머리 x 228~234)에서 툭 → 다음이 `hanger.drop`.
 *   혹 가운데는 걸이 줄(150·236·316)과 무관하게 잡았다. 걸이는 벽에 고정이라 혹이 지나가면 1~2px 겹치거나 떠서 "덜컹"으로 읽힌다.
 */
export const DUCT_SHAKE_POSES = [
  { vx: 2 },
  { vx: -1, run: bump(350, 2) },
  { run: bump(292, 2) },
  { run: bump(232, 2) },
];
/** ms: 50·50·50·70 = 220ms. ④는 옷걸이가 튕기는 칸이라 조금 길게 */
export const DUCT_SHAKE_MS = [50, 50, 50, 70];

/**
 * 흔들림 칸 하나. `drawBgNoDuct`는 덕트만 뺀 화면 배경(덕트가 비켜난 자리에 보일 벽·천장·들창)을 그린다.
 * 배경(덕트 있음)과 다른 픽셀만 찍는다.
 */
export function ductShakeFrame(drawBgNoDuct, { vx = 0, run = null } = {}) {
  return (img) => {
    const clean = new Image(W, H);
    drawBgNoDuct(clean);
    const rest = new Image(W, H);
    duct(rest);
    const moved = new Image(W, H);
    duct(moved, { vx, runDy: run });
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const r = rest.get(x, y), m = moved.get(x, y);
        if (r === EMPTY && m === EMPTY) continue;
        const want = m !== EMPTY ? m : clean.get(x, y);
        const have = r !== EMPTY ? r : clean.get(x, y);
        if (want !== have) img.set(x, y, want);
      }
  };
}
