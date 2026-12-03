// 빨래방 v3 R2 덕트 흔들림 `dryer_3.duct_shake` 미리보기·검사 (#1181, laundromat-v3.md 10-2 K1 그림 조건). 원본: art/scenes/laundromat.duct-shake.mjs
// 실행: node docs/design/screens/laundromat-v3-duct-shake-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-duct-shake-3x.png  덕트 둘레(x 80~400, y 10~170) 멈춤 → 흔들림 ①~④ → 옷걸이 떨어짐 첫 칸, 3배 세로로
//   laundromat-v3-duct-shake-1x.png  같은 여섯 장 화면 전체 1배(2열)
// 검사(어기면 종료 코드 1):
//   - 옮김 0 자리 칸은 픽셀 0개(배경 덕트와 같음 = 끝나고 안 튐)
//   - 칸마다 배경과 다른 픽셀 ≥ 60(1배에서 움직임이 보일 만큼)
//   - 칸 픽셀이 덕트 둘레(걸이 줄 위 ~ 건조기 위 끝 164) 밖에 없음
//   - ④ 혹 꼭대기 줄이 걸린 옷걸이 갈고리 머리(x 228~234)를 덮음
//   - 판자 구멍 쪽(x < endX + 8)은 안 움직임
//   - ms 합 ≤ 250, 칸마다 ≤ 80

import { writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Image, EMPTY, indexedPng } from '../../../art/lib/pixel.mjs';
import { SCENE } from '../../../art/scenes/laundromat.mjs';
import { DUCT } from '../../../art/scenes/laundromat.room.mjs';
import { DUCT_SHAKE_POSES, DUCT_SHAKE_MS, DUCT_FIXED_LEFT, bump } from '../../../art/scenes/laundromat.duct-shake.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 480, H = 270;
const problems = [];
const check = (ok, msg) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`);
  if (!ok) problems.push(msg);
};

const anim = SCENE.anims['dryer_3.duct_shake'];
const O = SCENE.objects;
/** R1 뒤·R2 전 화면: 배경 → (덕트 칸) → 둥지 → 걸린 옷걸이 → 바구니 까치 → 셔터 → 건조기(그리는 순서, laundromat.mjs 머리 주석) */
const shot = (ductFrame, hangerDraw = O.hanger.draw) => {
  const s = new Image(W, H);
  SCENE.bg(s);
  ductFrame?.(s);
  O.nest.draw(s);
  hangerDraw(s);
  O.magpie.states.at(-1).draw(s);
  O.shutter.draw(s);
  O.dryer_3.draw(s);
  return s;
};
const layer = (draw) => {
  const t = new Image(W, H);
  draw(t);
  return t;
};
const pixels = (img) => {
  const o = [];
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) o.push([x, y]);
  return o;
};

// ── 옮김 0 = 픽셀 0
const { ductShakeFrame } = await import('../../../art/scenes/laundromat.duct-shake.mjs');
const zero = pixels(layer(ductShakeFrame((img) => SCENE.bg(img), {})));
check(zero.length === 0, `옮김 0 자리 칸 픽셀 ${zero.length} = 0 (배경 덕트와 같음)`);

// ── 칸마다
const frames = anim.frames.map(layer);
const AREA = { x0: DUCT.endX - 4, x1: DUCT.x + DUCT.w + 3, y0: DUCT.runY - 3, y1: DUCT.bottom - 1 };
frames.forEach((f, i) => {
  const px = pixels(f);
  check(px.length >= 60, `칸 ${i + 1}: 바뀐 픽셀 ${px.length} ≥ 60`);
  check(px.every(([x, y]) => x >= AREA.x0 && x <= AREA.x1 && y >= AREA.y0 && y <= AREA.y1), `칸 ${i + 1}: 덕트 둘레(${AREA.x0}~${AREA.x1} × ${AREA.y0}~${AREA.y1}) 안`);
  check(px.every(([x, y]) => x >= DUCT_FIXED_LEFT || y > DUCT.runY + DUCT.runH + 2), `칸 ${i + 1}: 판자 쪽 x < ${DUCT_FIXED_LEFT} 안 움직임`);
});
const last = DUCT_SHAKE_POSES.at(-1).run;
const top = Math.min(...[...Array(W).keys()].map(last));
const topXs = [...Array(W).keys()].filter((x) => last(x) === top);
check(topXs[0] <= 228 && topXs.at(-1) >= 234, `④ 혹 꼭대기(${-top}px) x ${topXs[0]}~${topXs.at(-1)} ⊇ 갈고리 머리 228~234`);
check(bump(300, 2)(DUCT.endX + 2) === 0, '판자 구멍 쪽 혹 높이 0');

// ── 시간
const sum = DUCT_SHAKE_MS.reduce((a, b) => a + b, 0);
check(sum <= 250 && DUCT_SHAKE_MS.every((m) => m <= 80), `ms ${DUCT_SHAKE_MS.join('·')} = ${sum} ≤ 250, 칸마다 ≤ 80`);
console.log('새 칸: 0(배경 덕트 옮겨 찍기). 시트 칸 +4, R2 연출 +220ms(건조기 덜컹 뒤 → 옷걸이 떨어짐 앞)');

// ── 출력
const shots = [shot(null), ...anim.frames.map((f) => shot(f)), shot(null, SCENE.anims['hanger.drop'].frames[0])];
const CROP = { x: 80, y: 10, w: 320, h: 160 };
const S = 3, GAP = 4;
const tall = new Image(CROP.w, shots.length * (CROP.h + GAP) - GAP);
shots.forEach((s, i) => {
  for (let y = 0; y < CROP.h; y++) for (let x = 0; x < CROP.w; x++) tall.set(x, i * (CROP.h + GAP) + y, s.get(CROP.x + x, CROP.y + y));
});
writeFileSync(join(HERE, 'laundromat-v3-duct-shake-3x.png'), indexedPng(tall, S));
const grid = new Image(W * 2 + GAP, 3 * (H + GAP) - GAP);
shots.forEach((s, i) => grid.blit(s, (i % 2) * (W + GAP), Math.floor(i / 2) * (H + GAP)));
writeFileSync(join(HERE, 'laundromat-v3-duct-shake-1x.png'), indexedPng(grid, 1));
console.log('쓴 파일: laundromat-v3-duct-shake-3x.png, laundromat-v3-duct-shake-1x.png');

if (problems.length) {
  console.log(`\n${problems.length}개 실패`);
  process.exit(1);
}
