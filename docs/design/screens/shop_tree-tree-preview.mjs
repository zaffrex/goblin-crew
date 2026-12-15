// 스테이지 5 `shop_tree` 트리(기본·뒤집힘·회전 뒤·회전 N1~N3) 미리보기·검사 (#1585). 원본: art/scenes/shop_tree.tree.mjs
// 실행: node docs/design/screens/shop_tree-tree-preview.mjs
// 출력(같은 폴더):
//   shop_tree-tree-cells-4x.png   기본 | 뒤집힘(T1·T4) | N1 | N2 | N3 | 회전 뒤, 칸 4배(외곽선 포함)
//   shop_tree-tree-spin-2x.png    배경 + 회전 한 바퀴 N1 → N2 → N3 → N2 (APNG, 100ms씩) 2배. 앞뒤에 기본·회전 뒤를 한 번씩 붙임
//   shop_tree-tree-bprime-1x.png  B' 셋업(기본) | 반전(N1) 두 장면을 1배로 나란히 (말풍선 없음, 진마씨가 보는 크기)
//   shop_tree-tree-gray-2x.png    위 두 장면의 명도(흑백) 2배 (ADR-0007 3-6)
// 검사(어기면 종료 코드 1):
//   - 모든 모습이 TREE_BOX 안(칸 밖 픽셀 0), 칸 크기 같음
//   - 분홍(pink·pinkL)은 양말에만: 회전 뒤 모습 분홍 0, 기본·뒤집힘·N1~N3은 분홍 덩이(외곽선으로 갈린 것) 정확히 2개
//   - 회전 칸 N1·N2·N3: 분홍 덩이 둘 다 가로 > 세로(수평 양말, 설계 6-1 "세 칸에 다"), 기본은 둘 다 세로 > 가로(대롱)
//   - N1 두 짝은 걸린 실 자리(SOCK_HANG)에서 2px 안에서 시작(셋업 → 반전이 같은 자리)
//   - N3 원뿔·양말 = N1 축 뒤집기, 받침대·화분 줄(y ≥ 197)은 N1과 같음(▷ 방향 그대로)
//   - N2 원뿔 폭(y 190) ≤ N1의 0.6
//   - 회전 중·회전 뒤 감긴 줄 노랑(yelL·yel) 0, 기본은 있음(EXIT에서 끝남)
//   - 칸 사이 움직임 ≤ 21px (설계 G3, 결정 7475f7ce): N1→N2→N3→N2→N1과 기본→N1, N2→회전 뒤
//   - 칸 시간 50ms 배수, 합 400ms(설계 3-3 24틱)
//   - 명도 차 ≥ 30 (3-4): 양말 pinkL vs 원뿔 grn, 원뿔 grn vs 트리 뒤 배경 주색, 속도 선 lav vs 그 자리 배경
//   - 속도 선은 외곽선 없음(효과, 3-1): lav 픽셀 둘레 ink는 원뿔 외곽선 자리뿐

import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { W, H, bgDraw } from '../../../art/scenes/shop_tree.mjs';
import {
  TREE_X, TREE_BOX, TREE_FULL, TREE_CELLS, TREE_SPIN_ORDER, TREE_SPIN_MS, SOCK_HANG, EXIT,
} from '../../../art/scenes/shop_tree.tree.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const dY = (a, b) => Math.abs(Y[a] - Y[b]);
const bg = new Image(W, H);
bgDraw(bg);

const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const PINK = new Set([C.pink, C.pinkL]);
const KINDS = ['default', 'flip', 'N1', 'N2', 'N3', 'after'];

// 칸 밖 픽셀
for (const k of KINDS) {
  const img = TREE_FULL[k];
  let out = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (img.get(x, y) === EMPTY) continue;
    if (x < TREE_BOX.x || y < TREE_BOX.y || x >= TREE_BOX.x + TREE_BOX.w || y >= TREE_BOX.y + TREE_BOX.h) out++;
  }
  check(out === 0, `${k}: TREE_BOX 밖 픽셀 ${out}`);
}
check(KINDS.every((k) => TREE_CELLS[k].w === TREE_BOX.w && TREE_CELLS[k].h === TREE_BOX.h), `칸 크기 ${TREE_BOX.w}×${TREE_BOX.h}`);

