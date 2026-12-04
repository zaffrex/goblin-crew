// 빨래방 v3 R2 덕트 흔들림 `dryer_3.duct_shake` 미리보기·검사 (#1181, laundromat-v3.md 10-2 K1 그림 조건). 원본: art/scenes/laundromat.duct-shake.mjs
// 실행: node docs/design/screens/laundromat-v3-duct-shake-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-duct-shake-3x.png  덕트 둘레(x 80~400, y 10~170) 멈춤 → 흔들림 ①~⑤ → 옷걸이 떨어짐 첫 칸, 3배 세로로
//   laundromat-v3-duct-shake-1x.png  같은 일곱 장 화면 전체 1배(2열)
//   laundromat-v3-duct-dust-4x.png   옷걸이 둘레(x 180~280, y 30~110) 멈춤 → 먼지 칸 ④⑤ → 떨어짐 첫 칸, 4배 가로로
// 검사(어기면 종료 코드 1):
//   - 옮김 0 자리 칸은 픽셀 0개(배경 덕트와 같음 = 끝나고 안 튐)
//   - 흔들림 칸(vx·run 있음)마다 배경과 다른 픽셀 ≥ 60(1배에서 움직임이 보일 만큼), 먼지만 있는 칸은 ≥ 10
//   - 먼지: 둥지(x ≤ 224)와 안 겹침, 먼지 색이 뒤 벽 cotton과 명도 차 ≥ 30(결정 fac85337), 먼지 픽셀이 화면에 보임(덕트·둥지·옷걸이에 안 가려진 것 ≥ 25)
//   - 칸 픽셀이 덕트 둘레(걸이 줄 위 ~ 건조기 위 끝 164) 밖에 없음
//   - ④ 혹 꼭대기 줄이 걸린 옷걸이 갈고리 머리(x 228~234)를 덮음
//   - 판자 구멍 쪽(x < endX + 8)은 안 움직임
//   - ms 합 ≤ 400, 칸마다 ≤ 120

import { writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Image, EMPTY, C, PALETTE, indexedPng } from '../../../art/lib/pixel.mjs';
import { SCENE } from '../../../art/scenes/laundromat.mjs';
import { DUCT } from '../../../art/scenes/laundromat.room.mjs';
import { DUCT_SHAKE_POSES, DUCT_SHAKE_MS, DUCT_FIXED_LEFT, bump, ductDust } from '../../../art/scenes/laundromat.duct-shake.mjs';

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
const AREA = { x0: DUCT.endX - 4, x1: DUCT.x + DUCT.w + 3, y0: DUCT.runY - 7, y1: DUCT.bottom - 1 };
frames.forEach((f, i) => {
  const px = pixels(f);
  const pose = DUCT_SHAKE_POSES[i];
  const min = pose.vx || pose.run ? 60 : 10;
  check(px.length >= min, `칸 ${i + 1}: 바뀐 픽셀 ${px.length} ≥ ${min}`);
  check(px.every(([x, y]) => x >= AREA.x0 && x <= AREA.x1 && y >= AREA.y0 && y <= AREA.y1), `칸 ${i + 1}: 덕트 둘레(${AREA.x0}~${AREA.x1} × ${AREA.y0}~${AREA.y1}) 안`);
  check(px.every(([x, y]) => x >= DUCT_FIXED_LEFT || y > DUCT.runY + DUCT.runH + 2), `칸 ${i + 1}: 판자 쪽 x < ${DUCT_FIXED_LEFT} 안 움직임`);
});
// ── 먼지
const NEST_RIGHT = 224;
const Y = Object.fromEntries(PALETTE.map(([r, g, b], i) => [i, Math.round(0.299 * r + 0.587 * g + 0.114 * b)]));
DUCT_SHAKE_POSES.forEach((pose, i) => {
  if (!pose.dust) return;
  const d = new Image(W, H);
  for (const p of pose.dust) ductDust(d, p);
  const px = pixels(d);
  check(px.every(([x]) => x > NEST_RIGHT), `칸 ${i + 1} 먼지: 왼쪽 끝 x ${Math.min(...px.map(([x]) => x))} > 둥지 오른쪽 ${NEST_RIGHT}`);
  const cols = new Set(px.map(([x, y]) => d.get(x, y)));
  const low = [...cols].filter((c) => Math.abs(Y[c] - Y[C.cotton]) < 30);
  check(low.length === 0, `칸 ${i + 1} 먼지 색이 벽 cotton과 명도 차 ≥ 30 (${[...cols].map((c) => Math.abs(Y[c] - Y[C.cotton])).join('·')})`);
  const full = shot(anim.frames[i]);
  const seen = px.filter(([x, y]) => full.get(x, y) === d.get(x, y)).length;
  check(seen >= 25, `칸 ${i + 1} 먼지: 화면에 보이는 픽셀 ${seen} ≥ 25 (덕트·둥지·옷걸이 뒤로 다 안 숨음)`);
});

