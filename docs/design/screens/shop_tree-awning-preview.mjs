// 스테이지 5 `shop_tree` 차양 위 양말 N8 · 튀는 장식 N7' 미리보기·검사 (#1585). 원본: art/scenes/shop_tree.awning.mjs
// 실행: node docs/design/screens/shop_tree-awning-preview.mjs
// 출력(같은 폴더):
//   shop_tree-awning-cells-4x.png   N8 · rattle 위 칸 · 떨어짐 끝 칸 + 물통 | N7' 한 칸(공 5 + 반짝 2), 4배
//   shop_tree-awning-r5-2x.png      R4 끝(N8 생김) → R5 튀기 2칸 → 버팀 3칸 → 떨어짐 4칸 → N9, 말풍선 없이 2배(APNG, 실제 ms)
//   shop_tree-awning-burst-2x.png   T2 우수수(short, 굵은 공 → 인도에 내려앉음) → R4 날아감(fly), 2배(APNG, 실제 ms. 앞뒤 멈춤은 보기용)
//   shop_tree-awning-1x.png         R4 뒤 판(N8 + 물통 N6') | 떨어짐 둘째 칸 | T2 둘째 칸 | R4 fly 첫 칸, 1배
//   shop_tree-awning-gray-2x.png    위 1배 네 장면의 명도(흑백) 2배 (ADR-0007 3-6)
// 검사(어기면 종료 코드 1):
//   - N8: 분홍·white·ink만, 양말 덩이(분홍+고무단 white) 1. 다리 밑면 y 137(차양 윗면 바로 위), 발은 차양 끝 바깥(x < 294)으로 윗면 아래까지 늘어짐(≥ 3줄)
//   - N8 분홍 vs 바로 뒤 배경 명도 차: 외곽선을 빼고 봐도 차양 위(white)·그 밖 배경과 픽셀마다 ≥ 30 아니면 외곽선이 받친다 → 외곽선 없는 맞닿음 0
//   - rattle: 위로만(dy < 0), 칸 시간 50ms 배수
//   - slide: 첫 두 칸 = T6 rattle 두 장과 같은 픽셀(쿵 틱 튀기, 새 칸 0, G2-가 #1711). 버팀은 왼쪽으로만 1 → 2 → 3px, 합 700ms(42틱), 50ms 배수. 떨어짐 칸 사이 움직임(G3 재는 법) ≤ 21px → `MOTION_ALLOW` 불필요
//            끝 칸이 물통 입구 줄(y 221)에 닿음, 차양 위 양말과 물통 N9 걸친 양말이 같은 분홍 덩이 수(한 짝)
//   - N7': ink 0·분홍 0(분홍은 양말만). fly 공(3×3, 5px)마다 뒤 배경과 명도 차 ≥ 30인 픽셀 3개 이상(외곽선 없이 읽힘)
//          short 굵은 공(4×4, 13px)마다 6개 이상(그늘 테 4 + 몸·빛 둘, G3 #1711 M5). short 끝 칸은 인도(y 200~212)에 내려앉음
//   - burst short: 칸 수 = BURST_SHORT_MS, 칸 사이 ≤ 21px(MOTION_ALLOW 불필요) / fly: 칸 사이 px를 적는다(> 21이면 `flight` 목록 줄, 설계 3-3대로)
//   - burst ms 50ms 배수, 합 < 양말 날기 250ms(R4 덧붙임 0틱)
//   - N7' fly 둘째 칸 공이 차양 위 양말 N8 자리와 안 겹침(R4 끝에 양말 A가 내려앉는 자리를 안 가림)

import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { W, H, AWN, bgDraw } from '../../../art/scenes/shop_tree.mjs';
import { TREE_FULL } from '../../../art/scenes/shop_tree.tree.mjs';
import { BUCKET_FULL, CORD_FULL } from '../../../art/scenes/shop_tree.bucket.mjs';
import {
  AWNING_FULL, ORNAMENTS_FULL, N8_BOX, RATTLE_DY, RATTLE_MS, SLIDE_BRACE_DX, SLIDE_MS, BURST_MS, BURST_SHORT_MS,
} from '../../../art/scenes/shop_tree.awning.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const dY = (a, b) => Math.abs(Y[a] - Y[b]);
const bg = new Image(W, H);
bgDraw(bg);

