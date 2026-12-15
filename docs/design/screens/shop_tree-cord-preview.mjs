// 스테이지 5 `shop_tree` 물통·전구 줄 미리보기·검사 (#1585). 원본: art/scenes/shop_tree.bucket.mjs
// 실행: node docs/design/screens/shop_tree-cord-preview.mjs
// 출력(같은 폴더):
//   shop_tree-cord-cells-4x.png   물통 기본 | N6' | N9 | N9' 와 줄 N4 · N5 손잡이 둘레, 4배
//   shop_tree-cord-r3r4-2x.png    R3 전(기본) → R3 뒤(N4) → 떨어짐 2자리(pull) → 바닥 팽팽 → N5 + 회전 N1 → 회전 뒤, 말풍선 없이 2배(APNG)
//   shop_tree-cord-r3r4-1x.png    위에서 R3 전 | R3 뒤 | 바닥 팽팽 | N5 네 장면 1배 (진마씨가 보는 크기)
//   shop_tree-cord-gray-2x.png    위 1배 네 장면의 명도(흑백) 2배 (ADR-0007 3-6)
// 검사(어기면 종료 코드 1):
//   - 분홍은 양말 발끝에만: 물통 기본·N6'·fall 0, N9 덩이 1, N9' 덩이 2. 줄 모습 분홍 0
//   - 줄은 외곽선 없음(장식 물건, ADR-0007 3-1): 줄 모습 ink 0. 물통은 외곽선 있음
//   - 줄 색은 yelL·yel·yelD(매듭)·플러그(dusk·lav·white)뿐 = 전구 없음(aqua·감긴 줄 무늬 0)
//   - N4: EXIT에서 시작, 처음 손잡이에서 끝, 처짐 0(곧은 선에서 1px 안)
//   - N5: EXIT에서 시작, 바닥 손잡이에서 끝, 바닥에 닿음(y ≥ 234), 받침대·물통 몸 위를 안 지남, 곧은 줄보다 길다(느슨)
//   - pull: 마지막 칸 길이 − N4 길이 ≥ 30 (당겨서 돈다, 시안 검사와 같은 셈), 칸마다 길어짐
//   - 줄이 지나는 배경과 명도 차: 줄 픽셀마다 자기나 굵기 2 짝 중 하나가 ≥ 30 (3-4). 밝은 벽·유리 앞은 아래 줄이 yelD
//   - 물통 tealM vs 그 자리 배경 ≥ 30, 떨어진 물통 밑 y 232가 걷기 영역(200~252) 안
//   - 칸 사이 움직임: fall 칸 사이 ≤ 34px(`MOTION_ALLOW` fall), 칸 시간 50ms 배수

import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { W, H, bgDraw } from '../../../art/scenes/shop_tree.mjs';
import { TREE_FULL, TREE_X, BASE } from '../../../art/scenes/shop_tree.tree.mjs';
import {
  EXIT, HANDLE, LANDED_HANDLE, BUCKET_LANDED, BUCKET_FULL, BUCKET_FALL_MS, CORD_FULL, PULL_HANDLES,
} from '../../../art/scenes/shop_tree.bucket.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const dY = (a, b) => Math.abs(Y[a] - Y[b]);
const bg = new Image(W, H);
bgDraw(bg);

const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const PINK = new Set([C.pink, C.pinkL]);
const count = (img, pred) => img.c.reduce((n, c) => n + (c !== EMPTY && pred(c) ? 1 : 0), 0);

// ── 분홍 덩이(4방향)
function pinkBlobs(img) {
  const seen = new Set(); let n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (seen.has(k) || !PINK.has(img.get(x, y))) continue;
    n++; const st = [[x, y]]; seen.add(k);
    while (st.length) {
      const [cx, cy] = st.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy, nk = ny * W + nx;
        if (!seen.has(nk) && PINK.has(img.get(nx, ny))) { seen.add(nk); st.push([nx, ny]); }
      }
    }
  }
  return n;
}
for (const k of ['default', "N6'"]) check(pinkBlobs(BUCKET_FULL[k]) === 0, `물통 ${k}: 분홍 0`);
BUCKET_FULL.fall.forEach((im, i) => check(pinkBlobs(im) === 0, `물통 fall[${i}]: 분홍 0`));
check(pinkBlobs(BUCKET_FULL.N9) === 1, `물통 N9: 발끝 덩이 ${pinkBlobs(BUCKET_FULL.N9)} = 1`);
check(pinkBlobs(BUCKET_FULL["N9'"]) === 2, `물통 N9': 발끝 덩이 ${pinkBlobs(BUCKET_FULL["N9'"])} = 2`);

