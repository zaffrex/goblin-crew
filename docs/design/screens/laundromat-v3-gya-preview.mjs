// 빨래방 v3 까치 ギャッ 부리 벌림 1칸 미리보기·검사 (#1181, laundromat-v3-story.md 7-1·7-2절). 원본: art/scenes/laundromat.magpie-gya.mjs
// 실행: node docs/design/screens/laundromat-v3-gya-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-gya-4x.png       진짜 배경 자른 곳 4배. 위 줄(R6 바구니 자리 231,134): smug(대기) / ギャッ / ギャッ 뒤집기
//                                   아래 줄(R1 둥지 자리, 가정 210,26): 조는 까치 / ギャッ / 둘 겹침 차이(바뀐 픽셀만 hint)
//   laundromat-v3-gya-1x.png       진짜 배경 한 화면 1배(두 자리 동시에, 실제로는 동시에 없다)
//   laundromat-v3-gya-gray-4x.png  4배의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 상자 20×18 = 앉은 까치 상자(바구니 자리 231,134 20×18, 결정 584e8abb). 그림이 상자 밖으로 안 나간다
//   - 몸 재사용: 줄 7~17이 MAGPIE.smug와 글자 하나까지 같다(7-1 "깬 까치 몸")
//   - 1배에서 읽힘: smug와 다른 픽셀 ≥ 20, 조는 까치와 다른 픽셀 ≥ 40(#530 "1px로는 안 읽힘")
//   - 부리가 V로 벌어짐: 입속 pink ≥ 8px, 입속 위에 위턱·아래에 아래턱(ink/lav)이 있고, 입속 맨 오른쪽 옆은 비었다(입이 밖으로 열림)
//   - 놀란 눈: 머리 줄에 눈꺼풀 dusk 0, 흰 눈 ≥ 3px + 눈동자 ink가 흰 눈에 붙음
//   - 명도 차: 입속 pink ↔ ink ≥ 30(머리와 갈림). 두 자리에서 바깥 가장자리 픽셀과 뒤 배경 차 ≥ 30이 90% 이상(결정 fac85337)
//   - 뒤집기: flip이 같은 상자 안 정확한 거울

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { fill, stamp } from '../../../art/lib/texture.mjs';
import { MAGPIE, MAGPIE_LEGEND } from '../../../art/scenes/magpie_nest.objects.mjs';
import { MAGPIE_DOZE } from '../../../art/scenes/laundromat.duct-towel.mjs';
import { magpieGya, MAGPIE_GYA, MAGPIE_GYA_BOX, GYA_BODY_FROM } from '../../../art/scenes/laundromat.magpie-gya.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const BASKET = { x: 231, y: 134 }; // 결정 584e8abb 앉은 까치 상자
const NEST = { x: 210, y: 26 }; // 가정: 둥지 계획 x 196~224(PR #1216), 조는 까치 부리 끝 x 229. 합성 칸 PR에서 확정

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
const crop = (img, x0, y0, w, h) => { const o = new Image(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.set(x, y, img.get(x0 + x, y0 + y)); return o; };
const bboxOf = (img) => { let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; };
const rowsImg = (rows, legend) => { const i = new Image(20, 18); stamp(i, 0, 0, rows, legend); return i; };
const gyaImg = (flip = false) => { const i = new Image(20, 18); magpieGya(i, 0, 0, { flip }); return i; };

const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));
const on = (draw) => { const s = new Image(bg.w, bg.h); s.blit(bg, 0, 0); draw(s); return s; };

// ── 4배 시트
const CW = 48, CH = 36;
const around = (s, p) => crop(s, p.x - 14, p.y - 9, CW, CH);
const smugAt = (p) => (s) => stamp(s, p.x, p.y, MAGPIE.smug, MAGPIE_LEGEND);
const dozeAt = (p) => (s) => stamp(s, p.x, p.y, MAGPIE_DOZE, MAGPIE_LEGEND);
const gyaAt = (p, flip = false) => (s) => magpieGya(s, p.x, p.y, { flip });
const diffCell = (p) => {
  const a = on(dozeAt(p)), b = on(gyaAt(p));
  const o = on(() => {});
  for (let y = 0; y < bg.h; y++) for (let x = 0; x < bg.w; x++) if (a.get(x, y) !== b.get(x, y)) o.set(x, y, C.hint);
  return around(o, p);
};
const top = [around(on(smugAt(BASKET)), BASKET), around(on(gyaAt(BASKET)), BASKET), around(on(gyaAt(BASKET, true)), BASKET)];
const bottom = [around(on(dozeAt(NEST)), NEST), around(on(gyaAt(NEST)), NEST), diffCell(NEST)];
const GAP = 4;
const sheet = new Image(3 * (CW + GAP) - GAP, 2 * CH + GAP);
fill(sheet, 0, 0, sheet.w, sheet.h, C.ink);
top.forEach((p, i) => sheet.blit(p, i * (CW + GAP), 0));
bottom.forEach((p, i) => sheet.blit(p, i * (CW + GAP), CH + GAP));
const scene = on((s) => { gyaAt(BASKET)(s); gyaAt(NEST)(s); });

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const G = gyaImg();
const b = bboxOf(G);
check(MAGPIE_GYA_BOX.w === 20 && MAGPIE_GYA_BOX.h === 18 && MAGPIE_GYA.length === 18 && MAGPIE_GYA.every((r) => r.length === 20),
  `상자 ${MAGPIE_GYA_BOX.w}×${MAGPIE_GYA_BOX.h} = 앉은 까치 상자 20×18, 줄 18 × 글자 20`);