const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const PINK = new Set([C.pink, C.pinkL]);
const SOCK = new Set([C.pink, C.pinkL, C.white]); // 고무단 결(white)이 분홍을 끊으니 한 짝은 분홍 + white로 센다
const px = (img, pred) => { const out = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = img.get(x, y); if (c !== EMPTY && pred(c, x, y)) out.push([x, y, c]); } return out; };
function blobs(img, set) {
  const seen = new Set(); let n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x;
    if (seen.has(k) || !set.has(img.get(x, y))) continue;
    n++; const st = [[x, y]]; seen.add(k);
    while (st.length) {
      const [cx, cy] = st.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy, nk = ny * W + nx;
        if (!seen.has(nk) && set.has(img.get(nx, ny))) { seen.add(nk); st.push([nx, ny]); }
      }
    }
  }
  return n;
}
function bounds(img) {
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (img.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
}
const samePixels = (a, b) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a.get(x, y) !== b.get(x, y)) return false; return true; };
/** G3 재는 법(tests/art/motion-step.test.ts): 왼·오른 끝 중 덜 움직인 쪽(dx), 위·아래 끝 중 덜 움직인 쪽(dy)의 큰 값. */
const step = (a, b) => {
  const A = bounds(a), B = bounds(b);
  return Math.max(Math.min(Math.abs(A.x0 - B.x0), Math.abs(A.x1 - B.x1)), Math.min(Math.abs(A.y0 - B.y0), Math.abs(A.y1 - B.y1)));
};

