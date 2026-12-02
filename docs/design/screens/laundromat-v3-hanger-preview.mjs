// 빨래방 v3 철사 옷걸이 4칸 미리보기·검사 (#1181, laundromat-v3-story.md 2-1·7-1절). 원본: art/scenes/laundromat.hanger.mjs
// 실행: node docs/design/screens/laundromat-v3-hanger-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-hanger-4x.png       진짜 배경 자른 곳 4배. 위 줄: 바닥 세모 / 바닥 납작 / 장대 끝 세모 / 장대 끝 납작(쭉이 carry 높이)
//                                      아래 줄: T4 틈 앞 세모(틈보다 높아 걸림) / R4 틈 앞 납작(틈 안) / 배지(오른쪽 진짜 자리 세모, 왼쪽 납작을 30px 옆으로)
//   laundromat-v3-hanger-1x.png       진짜 배경 한 화면 1배(자리 확인용, 동시에 있지는 않다)
//   laundromat-v3-hanger-gray-4x.png  4배의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 그림 상자 크기: 바닥 세모 40×26, 바닥 납작 40×6(설계 2-1절), 장대 끝 세모 20×18·납작 20×7(`CARRY_MAX` 20 안)
//   - T4: 장대 끝 세모 높이 > 틈 14px(4px 이상 더 높다), 장대 끝 납작 높이 < 14
//   - 배지: 세모·납작 둘 다 장대 끝 칸 그대로(#1181 (라), PR #1213). 상자가 배지 자리 (272,6) 26×24 안. 위 4줄 모양이 다르다(서 있는 갈고리 ↔ 누운 갈고리)
//   - 세모 속이 비었다: 세모 안쪽 가운데 줄에서 외곽선 사이 빈칸 ≥ 절반(G2 "속이 빈 세모")
//   - 갈고리 열린 곳: 세모 갈고리 안쪽 빈칸이 있다(막힌 고리로 안 보이게)
//   - 띠 명도 차(결정 fac85337): 놓인 자리마다 철사 획이 뒤와 갈린다. 심 1px은 늘 양옆 ink 외곽선에 싸여 뒤에 직접 안 닿으므로
//     "획"으로 잰다: 심 픽셀마다 (심 ↔ 뒤) 또는 (ink ↔ 뒤) 명도 차 중 큰 쪽 ≥ 30. 심만 따로 잰 30 미만 수는 참고로 찍는다
//     (lint Y178은 바닥 woodL Y149와 29라 심만 보면 1 모자란다. 그 자리는 ink가 124 차로 가른다)

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { fill } from '../../../art/lib/texture.mjs';
import { LIFT, DENT } from '../../../art/scenes/laundromat.shutter.mjs';
import {
  triHangerFloor, triHangerCarry, flatHangerFloor, flatHangerCarry,
  TRI_FLOOR, TRI_CARRY, FLAT_FLOOR, FLAT_CARRY, HANGER_ROWS,
} from '../../../art/scenes/laundromat.hanger.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const FOOT = 244;
const GAP_H = LIFT + DENT.rise; // 14
const POLE_X = 172; // 장대 가운데(towel 미리보기와 같은 가정: 발 x 156 + 16)
const CARRY_Y = FOOT - 64; // 쭉이 서 있기 carry 점
const BADGE_ZONE = { x: 272, y: 6, w: 26, h: 24 }; // hud.ts HELD_BADGE_ZONE (PR #1213)
// hud.ts heldBadgeBox: 배율(w·2 ≤ 16, h·2 ≤ 12면 2) + 사방 여백 1 + 테두리 1, 오른쪽 끝 298, 세로 가운데 18
const badgeBox = (w, h) => {
  const s = w * 2 <= 16 && h * 2 <= 12 ? 2 : 1;
  const bw = w * s + 4, bh = h * s + 4;
  return { x: 298 - bw, y: 18 - Math.floor(bh / 2), w: bw, h: bh, s };
};
// engine/hud.ts drawHeldBadge 평소 모습: cream 테두리 1px + plum 바탕, 그림은 (x + 2, y + 2). 배율 1 칸만 그린다.
const drawBadge = (img, draw, w, h, dx = 0) => {
  const b = badgeBox(w, h);
  fill(img, b.x + dx, b.y, b.w, b.h, C.white);
  fill(img, b.x + dx + 1, b.y + 1, b.w - 2, b.h - 2, C.plum);
  draw(img, b.x + dx + 2, b.y + 2);
  return b;
};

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
const lone = (draw, w, h) => { const i = new Image(w + 4, h + 4); draw(i, 2, 2); return i; };