// ── 외곽선·줄 색
const cordLooks = { default: CORD_FULL.default, N4: CORD_FULL.N4, N5: CORD_FULL.N5, ...Object.fromEntries(CORD_FULL.pull.map((im, i) => [`pull[${i}]`, im])) };
const CORD_OK = new Set([C.yelL, C.yel, C.yelD, C.dusk, C.lav, C.white]);
for (const [k, im] of Object.entries(cordLooks)) {
  check(count(im, (c) => c === C.ink) === 0, `줄 ${k}: 외곽선(ink) 0 (장식 물건)`);
  const bad = count(im, (c) => !CORD_OK.has(c));
  check(bad === 0, `줄 ${k}: 전구·분홍 없음(허용 색 밖 ${bad}px)`);
}
check(count(BUCKET_FULL["N6'"], (c) => c === C.ink) > 40, `물통 N6': 외곽선 있음`);

// ── 끝점
const near = (im, [x, y], r = 1) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if ([C.yelL, C.yel, C.yelD].includes(im.get(x + dx, y + dy))) return true; return false; };
for (const k of ['default', 'N4', 'N5']) check(near(cordLooks[k], EXIT), `줄 ${k}: EXIT(${EXIT})에서 나감`);
check(near(CORD_FULL.N4, HANDLE), `N4: 처음 손잡이(${HANDLE})에서 끝`);
check(near(CORD_FULL.N5, LANDED_HANDLE), `N5: 바닥 손잡이(${LANDED_HANDLE})에서 끝`);
CORD_FULL.pull.forEach((im, i) => check(near(im, PULL_HANDLES[i]), `pull[${i}]: 손잡이(${PULL_HANDLES[i]})에서 끝`));