// 분홍 덩이(4방향 이웃, 외곽선이 가름)
function pinkBlobs(img) {
  const seen = new Set(), blobs = [];
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
    const key = y * img.w + x;
    if (seen.has(key) || !PINK.has(img.get(x, y))) continue;
    const st = [[x, y]]; seen.add(key);
    const b = { x0: x, x1: x, y0: y, y1: y, n: 0 };
    while (st.length) {
      const [cx, cy] = st.pop(); b.n++;
      b.x0 = Math.min(b.x0, cx); b.x1 = Math.max(b.x1, cx); b.y0 = Math.min(b.y0, cy); b.y1 = Math.max(b.y1, cy);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy, nk = ny * img.w + nx;
        // 고무단 white도 양말 몸이라 이어 본다(분홍 덩이가 고무단에서 끊기지 않게)
        if (!seen.has(nk) && (PINK.has(img.get(nx, ny)) || img.get(nx, ny) === C.white && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ex, ey]) => PINK.has(img.get(nx + ex, ny + ey))))) { seen.add(nk); st.push([nx, ny]); }
      }
    }
    if (b.n >= 6) blobs.push(b); // 1~2px 조각은 덩이로 안 셈
  }
  return blobs;
}
const blobs = Object.fromEntries(KINDS.map((k) => [k, pinkBlobs(TREE_FULL[k])]));
check(blobs.after.length === 0 && TREE_FULL.after.c.every((c) => !PINK.has(c)), `회전 뒤 분홍 0`);
for (const k of ['default', 'flip', 'N1', 'N2', 'N3']) {
  check(blobs[k].length === 2, `${k}: 분홍 덩이 ${blobs[k].length}개(양말 두 짝)`);
  const dims = blobs[k].map((b) => `${b.x1 - b.x0 + 1}×${b.y1 - b.y0 + 1}`).join(', ');
  if (k.startsWith('N')) check(blobs[k].every((b) => b.x1 - b.x0 > b.y1 - b.y0), `${k}: 두 짝 다 수평(가로 > 세로) ${dims}`);
  else check(blobs[k].every((b) => b.y1 - b.y0 > b.x1 - b.x0), `${k}: 두 짝 다 대롱(세로 > 가로) ${dims}`);
}
{
  const near = SOCK_HANG.every(([hx, hy]) => blobs.N1.some((b) => hx >= b.x0 - 2 && hx <= b.x1 + 2 && hy >= b.y0 - 2 && hy <= b.y1 + 2));
  check(near, `N1 두 짝이 걸린 실 자리(${SOCK_HANG.map((p) => p.join(',')).join(' / ')})에서 2px 안`);
}
// N3 = N1 뒤집기(원뿔·양말), 받침대 줄은 같음
{
  let diffTop = 0, diffBase = 0;
  for (let y = TREE_BOX.y; y < TREE_BOX.y + TREE_BOX.h; y++) for (let x = TREE_BOX.x; x < TREE_BOX.x + TREE_BOX.w; x++) {
    if (y >= 197) { if (TREE_FULL.N3.get(x, y) !== TREE_FULL.N1.get(x, y)) diffBase++; }
    else if (TREE_FULL.N3.get(x, y) !== TREE_FULL.N1.get(2 * TREE_X - x, y)) diffTop++;
  }
  check(diffTop === 0, `N3 원뿔·양말 = N1 축 뒤집기 (다른 픽셀 ${diffTop})`);
  check(diffBase === 0, `N3 받침대·화분 = N1 (안 뒤집음, ▷ 그대로) (다른 픽셀 ${diffBase})`);
}
// N2 폭
const rowWidth = (img, y) => { let x0 = W, x1 = -1; for (let x = 0; x < W; x++) if (img.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } return x1 - x0 + 1; };
check(rowWidth(TREE_FULL.N2, 190) <= 0.6 * rowWidth(TREE_FULL.N1, 190), `N2 원뿔 폭(y 190) ${rowWidth(TREE_FULL.N2, 190)} ≤ N1 ${rowWidth(TREE_FULL.N1, 190)}의 0.6`);
// 감긴 줄
const yellow = (img) => img.c.reduce((n, c) => n + (c === C.yelL || c === C.yel ? 1 : 0), 0);
for (const k of ['N1', 'N2', 'N3', 'after']) check(yellow(TREE_FULL[k]) === countOrnYellow(TREE_FULL[k]), `${k}: 감긴 줄 노랑 0(노랑은 유리 장식만, ${yellow(TREE_FULL[k])}px)`);
function countOrnYellow(img) {
  // 노란 유리 장식(3×3 십자)의 yel·yelL만 센다: 주변 3×3 안에 lav 고리가 위에 있는 점
  let n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = img.get(x, y);
    if (c !== C.yel && c !== C.yelL) continue;
    let ring = false;
    for (let dy = -3; dy <= 0; dy++) for (let dx = -2; dx <= 2; dx++) if (img.get(x + dx, y + dy) === C.lav) ring = true;
    if (ring) n++;
  }
  return n;
}
check(yellow(TREE_FULL.default) > 60 && [C.yelL, C.yel].includes(TREE_FULL.default.get(EXIT[0], EXIT[1])), `기본: 감긴 줄 있음, EXIT(${EXIT.join(',')})에서 끝남`);