const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));

// 놓는 자리(그림 PR 가정, 진짜 자리는 v3 화면 JSON에서 정한다)
const PLACES = {
  triFloor: { draw: triHangerFloor, x: 192, y: FOOT - TRI_FLOOR.h, label: '바닥 세모(덕트 밑 x 192)' },
  flatFloor: { draw: flatHangerFloor, x: 192, y: FOOT - FLAT_FLOOR.h, label: '바닥 납작(같은 자리)' },
  triCarry: { draw: triHangerCarry, x: POLE_X - TRI_CARRY.w / 2, y: CARRY_Y - TRI_CARRY.h, label: '장대 끝 세모' },
  flatCarry: { draw: flatHangerCarry, x: POLE_X - FLAT_CARRY.w / 2, y: CARRY_Y - FLAT_CARRY.h, label: '장대 끝 납작' },
  // T4·R4: 장대 끝 칸 아래를 바닥(틈 아래 끝 244)에 대고 틈 꼭짓점 오른쪽에서 왼쪽으로 민다
  triGap: { draw: triHangerCarry, x: DENT.peak + 2, y: FOOT - TRI_CARRY.h, label: 'T4 틈 앞 세모' },
  flatGap: { draw: flatHangerCarry, x: DENT.peak - 6, y: FOOT - FLAT_CARRY.h, label: 'R4 틈 속 납작' },
};
const placed = (key) => { const s = new Image(bg.w, bg.h); s.blit(bg, 0, 0); const p = PLACES[key]; p.draw(s, p.x, p.y); return s; };

// ── 4배 시트
const CW = 64, CH = 48;
const cell = (key, cx, cy) => crop(placed(key), cx, cy, CW, CH);
const badgeCell = () => {
  const s = new Image(bg.w, bg.h); s.blit(bg, 0, 0);
  // 오른쪽: 세모 배지 진짜 자리 (274,7) 24×22 / 왼쪽: 납작 배지 (274,13) 24×11을 30px 옆으로(같은 자리라 겹치지 않게)
  drawBadge(s, triHangerCarry, TRI_CARRY.w, TRI_CARRY.h);
  drawBadge(s, flatHangerCarry, FLAT_CARRY.w, FLAT_CARRY.h, -30);
  return crop(s, BADGE_ZONE.x - 34, 0, CW, CH);
};
const top = [cell('triFloor', 180, FOOT - CH + 4), cell('flatFloor', 180, FOOT - CH + 4), cell('triCarry', POLE_X - 32, CARRY_Y - 36), cell('flatCarry', POLE_X - 32, CARRY_Y - 36)];
const bottom = [cell('triGap', 88, FOOT - CH + 4), cell('flatGap', 88, FOOT - CH + 4), badgeCell()];
const GAP = 4;
const sheet = new Image(4 * (CW + GAP) - GAP, 2 * CH + GAP);
fill(sheet, 0, 0, sheet.w, sheet.h, C.ink);
top.forEach((p, i) => sheet.blit(p, i * (CW + GAP), 0));
bottom.forEach((p, i) => sheet.blit(p, i * (CW + GAP), CH + GAP));

const scene = new Image(bg.w, bg.h);
scene.blit(bg, 0, 0);
for (const k of ['triFloor', 'triCarry', 'triGap']) PLACES[k].draw(scene, PLACES[k].x, PLACES[k].y);
drawBadge(scene, triHangerCarry, TRI_CARRY.w, TRI_CARRY.h);

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };

const sizes = [
  ['바닥 세모', triHangerFloor, TRI_FLOOR, [40, 26]],
  ['바닥 납작', flatHangerFloor, FLAT_FLOOR, [40, 6]],
  ['장대 끝 세모', triHangerCarry, TRI_CARRY, [20, 18]],
  ['장대 끝 납작', flatHangerCarry, FLAT_CARRY, [20, 7]],
];
for (const [name, draw, box, [w, h]] of sizes) {
  const b = bboxOf(lone(draw, box.w, box.h));
  check(b.w === w && b.h === h && box.w === w && box.h === h, `${name} 그림 상자 ${b.w}×${b.h} = ${w}×${h}`);
}
check(TRI_CARRY.w <= 20 && TRI_CARRY.h <= 20 && FLAT_CARRY.w <= 20 && FLAT_CARRY.h <= 20, '장대 끝 두 칸 CARRY_MAX 20×20 안');
check(TRI_CARRY.h - GAP_H >= 4, `T4: 장대 끝 세모 높이 ${TRI_CARRY.h} − 틈 ${GAP_H} = ${TRI_CARRY.h - GAP_H} ≥ 4 (틈보다 높다)`);
check(FLAT_CARRY.h < GAP_H, `R4: 장대 끝 납작 높이 ${FLAT_CARRY.h} < 틈 ${GAP_H} (들어간다)`);

