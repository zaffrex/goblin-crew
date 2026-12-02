// 빨래방 v3 덕트에 걸린 세모 옷걸이 2칸(H5 똑바름·H6 기움) 미리보기·검사 (#1181, laundromat-v3-story.md 2-1절 R1·R2, 7-1절).
// 원본: art/scenes/laundromat.hanger.mjs `hookedHanger`
// 실행: node docs/design/screens/laundromat-v3-duct-hanger-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-duct-hanger-4x.png       진짜 배경 자른 곳 4배: 똑바름 / 기움 / 반대로 기움(뒤집기). 분홍 점선 = 둥지 계획 상자(196,41 29×12, 그림 전)
//   laundromat-v3-duct-hanger-sway-4x.png  흔들림 반복(HOOKED_LOOP_MS 제안값) 움직이는 4배
//   laundromat-v3-duct-hanger-1x.png       진짜 배경 한 화면 1배
//   laundromat-v3-duct-hanger-gray-4x.png  4배의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 세 칸 모두 상자 HOOKED 51×41 안이고, 갈고리 머리(덕트 윗면 위)가 세 칸에서 픽셀 하나까지 같다(흔들려도 갈고리는 안 미끄러짐)
//   - 몸: 똑바름은 축 세로줄로 좌우 대칭, 반대로 기움 = 기움의 거울
//   - 갈고리가 열려 있고(안쪽 빈칸) 끝이 덕트 윗면에 닿으며, 똑바름의 목 철사가 덕트(y 52~63) 앞을 끊김 없이 지난다
//   - 세모 높이(꼭짓점 → 밑변 심)가 바닥 칸 H1과 같은 16줄
//   - 피하는 것(픽셀로 셈): 둥지 계획 상자·덕트 걸이 줄(x 236, 덕트 위)·게시판·시계·목표 칸·HUD·배지 자리(+ 터치 여유 8)와 겹침 0
//   - 높이: 옷걸이 아래 끝 ≤ 89(설계 R2 G4 상한), 선반 바구니 위(y 134)와 40px 이상 떨어짐(R6 G4 "덕트는 안 닿고 선반은 닿는다")
//   - 띠 명도 차(결정 fac85337): 심 픽셀마다 (심 ↔ 뒤) 또는 (ink ↔ 뒤) 중 큰 쪽 ≥ 30. 심만 30 미만 수는 참고로 찍는다

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { fill } from '../../../art/lib/texture.mjs';
import { DUCT, BOARD, CLOCK, SHELF } from '../../../art/scenes/laundromat.room.mjs';
import { hookedHanger, HOOKED, HOOKED_AT, HOOK_PIVOT, HOOKED_LOOP_MS } from '../../../art/scenes/laundromat.hanger.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));

// 피할 상자 [x, y, w, h]. 숫자 출처: src/core/hud.ts GOAL_ZONE·HELD_BADGE_ZONE(+ 터치 여유 8), src/core/puzzle/validate.ts HUD_BOX,
// laundromat.room.mjs BOARD·CLOCK, 둥지는 #1181 Luna 코멘트(12/2 08:40Z) 계획값에서 오른쪽 2px 줄임(그림 전).
const NEST = [196, 41, 29, 12]; // 196~224 (12/2 계획 196~226에서 오른쪽 2px 줄임, 갈고리 자리)
const AVOID = {
  '둥지 계획': NEST,
  게시판: [BOARD.x, BOARD.y, BOARD.w, BOARD.h],
  시계: [CLOCK.cx - CLOCK.r, CLOCK.cy - CLOCK.r, 2 * CLOCK.r + 1, 2 * CLOCK.r + 1],
  '목표 칸': [4, 4, 114, 34],
  HUD: [300, 4, 176, 72],
  '배지 자리+여유': [272 - 8, 6 - 8, 26 + 16, 24 + 16],
};
const STRAP_X = 236; // 덕트 가로 구간 걸이 줄(laundromat.room.mjs duct()), 천장 ~ 덕트 윗면
const BASKET_TOP = 134; // 선반 바구니 위 앉은 까치 상자 위 끝(결정 584e8abb)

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
const TILTS = [[0, '똑바름(H5)'], [1, '기움(H6)'], [-1, '반대로 기움(H6 뒤집기)']];
// 옷걸이만 화면 크기 빈 판에 그린 것(검사용)
const alone = (tilt) => { const i = new Image(bg.w, bg.h); hookedHanger(i, HOOKED_AT.x, HOOKED_AT.y, tilt); return i; };
const placed = (tilt) => { const s = new Image(bg.w, bg.h); s.blit(bg, 0, 0); hookedHanger(s, HOOKED_AT.x, HOOKED_AT.y, tilt); return s; };

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };

const frames = Object.fromEntries(TILTS.map(([t]) => [t, alone(t)]));
const boxAt = { x: HOOKED_AT.x, y: HOOKED_AT.y, w: HOOKED.w, h: HOOKED.h };
const HEAD_Y = HOOK_PIVOT.y - 2; // 갈고리 외곽선 맨 윗줄(머리 심 y 48 위)
for (const [t, name] of TILTS) {
  const b = bboxOf(frames[t]);
  const inside = b.x >= boxAt.x && b.y >= boxAt.y && b.x + b.w <= boxAt.x + boxAt.w && b.y + b.h <= boxAt.y + boxAt.h;
  check(inside && b.y === HEAD_Y, `${name}: 그림 (${b.x},${b.y}) ${b.w}×${b.h}가 상자 (${boxAt.x},${boxAt.y}) ${boxAt.w}×${boxAt.h} 안, 맨 윗줄 = 갈고리 y ${HEAD_Y}`);
}
// 갈고리 머리(덕트 윗면 위, y < 52)는 세 칸이 픽셀 하나까지 같다: 흔들려도 갈고리는 덕트 위에서 안 미끄러진다
let headDiff = 0;
for (let y = 0; y < DUCT.runY; y++) for (let x = 0; x < bg.w; x++) if (frames[0].get(x, y) !== frames[1].get(x, y) || frames[0].get(x, y) !== frames[-1].get(x, y)) headDiff++;
check(headDiff === 0, `갈고리 머리(y < ${DUCT.runY}) 세 칸 같음: 다른 픽셀 ${headDiff}`);
// 몸(덕트 윗면부터 아래)은 똑바름이 축 세로줄로 좌우 대칭, 반대로 기움 = 기움의 거울
let asym = 0, mirror = 0;
for (let y = DUCT.runY + 1; y < bg.h; y++) for (let x = 0; x < bg.w; x++) {
  const m = 2 * HOOK_PIVOT.x - x;
  if (frames[0].get(x, y) !== frames[0].get(m, y)) asym++;
  if (frames[-1].get(x, y) !== frames[1].get(m, y)) mirror++;
}
check(asym === 0, `똑바름 몸 좌우 대칭(축 x ${HOOK_PIVOT.x}, y > ${DUCT.runY}): 다른 픽셀 ${asym}`);
check(mirror === 0, `반대로 기움 몸 = 기움 몸의 거울: 다른 픽셀 ${mirror}`);
// 갈고리가 열려 있다(안쪽 빈칸 ≥ 1, 막힌 고리 = 바늘귀로 안 보이게), 끝이 덕트 윗면 바로 위(y 51)까지 내려와 닿는다
let open = 0; for (let y = HOOK_PIVOT.y; y < DUCT.runY; y++) for (let x = HOOK_PIVOT.x + 1; x <= HOOK_PIVOT.x + 3; x++) if (frames[0].get(x, y) === EMPTY) open++;
const tip = frames[0].get(HOOK_PIVOT.x + 4, DUCT.runY - 1);
check(open >= 1 && tip !== EMPTY && tip !== C.ink, `갈고리 안쪽 빈칸 ${open} ≥ 1, 끝 (${HOOK_PIVOT.x + 4},${DUCT.runY - 1})이 심(덕트 윗면에 닿음)`);
let gapRows = 0;
for (let y = DUCT.runY; y < DUCT.runY + DUCT.runH; y++) { const c = frames[0].get(HOOK_PIVOT.x, y); if (c === EMPTY || c === C.ink) gapRows++; }
check(gapRows === 0, `똑바름 목 철사가 덕트 앞 y ${DUCT.runY}~${DUCT.runY + DUCT.runH - 1}을 끊김 없이 지남(빈 줄 ${gapRows})`);
// 세모 높이: 가운데 세로줄에서 꼭짓점(목 아래 첫 lint 다음 갈라지는 줄) ~ 밑변 심 줄
let apexY = -1, baseY = -1;
for (let y = DUCT.runY + DUCT.runH; y < bg.h; y++) {
  if (apexY < 0 && frames[0].get(HOOK_PIVOT.x - 1, y) !== EMPTY && frames[0].get(HOOK_PIVOT.x - 1, y) !== C.ink) apexY = y;
  if (frames[0].get(HOOK_PIVOT.x, y) !== EMPTY && frames[0].get(HOOK_PIVOT.x, y) !== C.ink && y > apexY + 2 && apexY > 0) baseY = y;
}
check(baseY - apexY === 16, `세모 높이 꼭짓점 y ${apexY} → 밑변 y ${baseY} = ${baseY - apexY}줄 (바닥 칸 H1과 같은 16)`);

