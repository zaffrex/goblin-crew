// 화면 2 `park_fountain` v2 빵 봉지 칸 미리보기·검사 (#802, 설계 park_fountain-v2.md 6절 N1~N4·N6). 원본: art/scenes/park_fountain.bag.mjs
// 완성 배경(public/scenes/park_fountain-bg.png) 위 벤치 둘레를 잘라 칸마다 4배로 늘어놓는다. 캐릭터는 안 그린다(자리 숫자로만 본다).
// 실행: node docs/design/screens/park_fountain-bag-preview.mjs
// 출력(같은 폴더): park_fountain-bag-4x.png  순서: N1 등받이 | N2 떨어지는 중 | N3 바닥 | N4 터짐 | N6 부스러기(바닥) | N4 + N5 パン！ 시작 | 끝
// 검사(어기면 종료 코드 1): 설계 G4 자리(N1 x 388~400·등받이에 걸침, N3 아래 끝 ≥ 201), 신문·ズッシー 머리·プピ 머리와 띄움,
//   봉지 주색 tan과 뒤 배경(울타리·벤치·흙)의 명도 차 ≥ 30, 신문 색(white·lint·cotton)과 주색이 다름, N2가 N1과 N3 사이,
//   N6가 carry 상한(20×20) 안, `パン！` 고정 점이 N3 위 끝 가운데.

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import {
  BAG, BAG_BENCH_AT, BAG_FLOOR_AT, BAG_FALL_AT, BAG_BURST, CRUMBS, PAN_TEXT_SPOT,
  bagOnBench, bagOnFloor, bagFalling, bagBurst, crumbsOnFloor,
} from '../../../art/scenes/park_fountain.bag.mjs';
import { CARRY_MAX } from '../../../art/scene-build.mjs';
import { buildFxText } from '../../../art/ui/fx-text-build.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));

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
const layer = (draw) => { const s = new Image(480, 270); draw(s); return s; };
const bboxOf = (img) => { let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, x1, y1 }; };
/** 외곽선(ink)·흰 살·lint 줄을 빼고 몸 픽셀만 */
const bodyOf = (img, skip = [C.ink]) => layer((s) => { for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const c = img.get(x, y); if (c !== EMPTY && !skip.includes(c)) s.set(x, y, c); } });

const bg = readIndexedPng(join(ROOT, 'public/scenes/park_fountain-bg.png'));
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };

// ── N1 등받이
const n1 = layer(bagOnBench);
const b1 = bboxOf(n1);
check(b1.x >= 388 && b1.x1 <= 400 && b1.w === BAG.w && b1.h === BAG.h, `N1 상자 x ${b1.x}~${b1.x1} (설계 388~400), ${b1.w}×${b1.h} = ${BAG.w}×${BAG.h}`);
check(b1.y1 >= 176 && b1.y1 <= 178, `N1 아래 끝 y ${b1.y1}가 등받이 윗판(176~177)에 걸침`);
// 벤치 신문(380,181 5×3)·ズッシー 머리(x 357~387, 위 끝 y 약 183)·プピ 머리(x 401~432, 위 끝 y 약 196) — 설계 1-2절 기준 숫자
check(b1.x - 384 >= 3, `신문 오른쪽 끝 384와 N1 가로 ${b1.x - 384}px ≥ 3 (설계 "약 4px")`);
check(b1.x - 387 >= 1, `ズッシー 머리 오른쪽 끝 387과 가로 ${b1.x - 387}px ≥ 1 (머리에 얹힌 봉지로 안 읽힘)`);
check(196 - b1.y1 >= 18, `プピ 머리 위 끝 196과 세로 ${196 - b1.y1}px ≥ 18 (설계 "약 20")`);

