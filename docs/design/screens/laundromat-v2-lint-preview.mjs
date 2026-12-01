// 빨래방 v2 N5' 보풀 띠 · N13 날아가는 보풀 미리보기·검사 (#1093 C7 B안 1, 초안). 원본: art/scenes/laundromat.towel.mjs
// 실행: node docs/design/screens/laundromat-v2-lint-preview.mjs
// 출력(같은 폴더):
//   laundromat-v2-lint-6x.png      진짜 배경 + 세탁기 1·2번 위 자른 칸 6장(보풀 낌 / N13 4자리 / 홈 깨끗) 6배
//   laundromat-v2-lint-1x.png      블라인드용: 진짜 배경 + 세탁기 줄 + 보풀 낀 동전 한 화면 1배
//   laundromat-v2-lint-gray-6x.png 6배 칸의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 띠: 높이 3줄 + 낱개 털 1줄, 털끼리 가로로 붙지 않음(귀 금지), 홈 줄(윗선) 아래로 안 내려감, 색은 lint·lav만
//   - 띠가 동전 오른쪽 외곽선보다 오른쪽으로 8px 이상 나감(동전보다 넓어 "보풀 위 동전"), 동전 왼쪽으로는 안 나감
//   - 띠가 있어도 동전 몸 80% 이상 보이고, 띠가 동전 몸을 1px 이상 덮음(앞에 있어 "끼었다")
//   - 띠 색 vs 뒤 plum 띠 명도 차 ≥ 30 (결정 fac85337)
//   - N13 4자리: 어느 자리도 동전 몸·외곽선·홈과 겹침 0, 각 자리 뒤 배경과 주색 명도 차 ≥ 30,
//     벽 위 자리는 벽 점(lint)과 다른 색, 자리마다 왼쪽 위로 감(x·y 줄어듦)
//   - 띠·N13 픽셀이 말풍선 keep 상자(동전 상자 + 띠 상자 합)와 맞음: 띠는 다 들어감

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { fill } from '../../../art/lib/texture.mjs';
import { washer } from '../../../art/scenes/laundromat.washer.mjs';
import { drumTowel, slotCoin, flyLint, flyLintRows, FLY_LINT_STEPS, SLOT_COIN_BOX, SLOT_LINT_BOX, SLOT_COIN_BODY_PX } from '../../../art/scenes/laundromat.towel.mjs';
import { LINT_BLOW, LINT_BLOW_LIFT } from '../../../art/scenes/laundromat.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const W1 = { x: 177, y: 180 }; // 세탁기 1번 몸 왼쪽 위(art/scenes/laundromat.mjs WASHER_BOX)
const ROW = { x0: 176, y: 180, pitch: 40 };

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
const diffPixels = (a, b) => { const out = []; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (a.get(x, y) !== b.get(x, y)) out.push([x, y, b.get(x, y)]); return out; };

const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));
/** 진짜 배경 + 세탁기 줄(1번 문 열림 + 통 속 수건) */
function sceneBase() {
  const s = new Image(bg.w, bg.h);
  s.blit(bg, 0, 0);
  washer(s, W1.x, W1.y, { n: 1, door: 'open' });
  drumTowel(s, W1.x, W1.y);
  for (let i = 1; i < 4; i++) washer(s, ROW.x0 + i * ROW.pitch + 1, ROW.y, { n: i + 1, door: 'load' });
  return s;
}
const base = sceneBase();
const withCoin = (o) => { const s = sceneBase(); slotCoin(s, W1.x, W1.y, o); return s; };
const coinOnly = withCoin({});
const stuck = withCoin({ lint: true });
const flyFrames = FLY_LINT_STEPS.map((_, k) => { const s = withCoin({}); flyLint(s, W1.x, W1.y, k); return s; });

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const dY = (a, b) => Math.abs(Y[a] - Y[b]);