// 움직임 ≤ 21px (덜 움직인 쪽 끝)
const box = (img) => { let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (img.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, y0, x1, y1 }; };
const step = (a, b) => { const A = box(a), B = box(b); return Math.max(Math.min(Math.abs(A.x0 - B.x0), Math.abs(A.x1 - B.x1)), Math.min(Math.abs(A.y0 - B.y0), Math.abs(A.y1 - B.y1))); };
{
  const seq = [...TREE_SPIN_ORDER, TREE_SPIN_ORDER[0]];
  const pairs = seq.slice(0, -1).map((k, i) => [k, seq[i + 1]]).concat([['default', 'N1'], ['N2', 'after']]);
  const worst = Math.max(...pairs.map(([a, b]) => step(TREE_FULL[a], TREE_FULL[b])));
  check(worst <= 21, `칸 사이 움직임 최대 ${worst}px ≤ 21 (G3)`);
}
check(TREE_SPIN_MS.every((ms) => ms % 50 === 0) && TREE_SPIN_MS.reduce((a, b) => a + b, 0) === 400 && TREE_SPIN_MS.length === TREE_SPIN_ORDER.length, `칸 시간 ${TREE_SPIN_MS.join('·')}ms (50ms 배수, 합 400)`);

// 명도 차
const mainColor = (img, x0, y0, w, h) => { const n = new Map(); for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const c = img.get(x, y); if (c !== EMPTY) n.set(c, (n.get(c) ?? 0) + 1); } return [...n].sort((a, b) => b[1] - a[1])[0][0]; };
check(dY(C.pinkL, C.grn) >= 30, `양말 pinkL vs 원뿔 grn 명도 차 ${dY(C.pinkL, C.grn)}`);
{
  const behind = mainColor(bg, TREE_X - 30, 100, 60, 90);
  check(dY(C.grn, behind) >= 30, `원뿔 grn vs 트리 뒤 배경 주색(${behind}) ${dY(C.grn, behind)}`);
}
for (const k of ['N1', 'N2', 'N3']) {
  const img = TREE_FULL[k];
  let worst = 999, inked = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (img.get(x, y) !== C.lav) continue;
    const isStreak = [[0, -1], [0, 1], [-1, 0], [1, 0]].every(([dx, dy]) => img.get(x + dx, y + dy) !== C.grn && img.get(x + dx, y + dy) !== C.grnD && img.get(x + dx, y + dy) !== C.grnL);
    if (!isStreak || y >= 197 || y < 120) continue; // 장식 고리·받침대 윗판·양말 실 lav는 뺌
    if (img.get(x - 1, y) === EMPTY && img.get(x + 1, y) === EMPTY && img.get(x, y - 1) === EMPTY && img.get(x, y + 1) === EMPTY) continue;
    worst = Math.min(worst, dY(C.lav, bg.get(x, y)));
    if ([[0, -1], [0, 1]].some(([dx, dy]) => img.get(x + dx, y + dy) === C.ink)) inked++;
  }
  check(worst >= 30, `${k}: 속도 선 lav vs 그 자리 배경 최소 명도 차 ${worst}`);
  check(inked === 0, `${k}: 속도 선 위아래 외곽선 0 (효과, ${inked})`);
}

// ───────────── 출력 ─────────────
const scene = (k) => { const im = new Image(W, H); im.blit(bg, 0, 0); im.blit(TREE_FULL[k], 0, 0); return im; };
{
  const S = 4, gap = 2;
  const sheet = new Image((TREE_BOX.w + gap) * KINDS.length - gap, TREE_BOX.h, C.dusk);
  KINDS.forEach((k, i) => {
    const cell = TREE_CELLS[k];
    for (let y = 0; y < cell.h; y++) for (let x = 0; x < cell.w; x++) sheet.set(i * (TREE_BOX.w + gap) + x, y, cell.get(x, y) === EMPTY ? C.cotton : cell.get(x, y));
  });
  writeFileSync(join(HERE, 'shop_tree-tree-cells-4x.png'), indexedPng(sheet, S));
}
{
  // 트리 둘레만 잘라 2배 APNG
  const cx = 96, cy = 60, cw = 200, ch = 180;
  const cut = (im) => { const o = new Image(cw, ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) o.set(x, y, im.get(cx + x, cy + y)); return o; };
  const frames = [{ img: cut(scene('default')), ms: 600 }];
  for (let lap = 0; lap < 3; lap++) TREE_SPIN_ORDER.forEach((k, i) => frames.push({ img: cut(scene(k)), ms: TREE_SPIN_MS[i] }));
  frames.push({ img: cut(scene('after')), ms: 800 });
  writeFileSync(join(HERE, 'shop_tree-tree-spin-2x.png'), animatedPng(frames, 2));
}
const pair = new Image(W * 2 + 4, H, C.dusk);
pair.blit(scene('default'), 0, 0); pair.blit(scene('N1'), W + 4, 0);
writeFileSync(join(HERE, 'shop_tree-tree-bprime-1x.png'), indexedPng(pair, 1));
{
  const S = 2, w = pair.w * S, h = pair.h * S;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = Y[pair.get(Math.floor(x / S), Math.floor(y / S))];
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  writeFileSync(join(HERE, 'shop_tree-tree-gray-2x.png'), Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}

if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
console.log('모두 통과');
