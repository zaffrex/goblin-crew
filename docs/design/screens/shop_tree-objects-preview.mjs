// 스테이지 5 `shop_tree` 물건 시트 1/2 미리보기·검사 (#1585). 배경 + 멈춘 모습을 퍼즐 상태 여섯으로 합쳐 한 장에 둔다.
//   ① 시작  ② R1 뒤(우체통 빔, 바닥 플러그)  ③ R4 뒤(회전 뒤 트리, 줄 N5, 바닥 물통, 차양 위 양말, 투입구 양말)
//   ④ R5·R6 뒤(물통 N9, 바닥 양말)  ⑤ 클리어(물통 N9')  ⑥ T5 뒤(줄 안 묶고 쿵: 바닥 물통 N6', 줄 기본)
// 쓰는 그림은 art/scenes/shop_tree.objects.mjs OBJECTS 그대로다(같은 함수, 첫 일치 states, 핫스팟 present로 빠짐).
// 검사(실패하면 exit 1):
//   1. 상태마다 그린 핫스팟 물건 그림이 화면 JSON 그 상태의 클릭 상자와 겹친다(빌드 8절과 같은 뜻, 상태 조합으로 한 번 더).
//   2. 든 칸(plug·sock_floor carry)이 20×20(ADR-1031 5절) 안이고 폭이 짝수다(장대 끝 가운데에 반 px 없이 앉게, 형식 17절 권장).
//   3. ⑥ T5 뒤: 줄 기본 그림이 바닥 물통 N6' 몸 위를 지나지 않는다(묶기 전 줄이 물통에 닿아 "묶였다"로 읽히면 R3 단서가 흐려짐).
// 사용: node docs/design/screens/shop_tree-objects-preview.mjs → shop_tree-objects-states-2x.png
import { readFileSync, writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { W, H, bgDraw } from '../../../art/scenes/shop_tree.mjs';
import { OBJECTS } from '../../../art/scenes/shop_tree.objects.mjs';
import { BUCKET_LANDED } from '../../../art/scenes/shop_tree.bucket.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const screen = JSON.parse(readFileSync(join(ROOT, 'content', 'screens', 'shop_tree.json'), 'utf8'));

const matches = (when, flags) => Object.entries(when?.flags ?? {}).every(([k, v]) => (flags[k] ?? false) === v);
const pictureOf = (o, flags) => o.states?.find((s) => matches(s.when, flags)) ?? o;
const isHotspot = (id) => id in screen.hotspots;
const present = (id, flags) => !isHotspot(id) || matches(screen.hotspots[id].present ?? {}, flags);
const boxOf = (id, flags) => (screen.hotspots[id].variants ?? []).find((v) => matches(v.when, flags) && v.box)?.box ?? screen.hotspots[id].box;

const base = { ...screen.flags };
const r1 = { ...base, 'plug.out': true };
const r4 = { ...r1, 'bucket.tied': true, 'bucket.down': true, 'tree.spun': true, 'sock_a.awning': true, 'sock_b.slot': true };
const r6 = { ...r4, 'sock_a.in_bucket': true, 'sock_b.slot': false, 'sock_b.floor': true };
const STATES = [
  ['① 시작', base],
  ['② R1 뒤', r1],
  ['③ R4 뒤', r4],
  ['④ R5·R6 뒤', r6],
  ['⑤ 클리어', { ...r6, 'sock_b.in_bucket': true, 'socks.got': true }],
  ['⑥ T5 뒤', { ...base, 'bucket.down': true }],
];

const problems = [];
const shots = [];
const layers = {};
for (const [name, flags] of STATES) {
  const img = new Image(W, H);
  bgDraw(img);
  layers[name] = {};
  for (const [id, o] of Object.entries(OBJECTS)) {
    if (!present(id, flags)) continue;
    const p = pictureOf(o, flags);
    if (!p.draw) continue;
    const t = new Image(W, H);
    p.draw(t);
    layers[name][id] = t;
    img.blit(t, 0, 0);
    if (!isHotspot(id)) continue;
    // 1. 그림 ∩ 상자
    const [bx, by, bw, bh] = boxOf(id, flags);
    let hit = 0;
    for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) if (t.get(x, y) !== EMPTY) hit++;
    if (!hit) problems.push(`${name} ${id}: 그림이 상자 ${[bx, by, bw, bh]}와 안 겹친다`);
  }
  shots.push(img);
}

// 2. 든 칸 크기
const bounds = (img) => {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
};
const carries = [];
for (const [id, o] of Object.entries(OBJECTS)) {
  if (!o.carry) continue;
  const t = new Image(32, 32);
  o.carry(t);
  const [, , w, h] = bounds(t);
  carries.push([id, t]);
  console.log(`[2] ${id} 든 칸 ${w}×${h}`);
  if (w > 20 || h > 20) problems.push(`${id} 든 칸 ${w}×${h} > 20×20`);
  if (w % 2) problems.push(`${id} 든 칸 폭 ${w}이 홀수(장대 끝에서 반 px 오른쪽으로 앉음)`);
}

// 3. T5 뒤 줄 기본 ∩ 바닥 물통 몸
{
  const cord = layers['⑥ T5 뒤'].cord;
  const [bx, by, bw, bh] = BUCKET_LANDED;
  let n = 0;
  for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) if (cord.get(x, y) !== EMPTY) n++;
  console.log(`[3] T5 뒤 줄 기본이 바닥 물통 몸 위를 지나는 픽셀 ${n}개`);
  if (n) problems.push(`T5 뒤 줄 기본이 바닥 물통 몸 위를 ${n}px 지난다`);
}

// 1배 3×2 모음 + 아래 띠에 든 칸(4배 대신 2배 시트에서 크게 보이게 3배로 키워 붙임)
const STRIP = 72;
const sheet = new Image(W * 3 + 8, H * 2 + 4 + STRIP);
shots.forEach((img, i) => sheet.blit(img, (i % 3) * (W + 4), Math.floor(i / 3) * (H + 4)));
carries.forEach(([, t], i) => {
  const [x0, y0, w, h] = bounds(t);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = t.get(x0 + x, y0 + y);
    if (c === EMPTY) continue;
    for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) sheet.set(8 + i * 80 + x * 3 + k, H * 2 + 12 + y * 3 + j, c);
  }
});
writeFileSync(join(HERE, 'shop_tree-objects-states-2x.png'), indexedPng(sheet, 2));
console.log(`그림: shop_tree-objects-states-2x.png (${STATES.map(([n]) => n).join(' / ')} + 아래 띠 든 칸 ${carries.map(([id]) => id).join('·')})`);

if (problems.length) {
  console.error(`검사 실패 ${problems.length}건:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('검사 통과');
