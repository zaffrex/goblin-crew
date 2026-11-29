// 빨래방 v2 N9 미리보기·검사 (#1031·#1067, laundromat-v2.md 7-1·9-2절). 원본: art/scenes/laundromat.gap-towel.mjs `gapBundle`
// 실행: node docs/design/screens/laundromat-v2-drag-preview.mjs
// 출력(같은 폴더):
//   laundromat-v2-drag-4x.png       틈 둘레 80×44, 클리어 박자 순서(cover 덮음 → N9 0 뭉침 → 1 셔터 끝 넘음 → 2 가게 바닥 출렁 → 3 멈춤 반짝) 4배
//   laundromat-v2-drag-1x.png       진짜 배경 + 잠긴 셔터 위 N9 3번(멈춤) 1배 한 장(글·표시 없음)
//   laundromat-v2-drag-gray-4x.png  4배 다섯 모습의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 네 칸 모두 셔터 판 뒤(판 아래 끝보다 위) 픽셀을 안 그린다(외곽선 포함)
//   - 열쇠 금색은 x 88~117 안(쭉이가 gap 왼쪽 발 x 63·오른쪽 발 x 137에 서도 서 있기 몸 ±15와 안 겹침)
//   - 0번: 열쇠가 아직 틈 안(금색 전부 y < 244), 1번: 셔터 아래 끝 줄을 걸침, 2·3번: 금색 전부 가게 바닥(y ≥ 244)
//   - 2·3번: 금색 고리·몸 픽셀이 다 보인다(뭉치가 가리는 건 나무 패 왼쪽뿐), 나무 패도 1/3 이상 보인다("수건 끝에 매달린 그 패")
//   - 1·2번 출렁: 고리·몸이 패보다 위/아래로 1px 어긋난다(대롱), 3번은 0
//   - 3번: 반짝 별(yelL·white)이 고리 위에 있다
//   - 명도: 젖은 수건 teal vs 가게 바닥 woodL ≥ 30

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { shutter, SHUTTER } from '../../../art/scenes/laundromat.shutter.mjs';
import { keyTag, KEY_ON_STREET } from '../../../art/scenes/laundromat.objects.mjs';
import { gapTowel, gapVisible, GAP_TOWEL_POSE, gapBundle, GAP_BUNDLE_POSE } from '../../../art/scenes/laundromat.gap-towel.mjs';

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

// 진짜 배경 + 잠긴 셔터. 시트에서 gap 물건 anim은 멈춘 모습(길바닥 열쇠) 대신 그려지므로, 칸 그림에는 길바닥 열쇠를 안 깐다.
const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));
const base = new Image(bg.w, bg.h);
base.blit(bg, 0, 0);
shutter(base, 'locked');
const shot = (draw) => { const s = new Image(base.w, base.h); s.blit(base, 0, 0); draw(s); return s; };
const cover = shot((s) => { keyTag(s, KEY_ON_STREET.x, KEY_ON_STREET.y); gapTowel(s, GAP_TOWEL_POSE.cover); });
const layer = (draw) => { const t = new Image(base.w, base.h); draw(t); return t; };
const frames = GAP_BUNDLE_POSE.map((p) => ({ p, img: shot((s) => gapBundle(s, p)), only: layer((t) => gapBundle(t, p)) }));

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const dY = (a, b) => Math.abs(Y[a] - Y[b]);
const GOLD = new Set([C.yelL, C.yel, C.yelD]);
const WOOD = new Set([C.tan, C.woodL, C.wood]);
const pixels = (img) => { const o = []; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) o.push([x, y, img.get(x, y)]); return o; };
/** 그 자리 열쇠만(뭉치·잘림 없이) 그린 픽셀. 출렁 bob을 같이 옮긴다. */
const keyAlone = ({ x, y, bob = 0 }) => {
  const k = layer((t) => keyTag(t, x, y));
  return pixels(k).map(([px, py, c]) => [px, px - x >= 10 ? py + bob : py, c]);
};

