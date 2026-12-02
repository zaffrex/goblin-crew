// 빨래방 v3 100엔 앞면 1칸 + 100엔 문 앉은 까치 1칸 미리보기·검사 (#1181, laundromat-v3-story.md 2-1절 R5·R6, 7-1절).
// 원본: art/scenes/laundromat.coin-face.mjs (+ art/scenes/laundromat.objects.mjs `magpieSitHolding`·`magpieSitKey(img, at)`)
// 실행: node docs/design/screens/laundromat-v3-coin-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-coin-4x.png       4배. 위 줄: 반환구 자리(자판기만 / 100엔 걸침) · 100엔 앞면 · 병뚜껑 · v2 누운 동전(비교)
//                                    아래 줄(바구니 자리 231,134): 열쇠 문 까치 / ギャッ / 100엔 문 까치 / 100엔 문 까치 뒤집기
//   laundromat-v3-coin-1x.png       진짜 배경 + 자판기 한 화면 1배(반환구 100엔 + 바구니 100엔 문 까치, 실제로는 동시에 없다)
//   laundromat-v3-coin-gray-4x.png  4배의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 앞면 몸 7×7, 둥근 모양이 가로·세로로 대칭, 외곽선 포함 9×9. 외곽선이 줄마다 한 덩어리(톱니 없음 = 병뚜껑과 다름)
//   - 홈 고리: 몸 테 안쪽 lav ≥ 10px, 가운데 면(lint/white) ≥ 6px. 병뚜껑과 글자 다른 칸 ≥ 20
//   - 반환구: 보이는 몸(ink 빼고) ≥ 6×6(G1 R5), 동전 위로 입 어두운 픽셀(plum) ≥ 3이 남는다(입에서 나옴), 자판기 상자 안
//   - carry: 9×9 ≤ CARRY_MAX 20×20, 배지 heldBadgeBox가 HELD_BADGE_ZONE 26×24 안
//   - 부리: 부리 ink가 덮은 동전 몸 1~2px(물었다), 머리(부리 빼고)와 동전 몸 겹침 0
//   - 명도 차: 반환구·바구니에서 바깥 가장자리 픽셀과 뒤 차 ≥ 30이 90% 이상(결정 fac85337)
//   - 뒤집기: 100엔 문 까치·열쇠 문 까치(at)가 상자 가운데 세로줄로 정확한 거울
//   - v2 그대로: `magpieSitKey(img)`(자리 안 줌)가 고치기 전 코드와 픽셀이 같다

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { fill, stamp, outlined } from '../../../art/lib/texture.mjs';
import { MAGPIE, MAGPIE_LEGEND } from '../../../art/scenes/magpie_nest.objects.mjs';
import { vending, VEND_COIN_RETURN } from '../../../art/scenes/laundromat.vending.mjs';
import { bottleCap, coin as v2Coin, magpieSit, magpieSitKey } from '../../../art/scenes/laundromat.objects.mjs';
import { magpieGya } from '../../../art/scenes/laundromat.magpie-gya.mjs';
import { coinFace, coinInReturn, coinInReturnBox, magpieSitCoin, COIN_FACE, COIN_FACE_ROWS, COIN_IN_BEAK } from '../../../art/scenes/laundromat.coin-face.mjs';
import { CARRY_MAX } from '../../../art/scene-build.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const BASKET = { x: 231, y: 134 }; // 결정 584e8abb 앉은 까치 상자
const VEND = { x: 436, y: 148, w: 40, h: 88 }; // art/scenes/laundromat.mjs VEND_BOX
// src/core/hud.ts와 같은 값(검사가 대조할 수 없는 TS라 숫자를 옮겨 적는다)
const HELD_BADGE_ZONE = { w: 26, h: 24 };
const badgeSize = (w, h) => { const s = w * 2 <= 16 && h * 2 <= 12 ? 2 : 1; return { w: w * s + 4, h: h * s + 4, s }; };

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
const layer = (draw) => { const s = new Image(480, 270); draw(s); return s; };

const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));
const withVend = (() => { const s = new Image(bg.w, bg.h); s.blit(bg, 0, 0); vending(s, VEND.x, VEND.y); return s; })();
const on = (base, draw) => { const s = new Image(base.w, base.h); s.blit(base, 0, 0); draw(s); return s; };

const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };

// ── 앞면 모양
const face = new Image(COIN_FACE.w, COIN_FACE.h);
coinFace(face, 0, 0);
const mask = COIN_FACE_ROWS.map((r) => [...r].map((ch) => ch !== '.'));
const sym = mask.every((r, y) => r.every((v, x) => v === r[6 - x] && v === mask[6 - y][x]));
check(COIN_FACE_ROWS.length === 7 && COIN_FACE_ROWS.every((r) => r.length === 7) && sym, '앞면 몸 7×7, 둥근 모양이 가로·세로 대칭');
const fb = bboxOf(face);
check(fb.w === 9 && fb.h === 9 && COIN_FACE.w === 9 && COIN_FACE.h === 9, `외곽선 포함 ${fb.w}×${fb.h} = 9×9`);
let runsOk = true;
for (let y = 0; y < 9; y++) { let runs = 0, prev = false; for (let x = 0; x < 9; x++) { const v = face.get(x, y) !== EMPTY; if (v && !prev) runs++; prev = v; } if (runs !== 1) runsOk = false; }
check(runsOk, '외곽선이 줄마다 한 덩어리(톱니 없음)');
let groove = 0, mid = 0;
COIN_FACE_ROWS.forEach((r, y) => [...r].forEach((ch, x) => {
  const ring = Math.max(Math.abs(x - 3), Math.abs(y - 3));
  if (ch === 'd' && ring === 2) groove++;
  if ((ch === 'c' || ch === 'W') && ring <= 1) mid++;
}));
check(groove >= 10 && mid >= 6, `홈 고리 lav ${groove} ≥ 10 · 가운데 면 ${mid} ≥ 6 (테 + 면 = 동전)`);
const cap = new Image(9, 9); bottleCap(cap, 1, 1);
let capDiff = 0; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (cap.get(x, y) !== face.get(x, y)) capDiff++;
check(capDiff >= 20, `병뚜껑과 다른 칸 ${capDiff} ≥ 20`);

// ── 반환구 ①
const rb = coinInReturnBox(VEND.x, VEND.y);
const retLayer = layer((s) => coinInReturn(s, VEND.x, VEND.y));
const vis = bboxOf(retLayer);
const retBody = layer((s) => { for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const c = retLayer.get(x, y); if (c !== EMPTY && c !== C.ink) s.set(x, y, c); } });
const vb = bboxOf(retBody);
check(vb.w >= 6 && vb.h >= 6, `반환구 보이는 몸(ink 빼고) ${vb.w}×${vb.h} ≥ 6×6 (G1 R5)`);
const R = VEND_COIN_RETURN;
const retScene = on(withVend, (s) => coinInReturn(s, VEND.x, VEND.y));
let mouthDark = 0;
for (let y = VEND.y + R.y; y < VEND.y + R.y + R.h; y++) for (let x = VEND.x + R.x; x < VEND.x + R.x + R.w; x++) if (retScene.get(x, y) === C.plum) mouthDark++;
check(mouthDark >= 3, `동전 위로 남은 입 어두운 픽셀 ${mouthDark} ≥ 3 (반환구에서 나옴)`);
check(vis.x >= VEND.x && vis.x + vis.w <= VEND.x + VEND.w && vis.y >= VEND.y && vis.y + vis.h <= VEND.y + VEND.h, `반환구 100엔 (${vis.x},${vis.y}) ${vis.w}×${vis.h} 이 자판기 상자 안`);

// ── carry ②
const bs = badgeSize(COIN_FACE.w, COIN_FACE.h);
check(COIN_FACE.w <= CARRY_MAX && COIN_FACE.h <= CARRY_MAX, `carry ${COIN_FACE.w}×${COIN_FACE.h} ≤ CARRY_MAX ${CARRY_MAX}`);
check(bs.w <= HELD_BADGE_ZONE.w && bs.h <= HELD_BADGE_ZONE.h, `배지 ${bs.w}×${bs.h}(배율 ${bs.s}) ≤ 자리 ${HELD_BADGE_ZONE.w}×${HELD_BADGE_ZONE.h}`);

// ── 부리 ③
const coinOnly = layer((s) => { const t = new Image(480, 270); stamp(t, BASKET.x + COIN_IN_BEAK.x, BASKET.y + COIN_IN_BEAK.y, COIN_FACE_ROWS, { W: C.white, c: C.lint, d: C.lav, D: C.dusk }); s.blit(t, 0, 0); });
const birdOnly = layer((s) => stamp(s, BASKET.x, BASKET.y, MAGPIE.smug, MAGPIE_LEGEND));
const biteLayer = layer((s) => magpieSitCoin(s, BASKET.x, BASKET.y));
let covered = 0, headHit = 0;
for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
  if (coinOnly.get(x, y) === EMPTY || birdOnly.get(x, y) === EMPTY) continue;
  covered++;
  // 부리 = smug 0~1줄의 오른쪽 끝 4열(x 16~19). 그 밖에서 겹치면 머리에 붙은 것
  const bx = x - BASKET.x, by = y - BASKET.y;
  if (!(by <= 1 && bx >= 16)) headHit++;
}
check(covered >= 1 && covered <= 2 && headHit === 0, `부리가 덮은 동전 몸 ${covered}px (1~2), 머리와 겹침 ${headHit} = 0`);
const biteBox = bboxOf(biteLayer);
check(biteBox.y >= 0 && biteBox.x + biteBox.w <= 480, `100엔 문 까치 (${biteBox.x},${biteBox.y}) ${biteBox.w}×${biteBox.h} 화면 안`);

