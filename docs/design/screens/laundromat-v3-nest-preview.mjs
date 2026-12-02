// 빨래방 v3 옷걸이로 엮은 둥지 + 병뚜껑 반짝이 미리보기·검사 (#1181, docs/design/screens/laundromat-v3-story.md 2-1절 R4', 7-1절)
// 원본: art/scenes/laundromat.nest-v3.mjs `nestV3`, `NEST_V3_LOOP`
// 실행: node docs/design/screens/laundromat-v3-nest-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-nest-4x.png       진짜 배경 자른 곳 4배: 둥지만(R1 뒤 빈 둥지) / 자는 까치 + 문 옷걸이 얹음(R1 전) / ギャッ 얹음(R1 순간) / 큰 별 칸
//   laundromat-v3-nest-loop-4x.png  대기 반복(별 반짝, NEST_V3_LOOP) 움직이는 4배
//   laundromat-v3-nest-1x.png       진짜 배경 한 화면 1배(자는 까치 + 문 옷걸이 얹음)
//   laundromat-v3-nest-gray-4x.png  4배의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 자리: 둥지 몸(갈고리 빼고)이 둥지 계획 196,41 29×12를 꽉 채우고, 아래 외곽선 줄 = 덕트 윗면 y 52(덕트에 얹힘)
//   - 엮음: 철사(lint·white) 픽셀이 잔가지 사이에 구간 3개 이상으로 끊겨 보이고 합 20px 이상. 갈고리는 둥지 위로 3px 넘게 솟음
//   - 재사용: 병뚜껑 = v2 `bottleCap` 실루엣(외곽선 포함 자리 같음) + `tone: 'red'` 색, 별 = `sparkStar`(새 손그림 0). 별 칸은 별 상자 밖 픽셀 변화 0
//   - 병뚜껑이 돌·동전으로 안 읽힘(PR #1222 리뷰): 은색(lint·lav) 픽셀 0, 빨강 면 ≥ 8px, 톱니 끝 white ≥ 4px
//   - 까치에 안 가림(그리는 순서 nest < magpie): 자는 까치 + 문 옷걸이, ギャッ 칸이 병뚜껑·별 픽셀을 가리는 수 0
//   - 피하는 것: 덕트 걸이 줄(x 236)·게시판·시계·목표 칸·HUD·배지 자리(+ 터치 여유 8)와 겹침 0. 둥지 오른쪽 끝과 걸린 옷걸이 갈고리(x 228) 사이 ≥ 3px
//   - 명도 차(결정 fac85337): 둥지 바깥 가장자리(외곽선) ↔ 뒤 ≥ 30 전부. 갈고리 획(심·ink 중 큰 쪽) ↔ 뒤 ≥ 30. 큰 별 픽셀 ↔ 별 없는 칸 같은 자리 ≥ 30이 80% 이상
//   - 반복: 한 바퀴 ≥ 2500ms(v2 둥지 반짝 1760ms보다 늦게, 설계 8절 6번)

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { fill } from '../../../art/lib/texture.mjs';
import { DUCT, BOARD, CLOCK } from '../../../art/scenes/laundromat.room.mjs';
import { bottleCap, sparkStar, CAP } from '../../../art/scenes/laundromat.objects.mjs';
import { HOOK_PIVOT } from '../../../art/scenes/laundromat.hanger.mjs';
import { magpieDozeHanger, DOZE_ON_NEST } from '../../../art/scenes/laundromat.magpie-doze-hanger.mjs';
import { magpieGya } from '../../../art/scenes/laundromat.magpie-gya.mjs';
import { nestV3, NEST_V3, NEST_CAP_AT, NEST_V3_SPARK, NEST_V3_LOOP } from '../../../art/scenes/laundromat.nest-v3.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
// 피할 상자 [x, y, w, h]. 출처는 laundromat-v3-doze-hanger-preview.mjs와 같다
const AVOID = {
  게시판: [BOARD.x, BOARD.y, BOARD.w, BOARD.h],
  시계: [CLOCK.cx - CLOCK.r, CLOCK.cy - CLOCK.r, 2 * CLOCK.r + 1, 2 * CLOCK.r + 1],
  '목표 칸': [4, 4, 114, 34],
  HUD: [300, 4, 176, 72],
  '배지 자리+여유': [272 - 8, 6 - 8, 26 + 16, 24 + 16],
};
const STRAP_X = 236;
const HOOKED_HOOK_LEFT = 228; // 걸린 옷걸이 갈고리 머리 왼쪽 끝(외곽선 포함, 결정 58832d3a)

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
const blank = () => new Image(bg.w, bg.h);
const each = (img, f) => { for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) f(x, y, img.get(x, y)); };

