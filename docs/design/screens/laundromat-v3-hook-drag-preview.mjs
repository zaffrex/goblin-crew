// 빨래방 v3 R4 틈 밑 갈고리 → 열쇠 끌려옴 2칸 미리보기·검사 (#1181, laundromat-v3-story.md 7-1·7-2절). 원본: art/scenes/laundromat.gap-hook.mjs
// 실행: node docs/design/screens/laundromat-v3-hook-drag-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-hook-drag-4x.png       틈 둘레 80×56, 멈춘 모습(길바닥 열쇠) → anim 네 칸(걸림 → 첫 당김 → 끌려옴 → 끌려옴 + 별) 4배
//   laundromat-v3-hook-drag-1x.png       진짜 배경 + 잠긴 셔터 위 0번(G1) · 3번(G2 + 별) 1배 두 장(글·표시 없음)
//   laundromat-v3-hook-drag-gray-4x.png  4배 다섯 모습의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 네 칸 모두 셔터 판 뒤(gapVisible 거짓) 픽셀을 안 그린다(외곽선 포함)
//   - G1·G2: 외줄 심이 열쇠 고리 구멍(G1 106~107 × 239~240)을 지나고, 갈고리 머리 5px가 구멍 위·고리 폭 안에서 고리 윗줄까지 올라와
//     말린다("?"로 고리를 묾) = "갈고리가 고리에 걸림"이 그림으로 보인다
//   - G1: 열쇠는 길바닥 자리 그대로. 두 칸 다 금색 65% 이상 보인다(덮는 건 고리 위를 지나는 갈고리 한 줄기와 그 외곽선뿐, 이·몸·패는 다 보임)
//   - G2: 금색 전부 가게 바닥(y ≥ 244)
//   - 철사(외곽선 포함)와 금색은 두 칸 모두 x 88~121 안: 쭉이가 gap 왼쪽 발 x 63(몸 ≤ 78)·오른쪽 발 x 137(몸 ≥ 122)에 서도 안 겹침
//   - 화면 아래 끝(y 270) 안에 접힌 끝까지 들어간다
//   - 명도: 외줄 갈고리 white vs 틈 너머 길바닥 빛 띠(그 자리 실제 픽셀) ≥ 30, 몸 white vs 가게 바닥 ≥ 30
//   - 1번(첫 당김): 금색이 셔터 아래 끝 줄 244를 걸친다
//   - 3번: 고리 오른쪽 위 작은 별 가운데 white 1px
//   - anim 합 900ms(v2 `gap.towel_drag`, 쭉이 `pull_back`과 같음)

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { shutter, SHUTTER } from '../../../art/scenes/laundromat.shutter.mjs';
import { keyTag, KEY_ON_STREET, KEY_RING_HOLE } from '../../../art/scenes/laundromat.objects.mjs';
import { gapVisible } from '../../../art/scenes/laundromat.gap-towel.mjs';
import { gapHook, gapHookWire, GAP_HOOK, GAP_HOOK_DRAG } from '../../../art/scenes/laundromat.gap-hook.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const BOTTOM = SHUTTER.y + SHUTTER.h;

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

// 진짜 배경 + 잠긴 셔터. 시트에서 gap 물건 anim은 멈춘 모습(길바닥 열쇠) 대신 그려지므로 칸 그림에는 길바닥 열쇠를 안 깐다.
const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));
const base = new Image(bg.w, bg.h);
base.blit(bg, 0, 0);
shutter(base, 'locked');
const shot = (draw) => { const s = new Image(base.w, base.h); s.blit(base, 0, 0); draw(s); return s; };
const layer = (draw) => { const t = new Image(base.w, base.h); draw(t); return t; };
const still = shot((s) => keyTag(s, KEY_ON_STREET.x, KEY_ON_STREET.y));
const OPTS = [['catch', {}], ['catch', { dy: 3 }], ['in', {}], ['in', { glint: true }]];
const frames = OPTS.map(([cell, o]) => ({ cell, o, img: shot((s) => gapHook(s, cell, o)), only: layer((t) => gapHook(t, cell, o)) }));

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const GOLD = new Set([C.yelL, C.yel, C.yelD]);
const pixels = (img) => { const o = []; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) o.push([x, y, img.get(x, y)]); return o; };
const keyGold = (k, dy = 0) => pixels(layer((t) => keyTag(t, k.x, k.y + dy))).filter(([, , c]) => GOLD.has(c));

