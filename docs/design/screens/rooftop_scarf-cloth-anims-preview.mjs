// 스테이지 4 `rooftop_scarf` 물건 시트 2/2-b 미리보기·검사 (#1584): 스카프·수건·깔판 anim 11개를 칸마다 배경 위에 찍어 한 장에 둔다.
// 쓰는 그림은 art/scenes/rooftop_scarf.objects.mjs ANIMS 그대로다(기본 + 갈래).
// 검사(실패하면 exit 1):
//   1. 끝 칸 = 그 뒤 멈춘 모습(형식 4-2절). 날기 → 도착 자리 S1, flap_hard → 그 자리 S1, droop → S3, 수건 셋 → 건조대·바닥 마른·바닥 젖은 더미,
//      lay → 흠뻑 깔판, lift → 빈 깔판, splash → 젖은 깔판.
//   2. 쫓길 때 바람 선 픽셀이 전부 뒤 배경과 명도 차 30 이상(날기 셋 처음 두 칸).
//   3. T5 긴 물 튐(towel.splash 둘째 칸) 위 끝 y가 R7(mat.splash 둘째 칸)과 같고 170±4 안(결정 525029e6).
//   4. 깔판이 OBJECTS 맨 끝(짜기 물이 스카프 앞을 지남).
// 사용: node docs/design/screens/rooftop_scarf-cloth-anims-preview.mjs → rooftop_scarf-cloth-anims-2x.png
import { writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PALETTE, EMPTY, C, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { W, H, SPOT, bgDraw } from '../../../art/scenes/rooftop_scarf.mjs';
import { OBJECTS, ANIMS } from '../../../art/scenes/rooftop_scarf.objects.mjs';
import { FLIGHT } from '../../../art/scenes/rooftop_scarf.cloth-anims.mjs';
import { SCARF_S1, SCARF_S3, SCARF_DROOP_PIN, scarfAt } from '../../../art/scenes/rooftop_scarf.scarf.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const problems = [];
const draw = (fn) => { const t = new Image(W, H); fn(t); return t; };
const same = (a, b) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a.get(x, y) !== b.get(x, y)) return false; return true; };
const bg = draw(bgDraw);
const stateDraw = (obj, flags) => (OBJECTS[obj].states ?? []).find((s) => Object.entries(s.when.flags).every(([k, v]) => !!flags[k] === v))?.draw ?? OBJECTS[obj].draw;

const KEYS = ['scarf.fly_to_rack', 'scarf.fly_to_vent', 'scarf.fly_to_antenna', 'scarf.flap_hard', 'scarf.droop', 'towel.flap_pinned', 'towel.hop', 'towel.splash', 'mat.lay', 'mat.lift', 'mat.splash'];

// 1. 끝 칸 = 멈춘 모습
const s1 = (p) => (img) => scarfAt(img, SCARF_S1, p);
const still = {
  'scarf.fly_to_rack': s1(SPOT.rack),
  'scarf.fly_to_vent': s1(SPOT.vent),
  'scarf.fly_to_antenna': s1(SPOT.antenna),
  'scarf.flap_hard': s1(SPOT.antenna),
  'scarf.flap_hard|scarf.on_rack': s1(SPOT.rack),
  'scarf.flap_hard|scarf.on_vent': s1(SPOT.vent),
  'scarf.droop': (img) => scarfAt(img, SCARF_S3, SPOT.rack, SCARF_DROOP_PIN),
  'towel.flap_pinned': stateDraw('towel', {}),
  'towel.hop': stateDraw('towel', { 'towel.picked': true }),
  'towel.splash': stateDraw('towel', { 'towel.picked': true, 'towel.wet': true }),
  'mat.lay': stateDraw('mat', { 'towel.on_mat': true, 'towel.soaked': true }),
  'mat.lift': stateDraw('mat', {}),
  'mat.lift|towel.soaked': stateDraw('mat', {}),
  'mat.splash': stateDraw('mat', { 'towel.on_mat': true, 'towel.wet': true }),
};
const rows = [];
for (const key of KEYS) {
  const a = ANIMS[key];
  if (!a) { problems.push(`${key}: ANIMS에 없음`); continue; }
  rows.push([key, a.frames]);
  if (a.ms.length !== a.frames.length) problems.push(`${key}: ms ${a.ms.length}개 ≠ 칸 ${a.frames.length}개`);
  if (!same(draw(a.frames.at(-1)), draw(still[key]))) problems.push(`${key}: 끝 칸이 멈춘 모습과 다르다`);
  for (const v of a.variants ?? []) {
    const k = `${key}|${Object.keys(v.when.flags)[0]}`;
    rows.push([k, v.frames]);
    if (!same(draw(v.frames.at(-1)), draw(still[k]))) problems.push(`${k}: 끝 칸이 멈춘 모습과 다르다`);
  }
}

