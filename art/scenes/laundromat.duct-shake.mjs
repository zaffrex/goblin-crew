// 빨래방 v3 R2 덕트 흔들림 `dryer_3.duct_shake` (#1181, docs/design/screens/laundromat-v3.md 10-2 K1 그림 조건, PR #1251 Luna 리뷰).
// 3번 건조기가 덜컹(`rattle dryer_3`)하면 흔들림이 세로 덕트를 타고 올라가 가로 덕트를 따라 왼쪽으로 흘러, 걸린 옷걸이 밑에서 툭 튄다.
//   그다음 `hanger.drop`이 옷걸이를 떨어뜨린다. 그림이 "건조기 → 덕트 → 옷걸이"를 한 줄로 말해서 원인 낱말 "흔들림"이 대사 밖에도 보인다.
//   K1(건조기를 밟아도 R2)에서는 눈이 건조기(x 약 368)에 있고 옷걸이는 왼쪽 위 약 140px 밖이라, 이 줄이 눈을 옷걸이까지 끌고 가는 길이다.
// 손그림 0칸: 덕트는 배경 그림(laundromat.room.mjs `duct`)을 그대로 옮겨 찍는다. 걸이·판자 구멍·테이프는 벽에 고정이라 안 움직인다.
// 덕트는 배경에 그대로 있다. 장식 물건 `duct`(`ids: []`, 평소 `draw: null`)가 anim 동안만 "흔들린 덕트 + 비켜난 자리의 빈 벽"을 덮어 그린다.
//   칸에는 배경과 다른 픽셀만 넣는다(나머지는 투명이라 배경 덕트가 그대로 비친다). 그래서 둥지·걸린 옷걸이·까치는 그 위에 그대로 그려진다.
// 덕트 먼지(진마씨 선택지 A "R2 단서", #1181 Luna 12/3 그림 비용): ④ 혹이 갈고리 밑에서 튈 때 덕트 윗면에서 먼지가 톡 오르고,
//   ⑤ 혹이 가라앉은 뒤 흩어진 먼지가 덕트 앞으로 내려온다. 2px 혹만으로는 눈이 건조기에서 옷걸이까지 안 끌려가서, 옷걸이 자리에 "덜컹 맞았다"를 남긴다.
//   먼지는 공용 `puff` 모양(art/lib/fx.mjs)을 색만 바꿔 쓴다(손그림 0칸). 흰·회 먼지는 벽 cotton과 명도 차 0~44라 묻혀서 lav 몸으로 칠한다.
// 미리보기·검사: node docs/design/screens/laundromat-v3-duct-shake-preview.mjs

import { Image, EMPTY, C } from '../lib/pixel.mjs';
import { PUFF_ROWS } from '../lib/fx.mjs';
import { W, H, DUCT, duct } from './laundromat.room.mjs';

/** 가로 구간에서 흔들리지 않는 왼쪽 끝(판자 구멍에 박힌 쪽). endX + 8 */
export const DUCT_FIXED_LEFT = DUCT.endX + 8;

/** 가로 구간의 혹 하나: 가운데 c, 반폭 hw, 높이 a(px, 위로). 판자 쪽 끝은 0 */
export const bump = (c, a, hw = 36) => (x) =>
  x < DUCT_FIXED_LEFT ? 0 : -Math.round(a * Math.max(0, 1 - Math.abs(x - c) / hw));

/** 덕트 먼지 색: c 밝은 가장자리 lint, w 몸 lav, l 아래 그늘 dusk. 벽 cotton과 lav 91, 은색 덕트 white와 lav 118 명도 차 */
export const DUST_LEGEND = { c: C.lint, w: C.lav, l: C.dusk };

/**
 * 흔들림 자리 다섯(건조기 쪽 → 옷걸이 쪽). vx = 세로 구간 가로 옮김, run = 가로 구간 혹, dust = 먼지 { size, top, behind }.
 *   ① 세로 덕트가 오른쪽으로 2px 튐(건조기 덜컹 직후) ② 왼쪽으로 1px 되튀며 모서리 옆에 혹
 *   ③ 혹이 가로 덕트 가운데(걸이 316 옆)로 ④ 혹이 걸린 옷걸이 갈고리 밑(x 232, 갈고리 머리 x 228~234)에서 툭
 *      + 덕트 윗면 갈고리 오른쪽에서 먼지(12×5, 덕트 뒤) + 덕트 밑 벽 앞으로 떨어지는 먼지(7×4, 옷걸이 목 오른쪽)
 *   ⑤ 혹 가라앉음 + 떨어지던 먼지가 흩어져(9×4) 세모 어깨 높이로, 윗면 먼지는 1px 떠오르며 오른쪽으로 2px → 다음이 `hanger.drop`.
 *   먼지는 다 둥지(x ≤ 224) 오른쪽이다. 덕트 윗면 먼지만으로는 덕트·갈고리에 가려 1배에서 12px만 보여서(미리보기 실측), 벽 앞 먼지를 더했다.
 *   혹 가운데는 걸이 줄(150·236·316)과 무관하게 잡았다. 걸이는 벽에 고정이라 혹이 지나가면 1~2px 겹치거나 떠서 "덜컹"으로 읽힌다.
 */
export const DUCT_SHAKE_POSES = [
  { vx: 2 },
  { vx: -1, run: bump(350, 2) },
  { run: bump(292, 2) },
  { run: bump(232, 2), dust: [{ size: 1, cx: 239, top: 46, behind: true }, { size: 0, cx: 237, top: 65 }] },
  { dust: [{ size: 2, cx: 236, top: 69 }, { size: 1, cx: 241, top: 45, behind: true }] },
];
/** ms: 50·50·50·120·100 = 370ms. ④·⑤는 먼지가 눈을 옷걸이로 끄는 칸이라 길게(220ms는 깜빡임 수준, Luna #1181 12/3) */
export const DUCT_SHAKE_MS = [50, 50, 50, 120, 100];

/** 먼지 찍기(화면 좌표, 가운데 cx·윗줄 top). behind면 이미 그린 덕트 픽셀은 안 덮는다(덕트 윗면 뒤에서 피어오름) */
export function ductDust(img, { size, cx, top, behind = false }) {
  const rows = PUFF_ROWS[size];
  const x0 = Math.round(cx - rows[0].length / 2);
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    const col = DUST_LEGEND[ch];
    if (col === undefined) return;
    if (behind && img.get(x0 + i, top + j) !== EMPTY) return;
    img.set(x0 + i, top + j, col);
  }));
}

/**
 * 흔들림 칸 하나. `drawBgNoDuct`는 덕트만 뺀 화면 배경(덕트가 비켜난 자리에 보일 벽·천장·들창)을 그린다.
 * 배경(덕트 있음)과 다른 픽셀만 찍는다.
 */
export function ductShakeFrame(drawBgNoDuct, { vx = 0, run = null, dust = null } = {}) {
  return (img) => {
    const clean = new Image(W, H);
    drawBgNoDuct(clean);
    const rest = new Image(W, H);
    duct(rest);
    const moved = new Image(W, H);
    duct(moved, { vx, runDy: run });
    for (const d of dust ?? []) ductDust(moved, d);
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
