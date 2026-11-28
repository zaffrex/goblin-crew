// 빨래방 v2 N3 바닥 수건 더미 · N10 장대 끝 접힌 수건 미리보기·검사 (#1067, laundromat-v2.md 9-2절). 원본: art/scenes/laundromat.towel.mjs
// 실행: node docs/design/screens/laundromat-v2-towel-item-preview.mjs
// 출력(같은 폴더):
//   laundromat-v2-towel-item-4x.png    진짜 배경 자른 곳 4배. 왼쪽부터 바닥 더미 마름 / 젖음, 쭉이 장대 끝 높이(발 위 64~74px)의 접힌 수건 마름 / 젖음
//   laundromat-v2-towel-item-1x.png    진짜 배경 한 화면 1배: 셔터 오른쪽 바닥에 마른 더미, 그 위 장대 끝 높이에 젖은 접힌 수건(자리 확인용, 둘이 동시에 있지는 않다)
//   laundromat-v2-towel-item-gray-4x.png  4배의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 그림 상자 크기: 더미 32×12, 접힌 수건 18×10(ADR-1031 5절 ≤ 20×20)
//   - 아래 줄 가운데가 꽉 차 있다: 더미는 바닥에 닿는 줄이 폭의 절반 이상, 접힌 수건은 아래 가운데 4px가 채움(갈고리 위에 뜨지 않게, 외곽선 줄 바로 위)
//   - 마름·젖음 주색과 뒤 띠 색(바닥 woodL, 아래 벽 띠 plum, 세탁기 앞판 grnL, 벽 cotton) 명도 차 ≥ 30
//   - 마름 ↔ 젖음 주색 명도 차 ≥ 60(장대 끝 16×12에서도 색으로 갈린다, #1061 리뷰 102)
//   - 더미: 양 끝 세로 단 띠(M 4줄 이상 열) 4열 이상 + 끝 열 술 번갈이 8번 이상(N1과 같은 말). 접힌 수건: 접힌 켜 선(M 가로줄) 2줄 이상
//   - 진짜 배경에서 더미가 `towel` 바닥 상자(156,232 32×12) 안에만 그린다

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { fill } from '../../../art/lib/texture.mjs';
import { floorTowel, poleTowel, PILE_W, PILE_H, POLE_TOWEL_W, POLE_TOWEL_H, TOWEL_ITEM_ROWS } from '../../../art/scenes/laundromat.towel.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const PILE_AT = { x: 156, y: 232 }; // 5절 `towel` variants 바닥 상자(156~188), 아래 끝 = 발 기준선 244
const FOOT = 244;
const POLE_CARRY_Y = FOOT - 64; // 쭉이 서 있기 `carry` y 0 = 칸 위 끝 = 발 − 64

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

const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));

// ── 4배: 진짜 배경에서 바닥 자리 + 장대 끝 높이 자리를 잘라 네 모습을 나란히
const CROP = { x: 140, y: 160, w: 64, h: 88 };
const panel = (draw) => { const s = new Image(bg.w, bg.h); s.blit(bg, 0, 0); draw(s); return crop(s, CROP.x, CROP.y, CROP.w, CROP.h); };
const poleX = 172 - POLE_TOWEL_W / 2; // 장대 가운데 x 172 가정(발 x 156 + 16)
const panels = [
  panel((s) => floorTowel(s, PILE_AT.x, PILE_AT.y)),
  panel((s) => floorTowel(s, PILE_AT.x, PILE_AT.y, { wet: true })),
  panel((s) => poleTowel(s, poleX, POLE_CARRY_Y - POLE_TOWEL_H)),
  panel((s) => poleTowel(s, poleX, POLE_CARRY_Y - POLE_TOWEL_H, { wet: true })),
];
const GAP = 4;
const sheet = new Image(panels.length * (CROP.w + GAP) - GAP, CROP.h);
fill(sheet, 0, 0, sheet.w, sheet.h, C.ink);
panels.forEach((p, i) => sheet.blit(p, i * (CROP.w + GAP), 0));

// ── 1배 한 화면
const scene = new Image(bg.w, bg.h);
scene.blit(bg, 0, 0);
floorTowel(scene, PILE_AT.x, PILE_AT.y);
poleTowel(scene, poleX, POLE_CARRY_Y - POLE_TOWEL_H, { wet: true });

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const dY = (a, b) => Math.abs(Y[a] - Y[b]);