// 2. 바람 선 대비: 날기 처음 두 칸에서 lav 픽셀
for (const key of ['scarf.fly_to_rack', 'scarf.fly_to_vent', 'scarf.fly_to_antenna']) {
  for (const i of [0, 1]) {
    const t = draw(ANIMS[key].frames[i]);
    let n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (t.get(x, y) !== C.lav) continue;
      n++;
      const d = Math.abs(Y[C.lav] - Y[bg.get(x, y)]);
      if (d < 30) problems.push(`${key}[${i}] 바람 선 (${x},${y}): 뒤와 명도 차 ${d}`);
    }
    if (n !== 10) problems.push(`${key}[${i}]: 바람 선 픽셀 ${n}개(10개여야)`);
  }
}

// 3. 물 튐 위 끝
const waterTop = (fn) => {
  const t = draw(fn);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ([C.teal, C.tealM, C.aqua, C.white].includes(t.get(x, y))) return y;
  return -1;
};
const t5 = waterTop(ANIMS['towel.splash'].frames[1]);
const r7 = waterTop(ANIMS['mat.splash'].frames[1]);
if (t5 !== r7) problems.push(`T5 물 위 끝 y ${t5} ≠ R7 ${r7}`);
if (Math.abs(r7 - 170) > 4) problems.push(`R7 물 위 끝 y ${r7}: 170±4 밖`);

// 4. 깔판이 맨 끝
if (Object.keys(OBJECTS).at(-1) !== 'mat') problems.push(`OBJECTS 맨 끝이 mat이 아니다(${Object.keys(OBJECTS).at(-1)})`);

// 사진: anim마다 한 줄, 칸마다 배경 + 다른 물건 멈춘 모습 위 (90,0)–(330,250) 240×250을 2배. 날기 칸 수가 많아 줄이 길다.
const CROP = [90, 0, 240, 250], S = 2, GAP = 4;
const cols = Math.max(...rows.map((r) => r[1].length));
const sheet = new Image(cols * (CROP[2] * S + GAP), rows.length * (CROP[3] * S + GAP));
for (const [r, [key, frames]] of rows.entries()) for (const [c, f] of frames.entries()) {
  const t = draw(bgDraw);
  const target = key.split('.')[0];
  for (const [id, o] of Object.entries(OBJECTS)) {
    if (id === target) t.blit(draw(f), 0, 0);
    else if (!(target === 'mat' && id === 'towel')) t.blit(draw(o.draw ?? (() => {})), 0, 0);
  }
  for (let y = 0; y < CROP[3]; y++) for (let x = 0; x < CROP[2]; x++) {
    const col = t.get(CROP[0] + x, CROP[1] + y);
    for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) sheet.set(c * (CROP[2] * S + GAP) + x * S + xx, r * (CROP[3] * S + GAP) + y * S + yy, col);
  }
}
for (let i = 0; i < sheet.c.length; i++) if (sheet.c[i] === EMPTY) sheet.c[i] = C.ink;
const out = join(HERE, 'rooftop_scarf-cloth-anims-2x.png');
writeFileSync(out, indexedPng(sheet));
console.log(`썼다: ${out} (${rows.length}줄 × 최대 ${cols}칸)`);
console.log(`T5 물 위 끝 y ${t5}, R7 ${r7}. 날기 걸음: rack ${FLIGHT.fly_to_rack.length - 1} · vent ${FLIGHT.fly_to_vent.length - 1} · antenna ${FLIGHT.fly_to_antenna.length - 1}`);
if (problems.length) { console.error(`검사 실패 ${problems.length}건:\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log('검사 통과');
