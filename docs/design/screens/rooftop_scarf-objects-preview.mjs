// 스테이지 4 `rooftop_scarf` 물건 시트 1/2 미리보기·검사 (#1584). 배경 + 멈춘 모습을 퍼즐 상태 넷으로 합쳐 한 장에 둔다.
//   ① 시작  ② R1·R2 뒤(대야 바닥·물 참·뜬 공, 관 열림, 스카프 건조대)  ③ R5 뒤(깔판 위 흠뻑 수건)  ④ R7 뒤(젖은 스카프, 짠 수건)
// 쓰는 그림은 art/scenes/rooftop_scarf.objects.mjs OBJECTS 그대로다(같은 함수, 첫 일치 states).
// 검사(실패하면 exit 1):
//   1. 상태마다 그린 물건 그림이 화면 JSON 그 상태의 클릭 상자와 겹친다(빌드 8절과 같은 뜻, 상태 조합으로 한 번 더).
//   2. 깔판 앞 웅덩이(흠뻑의 그림 단서, 설계 4-2 (다)) 픽셀 중 그 자리 배경과 명도 차 30 이상인 것이 절반 이상이다.
//      첫 판은 웅덩이를 깔판 나무 위에 둬서 21/206만 넘었다 → 콘크리트 쪽으로 옮김.
//   3. 짠 뒤(④) 웅덩이 자리에 물건 픽셀이 0이다(흠뻑 ↔ 짬이 웅덩이로 갈림).
// 사용: node docs/design/screens/rooftop_scarf-objects-preview.mjs → rooftop_scarf-objects-states-2x.png
import { readFileSync, writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { W, H, bgDraw } from '../../../art/scenes/rooftop_scarf.mjs';
import { OBJECTS, MAT_PUDDLE_AT } from '../../../art/scenes/rooftop_scarf.objects.mjs';
import { PUDDLE_W, PUDDLE_H } from '../../../art/scenes/laundromat.towel.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const screen = JSON.parse(readFileSync(join(ROOT, 'content', 'screens', 'rooftop_scarf.json'), 'utf8'));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));

const matches = (when, flags) => Object.entries(when?.flags ?? {}).every(([k, v]) => (flags[k] ?? false) === v);
const pictureOf = (o, flags) => o.states?.find((s) => matches(s.when, flags)) ?? o;
const present = (id, flags) => matches(screen.hotspots[id].present ?? {}, flags);
const boxOf = (id, flags) => (screen.hotspots[id].variants ?? []).find((v) => matches(v.when, flags))?.box ?? screen.hotspots[id].box;

const base = { ...screen.flags };
const STATES = [
  ['① 시작', base],
  ['② R1·R2 뒤', { ...base, 'basin.down': true, 'basin.full': true, 'ball.in_basin': true, 'pipe.open': true, 'scarf.on_rack': true }],
  ['③ R5 뒤', { ...base, 'basin.down': true, 'basin.full': true, 'ball.in_basin': true, 'pipe.open': true, 'scarf.on_rack': true, 'towel.picked': true, 'towel.soaked': true, 'towel.on_mat': true }],
  ['④ R7 뒤', { ...base, 'basin.down': true, 'basin.full': true, 'ball.in_basin': true, 'pipe.open': true, 'scarf.on_rack': true, 'scarf.wet': true, 'towel.picked': true, 'towel.wet': true, 'towel.on_mat': true }],
];

const problems = [];
const shots = [];
const objLayers = {};
for (const [name, flags] of STATES) {
  const img = new Image(W, H);
  bgDraw(img);
  const layer = {};
  for (const [id, o] of Object.entries(OBJECTS)) {
    if (!present(id, flags)) continue;
    const p = pictureOf(o, flags);
    if (!p.draw) continue;
    const t = new Image(W, H);
    p.draw(t);
    layer[id] = t;
    img.blit(t, 0, 0);
    // 1. 그림 ∩ 상자
    const [bx, by, bw, bh] = boxOf(id, flags);
    let hit = 0;
    for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) if (t.get(x, y) !== EMPTY) hit++;
    if (!hit) problems.push(`${name} ${id}: 그림이 상자 ${[bx, by, bw, bh]}와 안 겹친다`);
  }
  objLayers[name] = layer;
  shots.push(img);
}

// 2·3. 깔판 앞 웅덩이
const bgOnly = new Image(W, H);
bgDraw(bgOnly);
const [qx, qy] = MAT_PUDDLE_AT;
const puddleZone = (fn) => {
  for (let y = qy; y < qy + PUDDLE_H; y++) for (let x = qx; x < qx + PUDDLE_W; x++) fn(x, y);
};
{
  const mat = objLayers['③ R5 뒤'].mat;
  let n = 0, ok = 0;
  puddleZone((x, y) => {
    const c = mat.get(x, y);
    if (c === EMPTY) return;
    n++;
    if (Math.abs(Y[c] - Y[bgOnly.get(x, y)]) >= 30) ok++;
  });
  console.log(`[2] 깔판 앞 웅덩이 픽셀 ${n}개 중 뒤 배경과 30 이상 ${ok}개`);
  if (!n || ok * 2 < n) problems.push(`웅덩이가 배경에 녹는다: ${ok}/${n}`);
}
{
  const mat = objLayers['④ R7 뒤'].mat;
  let n = 0;
  puddleZone((x, y) => { if (mat.get(x, y) !== EMPTY) n++; });
  console.log(`[3] 짠 뒤 웅덩이 자리 물건 픽셀 ${n}개`);
  if (n) problems.push(`짠 뒤에도 웅덩이 자리에 그림이 남는다: ${n}px`);
}

// 2배 2×2 모음
const sheet = new Image(W * 2 + 4, H * 2 + 4);
shots.forEach((img, i) => sheet.blit(img, (i % 2) * (W + 4), Math.floor(i / 2) * (H + 4)));
writeFileSync(join(HERE, 'rooftop_scarf-objects-states-2x.png'), indexedPng(sheet, 2));
console.log(`그림: rooftop_scarf-objects-states-2x.png (${STATES.map(([n]) => n).join(' / ')})`);

if (problems.length) {
  console.error(`검사 실패 ${problems.length}건:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('검사 통과');
