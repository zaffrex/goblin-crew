// 스테이지 4 `rooftop_scarf` 물건 시트 2/2-a 미리보기·검사 (#1584): 물 고리 anim 9개를 칸마다 배경 위에 찍어 한 장에 둔다.
// 쓰는 그림은 art/scenes/rooftop_scarf.water-anims.mjs WATER_ANIMS 그대로다(같은 함수, 기본 갈래 + ball 갈래).
// 검사(실패하면 exit 1):
//   1. 낙하선 픽셀이 전부 뒤 배경과 명도 차 30 이상이다(dusk, 옥상 밝은 벽·하늘·탱크 옆 lav 위).
//   2. 바닥 웅덩이 + 공(T7 뒤) 픽셀이 전부 떨어진 대야 그림 픽셀에 덮인다(결정 525029e6 "깔려 안 보인다").
//   3. 상태를 바꾸는 anim의 끝 칸 = 그 뒤 멈춘 모습(형식 4-2절): drop → 빈 대야(바닥), drop_fill → 물 찬 대야, fill → 공 뜬 대야,
//      pop_fill → 관 열림, pop_spill → 관 열림 + 웅덩이·공. 1px 흔들림 anim(bounce·tug·slosh·ripple)은 끝 칸 = 지금 멈춘 모습.
// 사용: node docs/design/screens/rooftop_scarf-water-anims-preview.mjs → rooftop_scarf-water-anims-4x.png
import { writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PALETTE, EMPTY, C, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { W, H, bgDraw } from '../../../art/scenes/rooftop_scarf.mjs';
import { WATER_ANIMS, PIPE_SPILL_STILL, DROP_DY } from '../../../art/scenes/rooftop_scarf.water-anims.mjs';
import { BASIN_TOP, BASIN_LANDED, basinEmpty, basinWith, pipeOpen, floorSpill } from '../../../art/scenes/rooftop_scarf.water.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const problems = [];
const draw = (fn) => { const t = new Image(W, H); fn(t); return t; };
const same = (a, b) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a.get(x, y) !== b.get(x, y)) return false; return true; };
const bg = draw(bgDraw);

// 1. 낙하선 대비: 빠른 칸(dy ≥ 26)에서 대야 그림 밖 dusk 픽셀
for (const [i, dy] of DROP_DY.entries()) {
  if (dy < 26 || dy >= BASIN_LANDED[1] - BASIN_TOP[1]) continue;
  const t = draw(WATER_ANIMS['basin.drop'].frames[i]);
  let n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (t.get(x, y) !== C.dusk || y >= BASIN_TOP[1] + dy - 1) continue;
    n++;
    const d = Math.abs(Y[C.dusk] - Y[bg.get(x, y)]);
    if (d < 30) problems.push(`낙하선 dy ${dy} (${x},${y}): 뒤와 명도 차 ${d}`);
  }
  if (n !== 12) problems.push(`낙하선 dy ${dy}: 픽셀 ${n}개(12개여야)`);
}

// 2. 웅덩이 + 공이 떨어진 대야에 다 덮이나
const spill = draw(floorSpill);
const landed = draw((img) => img.blit(basinEmpty(W, H, BASIN_LANDED), 0, 0));
let spillPx = 0, shown = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (spill.get(x, y) !== EMPTY) { spillPx++; if (landed.get(x, y) === EMPTY) shown++; }
if (!spillPx) problems.push('웅덩이 + 공 픽셀 0');
if (shown) problems.push(`떨어진 대야 밖으로 웅덩이·공 ${shown}/${spillPx}px이 보인다`);

// 3. 끝 칸 = 멈춘 모습
const still = {
  'basin.drop': (img) => img.blit(basinEmpty(W, H, BASIN_LANDED), 0, 0),
  'basin.drop_fill': (img) => img.blit(basinWith(W, H, BASIN_LANDED, { full: true }), 0, 0),
  'basin.fill': (img) => img.blit(basinWith(W, H, BASIN_LANDED, { ball: true, bob: 1 }), 0, 0), // 반복 둘째 칸(둥 뜬 칸)으로 끝나고 반복 첫 칸으로 이어진다
  'basin.bounce': (img) => img.blit(basinEmpty(W, H, BASIN_LANDED), 0, 0),
  'basin.tug': (img) => img.blit(basinEmpty(W, H, BASIN_TOP), 0, 0),
  'basin.slosh': (img) => img.blit(basinWith(W, H, BASIN_LANDED, { full: true }), 0, 0),
  'basin.ripple': (img) => img.blit(basinWith(W, H, BASIN_LANDED, { full: true }), 0, 0),
  'pipe.pop_fill': (img) => img.blit(pipeOpen(W, H), 0, 0),
  'pipe.pop_spill': PIPE_SPILL_STILL,
};
for (const [key, a] of Object.entries(WATER_ANIMS)) {
  if (a.ms.length !== a.frames.length) problems.push(`${key}: ms ${a.ms.length}개 ≠ 칸 ${a.frames.length}개`);
  if (!same(draw(a.frames.at(-1)), draw(still[key]))) problems.push(`${key}: 끝 칸이 멈춘 모습과 다르다`);
}

// 사진: anim마다 한 줄, 칸마다 배경 위 (196,104)–(276,236) 80×132를 4배
const CROP = [196, 104, 80, 132], S = 4, GAP = 4;
const rows = [];
for (const [key, a] of Object.entries(WATER_ANIMS)) {
  rows.push([key, a.frames]);
  for (const v of a.variants ?? []) rows.push([`${key} (공)`, v.frames]);
}
const cols = Math.max(...rows.map((r) => r[1].length));
const sheet = new Image(cols * (CROP[2] * S + GAP), rows.length * (CROP[3] * S + GAP));
for (const [r, [, frames]] of rows.entries()) for (const [c, f] of frames.entries()) {
  const t = draw(bgDraw);
  t.blit(draw(f), 0, 0);
  for (let y = 0; y < CROP[3]; y++) for (let x = 0; x < CROP[2]; x++) {
    const col = t.get(CROP[0] + x, CROP[1] + y);
    for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) sheet.set(c * (CROP[2] * S + GAP) + x * S + xx, r * (CROP[3] * S + GAP) + y * S + yy, col);
  }
}
writeFileSync(join(HERE, 'rooftop_scarf-water-anims-4x.png'), indexedPng(sheet));
console.log(`줄: ${rows.map((r) => `${r[0]}(${r[1].length})`).join(' · ')}`);
console.log(`웅덩이 + 공 ${spillPx}px, 떨어진 대야 밖 ${shown}px`);
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}
console.log('검사 통과');