frames.forEach(({ p, img, only }, i) => {
  const drawn = pixels(only);
  const hidden = drawn.filter(([x, y]) => !gapVisible(x, y));
  const onScreen = pixels(layer((t) => gapBundle(t, p))).length;
  check(onScreen > 0 && hidden.length === 0, `${i}번: 그린 ${onScreen}px 중 셔터 판 뒤 ${hidden.length}개(0)`);
  const gold = drawn.filter(([, , c]) => GOLD.has(c) && !(p.glint && c === C.yelL));
  const gx = gold.map(([x]) => x);
  check(Math.min(...gx) >= 88 && Math.max(...gx) <= 117, `${i}번: 열쇠 금색 x ${Math.min(...gx)}~${Math.max(...gx)} ⊂ 88~117 (쭉이 몸과 안 겹침)`);
  const gy = gold.map(([, y]) => y);
  if (i === 0) check(Math.max(...gy) < BOTTOM, `0번: 금색 아래 끝 y ${Math.max(...gy)} < ${BOTTOM} (아직 틈 안)`);
  if (i === 1) check(Math.min(...gy) < BOTTOM && Math.max(...gy) >= BOTTOM, `1번: 금색 y ${Math.min(...gy)}~${Math.max(...gy)}가 셔터 아래 끝 ${BOTTOM}을 걸침`);
  if (i >= 2) {
    check(Math.min(...gy) >= BOTTOM, `${i}번: 금색 위 끝 y ${Math.min(...gy)} ≥ ${BOTTOM} (가게 바닥)`);
    const key = keyAlone(p);
    const kg = key.filter(([, , c]) => GOLD.has(c)), kw = key.filter(([, , c]) => WOOD.has(c));
    const seen = (px) => px.filter(([x, y, c]) => img.get(x, y) === c).length;
    check(seen(kg) === kg.length, `${i}번: 고리·몸 금색 ${seen(kg)}/${kg.length}px 다 보임`);
    check(seen(kw) * 3 >= kw.length, `${i}번: 나무 패 ${seen(kw)}/${kw.length}px 보임 ≥ 1/3 (수건 끝에 매달린 그 패)`);
  }
  if (i === 1 || i === 2) check(p.bob !== 0, `${i}번: 고리 출렁 ${p.bob}px ≠ 0 (대롱)`);
  if (i === 3) {
    check(!p.bob, `3번: 출렁 0 (멈춤)`);
    const star = drawn.filter(([x, y, c]) => c === C.white && x >= p.x + 19 && x <= p.x + 21 && y >= p.y - 3 && y <= p.y - 1);
    check(star.length === 1, `3번: 고리 위 반짝 별 가운데 white ${star.length}px`);
  }
});
check(dY(C.teal, C.woodL) >= 30, `젖은 수건 teal(Y${Y[C.teal]}) vs 가게 바닥 woodL(Y${Y[C.woodL]}) 차 ${dY(C.teal, C.woodL)} ≥ 30`);
console.log(`새 칸: N9 1칸(뭉치 20×8). 열쇠는 O1 그림, 네 칸은 자리·출렁·반짝만 코드`);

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
const AREA = { x: 60, y: 214, w: 80, h: 44 }, SEP = 4;
const seq = [cover, ...frames.map((f) => f.img)];
const strip = new Image(AREA.w * seq.length + SEP * (seq.length - 1), AREA.h);
seq.forEach((img, i) => strip.blit(crop(img, AREA.x, AREA.y, AREA.w, AREA.h), i * (AREA.w + SEP), 0));
writeFileSync(join(HERE, 'laundromat-v2-drag-4x.png'), indexedPng(strip, 4));
writeFileSync(join(HERE, 'laundromat-v2-drag-1x.png'), indexedPng(frames[3].img, 1));
gray(strip, 4, 'laundromat-v2-drag-gray-4x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
