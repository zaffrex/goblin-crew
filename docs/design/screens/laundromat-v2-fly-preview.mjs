// 빨래방 v2 N7 펼쳐져 나는 수건 미리보기·검사 (#1067, laundromat-v2.md 9-2절). 원본: art/scenes/laundromat.towel.mjs `flyTowel`
// 실행: node docs/design/screens/laundromat-v2-fly-preview.mjs
// 출력(같은 폴더):
//   laundromat-v2-fly-4x.png        왼쪽부터 마름(뒤집음, 덕트에서 떨어질 때) / 젖음(그대로, 세탁기에서 튀어나올 때)을 벽 cotton·아래 벽 띠 plum·바닥 woodL·세탁기 앞판 grnL 위에 4배
//   laundromat-v2-fly-1x.png        진짜 배경 한 화면 1배: 덕트와 바닥 사이 공중에 마른 수건(뒤집음), 1번 세탁기 문 앞에 젖은 수건(자리 확인용, 둘이 동시에 있지는 않다)
//   laundromat-v2-fly-drop-anim-3x.png  ③ 흐름 APNG(진짜 배경 자른 곳 3배): 덕트 위 늘어진 수건(N1) → 나는 수건 두 자리 → 바닥 더미(N3). 칸 시간·자리는 미리보기용, 시트 anim은 화면 JSON 뒤에 정한다
//   laundromat-v2-fly-gray-4x.png   4배의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 그림 상자 31×21, 긴 쪽이 짧은 쪽의 2배 안쪽(목도리로 안 읽히게)
//   - 양 끝 세로 단 띠(M 4줄 이상 열) 4열 이상 + 끝 열 술 번갈이 8번 이상(N1·N3과 같은 말)
//   - 가운데 접힘 골(단 띠 안쪽 M)이 한 덩어리로 윗선부터 아랫선까지 닿는다(가운데 떠 있는 선은 유리 반사로 읽힘)
//   - 골 바로 오른쪽에 반사 능선(A)이 6줄 이상
//   - 마름 ↔ 젖음 주색 명도 차 ≥ 60, 두 주색과 뒤 띠 색(벽 cotton, 아래 벽 띠 plum, 바닥 woodL, 세탁기 앞판 grnL) 명도 차 ≥ 30
//   - 뒤집기는 좌우 거울(픽셀 수 같고 상자 같음)

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { fill } from '../../../art/lib/texture.mjs';
import { flyTowel, floorTowel, FLY_TOWEL_W, FLY_TOWEL_H, FLY_TOWEL_ROWS_RAW } from '../../../art/scenes/laundromat.towel.mjs';
import { ductTowel } from '../../../art/scenes/laundromat.duct-towel.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const PILE_AT = { x: 156, y: 232 }; // 5절 `towel` 바닥 상자(156~188)
const MID_FALL = { x: 128, y: 128 }; // 덕트(116,40)와 바닥 더미 사이 공중, 마름 뒤집음
const BURST = { x: 150, y: 198 }; // 1번 세탁기(몸 177,180) 문 앞, 바닥 띠로 떨어지기 직전, 젖음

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
const bboxOf = (img) => { let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1, n = 0; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) { n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, n }; };

const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));

// ── 4배: 뒤 띠 색 네 가지 위에 마름(뒤집음) / 젖음
const backs = [['벽 cotton', C.cotton], ['아래 벽 띠 plum', C.plum], ['바닥 woodL', C.woodL], ['세탁기 앞판 grnL', C.grnL]];
const PW = FLY_TOWEL_W + 8, PH = FLY_TOWEL_H + 8;
const sheet = new Image(backs.length * PW, 2 * PH);
backs.forEach(([, c], i) => [{ wet: false, flip: true }, { wet: true, flip: false }].forEach((o, j) => {
  fill(sheet, i * PW, j * PH, PW, PH, c);
  flyTowel(sheet, i * PW + 4, j * PH + 4, o);
}));

// ── 1배 한 화면
const scene = new Image(bg.w, bg.h);
scene.blit(bg, 0, 0);
flyTowel(scene, MID_FALL.x, MID_FALL.y, { flip: true });
flyTowel(scene, BURST.x, BURST.y, { wet: true });

// ── ③ 흐름 APNG: 덕트 위 늘어진 수건 → 나는 수건 두 자리 → 바닥 더미
const ACROP = { x: 96, y: 30, w: 112, h: 220 };
const frame = (draw) => { const s = new Image(bg.w, bg.h); s.blit(bg, 0, 0); draw(s); return crop(s, ACROP.x, ACROP.y, ACROP.w, ACROP.h); };
const anim = [
  { img: frame((s) => ductTowel(s, { corner: 'loose' })), ms: 700 },
  { img: frame((s) => flyTowel(s, 120, 84, { flip: true })), ms: 120 },
  { img: frame((s) => flyTowel(s, MID_FALL.x, MID_FALL.y + 32, { flip: true })), ms: 120 },
  { img: frame((s) => floorTowel(s, PILE_AT.x, PILE_AT.y)), ms: 900 },
];

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const dY = (a, b) => Math.abs(Y[a] - Y[b]);

