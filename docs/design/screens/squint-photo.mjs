// "실눈 사진" (#1648, 아이디어 장 #1575 12/15 Luna 안). 눈이 먼저 갈 곳을 사람 없이 미리 본다.
// 1배 사진을 흑백(명도만)으로 바꾸고 8×8px 칸마다 평균 명도로 뭉갠 뒤, 이웃 칸(상하좌우)과 명도 차가 가장 큰 칸 셋에 표시한다.
// 셋은 서로 붙지 않게 고른다(이미 고른 칸 둘레 1칸 안은 건너뜀). 한 경계 양쪽 칸이 둘 다 뽑히는 걸 막으려고.
//
// 쓰는 법: **참고 자료로만**. 통과·불통과가 아니고 머지를 막지 않는다. 표시 셋 안에 B' 셋업 그림이나 첫 대상이 없고
// 엉뚱한 배경 소품이 있으면, 그 소품 대비를 한 단 낮출지 Luna가 Kai와 정한다(0칸). 사람 눈은 얼굴·움직임·빨강에도 끌린다.
// 버리는 조건: 두 판에서 사람 답과 3번 넘게 어긋나면 버린다(#1648).
//
// 실행: node docs/design/screens/squint-photo.mjs
// 출력(같은 폴더): <이름>-squint-2x.png  왼쪽 흑백 1배 사진 + 오른쪽 실눈 사진, 둘 다 표시 셋(1·2·3 = 대비 큰 순), 2배(nearest)
// 표준 출력: 사진마다 표시 셋의 칸 자리(px)와 대비 값. 빌드에 들어가지 않는 설계 자료다.

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const CELL = 8;
const PICK = 3;

// 사진 목록. crop = [x, y, w, h] (1배 px). 종이 시험 때 테스터가 본 그림을 쓴다(docs/design/paper-test-2026-12-16.md 3절).
const INPUTS = [
  { name: 'rooftop_scarf', file: 'rooftop_scarf-bg-sketch-1x.png', note: '스테이지 4 종이 시험 그림(시안 색 1배)' },
  { name: 'shop_tree', file: 'shop_tree-bg-sketch-1x.png', note: '스테이지 5 종이 시험 B0 그림(대롱 양말 8×10 옛 그림)' },
];

// ───────────── 8비트 인덱스 PNG 읽기 → 명도(Y) 배열 ─────────────
function readLuma(file) {
  const buf = readFileSync(file);
  let p = 8, w = 0, h = 0, plte = null;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[9] !== 3) throw new Error(`${file}: 8비트 인덱스 PNG만 읽는다`); }
    if (type === 'PLTE') plte = d;
    if (type === 'IDAT') idat.push(d);
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const idx = new Uint8Array(w * h);
  let prev = new Uint8Array(w);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (w + 1)], row = raw.subarray(y * (w + 1) + 1, (y + 1) * (w + 1)), cur = new Uint8Array(w);
    for (let x = 0; x < w; x++) {
      const a = x ? cur[x - 1] : 0, b = prev[x], c = x ? prev[x - 1] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      const pred = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
      cur[x] = (row[x] + pred) & 0xff;
    }
    idx.set(cur, y * w);
    prev = cur;
  }
  const Y = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { const k = idx[i] * 3; Y[i] = Math.round(0.299 * plte[k] + 0.587 * plte[k + 1] + 0.114 * plte[k + 2]); }
  return { w, h, Y };
}

function crop({ w, Y }, [x0, y0, cw, ch]) {
  const out = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++) out.set(Y.subarray((y0 + y) * w + x0, (y0 + y) * w + x0 + cw), y * cw);
  return { w: cw, h: ch, Y: out };
}