const triBadge = lone(triHangerCarry, TRI_CARRY.w, TRI_CARRY.h);
const flatBadge = lone(flatHangerCarry, FLAT_CARRY.w, FLAT_CARRY.h);
const tb = bboxOf(triBadge), fb = bboxOf(flatBadge);
const inZone = (b) => b.x >= BADGE_ZONE.x && b.y >= BADGE_ZONE.y && b.y + b.h <= BADGE_ZONE.y + BADGE_ZONE.h && b.x + b.w <= BADGE_ZONE.x + BADGE_ZONE.w;
for (const [name, g] of [['세모', tb], ['납작', fb]]) {
  const b = badgeBox(g.w, g.h);
  check(b.s === 1 && inZone(b), `${name} 배지(carry 그대로) ${g.w}×${g.h} → 상자 (${b.x},${b.y}) ${b.w}×${b.h}, 배율 ${b.s}, 자리 (272,6) 26×24 안`);
}
const topRows = (img, b) => { const r = []; for (let y = b.y; y < b.y + 4; y++) { let s = ''; for (let x = b.x; x < b.x + 20; x++) s += img.get(x, y) === EMPTY ? '.' : '#'; r.push(s); } return r.join('|'); };
const td = topRows(triBadge, tb), fd = topRows(flatBadge, fb);
let diff = 0; for (let i = 0; i < td.length; i++) if (td[i] !== fd[i]) diff++;
check(diff >= 20, `두 배지 위 4줄 모양 다른 칸 ${diff} ≥ 20 (세모는 갈고리가 서 있고 납작은 누워 있다)`);

// 세모 속이 비었나: 바닥 세모 심 가운데 높이 줄에서 양 변 사이 빈칸
const tri = HANGER_ROWS.triFloor;
const midRow = tri[Math.floor((7 + tri.length - 1) / 2)];
const inside = midRow.slice(midRow.indexOf('l') + 1, midRow.lastIndexOf('l'));
const holes = [...inside].filter((ch) => ch === '.').length;
// 외곽선이 양쪽 안으로 1px씩 먹으므로 그만큼 빼고 센다
check(holes - 2 >= inside.length / 2, `세모 속 빈칸 ${holes - 2}/${inside.length} ≥ 절반(속이 빈 세모)`);
// 갈고리 열린 곳: 바닥 세모 그림(외곽선 포함)의 갈고리 안쪽(심 x 20~24, y 2~4)에 빈칸
const tf = lone(triHangerFloor, TRI_FLOOR.w, TRI_FLOOR.h);
let open = 0; for (let y = 2 + 1 + 2; y <= 2 + 1 + 4; y++) for (let x = 2 + 1 + 20; x <= 2 + 1 + 24; x++) if (tf.get(x, y) === EMPTY) open++;
check(open >= 3, `바닥 세모 갈고리 안쪽 빈칸 ${open} ≥ 3 (막힌 고리로 안 보임)`);

// 띠 명도 차: 놓인 자리마다 심 픽셀(ink 아님) vs 바로 뒤 배경
for (const [key, p] of Object.entries(PLACES)) {
  const s = placed(key);
  let n = 0, bad = 0, coreOnly = 0, worst = 999;
  for (let y = p.y; y < p.y + 30; y++) for (let x = p.x; x < p.x + 44; x++) {
    const c = s.get(x, y), b = bg.get(x, y);
    if (c === b || c === C.ink || c === EMPTY || b === EMPTY) continue;
    n++;
    const core = Math.abs(Y[c] - Y[b]);
    const stroke = Math.max(core, Math.abs(Y[C.ink] - Y[b]));
    worst = Math.min(worst, stroke);
    if (core < 30) coreOnly++;
    if (stroke < 30) bad++;
  }
  check(bad === 0, `${p.label}: 심 ${n}px 중 획(심·ink)이 뒤와 30 미만 ${bad}px (가장 작은 차 ${worst}, 참고: 심만 30 미만 ${coreOnly}px)`);
}

// ── 출력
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
writeFileSync(join(HERE, 'laundromat-v3-hanger-4x.png'), indexedPng(sheet, 4));
writeFileSync(join(HERE, 'laundromat-v3-hanger-1x.png'), indexedPng(scene, 1));
gray(sheet, 4, 'laundromat-v3-hanger-gray-4x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
