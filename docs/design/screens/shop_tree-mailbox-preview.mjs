// 스테이지 5 `shop_tree` 우체통·투입구 양말·플러그 미리보기·검사 (#1585). 원본: art/scenes/shop_tree.mailbox.mjs
// 실행: node docs/design/screens/shop_tree-mailbox-preview.mjs
// 출력(같은 폴더):
//   shop_tree-mailbox-cells-4x.png   우체통 투입구 둘레: 토막 꽂힘 | 빔 | N10 | 플러그 N11 바닥 | 바닥 양말, 4배
//   shop_tree-mailbox-r1r6-2x.png    R1(울림 → 플러그 뱉기 → 바닥) · R6(투입구 양말 떨림 → 바닥) 말풍선 없이 2배(APNG)
//   shop_tree-mailbox-1x.png         R1 전 | R1 뒤 | R4 뒤(N10) | R6 뒤 네 장면 1배 (진마씨가 보는 크기)
//   shop_tree-mailbox-gray-2x.png    위 1배 네 장면의 명도(흑백) 2배 (ADR-0007 3-6)
// 검사(어기면 종료 코드 1):
//   - 분홍은 양말에만: 우체통·플러그 0, N10 덩이 1
//   - 빔 우체통: 줄 색(yelL·yel·yelD) 0, 투입구 안이 전부 plum / 토막 꽂힘: 토막 끝 white 한 점
//   - N10: 투입구 안(y 166~168)에 분홍이 있고(꽂힘), 투입구 윗줄 위에는 외곽선 0, 투입구 양옆 plum이 남음, 칸 ≤ 16×12
//   - N11: 머리+꼬리 상자 ≤ 20×20(ADR-1031 5절), 꼬리 시작이 줄 기본 끝(CORD_FOOT)에서 1px 안, 머리 dusk vs 인도 명도 차 ≥ 30, 밑이 걷기 영역 안
//   - 뱉기: 떨림 칸(RATTLE_DX 수) = 제자리 + RATTLE_DX, plug.pop 0번 머리 가운데 = 토막 끝, sock_floor.pop 0·1번 픽셀 = sock_slot.rattle 0·1번 픽셀
//   - 칸 사이 움직임 ≤ 21px(G3, MOTION_ALLOW 없이), 칸 시간 50ms 배수

import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { W, H, bgDraw } from '../../../art/scenes/shop_tree.mjs';
import { TREE_FULL } from '../../../art/scenes/shop_tree.tree.mjs';
import { BUCKET_FULL, CORD_FULL } from '../../../art/scenes/shop_tree.bucket.mjs';
import {
  MB, SLOT, STUB_END, CORD_FOOT, RATTLE_DX, POP_MS, PLUG_AT, PLUG_HEAD_CENTER, SOCK_FLOOR_AT,
  MAILBOX_FULL, SOCK_SLOT_FULL, SOCK_FLOOR_FULL, PLUG_FULL,
} from '../../../art/scenes/shop_tree.mailbox.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const dY = (a, b) => Math.abs(Y[a] - Y[b]);
const bg = new Image(W, H);
bgDraw(bg);

const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const PINK = new Set([C.pink, C.pinkL]);
const CORD = new Set([C.yelL, C.yel, C.yelD]);
const count = (img, pred) => img.c.reduce((n, c) => n + (c !== EMPTY && pred(c) ? 1 : 0), 0);
function bbox(img) {
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (img.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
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
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen.has(nk) && set.has(img.get(nx, ny))) { seen.add(nk); st.push([nx, ny]); }
      }
    }
  }
  return n;
}
const same = (a, b) => a.c.every((v, i) => v === b.c[i]);

// ── 분홍
for (const k of ['stub', 'empty']) check(count(MAILBOX_FULL[k], (c) => PINK.has(c)) === 0, `우체통 ${k}: 분홍 0`);
check(count(PLUG_FULL.N11, (c) => PINK.has(c)) === 0, '플러그 N11: 분홍 0');
check(blobs(SOCK_SLOT_FULL.N10, PINK) === 1, `N10: 분홍 덩이 ${blobs(SOCK_SLOT_FULL.N10, PINK)} = 1`);