const coinPx = diffPixels(base, coinOnly); // 동전 + 외곽선 + 홈
const coinBody = coinPx.filter(([, y, c]) => c !== C.ink && y < W1.y);
const lintPx = diffPixels(coinOnly, stuck);
const slitY = W1.y + SLOT_COIN_BOX.dy + SLOT_COIN_BOX.h - 1; // = 윗선(홈 줄)
check(coinBody.length === SLOT_COIN_BODY_PX, `동전 몸 ${coinBody.length}px = ${SLOT_COIN_BODY_PX}`);
check(lintPx.every(([, , c]) => c === C.lint || c === C.lav), `띠 ${lintPx.length}px 색이 lint·lav만`);
check(lintPx.every(([, y]) => y < slitY), `띠가 홈 줄 y ${slitY} 위에만`);
const rowsUsed = [...new Set(lintPx.map(([, y]) => y))].sort((a, b) => a - b);
const hairRow = rowsUsed[0];
const hairs = lintPx.filter(([, y]) => y === hairRow).map(([x]) => x).sort((a, b) => a - b);
check(rowsUsed.length <= 4 && hairs.length <= 3 && hairs.every((x, i) => i === 0 || x - hairs[i - 1] >= 2), `띠 ${rowsUsed.length}줄(몸 3 + 털 1 이하), 털 ${hairs.length}가닥이 서로 안 붙음(${hairs.join(',')})`);
const coinRight = Math.max(...coinPx.filter(([, y]) => y < W1.y).map(([x]) => x));
const coinLeft = Math.min(...coinPx.filter(([, y]) => y < W1.y).map(([x]) => x));
const lintRight = Math.max(...lintPx.map(([x]) => x)), lintLeft = Math.min(...lintPx.map(([x]) => x));
check(lintRight - coinRight >= 8, `띠 오른쪽 끝 x ${lintRight}가 동전 외곽선 오른쪽 x ${coinRight}보다 ${lintRight - coinRight}px 더 나감 ≥ 8`);
check(lintLeft > coinLeft + 3, `띠 왼쪽 끝 x ${lintLeft}가 동전 왼쪽 x ${coinLeft}보다 오른쪽(왼쪽 여백 없음, 메모 덧붙임 1)`);
const coinCovered = coinBody.filter(([x, y, c]) => stuck.get(x, y) !== c).length;
const seen = (coinBody.length - coinCovered) / coinBody.length;
check(coinCovered >= 1 && seen >= 0.8, `띠가 동전 몸 ${coinCovered}px을 덮고(앞에 있음), 동전 몸 ${Math.round(seen * 100)}% 보임 ≥ 80%`);
const behindLint = [...new Set(lintPx.map(([x, y]) => bg.get(x, y)))];
for (const c of [C.lint, C.lav]) for (const b of behindLint) check(dY(c, b) >= 30, `띠 #${c}(Y${Y[c]}) vs 뒤 #${b}(Y${Y[b]}) 차 ${dY(c, b)} ≥ 30`);
// keep 상자: 지금 COIN_KEEP(동전 상자 + 떨림 1px)에 띠 상자를 더한 합
const keep = { x0: W1.x + SLOT_COIN_BOX.dx, y0: W1.y + SLOT_COIN_BOX.dy, x1: W1.x + SLOT_LINT_BOX.dx + SLOT_LINT_BOX.w, y1: W1.y + SLOT_COIN_BOX.dy + SLOT_COIN_BOX.h };
check(lintPx.every(([x, y]) => x >= keep.x0 && x < keep.x1 && y >= keep.y0 && y < keep.y1), `띠가 keep 상자 [${keep.x0}, ${keep.y0}, ${keep.x1 - keep.x0}, ${keep.y1 - keep.y0}] 안 (지금 [178, 173, 12, 8])`);

