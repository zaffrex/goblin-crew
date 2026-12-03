// 빨래방 v3 R4' 까치 낚아채기 1칸 미리보기·검사 (#1181, laundromat-v3-story.md 7-1·7-2절). 원본: art/scenes/laundromat.magpie-snatch.mjs
// 실행: node docs/design/screens/laundromat-v3-snatch-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-snatch-4x.png       선반~벽 둘레 92×100, 딴청 → 뒤집은 내려다보기 → 채 가는 틱(갈고리 열쇠와 한 틱 겹침)
//                                     → 쓰러짐 뒤 붙든 칸 → 돌아가는 가운데 자리 → 바구니에 앉음, 4배
//   laundromat-v3-snatch-1x.png       진짜 배경 + 잠긴 셔터 + 벽에 기댄 옷걸이 위에 snatch 네 자리를 겹친 것 / fly_basket 네 자리를 겹친 것(1배)
//   laundromat-v3-snatch-gray-4x.png  4배의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 날며 문 칸: 부리 끝 ink 바로 밑이 고리 윗테 금색(물었다), 금색 픽셀 수 = 바구니 열쇠 문 칸(같은 열쇠)
//   - 채 가는 자리: 부리 열쇠 고리 가운데가 벽에 기댄 고리 가운데에서 4px 안
//   - 날기 일곱 자리 모두 화면 안, 셔터 판(x ≤ 152) 앞을 안 지남
//   - 명도: 붙든 채 가는 칸의 부리 열쇠 금색 vs 배경 가장 작은 차 ≥ 30, 날기 자리마다 까치 픽셀 50% 이상이 배경과 30 이상 차
//   - 뒤집은 내려다보기의 부리 끝이 상자 가운데보다 왼쪽(열쇠 쪽)
//   - fly_basket 끝 칸 = 멈춘 모습 sitShelfKey와 픽셀까지 같음
//   - anim: snatch 끝 칸 16ms = 1틱 + hold, 날기 칸 각 ≤ 80ms

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { shutter } from '../../../art/scenes/laundromat.shutter.mjs';
import { magpieSitKey } from '../../../art/scenes/laundromat.objects.mjs';
import { leanHanger, leanFallen, LEAN_KEY } from '../../../art/scenes/laundromat.lean-hanger.mjs';
import {
  magpieFlyKey,
  magpieSitPose,
  SNATCH_ANIM,
  SNATCH_AT,
  SNATCH_PATH,
  BASKET_PATH,
  SHELF_SIT,
  FLY_KEY_AT,
  FLY_KEY_BOX,
} from '../../../art/scenes/laundromat.magpie-snatch.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const TICK = 1000 / 60;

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
    for (let x = 0; x < w; x++) {
      const i = raw[y * (w + 1) + 1 + x];
      img.c[y * w + x] = i >= 32 ? EMPTY : i;
    }
  }
  return img;
}
const crop = (img, x0, y0, w, h) => {
  const o = new Image(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.set(x, y, img.get(x0 + x, y0 + y));
  return o;
};

const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));
const base = new Image(bg.w, bg.h);
base.blit(bg, 0, 0);
shutter(base, 'locked');
/** 그리는 순서 hanger_used < magpie(art/scenes/laundromat.mjs 머리 주석) */
const shot = (hanger, magpie) => {
  const s = new Image(base.w, base.h);
  s.blit(base, 0, 0);
  hanger?.(s);
  magpie?.(s);
  return s;
};
const layer = (draw) => {
  const t = new Image(base.w, base.h);
  draw(t);
  return t;
};
const pixels = (img) => {
  const o = [];
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) o.push([x, y, img.get(x, y)]);
  return o;
};
const span = (px) => ({
  x0: Math.min(...px.map((p) => p[0])),
  x1: Math.max(...px.map((p) => p[0])),
  y0: Math.min(...px.map((p) => p[1])),
  y1: Math.max(...px.map((p) => p[1])),
});
const GOLD = new Set([C.yelL, C.yel, C.yelD]);
const problems = [];
const check = (ok, msg) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`);
  if (!ok) problems.push(msg);
};

// ── 날며 문 칸(오른쪽 봄, 판 0,0)
const tile = layer((t) => magpieFlyKey(t, 0, 0));
const tipX = FLY_KEY_AT.x + 3, tipY = FLY_KEY_AT.y - 1; // 부리 끝 (23,7)
check(
  tile.get(tipX, tipY) === C.ink && GOLD.has(tile.get(tipX - 1, tipY + 1)) && GOLD.has(tile.get(tipX - 2, tipY + 1)),
  `부리 끝 (${tipX},${tipY}) ink 바로 밑 고리 윗테 (${tipX - 2}~${tipX - 1},${tipY + 1}) 금색 = 물었다`,
);
const ts = span(pixels(tile));
check(ts.x1 < FLY_KEY_BOX.w && ts.y1 < FLY_KEY_BOX.h, `칸 그린 범위 ${ts.x1 + 1}×${ts.y1 + 1} ⊂ 판 ${FLY_KEY_BOX.w}×${FLY_KEY_BOX.h}`);
const goldOf = (img) => pixels(img).filter(([, , c]) => GOLD.has(c));
const sitKeyLayer = layer((t) => magpieSitKey(t, SHELF_SIT));
check(goldOf(tile).length === goldOf(sitKeyLayer).length, `금색 ${goldOf(tile).length}px = 바구니 열쇠 문 칸 ${goldOf(sitKeyLayer).length}px (같은 열쇠)`);

// ── 채 가는 자리
const snatchLayer = layer((t) => magpieFlyKey(t, SNATCH_AT.x, SNATCH_AT.y, { flip: true }));
const sg = span(goldOf(snatchLayer).filter(([, y]) => y <= SNATCH_AT.y + FLY_KEY_AT.y + 4)); // 고리 5줄
const leanRing = { x: LEAN_KEY.x + 3.5, y: LEAN_KEY.y + 3.5 };
const d = Math.hypot((sg.x0 + sg.x1) / 2 - leanRing.x, (sg.y0 + sg.y1) / 2 - leanRing.y);
check(d <= 4, `부리 고리 가운데 (${(sg.x0 + sg.x1) / 2},${(sg.y0 + sg.y1) / 2}) ↔ 기댄 고리 가운데 (${leanRing.x},${leanRing.y}) ${d.toFixed(1)}px ≤ 4`);

// ── 날기 자리 전부
const snatchFrames = SNATCH_ANIM.snatch.frames.map((f) => layer(f));
const basketFrames = SNATCH_ANIM.fly_basket.frames.map((f) => layer(f));
const flyFrames = [...snatchFrames, ...basketFrames.slice(0, -1)];
const spans = flyFrames.map((f) => span(pixels(f)));
check(
  spans.every((s) => s.x0 >= 0 && s.x1 < base.w && s.y0 >= 0 && s.y1 < base.h),
  `날기 ${spans.length}자리 화면 안 (${spans.map((s) => `${s.x0}~${s.x1}×${s.y0}~${s.y1}`).join(' / ')})`,
);
check(Math.min(...spans.map((s) => s.x0)) > 152, `가장 왼쪽 x ${Math.min(...spans.map((s) => s.x0))} > 152 (셔터 판 앞 안 지남)`);

// ── 명도
const goldLow = (f) => Math.min(...goldOf(f).map(([x, y, c]) => Math.abs(Y[c] - Y[base.get(x, y)])));
check(goldLow(snatchLayer) >= 30, `붙든 채 가는 칸: 부리 열쇠 금색 vs 그 자리 배경 가장 작은 차 ${goldLow(snatchLayer)} ≥ 30`);
console.log(`참고: 돌아가는 날기 자리(70ms씩) 금색 가장 작은 차 ${basketFrames.slice(0, -1).map(goldLow).join('·')} — 외곽선 ink가 가름`);
const readable = flyFrames.map((f) => {
  const px = pixels(f);
  return px.filter(([x, y, c]) => Math.abs(Y[c] - Y[base.get(x, y)]) >= 30).length / px.length;
});
check(Math.min(...readable) >= 0.5, `날기 자리마다 배경과 30 이상 차인 픽셀 비율 ${readable.map((r) => Math.round(r * 100) + '%').join('·')} ≥ 50%`);
const inkOnPlum = flyFrames.flatMap((f) => pixels(f).filter(([x, y, c]) => c === C.ink && base.get(x, y) === C.plum)).length;
console.log(`참고: plum 앞 ink(차 29) 픽셀 전체 ${inkOnPlum} — 까치 실루엣은 흰 배·흰 칼깃·청록 깃이 받친다`);

// ── 뒤집은 내려다보기
const peekL = pixels(layer((t) => magpieSitPose(t, 'peek', { ...SHELF_SIT, flip: true })));
const beakTip = peekL.filter(([, , c]) => c === C.lav).sort((a, b) => b[1] - a[1])[0];
check(beakTip && beakTip[0] < SHELF_SIT.x + 10, `뒤집은 내려다보기 부리 끝 x ${beakTip?.[0]} < 상자 가운데 ${SHELF_SIT.x + 10} (왼쪽 아래 = 열쇠 쪽)`);

// ── 끝 칸 이어짐
const endFrame = basketFrames.at(-1);
const same = endFrame.c.every((v, i) => v === sitKeyLayer.c[i]);
check(same, 'fly_basket 끝 칸 = 멈춘 모습 sitShelfKey (픽셀 같음)');

// ── anim 시간
const sum = (a) => a.reduce((s, v) => s + v, 0);
const ticks = (ms) => Math.ceil(ms / TICK - 1e-9);
const sn = SNATCH_ANIM.snatch;
check(sn.hold && sn.ms.at(-1) === 16 && ticks(sn.ms.at(-1)) === 1, `snatch 끝 칸 ${sn.ms.at(-1)}ms = ${ticks(sn.ms.at(-1))}틱 + hold`);
check([...sn.ms.slice(0, -1), ...SNATCH_ANIM.fly_basket.ms.slice(0, -1)].every((m) => m <= 80), '날기 칸 각 ≤ 80ms');
console.log(
  `시간: peek ${sum(SNATCH_ANIM.peek.ms)}ms · snatch ${sum(sn.ms)}ms(${ticks(sum(sn.ms))}틱) · fly_basket ${sum(SNATCH_ANIM.fly_basket.ms)}ms. 최종은 v3 anim 시트 PR replay(Theo)`,
);
console.log("새 칸: 날며 열쇠를 문 까치 1칸(MAGPIE_FLY.up + BEAK_KEY 합성, 손그림 0px). 뒤집기·날기 자리·내려다보기·앉음은 0칸. v3 15칸 끝");

// ── 출력
const gray = (img, S, file) => {
  const w = img.w * S, h = img.h * S;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = img.get(Math.floor(x / S), Math.floor(y / S));
      raw[y * (w + 1) + 1 + x] = c === EMPTY ? 0 : Y[c];
    }
  const crcT = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
  });
  const crc = (b) => {
    let c = -1;
    for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (t, dd) => {
    const l = Buffer.alloc(4);
    l.writeUInt32BE(dd.length);
    const td = Buffer.concat([Buffer.from(t), dd]);
    const k = Buffer.alloc(4);
    k.writeUInt32BE(crc(td));
    return Buffer.concat([l, td, k]);
  };
  const ih = Buffer.alloc(13);
  ih.writeUInt32BE(w, 0);
  ih.writeUInt32BE(h, 4);
  ih[8] = 8;
  writeFileSync(
    join(HERE, file),
    Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]),
  );
};
const leanRest = (s) => leanHanger(s);
const AREA = { x: 170, y: 128, w: 92, h: 100 }, SEP = 4;
const seq = [
  shot(leanRest, SNATCH_ANIM.peek.frames[0]),
  shot(leanRest, SNATCH_ANIM.peek.frames[1]),
  shot(leanRest, SNATCH_ANIM.snatch.frames.at(-1)), // 채 가는 틱: lean_glint 끝 칸(열쇠 걸림)과 한 틱 겹침
  shot(leanFallen, SNATCH_ANIM.snatch.frames.at(-1)), // lean_fall 뒤: 붙든 칸
  shot(leanFallen, SNATCH_ANIM.fly_basket.frames[1]),
  shot(leanFallen, SNATCH_ANIM.fly_basket.frames.at(-1)),
];
const strip = new Image(AREA.w * seq.length + SEP * (seq.length - 1), AREA.h);
seq.forEach((img, i) => strip.blit(crop(img, AREA.x, AREA.y, AREA.w, AREA.h), i * (AREA.w + SEP), 0));
writeFileSync(join(HERE, 'laundromat-v3-snatch-4x.png'), indexedPng(strip, 4));
gray(strip, 4, 'laundromat-v3-snatch-gray-4x.png');

const ONE = { x: 140, y: 120, w: 140, h: 130 };
const onionIn = shot(leanRest, (s) => { magpieSitPose(s, 'smug', SHELF_SIT); SNATCH_ANIM.snatch.frames.forEach((f) => f(s)); });
const onionOut = shot(leanFallen, (s) => SNATCH_ANIM.fly_basket.frames.forEach((f) => f(s)));
const pair = new Image(ONE.w * 2 + SEP, ONE.h);
[onionIn, onionOut].forEach((img, i) => pair.blit(crop(img, ONE.x, ONE.y, ONE.w, ONE.h), i * (ONE.w + SEP), 0));
writeFileSync(join(HERE, 'laundromat-v3-snatch-1x.png'), indexedPng(pair, 1));
void SNATCH_PATH; void BASKET_PATH;
if (problems.length) {
  console.error(`${problems.length}개 검사 실패`);
  process.exit(1);
}