// ── 우체통 두 모습
const [sx, sy, sw, sh] = SLOT;
check(count(MAILBOX_FULL.empty, (c) => CORD.has(c)) === 0, '빔 우체통: 줄 색 0 (토막 없음)');
{
  let plum = 0;
  for (let y = sy; y < sy + sh; y++) for (let x = sx; x < sx + sw; x++) if (MAILBOX_FULL.empty.get(x, y) === C.plum) plum++;
  check(plum === sw * sh, `빔 우체통: 투입구 ${sw}×${sh} 전부 plum (${plum})`);
}
check(MAILBOX_FULL.stub.get(...STUB_END) === C.white, `토막 꽂힘: 토막 끝 ${STUB_END} white`);
check(count(MAILBOX_FULL.stub, (c) => c === C.ink) > 60, '우체통: 외곽선 있음');

// ── N10
{
  const n10 = SOCK_SLOT_FULL.N10, b = bbox(n10);
  let inSlot = 0, inkAbove = 0, plumLeft = 0, plumRight = 0;
  for (let y = sy; y < sy + sh; y++) for (let x = sx; x < sx + sw; x++) if (PINK.has(n10.get(x, y))) inSlot++;
  for (let y = 0; y <= sy; y++) for (let x = 0; x < W; x++) if (n10.get(x, y) === C.ink) inkAbove++;
  const scene = new Image(W, H); scene.blit(MAILBOX_FULL.empty, 0, 0); scene.blit(n10, 0, 0);
  for (let x = sx; x < sx + sw; x++) if (scene.get(x, sy) === C.plum) { if (x < b.x0 + 2) plumLeft++; else if (x > b.x1 - 2) plumRight++; }
  check(inSlot >= 12, `N10: 투입구 안 분홍 ${inSlot}px (꽂힘)`);
  check(inkAbove === 0, `N10: 투입구 윗줄 위 외곽선 ${inkAbove} = 0 (구멍에서 나옴)`);
  check(plumLeft >= 1 && plumRight >= 1, `N10: 투입구 양옆 plum 남음 (왼 ${plumLeft}, 오 ${plumRight})`);
  check(b.w <= 16 && b.h <= 12, `N10 칸 ${b.w}×${b.h} ≤ 16×12`);
  check(b.y0 >= sy, `N10 위 끝 y ${b.y0} ≥ 투입구 ${sy}`);
}

// ── N11
{
  const p = PLUG_FULL.N11, b = bbox(p);
  check(b.w <= 20 && b.h <= 20, `N11 칸 ${b.w}×${b.h} ≤ 20×20 (carry 겸용)`);
  let tailNear = false;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (CORD.has(p.get(CORD_FOOT[0] + 1 + dx, CORD_FOOT[1] + 1 + dy))) tailNear = true;
  check(tailNear, `N11 꼬리가 줄 기본 끝 ${CORD_FOOT}에서 이어짐`);
  check(count(CORD_FULL.default, () => true) > 0 && CORD.has(CORD_FULL.default.get(CORD_FOOT[0], CORD_FOOT[1])), `줄 기본 끝 ${CORD_FOOT}이 줄 색 (이을 곳)`);
  const floor = bg.get(PLUG_AT[0] + 3, PLUG_AT[1] + 2);
  check(dY(C.dusk, floor) >= 30, `플러그 머리 dusk vs 인도 명도 차 ${dY(C.dusk, floor)}`);
  check(b.y1 >= 200 && b.y1 <= 252, `N11 밑 y ${b.y1}: 걷기 영역 안`);
  check(b.y0 > MB.foot, `N11이 우체통 받침 밑(y > ${MB.foot})`);
  check(count(p, (c) => c === C.ink) > 10, 'N11 머리 외곽선 있음');
}
// ── 바닥 양말
{
  const b = bbox(SOCK_FLOOR_FULL.floor);
  check(b.y1 >= 200 && b.y1 <= 252, `바닥 양말 밑 y ${b.y1}: 걷기 영역 안 (${SOCK_FLOOR_AT})`);
}