// ── 색: 주색 tan과 뒤 배경 명도 차
const behind = (img) => {
  const vals = new Map();
  for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
    if (img.get(x, y) === EMPTY) continue;
    for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
      if (img.get(x + dx, y + dy) !== EMPTY) continue;
      const c = bg.get(x + dx, y + dy);
      if (c !== EMPTY) vals.set(c, (vals.get(c) ?? 0) + 1);
    }
  }
  return vals;
};
for (const [name, img] of [['N1', n1], ['N3', layer(bagOnFloor)]]) {
  const v = behind(img);
  const worst = [...v.keys()].map((c) => [c, Math.abs(Y[c] - Y[C.tan])]).sort((a, b) => a[1] - b[1]);
  const share = (c) => (v.get(c) / [...v.values()].reduce((a, b) => a + b, 0));
  // 30 미만인 뒤 색이 바깥 둘레의 15% 넘게 차지하면 실패(외곽선 ink가 갈라 주지만, 넓게 붙으면 실루엣이 묻힌다)
  const close = worst.filter(([, d]) => d < 30);
  const closeShare = close.reduce((a, [c]) => a + share(c), 0);
  check(closeShare <= 0.15, `${name} 둘레 뒤 배경 중 tan(Y${Y[C.tan]})과 명도 차 30 미만인 색 ${(closeShare * 100).toFixed(0)}% ≤ 15% (가장 가까운 ${worst[0] ? `${worst[0][0]}번 차 ${worst[0][1]}` : '-'})`);
}
check(![C.white, C.lint, C.cotton].includes(C.tan), '봉지 주색 tan이 신문 색(white·lint·cotton)과 다름');

// ── N3 바닥
const n3 = layer(bagOnFloor);
const b3 = bboxOf(bodyOf(n3, []));
const b3o = bboxOf(layer((s) => { const t = layer(bagOnFloor); for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) if (t.get(x, y) !== EMPTY && t.get(x, y) !== C.wood || (t.get(x, y) === C.wood && y < BAG_FLOOR_AT[1] + BAG.h)) s.set(x, y, t.get(x, y)); }));
check(b3o.y1 >= 201, `N3 상자 아래 끝 y ${b3o.y1} ≥ 201 (설계 G4, 비켜 서기가 봉지를 피함)`);
check(b3o.x === b1.x, `N3 x ${b3o.x} = N1 x ${b1.x} (그대로 떨어짐)`);
check(b3.y1 === b3o.y1 + 1, `N3 발밑 그늘 1줄 y ${b3.y1}(효과, 외곽선 밖)`);

// ── N2 떨어지는 중
const b2 = bboxOf(layer(bagFalling));
const b2body = bboxOf(bodyOf(layer(bagFalling), [C.ink, C.lint]));
check(b2body.y > b1.y && b2body.y < BAG_FLOOR_AT[1], `N2 몸 위 끝 ${b2body.y}가 N1(${b1.y})과 N3(${BAG_FLOOR_AT[1]}) 사이`);
check(b2.x >= 380 && b2.x1 <= 404, `N2 상자 x ${b2.x}~${b2.x1} 벤치 오른쪽 안(380~404)`);
check(BAG_FALL_AT[1] - BAG_BENCH_AT[1] <= 21 && BAG_FLOOR_AT[1] - BAG_FALL_AT[1] <= 21, `칸 사이 낙하 ${BAG_FALL_AT[1] - BAG_BENCH_AT[1]}·${BAG_FLOOR_AT[1] - BAG_FALL_AT[1]}px ≤ 21 (설계 G3 "21px/칸 안")`);

// ── N4 터짐
const b4 = bboxOf(layer(bagBurst));
const b4body = bboxOf(bodyOf(layer(bagBurst), [C.ink, C.white]));
check(b4body.y1 <= 201 && b4body.y1 >= 199, `N4 몸 아래 끝 ${b4body.y1} ≈ N3 아래 끝(201)`);
check(Math.abs((b4body.x + b4body.x1) / 2 - 394) <= 1, `N4 가운데 x ${(b4body.x + b4body.x1) / 2} ≈ 394 (N3 가운데)`);
check(b4.w <= BAG_BURST.w + 2 && b4.h <= BAG_BURST.h + 1, `N4 살 포함 ${b4.w}×${b4.h} ≤ ${BAG_BURST.w + 2}×${BAG_BURST.h + 1}`);
let crumbPx = 0; const t4 = layer(bagBurst); for (let i = 0; i < t4.c.length; i++) if (t4.c[i] === C.yel || t4.c[i] === C.yelL) crumbPx++;
check(crumbPx >= 4, `N4에서 빵 속살(yel·yelL) ${crumbPx}px ≥ 4 (터져서 빵이 처음 보임)`);