let prev = null;
FLY_LINT_STEPS.forEach((st, k) => {
  const px = diffPixels(coinOnly, flyFrames[k]);
  const coinSet = new Set(coinPx.map(([x, y]) => `${x},${y}`));
  const over = px.filter(([x, y]) => coinSet.has(`${x},${y}`)).length;
  const counts = px.reduce((m, [, , c]) => m.set(c, (m.get(c) ?? 0) + 1), new Map());
  const main = [...counts].sort((a, b) => b[1] - a[1])[0][0];
  const behind = px.map(([x, y]) => base.get(x, y));
  const bgMain = [...behind.reduce((m, c) => m.set(c, (m.get(c) ?? 0) + 1), new Map())].sort((a, b) => b[1] - a[1])[0][0];
  check(over === 0, `N13 자리 ${k} (${W1.x + st.dx},${W1.y + st.dy}) ${px.length}px: 동전·홈과 겹침 ${over} = 0`);
  check(dY(main, bgMain) >= 30, `N13 자리 ${k} 주색 #${main}(Y${Y[main]}) vs 뒤 #${bgMain}(Y${Y[bgMain]}) 차 ${dY(main, bgMain)} ≥ 30`);
  if (st.band === 'wall') check(!counts.has(C.lint), `N13 자리 ${k}(벽 위)에 벽 점 색 lint 없음`);
  if (prev) check(st.dx < prev.dx && st.dy < prev.dy, `N13 자리 ${k}가 앞 자리보다 왼쪽 위`);
  prev = st;
});
// 시트 `washer.lint_blow`(16-13-4): 자리마다 가라앉는 동전(lift)과도 안 겹치고, 동전은 홈 줄 아래로 안 그린다. 마지막 칸은 동전·홈·보풀 0.
const slitRow = W1.y;
LINT_BLOW_LIFT.forEach((lift, k) => {
  const sunk = withCoin({ lift });
  const sunkPx = diffPixels(base, sunk);
  const fly = new Image(bg.w, bg.h); fly.blit(sunk, 0, 0); flyLint(fly, W1.x, W1.y, k);
  const flyPx = diffPixels(sunk, fly);
  const sunkSet = new Set(sunkPx.map(([x, y]) => `${x},${y}`));
  check(flyPx.every(([x, y]) => !sunkSet.has(`${x},${y}`)) && flyPx.length === diffPixels(coinOnly, flyFrames[k]).length,
    `lint_blow 칸 ${k}: 동전 lift ${lift}과 N13 겹침 0`);
  check(sunkPx.every(([, y]) => y <= slitRow), `lint_blow 칸 ${k}: 동전이 홈 줄 y ${slitRow} 아래로 안 나감`);
});
const sheetPanel = (fn) => { const s = new Image(bg.w, bg.h); s.blit(bg, 0, 0); fn(s); return s; };
const blowFrames = LINT_BLOW.frames.map(sheetPanel);
const last = blowFrames[blowFrames.length - 1];
const lastTop = diffPixels(sheetPanel(() => {}), last).filter(([, y]) => y < slitRow - 1); // y 179 = 세탁기 외곽선 줄
check(lastTop.length === 0, `lint_blow 마지막 칸: 세탁기 외곽선 위(동전·보풀) 픽셀 ${lastTop.length} = 0`);
const blowMs = LINT_BLOW.ms.reduce((a, b) => a + b, 0);
check(LINT_BLOW.hold === true && blowMs <= 500, `lint_blow ${LINT_BLOW.frames.length}칸 ${blowMs}ms ≤ 500, hold`);
console.log(`새 칸: N5' 띠 ${lintPx.length}px(${flyLintRows(0).length}줄 손그림 N13 포함 2칸), N13 자리별 ${FLY_LINT_STEPS.map((_, k) => diffPixels(coinOnly, flyFrames[k]).length).join('·')}px`);

// ── 출력
// 낀 모습(보풀 띠) → 시트 `washer.lint_blow` 5칸(N13 4자리 + 동전 가라앉음, 마지막 칸 = 붙드는 수건 든 통)
const ZOOM = { x: 155, y: 156, w: 56, h: 30 };
const panels = [stuck, ...blowFrames].map((s) => crop(s, ZOOM.x, ZOOM.y, ZOOM.w, ZOOM.h));
const GAP = 2;
const sheet = new Image(panels.length * (ZOOM.w + GAP) - GAP, ZOOM.h);
fill(sheet, 0, 0, sheet.w, sheet.h, C.ink);
panels.forEach((p, i) => sheet.blit(p, i * (ZOOM.w + GAP), 0));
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
writeFileSync(join(HERE, 'laundromat-v2-lint-6x.png'), indexedPng(sheet, 6));
writeFileSync(join(HERE, 'laundromat-v2-lint-1x.png'), indexedPng(stuck, 1));
gray(sheet, 6, 'laundromat-v2-lint-gray-6x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