const lone = new Image(50, 40); flyTowel(lone, 4, 4);
const loneF = new Image(50, 40); flyTowel(loneF, 4, 4, { flip: true });
const b = bboxOf(lone), bf = bboxOf(loneF);
check(b.w === FLY_TOWEL_W && b.h === FLY_TOWEL_H, `그림 상자 ${b.w}×${b.h} = ${FLY_TOWEL_W}×${FLY_TOWEL_H}`);
const rows = FLY_TOWEL_ROWS_RAW, RW = rows[0].length, RH = rows.length;
check(RW / RH <= 2, `긴 쪽 / 짧은 쪽 ${RW}/${RH} = ${(RW / RH).toFixed(2)} ≤ 2 (첫 시안 30×9 = 목도리)`);

const colRun = (x) => { let best = 0, run = 0; for (const r of rows) { run = r[x] === 'M' ? run + 1 : 0; best = Math.max(best, run); } return best; };
const hemCols = [...Array(RW).keys()].filter((x) => (x < 6 || x >= RW - 6) && colRun(x) >= 4);
const flips = (x) => rows.slice(1).filter((r, i) => (r[x] === '.') !== (rows[i][x] === '.')).length;
// 오른쪽 끝 술은 맨 끝 열(29)이 아니라 몸이 끝나는 열(28)에 달린다(오른쪽 위가 들려 끝 열이 비스듬하다)
const lastBody = Math.max(...rows.map((r) => r.search(/[^.][.]*$/)));
const fringe = flips(0) + flips(lastBody);
check(hemCols.length >= 4 && fringe >= 8, `양 끝 세로 단 띠 ${hemCols.length}열(${hemCols.join(',')}) ≥ 4, 끝 술 번갈이 ${fringe} ≥ 8 (N1·N3과 같은 말)`);

// 접힘 골: 단 띠 열 안쪽(6 ≤ x < 22)의 M 칸을 8방향으로 이은 덩어리 중 하나가 윗선(위 칸 '.')과 아랫선(아래 칸 '.' 또는 그림 끝)에 둘 다 닿는다
const inner = (x, y) => x >= 6 && x < 22 && rows[y]?.[x] === 'M';
const above = (x, y) => y === 0 || rows[y - 1][x] === '.';
const below = (x, y) => y === RH - 1 || rows[y + 1][x] === '.';
const seen = new Set();
let crease = null;
for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
  if (!inner(x, y) || seen.has(`${x},${y}`)) continue;
  const comp = [], q = [[x, y]]; seen.add(`${x},${y}`);
  while (q.length) { const [cx, cy] = q.pop(); comp.push([cx, cy]); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const k = `${cx + dx},${cy + dy}`; if (!seen.has(k) && inner(cx + dx, cy + dy)) { seen.add(k); q.push([cx + dx, cy + dy]); } } }
  const top = comp.some(([cx, cy]) => above(cx, cy)), bot = comp.some(([cx, cy]) => below(cx, cy));
  if (top && bot && (!crease || comp.length > crease.length)) crease = comp;
}
check(!!crease, `가운데 접힘 골이 윗선부터 아랫선까지 이어짐${crease ? ` (${crease.length}칸, y ${Math.min(...crease.map((c) => c[1]))}~${Math.max(...crease.map((c) => c[1]))})` : ''}`);
const ridge = crease ? crease.filter(([x, y]) => rows[y][x + 1] === 'A').length : 0;
check(ridge >= 6, `골 바로 오른쪽 반사 능선(A) ${ridge}줄 ≥ 6`);

const DRY_MAIN = C.tealL, WET_MAIN = C.teal;
check(dY(DRY_MAIN, WET_MAIN) >= 60, `마름 tealL(Y${Y[DRY_MAIN]}) ↔ 젖음 teal(Y${Y[WET_MAIN]}) 차 ${dY(DRY_MAIN, WET_MAIN)} ≥ 60`);
for (const [label, main] of [['마름', DRY_MAIN], ['젖음', WET_MAIN]]) {
  const worst = backs.map(([n, c]) => [n, c, dY(main, c)]).sort((p, q) => p[2] - q[2])[0];
  check(worst[2] >= 30, `${label} 주색 vs 뒤 색 가장 가까운 ${worst[0]}(Y${Y[worst[1]]}) 차 ${worst[2]} ≥ 30`);
}
let mirrored = true;
for (let y = 0; y < lone.h; y++) for (let x = 0; x < FLY_TOWEL_W; x++) if (lone.get(4 + x, y) !== loneF.get(4 + FLY_TOWEL_W - 1 - x, y)) mirrored = false;
check(mirrored && b.n === bf.n && bf.w === b.w && bf.h === b.h, `뒤집기 = 좌우 거울 (픽셀 ${b.n} = ${bf.n})`);

// ── 출력
const gray = (img, S, file) => {
  const w = img.w * S, h = img.h * S;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = img.get(Math.floor(x / S), Math.floor(y / S)); raw[y * (w + 1) + 1 + x] = c === EMPTY ? 0 : Y[c]; }
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (bb) => { let c = -1; for (const v of bb) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  writeFileSync(join(HERE, file), Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
};
writeFileSync(join(HERE, 'laundromat-v2-fly-4x.png'), indexedPng(sheet, 4));
writeFileSync(join(HERE, 'laundromat-v2-fly-1x.png'), indexedPng(scene, 1));
writeFileSync(join(HERE, 'laundromat-v2-fly-drop-anim-3x.png'), animatedPng(anim, 3));
gray(sheet, 4, 'laundromat-v2-fly-gray-4x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