const bg = readIndexedPng(join(ROOT, 'public/scenes/laundromat-bg.png'));
const placed = (draw) => { const s = blank(); s.blit(bg, 0, 0); draw(s); return s; };
const only = (draw) => { const i = blank(); draw(i); return i; };
const nest = only((i) => nestV3(i));
const nestBig = only((i) => nestV3(i, { spark: 'big' }));
const capOnly = only((i) => bottleCap(i, NEST_CAP_AT.x, NEST_CAP_AT.y, { tone: 'red' }));
const capV2 = only((i) => bottleCap(i, NEST_CAP_AT.x, NEST_CAP_AT.y));
const starOnly = only((i) => sparkStar(i, NEST_V3_SPARK.x, NEST_V3_SPARK.y, 'big'));
const doze = only((i) => magpieDozeHanger(i));
const gya = only((i) => magpieGya(i, DOZE_ON_NEST.x, DOZE_ON_NEST.y));
const box = (img) => { let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1; each(img, (x, y, c) => { if (c === EMPTY) return; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }); return { x0, y0, x1, y1 }; };

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };

// 자리
const { x: nx, y: ny, w: nw, h: nh } = NEST_V3;
const bodyOnly = blank(); each(nest, (x, y, c) => { if (c !== EMPTY && y >= ny) bodyOnly.set(x, y, c); });
const b = box(bodyOnly), all = box(nest);
check(b.x0 === nx && b.x1 === nx + nw - 1 && b.y0 === ny && b.y1 === ny + nh - 1, `둥지 몸 상자 (${b.x0},${b.y0})~(${b.x1},${b.y1}) = 계획 (${nx},${ny})~(${nx + nw - 1},${ny + nh - 1})`);
check(b.y1 === DUCT.runY, `아래 외곽선 y ${b.y1} = 덕트 윗면 y ${DUCT.runY}(덕트에 얹힘)`);
let bottomInk = 0; for (let x = nx; x < nx + nw; x++) if (nest.get(x, DUCT.runY) === C.ink) bottomInk++;
console.log(`참고: 칸 상자 (${all.x0},${all.y0}) ${all.x1 - all.x0 + 1}×${all.y1 - all.y0 + 1}(갈고리 포함), 덕트 윗면에 닿은 외곽선 ${bottomInk}px`);

// 엮음
const wire = (c) => c === C.lint || c === C.white;
let wirePx = 0, segs = 0;
for (let y = ny + 1; y < ny + nh - 1; y++) {
  let run = false;
  for (let x = nx; x < nx + nw; x++) {
    const inCap = x >= NEST_CAP_AT.x - 1 && x <= NEST_CAP_AT.x + CAP.w && y >= NEST_CAP_AT.y - 1 && y <= NEST_CAP_AT.y + CAP.h;
    const w = !inCap && wire(nest.get(x, y));
    if (w) { wirePx++; if (!run) segs++; }
    run = w;
  }
}
check(segs >= 3 && wirePx >= 20, `철사: 병뚜껑 밖 구간 ${segs}개(≥ 3), ${wirePx}px(≥ 20)`);
check(ny - all.y0 >= 4, `갈고리가 둥지 위로 ${ny - all.y0}px 솟음(외곽선 포함, ≥ 4)`);

// 재사용
let capDiff = 0; each(capOnly, (x, y, c) => { if (c !== EMPTY && nest.get(x, y) !== c) capDiff++; });
check(capDiff === 0, `병뚜껑 픽셀 = bottleCap(tone red): 다른 픽셀 ${capDiff}`);
let shapeDiff = 0; each(capV2, (x, y, c) => { if ((c === EMPTY) !== (capOnly.get(x, y) === EMPTY)) shapeDiff++; });
check(shapeDiff === 0, `빨간 병뚜껑 실루엣 = v2 은색 bottleCap: 자리 다른 픽셀 ${shapeDiff}`);
{
  let silver = 0, red = 0, tips = 0;
  each(capOnly, (x, y, c) => {
    if (c === C.lint || c === C.lav) silver++;
    if (c === C.redL || c === C.red) red++;
    if (c === C.white && [[0, -1], [-1, 0]].some(([dx, dy]) => capOnly.get(x + dx, y + dy) === C.ink)) tips++;
  });
  check(silver === 0 && red >= 8 && tips >= 4, `병뚜껑 색: 은색 ${silver}px(0), 빨강 면 ${red}px(≥ 8), 바깥에 닿은 톱니 white ${tips}px(≥ 4)`);
}
let starDiff = 0, outside = 0;
each(nestBig, (x, y, c) => {
  const s = starOnly.get(x, y);
  if (s !== EMPTY) { if (c !== s) starDiff++; } else if (c !== nest.get(x, y)) outside++;
});
check(starDiff === 0 && outside === 0, `큰 별 칸 = 멈춘 칸 + sparkStar: 별 다른 픽셀 ${starDiff}, 별 밖 바뀐 픽셀 ${outside}`);

// 까치에 안 가림
for (const [name, bird] of [['자는 까치 + 문 옷걸이', doze], ['ギャッ', gya]]) {
  let capHit = 0, starHit = 0;
  each(capOnly, (x, y, c) => { if (c !== EMPTY && bird.get(x, y) !== EMPTY) capHit++; });
  each(starOnly, (x, y, c) => { if (c !== EMPTY && bird.get(x, y) !== EMPTY) starHit++; });
  check(capHit === 0 && starHit === 0, `${name} 칸에 가린 병뚜껑 ${capHit}px · 큰 별 ${starHit}px`);
}