for (const [t, name] of TILTS) {
  const b = bboxOf(frames[t]);
  // 픽셀로 잰다(상자끼리는 갈고리 머리 줄 y 49~52에서 둥지 상자와 겹치지만 그 자리에 옷걸이 픽셀은 없다)
  const inRect = ([x, y, w, h]) => { let n = 0; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (frames[t].get(i, j) !== EMPTY) n++; return n; };
  const hits = Object.entries(AVOID).filter(([, r]) => inRect(r) > 0).map(([k, r]) => `${k} ${inRect(r)}px`);
  let strap = 0; for (let y = 0; y < DUCT.runY; y++) if (frames[t].get(STRAP_X, y) !== EMPTY) strap++;
  check(hits.length === 0 && strap === 0, `${name}: 겹침 ${hits.length ? hits.join('·') : '0'}, 걸이 줄 x ${STRAP_X} 위 픽셀 ${strap}`);
  const bottom = b.y + b.h - 1;
  check(bottom <= 89 && BASKET_TOP - bottom >= 40, `${name}: 아래 끝 y ${bottom} ≤ 89, 바구니 위 ${BASKET_TOP}까지 ${BASKET_TOP - bottom}px ≥ 40`);
}
const box = bboxOf(frames[0]);
const right = box.x + box.w - 1;
console.log(`참고: 둥지 계획 오른쪽 끝 ${NEST[0] + NEST[2] - 1} ↔ 갈고리 외곽선 왼쪽 ${HOOK_PIVOT.x - 1} 사이 ${HOOK_PIVOT.x - 1 - (NEST[0] + NEST[2])}px, 갈고리 외곽선 오른쪽 ${HOOK_PIVOT.x + 5} ↔ 걸이 줄 ${STRAP_X} 사이 ${STRAP_X - HOOK_PIVOT.x - 6}px, 게시판 끝 ${BOARD.x + BOARD.w - 1} ↔ 세모 왼쪽 ${box.x} 사이 ${box.x - BOARD.x - BOARD.w}px, 세모 오른쪽 ${right} ↔ 시계 왼쪽 ${CLOCK.cx - CLOCK.r} 사이 ${CLOCK.cx - CLOCK.r - right - 1}px, 선반 y ${SHELF.y}`);

for (const [t, name] of TILTS) {
  const s = placed(t);
  let n = 0, bad = 0, coreOnly = 0, worst = 999;
  for (let y = 0; y < bg.h; y++) for (let x = 0; x < bg.w; x++) {
    const c = frames[t].get(x, y), b = bg.get(x, y);
    if (c === EMPTY || c === C.ink || b === EMPTY || s.get(x, y) !== c) continue;
    n++;
    const core = Math.abs(Y[c] - Y[b]);
    const stroke = Math.max(core, Math.abs(Y[C.ink] - Y[b]));
    worst = Math.min(worst, stroke);
    if (core < 30) coreOnly++;
    if (stroke < 30) bad++;
  }
  check(bad === 0, `${name}: 심 ${n}px 중 획(심·ink)이 뒤와 30 미만 ${bad}px (가장 작은 차 ${worst}, 참고: 심만 30 미만 ${coreOnly}px)`);
}

// ── 출력
const CX = 186, CY = 30, CW = 84, CH = 68;
const guide = (img) => { // 둥지 계획 상자 분홍 점선(그림 전 자리 표시)
  const [x, y, w, h] = NEST;
  for (let i = 0; i < w; i += 2) { img.set(x + i, y, C.pink); img.set(x + i, y + h - 1, C.pink); }
  for (let j = 0; j < h; j += 2) { img.set(x, y + j, C.pink); img.set(x + w - 1, y + j, C.pink); }
  return img;
};
const cell = (t) => crop(guide(placed(t)), CX, CY, CW, CH);
const GAP = 4;
const sheet = new Image(3 * (CW + GAP) - GAP, CH);
fill(sheet, 0, 0, sheet.w, sheet.h, C.ink);
TILTS.forEach(([t], i) => sheet.blit(cell(t), i * (CW + GAP), 0));
const sway = [0, 1, 0, -1].map((t, i) => ({ img: crop(placed(t), CX, CY, CW, CH), ms: HOOKED_LOOP_MS[i] }));

const gray = (img, S, file) => {
  const w = img.w * S, h = img.h * S;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = img.get(Math.floor(x / S), Math.floor(y / S)); raw[y * (w + 1) + 1 + x] = c === EMPTY ? 0 : Y[c]; }
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td2 = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td2)); return Buffer.concat([l, td2, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  writeFileSync(join(HERE, file), Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
};
writeFileSync(join(HERE, 'laundromat-v3-duct-hanger-4x.png'), indexedPng(sheet, 4));
writeFileSync(join(HERE, 'laundromat-v3-duct-hanger-sway-4x.png'), animatedPng(sway, 4));
writeFileSync(join(HERE, 'laundromat-v3-duct-hanger-1x.png'), indexedPng(placed(0), 1));
gray(sheet, 4, 'laundromat-v3-duct-hanger-gray-4x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
