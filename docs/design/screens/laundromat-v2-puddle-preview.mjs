// 빨래방 v2 N12 흠뻑 수건 밑 물웅덩이 미리보기·검사 (#1093 C3 다시 짜기 B, laundromat-v2.md 16-6절). 원본: art/scenes/laundromat.towel.mjs
// 실행: node docs/design/screens/laundromat-v2-puddle-preview.mjs
// 출력(같은 폴더):
//   laundromat-v2-puddle-4x.png       진짜 배경 자른 곳 4배. 왼쪽부터 ① 짠 뒤(= 지금 N3 젖음) ② 흠뻑(N12 + N3 젖음)
//                                     ③ 흠뻑 + プピ가 왼쪽에서 와 세탁기 앞 x 156에 섬(오른쪽 봄) ④ 흠뻑 + プピ가 오른쪽에서 와 x 236에 섬
//   laundromat-v2-puddle-1x.png       진짜 배경 한 화면 1배, 흠뻑 수건(자리 확인용)
//   laundromat-v2-puddle-gray-4x.png  4배의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 웅덩이 상자 44×6, 줄 폭이 다 같다
//   - 색: tealM 안 씀. 몸 teal·반사 tealL·가장자리 tealD 각각 바닥 woodL과 명도 차 ≥ 30, 가장자리 tealD는 판자 이음매 wood와도 ≥ 30
//   - 자리: 바닥 위(y ≥ 238, 아래 벽 띠 아래)이고 걷기 영역 아래 끝 252 안, 왼쪽 끝이 틈 상자 오른쪽 끝(120)에서 24px 이상
//   - 더미 아래로 3줄 이상, 양옆으로 4px 이상 나온다(더미 아래 끝에 36×4를 맞추면 양옆 2px만 보였다)
//   - 더미에 안 가린 웅덩이 픽셀 ≥ 120, 흠뻑 ↔ 짠 뒤 바뀐 픽셀 ≥ 120(prop-fx 물방울이 엔진에 없어서 두 상태를 가르는 그림은 이것뿐)
//   - 진짜 プピ 서 있기 칸을 세탁기 왼쪽(x 156)·오른쪽(x 236)에 세우고(양쪽 봄, 발 y 244·252) 가장 많이 가린 경우에도 더미에 안 가린 웅덩이의 60% 이상이 보인다

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { fill } from '../../../art/lib/texture.mjs';
import { floorTowel, soakedPile, soakPuddle, PUDDLE, PUDDLE_AT, PUDDLE_W, PUDDLE_H, PILE_W, PILE_H } from '../../../art/scenes/laundromat.towel.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const PILE_AT = { x: 156, y: 232 }; // laundromat.mjs PILE_AT, 아래 끝 = 발 기준선 244
const PUD = { x: PILE_AT.x + PUDDLE_AT.dx, y: PILE_AT.y + PUDDLE_AT.dy };
const GAP_RIGHT = 120; // content/screens/laundromat.json `gap` 상자 80,222 40×24
const WALK_BOTTOM = 252;
const WALL_BAND_END = 238; // 아래 벽 띠·받침 줄 아래(바닥 판자 시작 y 237~238)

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

const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));

// ── プピ 서 있기 첫 칸(시트 ppik-base, anim idle frames[0]). anchor = 발 아래 가운데.
const ppikMeta = JSON.parse(readFileSync(join(ROOT, 'public/sprites/ppik-base.json'), 'utf8'));
const ppikSheet = readIndexedPng(join(ROOT, 'public/sprites', ppikMeta.image));
const [CW, CH] = ppikMeta.cell;
const [AX, AY] = ppikMeta.anchor;
const IDLE = ppikMeta.anims.idle.frames[0];
/** 발(x, y)에 プピ를 세운다. flip = 시트 칸을 좌우 뒤집음(시트 반대쪽을 봄). */
function standPpik(img, x, y, flip) {
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    const c = ppikSheet.get(IDLE * CW + (flip ? CW - 1 - i : i), j);
    if (c !== EMPTY) img.set(x - AX + i, y - AY + j, c);
  }
}

// ── 그림
const scene = (draw) => { const s = new Image(bg.w, bg.h); s.blit(bg, 0, 0); draw(s); return s; };
const wrung = scene((s) => floorTowel(s, PILE_AT.x, PILE_AT.y, { wet: true }));
const soaked = scene((s) => soakedPile(s, PILE_AT.x, PILE_AT.y));
const CROP = { x: 128, y: 196, w: 120, h: 60 };
const panels = [
  wrung,
  soaked,
  scene((s) => { soakedPile(s, PILE_AT.x, PILE_AT.y); standPpik(s, 156, 244, false); }),
  scene((s) => { soakedPile(s, PILE_AT.x, PILE_AT.y); standPpik(s, 236, 244, true); }),
].map((s) => crop(s, CROP.x, CROP.y, CROP.w, CROP.h));
const GAP = 4;
const sheet = new Image(panels.length * (CROP.w + GAP) - GAP, CROP.h);
fill(sheet, 0, 0, sheet.w, sheet.h, C.ink);
panels.forEach((p, i) => sheet.blit(p, i * (CROP.w + GAP), 0));

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const dY = (a, b) => Math.abs(Y[a] - Y[b]);
const { rows, legend } = PUDDLE;