frames.forEach(({ cell, o, img, only }, i) => {
  const drawn = pixels(only);
  const hidden = drawn.filter(([x, y]) => !gapVisible(x, y));
  check(drawn.length > 0 && hidden.length === 0, `${i}번: 그린 ${drawn.length}px 중 셔터 판 뒤 ${hidden.length}개(0)`);
  const xs = drawn.map(([x]) => x), ys = drawn.map(([, y]) => y);
  check(Math.min(...xs) >= 88 && Math.max(...xs) <= 121, `${i}번: 그린 픽셀 x ${Math.min(...xs)}~${Math.max(...xs)} ⊂ 88~121 (쭉이 몸 ≤ 78 · ≥ 122와 안 겹침)`);
  if (!o.dy) check(Math.max(...ys) < base.h, `${i}번: 아래 끝 y ${Math.max(...ys)} < ${base.h} (접힌 끝까지 화면 안)`);
  const k = GAP_HOOK[cell].key;
  const gold = keyGold(k, o.dy ?? 0);
  const seen = gold.filter(([x, y, c]) => img.get(x, y) === c).length;
  if (i === 1) {
    const gy = gold.map(([, y]) => y);
    check(Math.min(...gy) < BOTTOM && Math.max(...gy) >= BOTTOM, `1번: 금색 y ${Math.min(...gy)}~${Math.max(...gy)}가 셔터 아래 끝 ${BOTTOM}을 걸침`);
    return;
  }
  const hole = { x: k.x + KEY_RING_HOLE.x, y: k.y + KEY_RING_HOLE.y };
  const core = gapHookWire(cell);
  const inHole = core.filter(([x, y]) => x >= hole.x && x <= hole.x + 1 && y >= hole.y && y <= hole.y + 1);
  check(inHole.length >= 2, `${i}번: 외줄 심이 고리 구멍 ${hole.x}~${hole.x + 1} × ${hole.y}~${hole.y + 1}을 지남 (${inHole.length}px ≥ 2)`);
  const head = core.slice(0, 5);
  const ringTop = k.y, ringL = k.x + 13;
  check(head.every(([x, y]) => y < hole.y && x >= ringL && x <= ringL + 7) && Math.min(...head.map(([, y]) => y)) === ringTop,
    `${i}번: 갈고리 머리 5px가 구멍 위·고리 폭 안(x ${ringL}~${ringL + 7}), 꼭대기 = 고리 윗줄 y ${ringTop} ("?"로 고리를 묾)`);
  if (cell === 'catch') {
    check(k.x === KEY_ON_STREET.x && k.y === KEY_ON_STREET.y, `G1: 열쇠 자리 ${k.x},${k.y} = 길바닥 ${KEY_ON_STREET.x},${KEY_ON_STREET.y}`);
    check(seen / gold.length >= 0.65, `G1: 금색 ${seen}/${gold.length}px 보임 (${Math.round((seen / gold.length) * 100)}% ≥ 65%)`);
    // 외줄 갈고리 white가 지나는 자리의 원래 배경(틈 너머 길바닥 빛 띠, 셔터 아래 끝 줄)과 명도 차
    const shank = core.filter(([, y, ch]) => ch === 'W' && y < BOTTOM + 2);
    const low = Math.min(...shank.map(([x, y]) => {
      const under = still.get(x, y);
      return GOLD.has(under) ? 999 : Math.abs(Y[C.white] - Y[under]);
    }));
    check(low >= 30, `G1: 외줄 white vs 그 자리 배경(금색 위 빼고) 가장 작은 차 ${low} ≥ 30`);
  } else {
    const gy = gold.map(([, y]) => y);
    check(Math.min(...gy) >= BOTTOM, `${i}번: 금색 위 끝 y ${Math.min(...gy)} ≥ ${BOTTOM} (가게 바닥)`);
    check(seen / gold.length >= 0.65, `${i}번: 금색 ${seen}/${gold.length}px 보임 (${Math.round((seen / gold.length) * 100)}% ≥ 65%)`);
    const body = core.filter(([, y, ch]) => ch === 'W' && y > hole.y + 6);
    const low = Math.min(...body.map(([x, y]) => Math.abs(Y[C.white] - Y[base.get(x, y)])));
    check(low >= 30, `${i}번: 몸 white vs 가게 바닥 가장 작은 차 ${low} ≥ 30`);
  }
  if (o.glint) {
    const star = drawn.filter(([x, y, c]) => c === C.white && x === k.x + 20 && y === k.y - 2);
    check(star.length === 1, `3번: 고리 오른쪽 위 작은 별 가운데 white ${star.length}px`);
  }
});
const total = GAP_HOOK_DRAG.ms.reduce((a, b) => a + b, 0);
check(total === 900 && GAP_HOOK_DRAG.frames.length === GAP_HOOK_DRAG.ms.length, `anim ${GAP_HOOK_DRAG.ms.join('·')} = ${total}ms (900, 칸 ${GAP_HOOK_DRAG.frames.length})`);
console.log('새 칸: G1 걸림 · G2 끌려옴 2칸(철사 심 손그림 + O1 열쇠 재사용). 첫 당김(3px 옮김)·별은 0칸');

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
const AREA = { x: 60, y: 214, w: 80, h: 56 }, SEP = 4;
const seq = [still, ...frames.map((f) => f.img)];
const strip = new Image(AREA.w * seq.length + SEP * (seq.length - 1), AREA.h);
seq.forEach((img, i) => strip.blit(crop(img, AREA.x, AREA.y, AREA.w, AREA.h), i * (AREA.w + SEP), 0));
writeFileSync(join(HERE, 'laundromat-v3-hook-drag-4x.png'), indexedPng(strip, 4));
const ONE = { x: 30, y: 180, w: 160, h: 90 };
const pair = new Image(ONE.w * 2 + SEP, ONE.h);
[frames[0].img, frames[3].img].forEach((img, i) => pair.blit(crop(img, ONE.x, ONE.y, ONE.w, ONE.h), i * (ONE.w + SEP), 0));
writeFileSync(join(HERE, 'laundromat-v3-hook-drag-1x.png'), indexedPng(pair, 1));
gray(strip, 4, 'laundromat-v3-hook-drag-gray-4x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