// ───────────── 실눈: 칸 평균 → 이웃 대비 → 서로 안 붙은 셋 ─────────────
function squint({ w, h, Y }) {
  const gw = Math.ceil(w / CELL), gh = Math.ceil(h / CELL);
  const mean = new Float64Array(gw * gh);
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    let s = 0, n = 0;
    for (let y = gy * CELL; y < Math.min(h, gy * CELL + CELL); y++) for (let x = gx * CELL; x < Math.min(w, gx * CELL + CELL); x++) { s += Y[y * w + x]; n++; }
    mean[gy * gw + gx] = s / n;
  }
  const score = [];
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    let best = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = gx + dx, ny = gy + dy;
      if (nx >= 0 && ny >= 0 && nx < gw && ny < gh) best = Math.max(best, Math.abs(mean[gy * gw + gx] - mean[ny * gw + nx]));
    }
    score.push({ gx, gy, d: best });
  }
  score.sort((a, b) => b.d - a.d || a.gy - b.gy || a.gx - b.gx); // 같으면 위·왼쪽 먼저(결과가 늘 같게)
  const picks = [];
  for (const s of score) {
    if (picks.length === PICK) break;
    if (picks.some((q) => Math.abs(q.gx - s.gx) <= 1 && Math.abs(q.gy - s.gy) <= 1)) continue;
    picks.push(s);
  }
  return { gw, gh, mean, picks };
}

// ───────────── 출력 ─────────────
const DIGITS = { 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'] };
function grayPng(w, h, G) {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) raw.set(G.subarray(y * w, (y + 1) * w), y * (w + 1) + 1);
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

function render({ w, h, Y }, { mean, gw, picks }) {
  const S = 2, GAP = 4, W2 = (w * 2 + GAP) * S, H2 = h * S;
  const G = new Uint8Array(W2 * H2).fill(128);
  const put = (x, y, v) => { if (x >= 0 && y >= 0 && x < W2 && y < H2) G[y * W2 + x] = v; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = Y[y * w + x], b = Math.round(mean[Math.floor(y / CELL) * gw + Math.floor(x / CELL)]);
    for (let k = 0; k < S * S; k++) {
      put(x * S + (k % S), y * S + Math.floor(k / S), a);
      put((w + GAP + x) * S + (k % S), y * S + Math.floor(k / S), b);
    }
  }
  // 표시: 칸 둘레에 검정·흰 겹테(어느 바탕에서도 보이게) + 칸 위(모자라면 아래)에 순위 숫자
  picks.forEach(({ gx, gy }, i) => {
    for (const ox of [0, (w + GAP) * S]) {
      const x0 = ox + gx * CELL * S - 2, y0 = gy * CELL * S - 2, size = CELL * S + 4;
      for (let t = 0; t < size; t++) for (const [ring, v] of [[0, 0], [1, 255]]) {
        put(x0 + ring + t, y0 + ring, v); put(x0 + ring + t, y0 + size - 1 - ring, v);
        put(x0 + ring, y0 + ring + t, v); put(x0 + size - 1 - ring, y0 + ring + t, v);
      }
      const ty = y0 - 13 >= 0 ? y0 - 13 : y0 + size + 1;
      for (let yy = 0; yy < 12; yy++) for (let xx = 0; xx < 8; xx++) put(x0 + xx, ty + yy, 255);
      DIGITS[i + 1].forEach((row, dy) => [...row].forEach((c, dx) => { if (c === '#') for (let k = 0; k < 4; k++) put(x0 + 1 + dx * 2 + (k % 2), ty + 1 + dy * 2 + (k >> 1), 0); }));
    }
  });
  return { W2, H2, G };
}

for (const inp of INPUTS) {
  let img = readLuma(join(HERE, inp.file));
  if (inp.crop) img = crop(img, inp.crop);
  const sq = squint(img);
  const out = render(img, sq);
  writeFileSync(join(HERE, `${inp.name}-squint-2x.png`), grayPng(out.W2, out.H2, out.G));
  console.log(`# ${inp.name} — ${inp.note} (${inp.file}${inp.crop ? ` 잘라 ${inp.crop.join(',')}` : ''})`);
  sq.picks.forEach(({ gx, gy, d }, i) => console.log(`  ${i + 1}. x ${gx * CELL}~${gx * CELL + CELL - 1}, y ${gy * CELL}~${Math.min(img.h, gy * CELL + CELL) - 1}  이웃 명도 차 ${d.toFixed(1)}`));
}