// 피하는 것
for (const [name, f] of [['멈춘 칸', nest], ['큰 별 칸', nestBig]]) {
  const inRect = ([x, y, w, h]) => { let n = 0; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (f.get(i, j) !== EMPTY) n++; return n; };
  const hits = Object.entries(AVOID).filter(([, r]) => inRect(r) > 0).map(([k, r]) => `${k} ${inRect(r)}px`);
  let strap = 0; for (let y = 0; y < DUCT.runY; y++) if (f.get(STRAP_X, y) !== EMPTY) strap++;
  check(hits.length === 0 && strap === 0, `${name}: 겹침 ${hits.length ? hits.join('·') : '0'}, 걸이 줄 x ${STRAP_X} 픽셀 ${strap}`);
}
check(HOOKED_HOOK_LEFT - all.x1 - 1 >= 3, `둥지 오른쪽 끝 x ${all.x1} ↔ 걸린 옷걸이 갈고리 x ${HOOKED_HOOK_LEFT}: 빈 ${HOOKED_HOOK_LEFT - all.x1 - 1}px(≥ 3, 갈고리 목 x ${HOOK_PIVOT.x})`);

// 명도 차
{
  let edge = 0, bad = 0, worst = 999;
  each(nest, (x, y, c) => {
    if (c === EMPTY) return;
    const out = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => nest.get(x + dx, y + dy) === EMPTY);
    if (!out.length) return;
    edge++;
    const d = Math.max(...out.map(([dx, dy]) => Math.abs(Y[c] - Y[bg.get(x + dx, y + dy)])));
    worst = Math.min(worst, d);
    if (d < 30) bad++;
  });
  check(bad === 0, `둥지 바깥 가장자리 ${edge}px 중 뒤와 30 미만 ${bad}px (가장 작은 차 ${worst})`);
}
{
  let n = 0, bad = 0;
  for (let y = all.y0; y < ny; y++) for (let x = all.x0; x <= all.x1; x++) {
    const c = nest.get(x, y);
    if (c === EMPTY || c === C.ink) continue;
    n++;
    const bk = bg.get(x, y);
    if (Math.max(Math.abs(Y[c] - Y[bk]), Math.abs(Y[C.ink] - Y[bk])) < 30) bad++;
  }
  check(n > 0 && bad === 0, `갈고리 심 ${n}px 중 획(심·ink)이 뒤와 30 미만 ${bad}px`);
}
{
  const base = placed((i) => nestV3(i));
  let n = 0, ok = 0;
  each(starOnly, (x, y, c) => { if (c === EMPTY) return; n++; if (Math.abs(Y[c] - Y[base.get(x, y)]) >= 30) ok++; });
  check(ok / n >= 0.8, `큰 별 ${n}px 중 밑 그림과 30 이상 ${ok}px (${Math.round((100 * ok) / n)}% ≥ 80%)`);
}

// 반복
const cycle = NEST_V3_LOOP.ms.reduce((a, v) => a + v, 0);
check(NEST_V3_LOOP.ms.length === NEST_V3_LOOP.frames.length && cycle >= 2500, `대기 반복 ${NEST_V3_LOOP.ms.join('·')} = ${cycle}ms(≥ 2500)`);

// ── 출력
const CX = 186, CY = 12, CW = 84, CH = 80;
const cells = [
  crop(placed((i) => nestV3(i)), CX, CY, CW, CH),
  crop(placed((i) => { nestV3(i); magpieDozeHanger(i); }), CX, CY, CW, CH),
  crop(placed((i) => { nestV3(i); magpieGya(i, DOZE_ON_NEST.x, DOZE_ON_NEST.y); }), CX, CY, CW, CH),
  crop(placed((i) => { nestV3(i, { spark: 'big' }); magpieDozeHanger(i); }), CX, CY, CW, CH),
];
const GAP = 4;
const sheet = new Image(cells.length * (CW + GAP) - GAP, CH);
fill(sheet, 0, 0, sheet.w, sheet.h, C.ink);
cells.forEach((c, i) => sheet.blit(c, i * (CW + GAP), 0));
const loop = NEST_V3_LOOP.frames.map((f, i) => ({ img: crop(placed((im) => { f(im); magpieDozeHanger(im); }), CX, CY, CW, CH), ms: NEST_V3_LOOP.ms[i] }));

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
writeFileSync(join(HERE, 'laundromat-v3-nest-4x.png'), indexedPng(sheet, 4));
writeFileSync(join(HERE, 'laundromat-v3-nest-loop-4x.png'), animatedPng(loop, 4));
writeFileSync(join(HERE, 'laundromat-v3-nest-1x.png'), indexedPng(placed((i) => { nestV3(i); magpieDozeHanger(i); }), 1));
gray(sheet, 4, 'laundromat-v3-nest-gray-4x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