check(b.x >= 0 && b.y >= 0 && b.x + b.w <= 20 && b.y + b.h <= 18, `그림 상자 (${b.x},${b.y}) ${b.w}×${b.h} 가 20×18 안`);
const sameBody = MAGPIE.smug.slice(GYA_BODY_FROM).every((r, j) => r === MAGPIE_GYA[GYA_BODY_FROM + j]);
check(sameBody, `몸 재사용: 줄 ${GYA_BODY_FROM}~17이 MAGPIE.smug와 같다`);
const diffPx = (a, c) => { let n = 0; for (let y = 0; y < 18; y++) for (let x = 0; x < 20; x++) if (a.get(x, y) !== c.get(x, y)) n++; return n; };
const dSmug = diffPx(G, rowsImg(MAGPIE.smug, MAGPIE_LEGEND)), dDoze = diffPx(G, rowsImg(MAGPIE_DOZE, MAGPIE_LEGEND));
check(dSmug >= 20, `smug와 다른 픽셀 ${dSmug} ≥ 20 (깬 대기 → 깜짝이 1배에서 갈림)`);
check(dDoze >= 40, `조는 까치와 다른 픽셀 ${dDoze} ≥ 40 (R1 깸이 1배에서 갈림)`);

// 부리 V
const pink = [];
for (let y = 0; y < GYA_BODY_FROM; y++) for (let x = 0; x < 20; x++) if (G.get(x, y) === C.pink) pink.push([x, y]);
check(pink.length >= 8, `입속 pink ${pink.length}px ≥ 8`);
const jaw = (c) => c === C.ink || c === C.lav;
const pxs = pink.map(([x]) => x);
const mx0 = Math.min(...pxs), mx1 = Math.max(...pxs);
const py0 = Math.min(...pink.map(([, y]) => y)), py1 = Math.max(...pink.map(([, y]) => y));
let upper = 0, lower = 0;
for (let x = mx0; x <= mx1 + 1; x++) { if (jaw(G.get(x, py0 - 1))) upper++; if (jaw(G.get(x, py1 + 1))) lower++; }
check(upper >= 2 && lower >= 2, `위턱 ${upper}px · 아래턱 ${lower}px (입속 x ${mx0}~${mx1} 위아래, 각 ≥ 2)`);
const rightmost = pink.filter(([x]) => x === mx1);
const openRight = rightmost.every(([x, y]) => G.get(x + 1, y) === EMPTY);
check(openRight, `입속 맨 오른쪽(x ${mx1}) 옆이 비었다 → 입이 밖으로 열림`);
// 놀란 눈
let lid = 0, eyeW = 0, pupil = 0;
for (let y = 0; y < GYA_BODY_FROM; y++) for (let x = 0; x < 20; x++) {
  const ch = MAGPIE_GYA[y][x];
  if (ch === 'g' || ch === 'd') lid++;
  if (ch === 'e') eyeW++;
  if (ch === 'W' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => MAGPIE_GYA[y + dy]?.[x + dx] === 'e')) pupil++;
}
check(lid === 0 && eyeW >= 3 && pupil >= 1, `놀란 눈: 눈꺼풀 dusk ${lid} = 0, 흰 눈 ${eyeW} ≥ 3, 흰 눈에 붙은 눈동자 ${pupil} ≥ 1`);
// 명도 차
check(Math.abs(Y[C.pink] - Y[C.ink]) >= 30, `입속 pink Y${Y[C.pink]} ↔ ink Y${Y[C.ink]} 차 ${Math.abs(Y[C.pink] - Y[C.ink])} ≥ 30`);
for (const [name, p] of [['R6 바구니', BASKET], ['R1 둥지(가정)', NEST]]) {
  let edge = 0, okN = 0;
  for (let y = 0; y < 18; y++) for (let x = 0; x < 20; x++) {
    const c = G.get(x, y);
    if (c === EMPTY) continue;
    const out = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => G.get(x + dx, y + dy) === EMPTY);
    for (const [dx, dy] of out) {
      const back = bg.get(p.x + x + dx, p.y + y + dy);
      if (back === EMPTY) continue;
      edge++;
      if (Math.abs(Y[c] - Y[back]) >= 30) okN++;
    }
  }
  const r = okN / edge;
  check(r >= 0.9, `${name} (${p.x},${p.y}): 가장자리 ↔ 뒤 차 ≥ 30 ${okN}/${edge} = ${(r * 100).toFixed(0)}% ≥ 90%`);
}
// 뒤집기
const F = gyaImg(true);
let mirror = true;
for (let y = 0; y < 18; y++) for (let x = 0; x < 20; x++) if (F.get(x, y) !== G.get(19 - x, y)) mirror = false;
check(mirror && bboxOf(F).x >= 0 && bboxOf(F).x + bboxOf(F).w <= 20, '뒤집기: 같은 20×18 상자 안 정확한 거울');

// ── PNG
// 흑백은 팔레트 인덱스 대신 명도를 RGB 회색으로 직접 쓴다
function grayPng(img, scale) {
  const w = img.w * scale, h = img.h * scale;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const c = img.get(Math.floor(x / scale), Math.floor(y / scale));
      const v = c === EMPTY ? 0 : Y[c];
      raw.fill(v, y * (w * 3 + 1) + 1 + x * 3, y * (w * 3 + 1) + 4 + x * 3);
    }
  }
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (buf) => { let c = -1; for (const x of buf) c = crcT[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'ascii'), data]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cb]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
writeFileSync(join(HERE, 'laundromat-v3-gya-4x.png'), indexedPng(sheet, 4));
writeFileSync(join(HERE, 'laundromat-v3-gya-1x.png'), indexedPng(scene, 1));
writeFileSync(join(HERE, 'laundromat-v3-gya-gray-4x.png'), grayPng(sheet, 4));

if (problems.length) { console.log(`\n검사 실패 ${problems.length}줄`); process.exit(1); }
console.log('\n검사 전부 ok');