// ── 명도 차
function edgeRatio(img, back) {
  let edge = 0, okN = 0;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const c = img.get(x, y);
    if (c === EMPTY) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (img.get(x + dx, y + dy) !== EMPTY) continue;
      const b = back.get(x + dx, y + dy);
      if (b === EMPTY) continue;
      edge++;
      if (Math.abs(Y[c] - Y[b]) >= 30) okN++;
    }
  }
  return { edge, okN, r: okN / edge };
}
for (const [name, lay, back] of [['반환구 100엔', retLayer, withVend], ['바구니 100엔 문 까치', biteLayer, bg]]) {
  const e = edgeRatio(lay, back);
  check(e.r >= 0.9, `${name}: 가장자리 ↔ 뒤 차 ≥ 30 ${e.okN}/${e.edge} = ${(e.r * 100).toFixed(0)}% ≥ 90%`);
}

// ── 뒤집기
const mirrorOk = (draw) => {
  const a = layer((s) => draw(s, false)), b = layer((s) => draw(s, true));
  const ax = 2 * (BASKET.x + 10) - 1;
  for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) if (a.get(x, y) !== b.get(ax - x, y)) return false;
  return true;
};
check(mirrorOk((s, flip) => magpieSitCoin(s, BASKET.x, BASKET.y, { flip })), '100엔 문 까치 뒤집기: 상자 가운데 세로줄(x + 10) 거울');
check(mirrorOk((s, flip) => magpieSitKey(s, { x: BASKET.x, y: BASKET.y, flip })), '열쇠 문 까치(at) 뒤집기: 상자 가운데 세로줄(x + 10) 거울');

// ── v2 그대로: 고치기 전 magpieSitKey 본문
const BEAK_KEY_ROWS = ['.YYy.', 'YW.yy', 'Y...y', 'yy.yy', '.yYy.', '..Yy.', '..Yy.', '..Yyo', '..Yy.', '..Yyo'];
const oldKey = layer((img) => {
  const t = new Image(img.w, img.h);
  stamp(t, 78, 28, BEAK_KEY_ROWS, { Y: C.yelL, y: C.yel, o: C.yelD, W: C.white });
  img.blit(outlined(t), 0, 0);
  magpieSit(img, 'smug');
});
const newKey = layer((s) => magpieSitKey(s));
let v2Diff = 0; for (let i = 0; i < oldKey.c.length; i++) if (oldKey.c[i] !== newKey.c[i]) v2Diff++;
check(v2Diff === 0, `v2 magpieSitKey(img) 픽셀 변화 ${v2Diff} = 0`);
// 열쇠 문 까치(at)를 v2 자리에 두면 마스크만 빼고 같다(뒤집기 칸이 같은 그림인지)
const atKey = layer((s) => magpieSitKey(s, { x: 60, y: 27 }));
let atDiff = 0; for (let i = 0; i < oldKey.c.length; i++) if (oldKey.c[i] !== atKey.c[i]) atDiff++;
check(atDiff <= 4, `열쇠 문 까치(at, v2 자리) 와 v2 차이 ${atDiff} ≤ 4 (비움 마스크 자리만)`);

// ── 4배 시트
const CW = 40, CH = 32, GAP = 4;
const cell = (src, cx, cy) => crop(src, cx - CW / 2, cy - CH / 2, CW, CH);
const retC = { x: rb.x + 4, y: rb.y + 2 };
const soloOn = (color, draw) => { const s = new Image(CW, CH); fill(s, 0, 0, CW, CH, color); draw(s); return s; };
const top = [
  cell(withVend, retC.x, retC.y),
  cell(retScene, retC.x, retC.y),
  soloOn(C.cotton, (s) => coinFace(s, 15, 11)),
  soloOn(C.cotton, (s) => bottleCap(s, 16, 12)),
  soloOn(C.woodL, (s) => v2Coin(s, 17, 14, 'flat')),
];
const bc = { x: BASKET.x + 12, y: BASKET.y + 6 };
const bottom = [
  cell(on(bg, (s) => magpieSitKey(s, BASKET)), bc.x, bc.y),
  cell(on(bg, (s) => magpieGya(s, BASKET.x, BASKET.y)), bc.x, bc.y),
  cell(on(bg, (s) => magpieSitCoin(s, BASKET.x, BASKET.y)), bc.x, bc.y),
  cell(on(bg, (s) => magpieSitCoin(s, BASKET.x, BASKET.y, { flip: true })), bc.x, bc.y),
];
const sheet = new Image(5 * (CW + GAP) - GAP, 2 * CH + GAP);
fill(sheet, 0, 0, sheet.w, sheet.h, C.ink);
top.forEach((p, i) => sheet.blit(p, i * (CW + GAP), 0));
bottom.forEach((p, i) => sheet.blit(p, i * (CW + GAP), CH + GAP));
const scene = on(withVend, (s) => { coinInReturn(s, VEND.x, VEND.y); magpieSitCoin(s, BASKET.x, BASKET.y); });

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
writeFileSync(join(HERE, 'laundromat-v3-coin-4x.png'), indexedPng(sheet, 4));
writeFileSync(join(HERE, 'laundromat-v3-coin-1x.png'), indexedPng(scene, 1));
writeFileSync(join(HERE, 'laundromat-v3-coin-gray-4x.png'), grayPng(sheet, 4));

if (problems.length) { console.log(`\n검사 실패 ${problems.length}줄`); process.exit(1); }
console.log('\n검사 전부 ok');