// ── N4 처짐 0: yelL 픽셀이 EXIT→손잡이 곧은 선에서 1px 안
{
  const [x0, y0] = EXIT, [x1, y1] = [HANDLE[0] - 1, HANDLE[1] - 1]; // 줄은 매듭 바로 앞(손잡이 −1, −1)까지 곧게
  let worst = 0;
  for (let y = 0; y < H; y++) for (let x = x0 + 2; x < x1 - 1; x++) if (CORD_FULL.N4.get(x, y) === C.yelL) worst = Math.max(worst, Math.abs(y - (y0 + (y1 - y0) * (x - x0) / (x1 - x0))));
  check(worst <= 1, `N4 처짐 0: 곧은 선에서 최대 ${worst.toFixed(2)}px ≤ 1`);
}
// ── N5: 바닥 닿음, 받침대·물통 몸 안 지남, 느슨
{
  let low = 0, overBase = 0, overBody = 0, len = 0;
  const [bx, by, bw, bh] = BUCKET_LANDED;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (CORD_FULL.N5.get(x, y) !== C.yelL) continue;
    len++; low = Math.max(low, y);
    if (x >= TREE_X - BASE.w / 2 && x < TREE_X + BASE.w / 2 && y >= BASE.y0 && y < BASE.y1) overBase++;
    if (x >= bx - 1 && x < bx + bw + 1 && y >= by && y < by + bh) overBody++;
  }
  check(low >= 234, `N5 바닥에 닿음(가장 낮은 y ${low} ≥ 234)`);
  check(overBase === 0, `N5가 받침대 위를 안 지남 (${overBase})`);
  check(overBody === 0, `N5가 물통 몸 위를 안 지남 (${overBody})`);
  const straight = Math.hypot(LANDED_HANDLE[0] - EXIT[0], LANDED_HANDLE[1] - EXIT[1]);
  check(len > straight * 1.25, `N5 느슨: 줄 픽셀 ${len} > 곧은 길이 ${straight.toFixed(0)} × 1.25`);
}
// ── pull 당김
{
  const L = (h) => Math.hypot(h[0] - EXIT[0], h[1] - EXIT[1]);
  const lens = [HANDLE, ...PULL_HANDLES].map(L);
  check(lens.every((v, i) => i === 0 || v > lens[i - 1]), `pull 칸마다 길어짐 ${lens.map((v) => v.toFixed(1)).join(' → ')}`);
  check(lens.at(-1) - lens[0] >= 30, `바닥 팽팽 − N4 = +${(lens.at(-1) - lens[0]).toFixed(1)}px ≥ 30 (당겨서 돈다)`);
}
// ── 명도 차: 줄 픽셀마다 자기 또는 굵기 2의 짝(바로 위·아래) 중 배경과 30 이상 나는 픽셀이 하나는 있다. 트리·물통 위와 손잡이 매듭 2px 안은 뺀다
{
  let worst = 999, where = '';
  const looks = { N4: CORD_FULL.N4, N5: CORD_FULL.N5, ...Object.fromEntries(CORD_FULL.pull.map((im, i) => [`pull[${i}]`, im])) };
  for (const [k, im] of Object.entries(looks)) {
    const ends = [HANDLE, LANDED_HANDLE, ...PULL_HANDLES];
    const best = new Map();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = im.get(x, y); if (![C.yelL, C.yel, C.yelD].includes(c)) continue;
      if (TREE_FULL.default.get(x, y) !== EMPTY || BUCKET_FULL["N6'"].get(x, y) !== EMPTY || BUCKET_FULL.default.get(x, y) !== EMPTY) continue;
      if (ends.some(([hx, hy]) => Math.abs(x - hx) <= 2 && Math.abs(y - hy) <= 2)) continue;
      // 이 픽셀과 바로 위·아래 줄 픽셀(굵기 2의 짝) 중 가장 잘 보이는 것
      const d = Math.max(...[-1, 0, 1].map((dy) => { const cc = im.get(x, y + dy); return [C.yelL, C.yel, C.yelD].includes(cc) ? dY(cc, bg.get(x, y + dy)) : 0; }));
      best.set(`${x},${y}`, d);
    }
    for (const [key, d] of best) if (d < worst) { worst = d; where = `${k} @${key}`; }
  }
  check(worst >= 30, `줄 vs 지나는 배경: 칸마다 가장 잘 보이는 픽셀의 명도 차 최소 ${worst} (${where})`);
}
{
  const [bx, by, bw, bh] = BUCKET_LANDED;
  const n = new Map();
  for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) n.set(bg.get(x, y), (n.get(bg.get(x, y)) ?? 0) + 1);
  const main = [...n].sort((a, b) => b[1] - a[1])[0][0];
  check(dY(C.tealM, main) >= 30, `떨어진 물통 tealM vs 바닥 주색 명도 차 ${dY(C.tealM, main)}`);
  check(by + bh - 1 >= 200 && by + bh - 1 <= 252, `떨어진 물통 밑 y ${by + bh - 1}: 걷기 영역 안`);
}
// ── 움직임·시간
{
  const top = (im) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (im.get(x, y) !== EMPTY) return y; return -1; };
  const seq = [BUCKET_FULL.default, ...BUCKET_FULL.fall, BUCKET_FULL["N6'"]].map(top);
  const worst = Math.max(...seq.slice(1).map((v, i) => Math.abs(v - seq[i])));
  check(worst <= 34, `fall 칸 사이 위 끝 움직임 최대 ${worst}px ≤ 34 (${seq.join(' → ')})`);
  check(BUCKET_FALL_MS.every((ms) => ms % 50 === 0) && BUCKET_FALL_MS.length === BUCKET_FULL.fall.length + 1, `fall 칸 시간 ${BUCKET_FALL_MS.join('·')}ms (50ms 배수, 칸 수 = 기운 2 + N6')`);
}