// ── N8
{
  const n8 = AWNING_FULL.N8;
  const cols = new Set(px(n8, () => true).map(([, , c]) => c));
  check([...cols].every((c) => [C.pink, C.pinkL, C.white, C.ink].includes(c)), `N8 색: ${[...cols].join(',')} (분홍·white·ink만)`);
  check(blobs(n8, SOCK) === 1, `N8 양말 덩이 ${blobs(n8, SOCK)} = 1 (한 짝)`);
  const body = px(n8, (c) => c !== C.ink);
  const legBottom = Math.max(...body.filter(([x]) => x >= AWN.x0).map(([, y]) => y));
  check(legBottom === AWN.top - 1, `N8 다리 밑면 y ${legBottom} = 차양 윗면 ${AWN.top} 바로 위`);
  const foot = body.filter(([x, y]) => x < AWN.x0 && y >= AWN.top);
  const footRows = new Set(foot.map(([, y]) => y)).size;
  check(footRows >= 3, `N8 발이 차양 끝 바깥에서 윗면 아래로 ${footRows}줄 늘어짐(≥ 3)`);
  // 외곽선이 없는 맞닿음: 몸 픽셀의 4방향 이웃 중 빈칸(=배경이 바로 닿음)
  const bare = body.filter(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => n8.get(x + dx, y + dy) === EMPTY));
  check(bare.length === 0, `N8 몸이 외곽선 없이 배경에 닿는 픽셀 ${bare.length} = 0`);
  const [bx, by, bw, bh] = N8_BOX;
  const b = bounds(n8);
  check(b.x0 >= bx && b.y0 >= by && b.x1 < bx + bw && b.y1 < by + bh, `N8 그린 상자 ${b.x0},${b.y0}~${b.x1},${b.y1} ⊂ N8_BOX ${N8_BOX.join(',')}`);
}
// ── rattle · slide
{
  check(RATTLE_DY.every((d) => d < 0) && RATTLE_MS.every((m) => m % 50 === 0), `rattle 위로만 ${RATTLE_DY.join('·')}px, ${RATTLE_MS.join('·')}ms`);
  check(SLIDE_BRACE_DX.every((d, i) => d === -(i + 1)), `버팀 왼쪽으로만 ${SLIDE_BRACE_DX.join(' → ')}px`);
  const sum = SLIDE_MS.reduce((a, b) => a + b, 0);
  check(sum === 700 && SLIDE_MS.every((m) => m % 50 === 0) && SLIDE_MS.length === AWNING_FULL.slide.length, `slide ${SLIDE_MS.join('·')} = ${sum}ms (700, 50ms 배수, 칸 수 ${AWNING_FULL.slide.length})`);
  const seq = [AWNING_FULL.N8, ...AWNING_FULL.slide];
  const steps = seq.slice(1).map((im, i) => step(seq[i], im));
  check(Math.max(...steps) <= 21, `slide 칸 사이 움직임 ${steps.join(' · ')}px (≤ 21, MOTION_ALLOW 불필요)`);
  const end = AWNING_FULL.slide.at(-1);
  const endLow = Math.max(...px(end, (c) => c !== C.ink).map(([, y]) => y));
  check(endLow >= 221 && endLow <= 224, `끝 칸 발 아래 끝 y ${endLow}: 물통 입구 줄 221에 닿음(221~224)`);
  check(blobs(end, SOCK) === 1 && blobs(BUCKET_FULL.N9, PINK) === 1, '끝 칸 · N9 걸친 양말 둘 다 양말 덩이 1');
}
// ── N7'
{
  const all = [ORNAMENTS_FULL["N7'"], ...ORNAMENTS_FULL.short, ...ORNAMENTS_FULL.fly];
  check(all.every((im) => px(im, (c) => c === C.ink || PINK.has(c)).length === 0), "N7' ink 0 · 분홍 0 (외곽선 없음, 분홍은 양말만)");
  // 공마다(3×3 덩이) 뒤 배경과 명도 차 ≥ 30인 픽셀 수. 공 아닌 반짝 점(lint·white 한 줄)은 빼고 덩이로 센다.
  // fly(3×3 공): lav 고리·white 공 그늘(lav)은 덩이에서 뺀다(전과 같은 셈). short(4×4 굵은 공, G3): 그늘 테(white 공은 lav)까지 덩이로 센다.
  const worstOf = (looks, withLav) => {
    let worst = 99, where = '';
    for (const [k, im] of Object.entries(looks)) {
      const scene = new Image(W, H); scene.blit(bg, 0, 0);
      scene.blit(k.startsWith('fly') ? TREE_FULL.N1 : TREE_FULL.default, 0, 0);
      const inBlob = (c) => c !== EMPTY && (withLav || c !== C.lav);
      const seen = new Set();
      for (const [x, y] of px(im, inBlob)) {
        if (seen.has(`${x},${y}`)) continue;
        const blob = []; const st = [[x, y]]; seen.add(`${x},${y}`);
        while (st.length) {
          const [cx, cy] = st.pop(); blob.push([cx, cy]);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = cx + dx, ny = cy + dy, key = `${nx},${ny}`;
            if (!seen.has(key) && inBlob(im.get(nx, ny))) { seen.add(key); st.push([nx, ny]); }
          }
        }
        if (blob.length < 5) continue; // 반짝 점
        const good = blob.filter(([bx, by]) => dY(im.get(bx, by), scene.get(bx, by)) >= 30).length;
        if (good < worst) { worst = good; where = `${k} 공 @${x},${y} (${blob.length}px)`; }
      }
    }
    return { worst, where };
  };
  const fw = worstOf({ fly0: ORNAMENTS_FULL.fly[0], fly1: ORNAMENTS_FULL.fly[1] }, false);
  check(fw.worst >= 3, `fly 공마다 배경과 명도 차 ≥ 30인 픽셀 최소 ${fw.worst}개 (≥ 3 / 5: 트리 왼쪽은 밝은 창(cotton) 앞이라 빛 점이 묻혀도 몸·그늘 셋이 받친다, ${fw.where})`);
  const sw = worstOf(Object.fromEntries(ORNAMENTS_FULL.short.map((im, i) => [`short${i}`, im])), true);
  check(sw.worst >= 6, `short 굵은 공마다 배경과 명도 차 ≥ 30인 픽셀 최소 ${sw.worst}개 (≥ 6 / 13: 그늘 테 4 + 몸·빛 둘 이상, G3 #1711 M5, ${sw.where})`);
  check(ORNAMENTS_FULL.short.length === BURST_SHORT_MS.length && BURST_SHORT_MS.every((m) => m % 50 === 0),
    `burst_short ${BURST_SHORT_MS.join('·')}ms (칸 수 ${ORNAMENTS_FULL.short.length}, 50ms 배수)`);
  const land = bounds(ORNAMENTS_FULL.short.at(-1));
  check(land.y0 >= 200 && land.y1 <= 212, `short 끝 칸 공이 인도(걷기 띠 y 200~) 위: y ${land.y0}~${land.y1}`);
  const shs = ORNAMENTS_FULL.short.slice(1).map((im, i) => step(ORNAMENTS_FULL.short[i], im));
  check(Math.max(...shs) <= 21, `burst short 칸 사이 ${shs.join(' · ')}px ≤ 21 (MOTION_ALLOW 불필요)`);
  const kick = AWNING_FULL.slide.slice(0, RATTLE_DY.length);
  check(kick.every((im, i) => samePixels(im, AWNING_FULL.rattle[i])), 'slide 첫 두 칸 = T6 rattle 두 장과 같은 픽셀(새 칸 0, G2-가)');
  const fl = step(...ORNAMENTS_FULL.fly);
  console.log(`note burst fly 칸 사이 ${fl}px → ${fl > 21 ? `MOTION_ALLOW flight ${fl}px · ${BURST_MS[1]}ms 줄 필요(설계 3-3대로)` : '목록 불필요'}`);
  const bsum = BURST_MS.reduce((a, b) => a + b, 0);
  check(BURST_MS.every((m) => m % 50 === 0) && bsum < 250, `burst ${BURST_MS.join('·')} = ${bsum}ms (50ms 배수, < 양말 날기 250ms)`);
  const [bx, by, bw, bh] = N8_BOX;
  const hit = px(ORNAMENTS_FULL.fly[1], (c, x, y) => x >= bx - 2 && x < bx + bw + 2 && y >= by - 2 && y < by + bh + 2).length;
  check(hit === 0, `fly 둘째 칸이 N8 자리(±2px)와 겹침 ${hit} = 0`);
}