// ── 뱉기·떨림
check(RATTLE_DX.join() === '2,-2,2,-2', `떨림 ${RATTLE_DX.join(', ')} (±2 두 번, 공용 fx rattle과 같은 폭)`);
check(POP_MS.every((ms) => ms % 50 === 0), `뱉기 칸 시간 ${POP_MS.join('·')}ms (50ms 배수)`);
check(PLUG_FULL.pop.length === POP_MS.length && SOCK_FLOOR_FULL.pop.length === POP_MS.length, `뱉기 칸 수 ${POP_MS.length}`);
{
  const head = (img) => { // 머리(dusk) 상자 가운데
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (img.get(x, y) === C.dusk) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2)];
  };
  const h0 = head(PLUG_FULL.pop[0]), h1 = head(PLUG_FULL.pop[1]);
  check(h0[0] - RATTLE_DX[0] === STUB_END[0] && h0[1] === STUB_END[1], `plug.pop 0번 머리 가운데 ${h0} = 토막 끝 ${STUB_END} + 떨림`);
  check(h1[0] - h0[0] === RATTLE_DX[1] - RATTLE_DX[0] && h1[1] === h0[1], `plug.pop 1번 = 0번에서 x ${RATTLE_DX[1] - RATTLE_DX[0]}`);
  RATTLE_DX.forEach((dx, i) => { const h = head(PLUG_FULL.pop[i]); check(h[0] - dx === STUB_END[0] && h[1] === STUB_END[1], `plug.pop ${i}번 머리 가운데 = 토막 끝 + ${dx}`); });
  // 떨림 칸은 꼬리 대신 토막(투입구 → 받침 앞면 줄)을 같이 그린다(12/16): 줄 색 픽셀이 전부 꽂힘 우체통 토막을 dx 옮긴 자리이고 수도 같다.
  // 그래야 우체통이 빔 모습으로 바뀌는 틱에 앞면 줄이 먼저 사라지지 않고, 줄째 떨다가 튀는 칸에 빠진다.
  const stubCord = count(MAILBOX_FULL.stub, (c) => CORD.has(c));
  RATTLE_DX.forEach((dx, i) => {
    const im = PLUG_FULL.pop[i];
    let n = 0, off = 0, hidden = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = im.get(x, y);
      if (CORD.has(c)) { n++; if (MAILBOX_FULL.stub.get(x - dx, y) !== c) off++; }
      else if (c !== EMPTY && CORD.has(MAILBOX_FULL.stub.get(x - dx, y))) hidden++; // 머리 밑에 깔린 토막 끝
    }
    check(n + hidden === stubCord && off === 0, `plug.pop ${i}번: 토막 줄 ${n}px + 머리 밑 ${hidden}px = 꽂힘 토막 ${stubCord}px를 ${dx} 옮긴 자리(어긋남 ${off}), 꼬리 없음`);
  });
  const hn = head(PLUG_FULL.N11);
  check(hn[0] === PLUG_HEAD_CENTER[0] && hn[1] === PLUG_HEAD_CENTER[1], `N11 머리 가운데 ${hn}`);
}
SOCK_SLOT_FULL.rattle.forEach((im, i) => check(same(im, SOCK_FLOOR_FULL.pop[i]), `sock_floor.pop ${i}번 픽셀 = sock_slot.rattle ${i}번 픽셀`));
{
  // G3: 이웃 칸 그린 상자의 왼·오른 끝 중 덜 움직인 쪽, 위·아래 끝 중 덜 움직인 쪽의 큰 값(결정 7475f7ce 재는 법)
  const step = (a, b) => { const A = bbox(a), B = bbox(b); return Math.max(Math.min(Math.abs(A.x0 - B.x0), Math.abs(A.x1 - B.x1)), Math.min(Math.abs(A.y0 - B.y0), Math.abs(A.y1 - B.y1))); };
  for (const [name, seq] of [['plug.pop', [...PLUG_FULL.pop, PLUG_FULL.N11]], ['sock_floor.pop', [...SOCK_FLOOR_FULL.pop, SOCK_FLOOR_FULL.floor]]]) {
    const steps = seq.slice(1).map((im, i) => step(seq[i], im));
    check(Math.max(...steps) <= 21, `${name} 칸 사이 움직임 ${steps.join('·')}px ≤ 21 (MOTION_ALLOW 없이)`);
  }
}