check(rows.length === PUDDLE_H && rows.every((r) => r.length === PUDDLE_W), `웅덩이 상자 ${rows[0].length}×${rows.length} = ${PUDDLE_W}×${PUDDLE_H}, 줄 폭 같음`);
const used = new Set(Object.values(legend));
check(!used.has(C.tealM), 'tealM(Y132, woodL과 17 차) 안 씀');
for (const [ch, label] of [['T', '몸 teal'], ['L', '반사 tealL'], ['D', '가장자리 tealD']]) {
  check(dY(legend[ch], C.woodL) >= 30, `${label}(Y${Y[legend[ch]]}) vs 바닥 woodL(Y${Y[C.woodL]}) 차 ${dY(legend[ch], C.woodL)} ≥ 30`);
}
check(dY(legend.D, C.wood) >= 30, `가장자리 tealD vs 판자 이음매 wood(Y${Y[C.wood]}) 차 ${dY(legend.D, C.wood)} ≥ 30`);

check(PUD.y >= WALL_BAND_END && PUD.y + PUDDLE_H - 1 <= WALK_BOTTOM, `웅덩이 y ${PUD.y}~${PUD.y + PUDDLE_H - 1}: 바닥 위(≥ ${WALL_BAND_END}), 걷기 아래 끝 ${WALK_BOTTOM} 안`);
check(PUD.x - GAP_RIGHT >= 24, `웅덩이 왼쪽 끝 x ${PUD.x} − 틈 상자 오른쪽 끝 ${GAP_RIGHT} = ${PUD.x - GAP_RIGHT} ≥ 24 (수건 → 틈을 미리 잇지 않음)`);
const pileBottom = PILE_AT.y + PILE_H; // 244 = 첫 바닥 줄 아래
const below = PUD.y + PUDDLE_H - pileBottom;
const left = PILE_AT.x - PUD.x, right = PUD.x + PUDDLE_W - (PILE_AT.x + PILE_W);
check(below >= 3 && left >= 4 && right >= 4, `더미 밖으로: 아래 ${below}줄 ≥ 3, 왼쪽 ${left}px·오른쪽 ${right}px ≥ 4`);

// 더미에 안 가린 웅덩이 픽셀 = 흠뻑 그림에서 웅덩이 색이 남은 자리
const puddleOnly = new Image(bg.w, bg.h); soakPuddle(puddleOnly, PUD.x, PUD.y);
const visibleIn = (img) => { let n = 0; for (let y = PUD.y; y < PUD.y + PUDDLE_H; y++) for (let x = PUD.x; x < PUD.x + PUDDLE_W; x++) { const c = puddleOnly.get(x, y); if (c !== EMPTY && img.get(x, y) === c) n++; } return n; };
const open = visibleIn(soaked);
check(open >= 120, `더미에 안 가린 웅덩이 ${open}px ≥ 120`);
let diff = 0;
for (let y = 0; y < bg.h; y++) for (let x = 0; x < bg.w; x++) if (wrung.get(x, y) !== soaked.get(x, y)) diff++;
check(diff >= 120, `흠뻑 ↔ 짠 뒤 바뀐 픽셀 ${diff} ≥ 120 (두 상태를 가르는 그림)`);

let worst = { n: Infinity };
for (const x of [156, 236]) for (const y of [244, WALK_BOTTOM]) for (const flip of [false, true]) {
  const s = scene((t) => { soakedPile(t, PILE_AT.x, PILE_AT.y); standPpik(t, x, y, flip); });
  const n = visibleIn(s);
  if (n < worst.n) worst = { n, x, y, flip };
}
const ratio = worst.n / open;
check(ratio >= 0.6, `プピ가 가장 많이 가릴 때(x ${worst.x}, 발 y ${worst.y}, ${worst.flip ? '뒤집음' : '시트 방향'}) 보이는 웅덩이 ${worst.n}/${open} = ${Math.round(ratio * 100)}% ≥ 60%`);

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
writeFileSync(join(HERE, 'laundromat-v2-puddle-4x.png'), indexedPng(sheet, 4));
writeFileSync(join(HERE, 'laundromat-v2-puddle-1x.png'), indexedPng(soaked, 1));
gray(sheet, 4, 'laundromat-v2-puddle-gray-4x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