// ───────────── 출력 ─────────────
const scene = (tree, bucket, cord, ...rest) => {
  const im = new Image(W, H); im.blit(bg, 0, 0); im.blit(tree, 0, 0); im.blit(bucket, 0, 0); im.blit(cord, 0, 0);
  for (const r of rest) im.blit(r, 0, 0);
  return im;
};
const after = (...rest) => scene(TREE_FULL.after, BUCKET_FULL["N6'"], CORD_FULL.N5, ...rest);
{
  const cut = (im, x, y, w, h) => { const o = new Image(w, h, C.cotton); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = im.get(x + i, y + j); if (c !== EMPTY) o.set(i, j, c); } return o; };
  const parts = [
    cut(after(AWNING_FULL.N8), 278, 120, 36, 28),
    cut(after(AWNING_FULL.rattle[0]), 278, 120, 36, 28),
    cut(after(AWNING_FULL.slide.at(-1)), 278, 205, 36, 32),
    cut(scene(TREE_FULL.N1, BUCKET_FULL["N6'"], CORD_FULL.N5, ORNAMENTS_FULL["N7'"]), 132, 112, 132, 52),
  ];
  const hh = Math.max(...parts.map((p) => p.h));
  const sheet = new Image(parts.reduce((a, p) => a + p.w + 2, -2), hh, C.dusk);
  let x = 0;
  for (const p of parts) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) sheet.set(x + i, j, p.get(i, j)); x += p.w + 2; }
  writeFileSync(join(HERE, 'shop_tree-awning-cells-4x.png'), indexedPng(sheet, 4));
}
{
  const cx = 230, cy = 100, cw = 130, ch = 150;
  const cut = (im) => { const o = new Image(cw, ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) o.set(x, y, im.get(cx + x, cy + y)); return o; };
  const frames = [{ img: cut(after(AWNING_FULL.N8)), ms: 1200 }];
  AWNING_FULL.slide.forEach((s, i) => frames.push({ img: cut(after(s)), ms: SLIDE_MS[i] }));
  frames.push({ img: cut(scene(TREE_FULL.after, BUCKET_FULL.N9, CORD_FULL.N5)), ms: 1200 });
  writeFileSync(join(HERE, 'shop_tree-awning-r5-2x.png'), animatedPng(frames, 2));
}
{
  const cx = 120, cy = 80, cw = 160, ch = 150;
  const cut = (im) => { const o = new Image(cw, ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) o.set(x, y, im.get(cx + x, cy + y)); return o; };
  const before = scene(TREE_FULL.default, BUCKET_FULL.default, CORD_FULL.default);
  const frames = [{ img: cut(before), ms: 800 }];
  ORNAMENTS_FULL.short.forEach((o, i) => frames.push({ img: cut(scene(TREE_FULL.default, BUCKET_FULL.default, CORD_FULL.default, o)), ms: BURST_SHORT_MS[i] }));
  frames.push({ img: cut(before), ms: 800 });
  ORNAMENTS_FULL.fly.forEach((o, i) => frames.push({ img: cut(scene(TREE_FULL[i ? 'N2' : 'N1'], BUCKET_FULL["N6'"], CORD_FULL.N5, o)), ms: BURST_MS[i] }));
  frames.push({ img: cut(scene(TREE_FULL.N3, BUCKET_FULL["N6'"], CORD_FULL.N5)), ms: 800 });
  writeFileSync(join(HERE, 'shop_tree-awning-burst-2x.png'), animatedPng(frames, 2));
}
const four = new Image(W * 2 + 4, H * 2 + 4, C.dusk);
four.blit(after(AWNING_FULL.N8), 0, 0);
four.blit(after(AWNING_FULL.slide[SLIDE_MS.length - 3]), W + 4, 0); // 떨어짐 둘째 칸
four.blit(scene(TREE_FULL.default, BUCKET_FULL.default, CORD_FULL.default, ORNAMENTS_FULL.short[1]), 0, H + 4);
four.blit(scene(TREE_FULL.N1, BUCKET_FULL["N6'"], CORD_FULL.N5, ORNAMENTS_FULL.fly[0]), W + 4, H + 4);
writeFileSync(join(HERE, 'shop_tree-awning-1x.png'), indexedPng(four, 1));
{
  const s = 2, w = four.w * s, h = four.h * s;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = Y[four.get(Math.floor(x / s), Math.floor(y / s))];
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  writeFileSync(join(HERE, 'shop_tree-awning-gray-2x.png'), Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}

if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
console.log('모두 통과');
