// 빨래방 v3 물건 시트 정적 모습 미리보기(#1181 화면 JSON PR). 시트 원본 art/scenes/laundromat.mjs의 SCENE을 정답 길 상태마다 그린다.
// 실행: node docs/design/screens/laundromat-v3-sheet-preview.mjs
// 출력: laundromat-v3-sheet-states.png (1배, 2열) — 시작 / R5 / R1 / R2 / R3 / R4' / R6 / R7. anim은 다음 시트 PR이라 멈춘 모습만이다.
// 검사(어기면 종료 코드 1): 상태마다 핫스팟(present 켜짐)의 첫 일치 상자가 그 물건 그림과 겹친다.
import { readFileSync, writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { SCENE } from '../../../art/scenes/laundromat.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCREEN = JSON.parse(readFileSync(join(HERE, '../../../content/screens/laundromat.json'), 'utf8'));
const W = 480, H = 270;
const match = (when, flags) => Object.entries(when.flags ?? {}).every(([k, v]) => (flags[k] ?? false) === v);
/** 그 물건이 쓰는 그림(states 첫 일치, 없으면 draw). null이면 안 그림 */
const drawFor = (o, flags) => {
  const s = (o.states ?? []).find((x) => match(x.when, flags));
  return s ? s.draw : o.draw;
};

const STEPS = [
  ['시작', {}],
  ['R5', { 'coin.down': true }],
  ['R1', { 'coin.down': true, 'magpie.awake': true }],
  ['R2', { 'coin.down': true, 'magpie.awake': true, 'hanger.down': true }],
  ['R3', { 'coin.down': true, 'magpie.awake': true, 'hanger.down': true, 'hanger.flat': true }],
  ["R4'", { 'coin.down': true, 'magpie.awake': true, 'hanger.down': true, 'hanger.flat': true, 'hanger.used': true, 'key.in': true, 'key.stolen': true }],
  ['R6', { 'coin.down': true, 'magpie.awake': true, 'hanger.down': true, 'hanger.flat': true, 'hanger.used': true, 'key.in': true, 'key.stolen': true, 'magpie.coin': true, 'key.floor': true }],
  ['R7', { 'coin.down': true, 'magpie.awake': true, 'hanger.down': true, 'hanger.flat': true, 'hanger.used': true, 'key.in': true, 'key.stolen': true, 'magpie.coin': true, 'shutter.open': true }],
];
const problems = [];
const frames = STEPS.map(([name, flags]) => {
  const img = new Image(W, H);
  SCENE.bg(img);
  for (const [key, o] of Object.entries(SCENE.objects)) {
    const h = SCREEN.hotspots[key];
    if (h?.present && !match(h.present, flags)) continue;
    const d = drawFor(o, flags);
    if (!d) continue;
    d(img);
    if (!h) continue;
    const t = new Image(W, H);
    d(t);
    const box = (h.variants ?? []).find((v) => match(v.when, flags) && v.box)?.box ?? h.box;
    let hit = 0;
    for (let y = box[1]; y < box[1] + box[3]; y++) for (let x = box[0]; x < box[0] + box[2]; x++) if (t.get(x, y) !== EMPTY) hit++;
    if (!hit) problems.push(`${name} ${key}: 상자 ${box.join(',')} 안 그림 픽셀 0`);
  }
  return img;
});
const cols = 2, rows = Math.ceil(frames.length / cols);
const out = new Image(cols * (W + 2) - 2, rows * (H + 2) - 2);
out.c.fill(C.dusk);
frames.forEach((f, i) => out.blit(f, (i % cols) * (W + 2), Math.floor(i / cols) * (H + 2)));
writeFileSync(join(HERE, 'laundromat-v3-sheet-states.png'), indexedPng(out));
if (problems.length) {
  for (const p of problems) console.error(`✗ ${p}`);
  process.exit(1);
}
console.log(`ok: 상태 ${STEPS.length}개(${STEPS.map(([n]) => n).join(' / ')}), 핫스팟 상자 × 그림 겹침 통과`);