// ───────────── 출력 ─────────────
const scene = (...layers) => { const im = new Image(W, H); im.blit(bg, 0, 0); for (const l of layers) if (l) im.blit(l, 0, 0); return im; };
const tree = TREE_FULL.default, after = TREE_FULL.after;
const S = {
  before: scene(tree, BUCKET_FULL.default, MAILBOX_FULL.stub, CORD_FULL.default),
  plugOut: scene(tree, BUCKET_FULL.default, MAILBOX_FULL.empty, CORD_FULL.default, PLUG_FULL.N11),
  slot: scene(after, BUCKET_FULL["N6'"], MAILBOX_FULL.empty, CORD_FULL.N5, SOCK_SLOT_FULL.N10),
  floor: scene(after, BUCKET_FULL["N6'"], MAILBOX_FULL.empty, CORD_FULL.N5, SOCK_FLOOR_FULL.floor),
};
{
  const cut = (im, x, y, w, h) => { const o = new Image(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o.set(i, j, im.get(x + i, y + j)); return o; };
  const parts = [cut(S.before, 58, 156, 34, 24), cut(S.plugOut, 58, 156, 34, 24), cut(S.slot, 58, 156, 34, 24), cut(S.plugOut, 74, 218, 30, 24), cut(S.floor, 74, 218, 30, 24)];
  const sheet = new Image(parts.reduce((a, p) => a + p.w + 2, -2), 24, C.dusk);
  let x = 0;
  for (const p of parts) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) sheet.set(x + i, j, p.get(i, j)); x += p.w + 2; }
  writeFileSync(join(HERE, 'shop_tree-mailbox-cells-4x.png'), indexedPng(sheet, 4));
}
{
  const cx = 30, cy = 130, cw = 130, ch = 120;
  const cut = (im) => { const o = new Image(cw, ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) o.set(x, y, im.get(cx + x, cy + y)); return o; };
  const frames = [{ img: cut(S.before), ms: 900 }];
  PLUG_FULL.pop.forEach((p, i) => frames.push({ img: cut(scene(tree, BUCKET_FULL.default, i < RATTLE_DX.length ? MAILBOX_FULL.rattle[i] : MAILBOX_FULL.empty, CORD_FULL.default, p)), ms: POP_MS[i] }));
  frames.push({ img: cut(S.plugOut), ms: 1200 }, { img: cut(S.slot), ms: 1200 });
  SOCK_FLOOR_FULL.pop.forEach((s, i) => frames.push({ img: cut(scene(after, BUCKET_FULL["N6'"], i < RATTLE_DX.length ? MAILBOX_FULL.rattle[i] : MAILBOX_FULL.empty, CORD_FULL.N5, s)), ms: POP_MS[i] }));
  frames.push({ img: cut(S.floor), ms: 1200 });
  writeFileSync(join(HERE, 'shop_tree-mailbox-r1r6-2x.png'), animatedPng(frames, 2));
}
const four = new Image(W * 2 + 4, H * 2 + 4, C.dusk);
four.blit(S.before, 0, 0); four.blit(S.plugOut, W + 4, 0); four.blit(S.slot, 0, H + 4); four.blit(S.floor, W + 4, H + 4);
writeFileSync(join(HERE, 'shop_tree-mailbox-1x.png'), indexedPng(four, 1));
{
  const s = 2, w = four.w * s, h = four.h * s;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = Y[four.get(Math.floor(x / s), Math.floor(y / s))];
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  writeFileSync(join(HERE, 'shop_tree-mailbox-gray-2x.png'), Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}

if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
console.log('모두 통과');
