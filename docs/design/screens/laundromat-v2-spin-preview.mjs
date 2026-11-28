// 빨래방 v2 N6 미리보기·검사 (#1067, laundromat-v2.md 9-2절). 원본: art/scenes/laundromat.towel.mjs `spinTowel`
// 실행: node docs/design/screens/laundromat-v2-spin-preview.mjs
// 출력(같은 폴더):
//   laundromat-v2-spin-4x.png        세탁기 1번 세 모습(N5 문 열림 + 낀 동전 / N6 A 가라앉음 / N6 B 들림) 4배
//   laundromat-v2-spin-anim-4x.png   ⑥⑦ 흐름 APNG: N5 → (チャリン) 문 닫힘 A → B → A → B … (칸 시간은 미리보기용, 시트 anim은 화면 JSON 뒤에 정한다)
//   laundromat-v2-spin-1x.png        진짜 배경(public/scenes/laundromat-bg.png) 위 1번 세탁기만 N6 A로 바꾼 한 화면 1배(열린 문 자리는 방 껍데기로 되돌림)
//   laundromat-v2-spin-gray-4x.png   4배 세 모습의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 두 칸 모두 문 닫힌 세탁기에서 유리 안(반지름 8.6)만 바뀌고 ink를 안 쓴다(유리 너머라 외곽선 없음)
//   - 수건 픽셀이 칸마다 50px 이상이고, 두 칸 수건 자리가 절반 넘게 겹치지 않는다(번갈아 놓으면 움직임이 보인다)
//   - 수건 주색 tealL과 유리 tealD·teal·반사 tealM, 물 teal·tealM의 명도 차 ≥ 30 (청록 겹침, #1067 완료 조건)
//   - 수건에 젖은 색 teal을 안 쓴다(유리 teal과 명도 차 0이라 묻힌다. 젖은 색은 문 벌컥 뒤부터)
//   - 물 윗선 기울기가 두 칸에서 반대(출렁임), 거품(white)이 칸마다 3점 이상
//   - 진짜 배경에서 바뀐 픽셀이 1번 세탁기 상자(문 열림 왼쪽 7px 포함) + 바닥 그림자 줄 안

import { readFileSync, writeFileSync } from 'node:fs';
import { Buffer } from 'node:buffer';
import { deflateSync, inflateSync } from 'node:zlib';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { fill } from '../../../art/lib/texture.mjs';
import { room, W as RW, H as RH } from '../../../art/scenes/laundromat.room.mjs';
import { washer, WASHER_W, WASHER_H, WASHER_DOOR } from '../../../art/scenes/laundromat.washer.mjs';
import { drumTowel, slotCoin, spinTowel, SPIN_TOWEL, SPIN_FRAME_COUNT, WASHER_OPEN_SPAN } from '../../../art/scenes/laundromat.towel.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const W1 = { x: 177, y: 180 }; // 세탁기 1번 몸 왼쪽 위(art/scenes/laundromat.mjs ROW x0 176 + 1, y 180)

// ── 4배: 세 모습(자리 표시 벽 cotton·아래 벽 띠 plum·바닥 woodL)
const PAD = 10, STEP = WASHER_W + 7 + PAD * 2, TOP = 10;
const swatchBase = () => {
  const s = new Image(3 * STEP, TOP + WASHER_H + 10);
  fill(s, 0, 0, s.w, TOP + 8, C.cotton);
  fill(s, 0, TOP + 8, s.w, WASHER_H - 8, C.plum);
  fill(s, 0, TOP + WASHER_H, s.w, 10, C.woodL);
  return s;
};
const n5 = (img, x, y) => { washer(img, x, y, { n: 1, door: 'open' }); drumTowel(img, x, y); slotCoin(img, x, y); };
const n6 = (img, x, y, f) => { washer(img, x, y, { n: 1, door: 'empty' }); spinTowel(img, x, y, f); };
const swatch = swatchBase();
n5(swatch, PAD + 7, TOP);
for (let f = 0; f < SPIN_FRAME_COUNT; f++) n6(swatch, (f + 1) * STEP + PAD + 7, TOP, f);

// APNG: 한 대만 크게
const one = (draw) => { const s = new Image(STEP, TOP + WASHER_H + 10); fill(s, 0, 0, s.w, TOP + 8, C.cotton); fill(s, 0, TOP + 8, s.w, WASHER_H - 8, C.plum); fill(s, 0, TOP + WASHER_H, s.w, 10, C.woodL); draw(s, PAD + 7, TOP); return s; };
const anim = [
  { img: one(n5), ms: 700 },
  ...Array.from({ length: 3 }, () => [0, 1].map((f) => ({ img: one((i, x, y) => n6(i, x, y, f)), ms: 160 }))).flat(),
];