// ───────────── 출력 ─────────────
const scene = (tree, cord, bucket) => { const im = new Image(W, H); im.blit(bg, 0, 0); im.blit(tree, 0, 0); im.blit(bucket, 0, 0); im.blit(cord, 0, 0); return im; };
const S = {
  before: scene(TREE_FULL.default, CORD_FULL.default, BUCKET_FULL.default),
  tied: scene(TREE_FULL.default, CORD_FULL.N4, BUCKET_FULL.default),
  fall0: scene(TREE_FULL.default, CORD_FULL.pull[0], BUCKET_FULL.fall[0]),
  fall1: scene(TREE_FULL.default, CORD_FULL.pull[1], BUCKET_FULL.fall[1]),
  taut: scene(TREE_FULL.default, CORD_FULL.pull[2], BUCKET_FULL["N6'"]),
  slackN1: scene(TREE_FULL.N1, CORD_FULL.N5, BUCKET_FULL["N6'"]),
  slackN2: scene(TREE_FULL.N2, CORD_FULL.N5, BUCKET_FULL["N6'"]),
  slackN3: scene(TREE_FULL.N3, CORD_FULL.N5, BUCKET_FULL["N6'"]),
  after: scene(TREE_FULL.after, CORD_FULL.N5, BUCKET_FULL["N6'"]),
  n9: scene(TREE_FULL.after, CORD_FULL.N5, BUCKET_FULL.N9),
  n9p: scene(TREE_FULL.after, CORD_FULL.N5, BUCKET_FULL["N9'"]),
};
{
  // 칸 4배: 물통 넷(손잡이 둘레 24×28) + 줄 손잡이 끝 둘
  const cut = (im, x, y, w, h) => { const o = new Image(w, h, C.cotton); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = im.get(x + i, y + j); if (c !== EMPTY) o.set(i, j, c); } return o; };
  const over = (a, b, x, y, w, h) => { const o = cut(a, x, y, w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (b.get(x + i, y + j) !== EMPTY) o.set(i, j, b.get(x + i, y + j)); return o; };
  const parts = [
    cut(BUCKET_FULL.default, 280, 115, 28, 26),
    cut(BUCKET_FULL["N6'"], 280, 210, 28, 26),
    cut(BUCKET_FULL.N9, 280, 210, 28, 26),
    cut(BUCKET_FULL["N9'"], 280, 210, 28, 26),
    over(BUCKET_FULL.default, CORD_FULL.N4, 280, 115, 28, 26),
    over(BUCKET_FULL["N6'"], CORD_FULL.N5, 270, 210, 38, 30),
  ];
  const sheet = new Image(parts.reduce((a, p) => a + p.w + 2, -2), 30, C.dusk);
  let x = 0;
  for (const p of parts) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) sheet.set(x + i, j, p.get(i, j)); x += p.w + 2; }
  writeFileSync(join(HERE, 'shop_tree-cord-cells-4x.png'), indexedPng(sheet, 4));
}
{
  const cx = 120, cy = 80, cw = 210, ch = 170;
  const cut = (im) => { const o = new Image(cw, ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) o.set(x, y, im.get(cx + x, cy + y)); return o; };
  const frames = [
    { img: cut(S.before), ms: 900 }, { img: cut(S.tied), ms: 900 },
    { img: cut(S.fall0), ms: BUCKET_FALL_MS[0] }, { img: cut(S.fall1), ms: BUCKET_FALL_MS[1] }, { img: cut(S.taut), ms: 500 },
  ];
  for (let lap = 0; lap < 3; lap++) for (const k of ['slackN1', 'slackN2', 'slackN3', 'slackN2']) frames.push({ img: cut(S[k]), ms: 100 });
  frames.push({ img: cut(S.after), ms: 700 }, { img: cut(S.n9), ms: 700 }, { img: cut(S.n9p), ms: 1200 });
  writeFileSync(join(HERE, 'shop_tree-cord-r3r4-2x.png'), animatedPng(frames, 2));
}
const four = new Image(W * 2 + 4, H * 2 + 4, C.dusk);
four.blit(S.before, 0, 0); four.blit(S.tied, W + 4, 0); four.blit(S.taut, 0, H + 4); four.blit(S.slackN1, W + 4, H + 4);
writeFileSync(join(HERE, 'shop_tree-cord-r3r4-1x.png'), indexedPng(four, 1));
{
  const s = 2, w = four.w * s, h = four.h * s;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = Y[four.get(Math.floor(x / s), Math.floor(y / s))];
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  writeFileSync(join(HERE, 'shop_tree-cord-gray-2x.png'), Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}

if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
console.log('모두 통과');