const lonePile = new Image(40, 20); floorTowel(lonePile, 2, 2);
const lonePole = new Image(30, 20); poleTowel(lonePole, 2, 2);
const bp = bboxOf(lonePile), bq = bboxOf(lonePole);
check(bp.w === PILE_W && bp.h === PILE_H, `더미 그림 상자 ${bp.w}×${bp.h} = ${PILE_W}×${PILE_H}`);
check(bq.w === POLE_TOWEL_W && bq.h === POLE_TOWEL_H && bq.w <= 20 && bq.h <= 20, `접힌 수건 그림 상자 ${bq.w}×${bq.h} = ${POLE_TOWEL_W}×${POLE_TOWEL_H} ≤ 20×20`);

const { pile, pole } = TOWEL_ITEM_ROWS;
const lastPile = pile[pile.length - 1];
const touch = [...lastPile].filter((ch) => ch !== '.').length;
check(touch >= lastPile.length / 2, `더미 바닥 줄 채움 ${touch}/${lastPile.length} ≥ 절반(바닥에 앉음)`);
const lastPole = pole[pole.length - 1];
const mid = lastPole.length / 2;
check([...lastPole.slice(mid - 2, mid + 2)].every((ch) => ch !== '.'), `접힌 수건 아래 가운데 4px 채움('${lastPole.slice(mid - 2, mid + 2)}', 갈고리 받침)`);

const DRY_MAIN = C.tealL, WET_MAIN = C.teal;
check(dY(DRY_MAIN, WET_MAIN) >= 60, `마름 tealL(Y${Y[DRY_MAIN]}) ↔ 젖음 teal(Y${Y[WET_MAIN]}) 차 ${dY(DRY_MAIN, WET_MAIN)} ≥ 60`);
// 바닥 첫 줄 wood(y 236)·아래 벽 띠 끝 이음매 dusk(y 234)는 1px 이음매라 띠로 안 센다(더미 외곽선 ink가 가른다).
const backs = [['바닥 woodL', C.woodL], ['아래 벽 띠 plum', C.plum], ['세탁기 앞판 grnL', C.grnL], ['벽 cotton', C.cotton]];
for (const [label, main] of [['마름', DRY_MAIN], ['젖음', WET_MAIN]]) {
  const worst = backs.map(([n, c]) => [n, c, dY(main, c)]).sort((a, b) => a[2] - b[2])[0];
  check(worst[2] >= 30, `${label} 주색 vs 뒤 색 가장 가까운 ${worst[0]}(Y${Y[worst[1]]}) 차 ${worst[2]} ≥ 30`);
}
const hemRows = (rows) => rows.filter((r) => /M{8,}/.test(r)).length;
// 더미: 세로 단 띠 = 양 끝 6칸 안에서 M이 4줄 이상 이어지는 열, 술 = 맨 끝 열이 채움·빈칸을 번갈아 바뀌는 횟수(양쪽 합)
const colRun = (rows, x) => { let best = 0, run = 0; for (const r of rows) { run = r[x] === 'M' ? run + 1 : 0; best = Math.max(best, run); } return best; };
const pw = pile[0].length;
const hemCols = [...Array(pw).keys()].filter((x) => (x < 6 || x >= pw - 6) && colRun(pile, x) >= 4).length;
const flips = (x) => pile.slice(1).filter((r, i) => (r[x] === '.') !== (pile[i][x] === '.')).length;
const fringe = flips(0) + flips(pw - 1);
check(hemCols >= 4 && fringe >= 8, `더미 양 끝 세로 단 띠 ${hemCols}열 ≥ 4, 끝 술 번갈이 ${fringe} ≥ 8 (N1 덕트 위 수건과 같은 말)`);
check(hemRows(pole) >= 2, `접힌 수건 접힌 켜 선 ${hemRows(pole)}줄 ≥ 2`);
// 진짜 배경 위 더미가 바닥 상자 밖을 안 건드림
const withPile = new Image(bg.w, bg.h); withPile.blit(bg, 0, 0); floorTowel(withPile, PILE_AT.x, PILE_AT.y);
let outside = 0, changed = 0;
for (let y = 0; y < bg.h; y++) for (let x = 0; x < bg.w; x++) if (withPile.get(x, y) !== bg.get(x, y)) { changed++; if (x < PILE_AT.x || x >= PILE_AT.x + PILE_W || y < PILE_AT.y || y >= PILE_AT.y + PILE_H) outside++; }
check(outside === 0, `진짜 배경에서 바뀐 ${changed}px이 바닥 상자(156,232 32×12) 안 (밖 ${outside})`);
check(PILE_AT.y + PILE_H === FOOT, `더미 아래 끝 y ${PILE_AT.y + PILE_H - 1} = 발 기준선 ${FOOT} − 1`);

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
writeFileSync(join(HERE, 'laundromat-v2-towel-item-4x.png'), indexedPng(sheet, 4));
writeFileSync(join(HERE, 'laundromat-v2-towel-item-1x.png'), indexedPng(scene, 1));
gray(sheet, 4, 'laundromat-v2-towel-item-gray-4x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