// ── 1배: 진짜 배경(public/scenes/laundromat-bg.png). 1번 자리만 방 껍데기로 되돌리고(열린 문이 왼쪽 7px 밖으로 나가 있다) 닫힌 문 + N6 A를 그린다
function readIndexedPng(file) {
  const buf = readFileSync(file);
  let p = 8, w = 0, h = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8);
    if (type === 'IHDR') { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); }
    if (type === 'IDAT') idat.push(buf.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const img = new Image(w, h);
  for (let y = 0; y < h; y++) {
    if (raw[y * (w + 1)] !== 0) throw new Error(`필터 ${raw[y * (w + 1)]} 줄은 못 읽음`);
    for (let x = 0; x < w; x++) { const i = raw[y * (w + 1) + 1 + x]; img.c[y * w + x] = i >= 32 ? EMPTY : i; }
  }
  return img;
}
const bg = readIndexedPng(join(HERE, '../../../public/scenes/laundromat-bg.png'));
const bare = new Image(RW, RH); room(bare);
const SPAN = { x0: W1.x + WASHER_OPEN_SPAN.dx, x1: W1.x + WASHER_W, y0: W1.y, y1: W1.y + WASHER_H + 1 };
const scene = new Image(bg.w, bg.h); scene.blit(bg, 0, 0);
for (let y = SPAN.y0; y < SPAN.y1; y++) for (let x = SPAN.x0; x < SPAN.x1; x++) scene.set(x, y, bare.get(x, y));
n6(scene, W1.x, W1.y, 0);
const bgRow = bg;

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const dY = (a, b) => Math.abs(Y[a] - Y[b]);
const diffPixels = (before, after) => { const out = []; for (let y = 0; y < after.h; y++) for (let x = 0; x < after.w; x++) if (before.get(x, y) !== after.get(x, y)) out.push([x, y, after.get(x, y)]); return out; };

const OX = 20, OY = 10;
const closed = new Image(80, 80); washer(closed, OX, OY, { n: 1, door: 'empty' });
const cx = OX + WASHER_DOOR.cx, cy = OY + WASHER_DOOR.cy;
const towelSets = [];
for (let f = 0; f < SPIN_FRAME_COUNT; f++) {
  const im = new Image(80, 80); im.blit(closed, 0, 0); spinTowel(im, OX, OY, f);
  const d = diffPixels(closed, im);
  const out = d.filter(([x, y]) => Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > 8.6);
  check(out.length === 0 && d.every(([, , c]) => c !== C.ink), `칸 ${'AB'[f]}: 바뀐 ${d.length}px이 전부 유리 안(반지름 8.6), ink 0 (밖 ${out.length})`);
  const { grid, frames } = SPIN_TOWEL;
  const towel = new Set();
  frames[f].rows.forEach((row, j) => [...row].forEach((ch, i) => {
    const x = OX + grid.dx + i, y = OY + grid.dy + j;
    if ((ch === 'L' || ch === 'M') && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= 8.6) towel.add(`${x},${y}`);
  }));
  towelSets.push(towel);
  const cols = [...towel].map((k) => im.get(...k.split(',').map(Number)));
  check(towel.size >= 50, `칸 ${'AB'[f]}: 수건 ${towel.size}px ≥ 50`);
  check(cols.every((c) => c === C.tealL || c === C.tealM), `칸 ${'AB'[f]}: 수건 색이 마른 색 tealL·tealM뿐 (젖은 teal 0)`);
  const foam = d.filter(([, , c]) => c === C.white).length;
  check(foam >= 3, `칸 ${'AB'[f]}: 거품 white ${foam}점 ≥ 3`);
}
const overlap = [...towelSets[0]].filter((k) => towelSets[1].has(k)).length;
check(overlap / Math.min(towelSets[0].size, towelSets[1].size) < 0.5, `두 칸 수건 자리 겹침 ${overlap}px (${Math.round((overlap / Math.min(towelSets[0].size, towelSets[1].size)) * 100)}% < 50%)`);
for (const [name, c] of [['유리 tealD', C.tealD], ['유리·물 teal', C.teal], ['반사·물 윗선 tealM', C.tealM]]) check(dY(C.tealL, c) >= 30, `수건 tealL(Y${Y[C.tealL]}) vs ${name}(Y${Y[c]}) 차 ${dY(C.tealL, c)} ≥ 30`);
console.log(`     참고: 젖은 수건 teal(Y${Y[C.teal]}) vs 유리 teal 차 ${dY(C.teal, C.teal)} → 유리 너머엔 마른 색만 쓴다`);
const [wa, wb] = SPIN_TOWEL.frames.map((f) => f.water[1] - f.water[0]);
check(Math.sign(wa) * Math.sign(wb) < 0, `물 윗선 기울기 반대: A ${wa > 0 ? '오른쪽 낮음' : '오른쪽 높음'}(${wa}), B ${wb > 0 ? '오른쪽 낮음' : '오른쪽 높음'}(${wb})`);
const sceneDiff = diffPixels(bgRow, scene);
const span = { x0: W1.x + WASHER_OPEN_SPAN.dx, x1: W1.x + WASHER_OPEN_SPAN.dx + WASHER_OPEN_SPAN.w + 1, y0: W1.y, y1: W1.y + WASHER_H + 1 };
check(sceneDiff.every(([x, y]) => x >= span.x0 && x < span.x1 && y >= span.y0 && y < span.y1), `배경에서 바뀐 ${sceneDiff.length}px이 1번 세탁기 상자(문 열림 포함) + 그림자 줄 안`);
console.log(`새 칸: N6 ${SPIN_FRAME_COUNT}칸 (A 수건 ${towelSets[0].size}px, B ${towelSets[1].size}px)`);

// ── 출력
const gray = (img, S, file) => {
  const w = img.w * S, h = img.h * S;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = img.get(Math.floor(x / S), Math.floor(y / S)); raw[y * (w + 1) + 1 + x] = c === EMPTY ? 0 : Y[c]; }
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  writeFileSync(join(HERE, file), Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
};
writeFileSync(join(HERE, 'laundromat-v2-spin-4x.png'), indexedPng(swatch, 4));
writeFileSync(join(HERE, 'laundromat-v2-spin-anim-4x.png'), animatedPng(anim, 4));
writeFileSync(join(HERE, 'laundromat-v2-spin-1x.png'), indexedPng(scene, 1));
gray(swatch, 4, 'laundromat-v2-spin-gray-4x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