const last = DUCT_SHAKE_POSES.findLast((p) => p.run).run;
const top = Math.min(...[...Array(W).keys()].map(last));
const topXs = [...Array(W).keys()].filter((x) => last(x) === top);
check(topXs[0] <= 228 && topXs.at(-1) >= 234, `④ 혹 꼭대기(${-top}px) x ${topXs[0]}~${topXs.at(-1)} ⊇ 갈고리 머리 228~234`);
check(bump(300, 2)(DUCT.endX + 2) === 0, '판자 구멍 쪽 혹 높이 0');

// ── 시간
const sum = DUCT_SHAKE_MS.reduce((a, b) => a + b, 0);
check(sum <= 400 && DUCT_SHAKE_MS.every((m) => m <= 120), `ms ${DUCT_SHAKE_MS.join('·')} = ${sum} ≤ 400, 칸마다 ≤ 120`);
console.log(`새 손그림 칸: 0(배경 덕트 옮겨 찍기 + 공용 puff 색 바꿈). 시트 칸 ${DUCT_SHAKE_POSES.length}, R2 연출 +${sum}ms(건조기 덜컹 뒤 → 옷걸이 떨어짐 앞)`);

// ── 출력
const shots = [shot(null), ...anim.frames.map((f) => shot(f)), shot(null, SCENE.anims['hanger.drop'].frames[0])];
const CROP = { x: 80, y: 10, w: 320, h: 160 };
const S = 3, GAP = 4;
const tall = new Image(CROP.w, shots.length * (CROP.h + GAP) - GAP);
shots.forEach((s, i) => {
  for (let y = 0; y < CROP.h; y++) for (let x = 0; x < CROP.w; x++) tall.set(x, i * (CROP.h + GAP) + y, s.get(CROP.x + x, CROP.y + y));
});
writeFileSync(join(HERE, 'laundromat-v3-duct-shake-3x.png'), indexedPng(tall, S));
const grid = new Image(W * 2 + GAP, Math.ceil(shots.length / 2) * (H + GAP) - GAP);
shots.forEach((s, i) => grid.blit(s, (i % 2) * (W + GAP), Math.floor(i / 2) * (H + GAP)));
writeFileSync(join(HERE, 'laundromat-v3-duct-shake-1x.png'), indexedPng(grid, 1));
// 먼지 가까이: 옷걸이 둘레(x 180~280, y 30~110) 멈춤 · 먼지 칸들 · 떨어짐 첫 칸, 4배 가로로
const NEAR = { x: 180, y: 30, w: 100, h: 80 };
const nearShots = [shots[0], ...DUCT_SHAKE_POSES.flatMap((p, i) => (p.dust ? [shots[i + 1]] : [])), shots.at(-1)];
const near = new Image(nearShots.length * (NEAR.w + 2) - 2, NEAR.h);
nearShots.forEach((s, i) => {
  for (let y = 0; y < NEAR.h; y++) for (let x = 0; x < NEAR.w; x++) near.set(i * (NEAR.w + 2) + x, y, s.get(NEAR.x + x, NEAR.y + y));
});
writeFileSync(join(HERE, 'laundromat-v3-duct-dust-4x.png'), indexedPng(near, 4));
console.log('쓴 파일: laundromat-v3-duct-shake-3x.png, laundromat-v3-duct-shake-1x.png, laundromat-v3-duct-dust-4x.png');

if (problems.length) {
  console.log(`\n${problems.length}개 실패`);
  process.exit(1);
}