// ── N6 부스러기
const b6 = bboxOf(layer(crumbsOnFloor));
check(b6.w === CRUMBS.w && b6.h === CRUMBS.h && CRUMBS.w <= CARRY_MAX && CRUMBS.h <= CARRY_MAX, `N6 ${b6.w}×${b6.h} ≤ carry ${CARRY_MAX}×${CARRY_MAX}`);
// #802 K2 ②(12/13): 풀·흙 경계선(197~198) 아래 맨 흙으로 9px 앞. 아래 끝 210.
check(b6.y1 === 210 && b6.y >= 200, `N6 바닥 위 끝 ${b6.y} ≥ 200(경계선 아래) · 아래 끝 ${b6.y1} = 210`);
let paper = 0, bread = 0, soil = 0, crust = 0; const t6 = layer(crumbsOnFloor);
for (const c of t6.c) { if (c === C.tan || c === C.cotton) paper++; if (c === C.yel || c === C.yelL) bread++; if (c === C.woodL) soil++; if (c === C.wood) crust++; }
check(paper >= 2 && bread >= 8, `N6 종이 조각(tan·cotton) ${paper} ≥ 2 · 빵(yel·yelL) ${bread} ≥ 8`);
// #802 K2 ①(12/13): 흙길 바탕 woodL과 같은 색 0, 껍질 점 wood ≤ 4(노란 속살 사이만).
check(soil === 0 && crust <= 4, `N6 흙 바탕색 woodL ${soil} = 0 · 껍질 wood ${crust} ≤ 4`);

// ── パン！ 고정 점
check(PAN_TEXT_SPOT.x === b3o.x + BAG.w / 2 && PAN_TEXT_SPOT.y === BAG_FLOOR_AT[1], `パン！ 고정 점 (${PAN_TEXT_SPOT.x}, ${PAN_TEXT_SPOT.y}) = N3 위 끝 가운데`);

// ── N5 `パン！` 글자 칸(시트 원본 art/ui/fx-text.mjs `pan_text`)을 고정 점에 놓은 자리
// src/core/fxText.ts `fxTextAt`과 같은 셈: 칸 아래 끝 = at.y − TEXT_LIFT(4) − floor(t / 6), x = at.x − floor(w/2). 시작 칸(t 0)과 끝 칸(t 29)을 본다.
const TEXT_LIFT = 4, RISE_EVERY = 6, FX_LAST = 29;
const pan = buildFxText().items.find((it) => it.name === 'pan_text').img;
const panAt = (t) => ({ x: PAN_TEXT_SPOT.x - Math.floor(pan.w / 2), y: PAN_TEXT_SPOT.y - TEXT_LIFT - Math.floor(t / RISE_EVERY) - pan.h });
const p0 = panAt(0), pEnd = panAt(FX_LAST);
check(pan.h === 12, `パン！ 칸 ${pan.w}×${pan.h} (10px 글자 + 외곽선 2)`);
check(b4.y - (p0.y + pan.h) <= 12, `パン！ 시작 칸 아래 끝 ${p0.y + pan.h - 1}과 N4 살 위 끝 ${b4.y} 사이 ${b4.y - (p0.y + pan.h)}px ≤ 12 (터진 자리에서 뜬 소리로 읽힘)`);
check(p0.x <= b4body.x && p0.x + pan.w - 1 >= b4body.x1, `パン！ 가로 ${p0.x}~${p0.x + pan.w - 1}가 N4 몸 ${b4body.x}~${b4body.x1}을 덮음(소리 낸 물건 바로 위)`);
check(pEnd.y >= 150, `パン！ 끝 칸(t ${FX_LAST}) 위 끝 ${pEnd.y} ≥ 150 (미리보기 크롭 안)`);
const withPan = (t) => (s) => { bagBurst(s); const at = panAt(t); s.blit(pan, at.x, at.y); };

// ── 미리보기 PNG
const CROP = { x: 346, y: 150, w: 72, h: 56 };
const SCALE = 4, GAP = 2;
// 마지막 둘: N4 + パン！ 시작 칸(t 0) | 끝 칸(t 29)
const panels = [bagOnBench, bagFalling, bagOnFloor, bagBurst, crumbsOnFloor, withPan(0), withPan(FX_LAST)];
const out = new Image(panels.length * (CROP.w + GAP) - GAP, CROP.h, C.ink);
panels.forEach((draw, i) => {
  const s = new Image(480, 270); s.blit(bg, 0, 0); draw(s);
  for (let y = 0; y < CROP.h; y++) for (let x = 0; x < CROP.w; x++) out.set(i * (CROP.w + GAP) + x, y, s.get(CROP.x + x, CROP.y + y));
});
writeFileSync(join(HERE, 'park_fountain-bag-4x.png'), indexedPng(out, SCALE));
console.log(`wrote park_fountain-bag-4x.png (${out.w * SCALE}×${out.h * SCALE})`);

if (problems.length) { console.log(`\n${problems.length}건 실패`); process.exit(1); }
