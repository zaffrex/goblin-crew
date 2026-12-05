// 빨래방 v3 자는 까치 + 문 세모 옷걸이 합성 1칸 미리보기·검사 (#1181, laundromat-v3-story.md 2-1절 R1, 7-1·7-2절).
// 원본: art/scenes/laundromat.magpie-doze-hanger.mjs `magpieDozeHanger`
// 실행: node docs/design/screens/laundromat-v3-doze-hanger-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-doze-hanger-4x.png       진짜 배경 자른 곳 4배: ① 자는 까치 + 거꾸로 문 옷걸이 / ② 빠진 거꾸로 칸(+ ギャッ) / ③ 옆으로 누운 칸(+ ギャッ)
//                                           / 걸린 H5(R1 끝 멈춘 모습, + 바구니로 간 뒤라 둥지 빔). ①과 H5를 나란히 두면 위아래 뒤집힘이 보인다
//   laundromat-v3-doze-hanger-loop-4x.png  대기 반복(z 떠오름, DOZE_HANGER_LOOP_MS) 움직이는 4배
//   laundromat-v3-doze-hanger-1x.png       진짜 배경 한 화면 1배
//   laundromat-v3-doze-hanger-gray-4x.png  4배의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1). 새 R1(설계 laundromat-v3.md 14-3, 결정 ab81d66f)의 ①~⑦은 14-3 표 번호와 같다:
//   - 재사용: 까치 픽셀이 조는 까치 `magpieDoze`와 하나까지 같고, 옷걸이 모양(빈칸/찬칸)이 H5를 180° 돌린 것과 같다(까치 등 왼쪽 지운 칸 빼고, 새 손그림 0)
//   - ① 밑변이 부리 끝에 닿음(부리 끝 ink 바로 밑이 밑변 심, 0px)
//   - ② 갈고리 머리가 세모 아래 ③ 갈고리 머리가 덕트 윗면(y 52) 위에 없음 ⑦ 갈고리 머리 외곽선 ↔ 덕트 아랫면 사이 빈 줄 ≥ 4
//   - ④ 세모 몸통 심의 반 이상이 덕트 윗면 위 ⑤ 깃털 없음(철사 색·ink만) ⑥ 까치 등 왼쪽(x < 215, y ≤ 40)에 옷걸이 픽셀 0
//   - 둥지: 배 아래 끝이 둥지 윗줄 안(푹 앉음), 머리는 둥지 오른쪽 밖. 옷걸이는 둥지 병뚜껑·갈고리 쪽(x < 212) 픽셀 0(세모 왼쪽 변은 둥지 오른쪽 끝 앞을 지남, 숫자만 적음)
//   - 피하는 것(픽셀로 셈): 게시판·시계·목표 칸·HUD·배지 자리(+ 터치 여유 8)와 겹침 0, z가 형광등 관(y ≤ 15) 아래. 덕트 걸이 줄(x 236)은 세모 오른쪽 반이 앞을 지나서 숫자만 적음
//   - ③ 옆 칸(fall_hook 2칸): 둥지 상자 픽셀 0, 둥지 ギャッ 까치와 겹치는 픽셀 수를 적음(그리는 순서상 까치가 위)
//   - 명도 차(결정 fac85337): 옷걸이 심 픽셀마다 (심·ink 중 큰 쪽 ↔ 뒤) ≥ 30. z 픽셀(zLift 0~3) ↔ 뒤 ≥ 30. 까치 바깥 가장자리 ↔ 뒤 ≥ 30이 90% 이상

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { fill } from '../../../art/lib/texture.mjs';
import { DUCT, BOARD, CLOCK, CEIL_Y } from '../../../art/scenes/laundromat.room.mjs';
import { magpieDoze, MAGPIE_DOZE_AT } from '../../../art/scenes/laundromat.duct-towel.mjs';
import { hookedHanger, HOOKED_AT, HOOK_PIVOT } from '../../../art/scenes/laundromat.hanger.mjs';
import {
  magpieDozeHanger, heldHanger, DOZE_ON_NEST, DOZE_BEAK_TIP, HELD_PIVOT, HELD_CLIP, DOZE_Z_COLOR, DOZE_HANGER_LOOP_MS,
} from '../../../art/scenes/laundromat.magpie-doze-hanger.mjs';
import { SCENE } from '../../../art/scenes/laundromat.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));

// 피할 상자 [x, y, w, h]. 출처는 laundromat-v3-duct-hanger-preview.mjs와 같다(GOAL_ZONE·HELD_BADGE_ZONE + 터치 여유 8, HUD_BOX, BOARD·CLOCK)
const NEST = [196, 41, 29, 12]; // 둥지 몸 196~224 (결정 469011b2)
const AVOID = {
  게시판: [BOARD.x, BOARD.y, BOARD.w, BOARD.h],
  시계: [CLOCK.cx - CLOCK.r, CLOCK.cy - CLOCK.r, 2 * CLOCK.r + 1, 2 * CLOCK.r + 1],
  '목표 칸': [4, 4, 114, 34],
  HUD: [300, 4, 176, 72],
  '배지 자리+여유': [272 - 8, 6 - 8, 26 + 16, 24 + 16],
};
const STRAP_X = 236; // 덕트 가로 구간 걸이 줄, 천장 ~ 덕트 윗면
const LAMP_TUBE_BOTTOM = CEIL_Y + 3; // 형광등 관 아래 끝 y 15 (laundromat.room.mjs lamp)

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
const dozeArgs = (zLift = 0, z = true) => ({ dx: DOZE_ON_NEST.x - MAGPIE_DOZE_AT.x, dy: DOZE_ON_NEST.y - MAGPIE_DOZE_AT.y, zLift, z, zColor: DOZE_Z_COLOR });
const comp = (zLift = 0) => { const i = blank(); magpieDozeHanger(i, { zLift }); return i; };
const birdOnly = (zLift = 0, z = true) => { const i = blank(); magpieDoze(i, dozeArgs(zLift, z)); return i; };
const heldOnly = () => heldHanger(bg.w, bg.h);
const hookedOnly = () => { const i = blank(); hookedHanger(i, HOOKED_AT.x, HOOKED_AT.y, 0); return i; };
const placed = (draw) => { const s = blank(); s.blit(bg, 0, 0); draw(s); return s; };

// ── 검사
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };

const all = comp(0), bird = birdOnly(0), birdNoZ = birdOnly(0, false), held = heldOnly(), hooked = hookedOnly();
// 재사용 1: 까치 픽셀은 조는 까치 그대로(위에 찍으니 하나도 안 가려짐)
let birdDiff = 0; each(bird, (x, y, c) => { if (c !== EMPTY && all.get(x, y) !== c) birdDiff++; });
check(birdDiff === 0, `까치 픽셀이 조는 까치 magpieDoze와 같음: 다른 픽셀 ${birdDiff}`);
// 재사용 2: 옷걸이 모양 = H5를 축째 180° 돌린 것(점 대칭). 색은 화면 y로 정해서 덕트 앞 심만 white로 바뀔 수 있다
const clipped = (x, y) => x <= HELD_CLIP.xMax && y <= HELD_CLIP.yMax;
const fromH5 = (x, y) => hooked.get(HOOK_PIVOT.x - (x - HELD_PIVOT.x), HOOK_PIVOT.y - (y - HELD_PIVOT.y));
let shapeDiff = 0, recolor = 0, clipN = 0;
for (let y = 0; y < bg.h; y++) for (let x = 0; x < bg.w; x++) {
  const c = held.get(x, y), h5 = fromH5(x, y);
  if (clipped(x, y)) { if (h5 !== EMPTY) clipN++; continue; }
  if ((c === EMPTY) !== (h5 === EMPTY)) shapeDiff++;
  else if (c !== h5) recolor++;
}
check(shapeDiff === 0, `옷걸이 모양 = H5를 180° 돌림: 다른 칸 ${shapeDiff} (색만 바뀐 심 ${recolor}px, 까치 등 왼쪽에서 지운 칸 ${clipN}px)`);
// 합성에서 옷걸이가 보이는 픽셀(까치에 안 가려진)
let heldShown = 0, heldHidden = 0; each(held, (x, y, c) => { if (c === EMPTY) return; if (birdNoZ.get(x, y) !== EMPTY) heldHidden++; else heldShown++; });
console.log(`참고: 옷걸이 ${heldShown + heldHidden}px 중 까치에 가려진 ${heldHidden}px (세모 밑변 왼쪽 반이 까치 가슴·배 뒤로 들어감)`);

// 뼈대 자리(축 기준, laundromat.hanger.mjs HOOK_BONES와 같은 수): 180°라 꼭짓점·밑변이 축 위로 간다
const APEX_Y = HELD_PIVOT.y - 18, BASE_Y = HELD_PIVOT.y - 34;
const core = (img, x, y) => { const c = img.get(x, y); return c !== EMPTY && c !== C.ink; };
// ① 밑변 ↔ 부리 끝
const tip = DOZE_BEAK_TIP;
check(bird.get(tip.x, tip.y) === C.ink && all.get(tip.x, tip.y) === C.ink && bird.get(tip.x + 1, tip.y) === EMPTY,
  `부리 끝 (${tip.x},${tip.y})이 까치 상자 맨 오른쪽 ink`);
check(BASE_Y === tip.y + 1 && core(held, tip.x, tip.y + 1) && all.get(tip.x, tip.y + 1) === held.get(tip.x, tip.y + 1),
  `① 부리 끝 바로 밑 (${tip.x},${tip.y + 1})이 밑변 심(0px, 밑변 가운데 = 목 x ${HELD_PIVOT.x})`);
// ②③⑦ 갈고리 머리: 축 아래쪽(목 맨 끝 + 머리). 목 철사는 꼭짓점 밑 꼬인 목 아래에서 축까지, 머리는 축 둘레 ±4px
const ductBottom = DUCT.runY + DUCT.runH - 1;
let headTop = Infinity, headBottom = -1, headCoreTop = Infinity;
each(held, (x, y, c) => { if (c === EMPTY || y < HELD_PIVOT.y - 3) return; headTop = Math.min(headTop, y); headBottom = Math.max(headBottom, y); if (c !== C.ink) headCoreTop = Math.min(headCoreTop, y); });
check(headCoreTop > APEX_Y, `② 갈고리 머리(심 y ${headCoreTop}~)가 세모 꼭짓점(y ${APEX_Y}) 아래`);
check(headTop > DUCT.runY, `③ 갈고리 머리(외곽선 y ${headTop}~${headBottom})가 덕트 윗면 y ${DUCT.runY} 위에 없음`);
check(headTop - ductBottom - 1 >= 4, `⑦ 갈고리 머리 외곽선 ↔ 덕트 아랫면 y ${ductBottom} 사이 빈 줄 ${headTop - ductBottom - 1} ≥ 4 (덕트에 걸린 걸로 안 읽힘)`);
// ④ 세모 몸통(꼭짓점 위, 밑변까지) 심의 반 이상이 덕트 윗면 위
let tri = 0, triAbove = 0; each(held, (x, y, c) => { if (c === EMPTY || c === C.ink || y > APEX_Y || y < BASE_Y) return; tri++; if (y < DUCT.runY) triAbove++; });
check(triAbove * 2 > tri, `④ 세모 몸통 심 ${tri}px 중 덕트 윗면 위 ${triAbove}px (${Math.round((100 * triAbove) / tri)}% > 50%)`);
// ⑤ 깃털 없음
const WIRE_COLORS = new Set([C.white, C.lint, C.lav, C.ink]);
let foreign = 0; each(held, (x, y, c) => { if (c !== EMPTY && !WIRE_COLORS.has(c)) foreign++; });
check(foreign === 0, `⑤ 문 옷걸이에 철사 색·ink 밖 픽셀(깃털) ${foreign}`);
// ⑥ 까치 등 왼쪽
let back = 0; each(all, (x, y, c) => { if (c !== EMPTY && x < 215 && y <= 40 && birdNoZ.get(x, y) === EMPTY && bird.get(x, y) === EMPTY) back++; });
check(back === 0 && held.get(HELD_CLIP.xMax, HELD_CLIP.yMax) === EMPTY, `⑥ 까치 등 왼쪽(x < 215, y ≤ 40)에 옷걸이 픽셀 ${back}`);

// 둥지
const [nx, ny, nw, nh] = NEST;
let belly = -1; each(birdNoZ, (x, y, c) => { if (c !== EMPTY && x >= nx + 4 && x < nx + nw) belly = Math.max(belly, y); });
check(belly >= ny && belly <= ny + 3, `배 아래 끝 y ${belly}가 둥지 윗줄 ${ny}~${ny + 3} 안(푹 앉음)`);
let headOut = 0; each(birdNoZ, (x, y, c) => { if (c !== EMPTY && x >= nx + nw) headOut++; });
check(headOut >= 10, `머리가 둥지 오른쪽(x ≥ ${nx + nw}) 밖으로 나옴: 까치 픽셀 ${headOut} ≥ 10`);
let heldInNest = 0, heldNestLeft = 0;
each(held, (x, y, c) => { if (c === EMPTY || x < nx || x >= nx + nw || y < ny || y >= ny + nh) return; heldInNest++; if (x < 212) heldNestLeft++; });
check(heldNestLeft === 0, `옷걸이가 둥지 병뚜껑·갈고리 쪽(x < 212) 픽셀 ${heldNestLeft} (둥지 오른쪽 끝 앞을 지나는 왼쪽 변 ${heldInNest}px는 참고)`);

// 피하는 것
for (const zLift of [0, 1, 2, 3]) {
  const f = comp(zLift);
  const inRect = ([x, y, w, h]) => { let n = 0; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (f.get(i, j) !== EMPTY) n++; return n; };
  const hits = Object.entries(AVOID).filter(([, r]) => inRect(r) > 0).map(([k, r]) => `${k} ${inRect(r)}px`);
  let strap = 0; for (let y = 0; y < DUCT.runY; y++) if (f.get(STRAP_X, y) !== EMPTY) strap++;
  let top = Infinity; each(f, (x, y, c) => { if (c !== EMPTY) top = Math.min(top, y); });
  check(hits.length === 0 && top > LAMP_TUBE_BOTTOM,
    `zLift ${zLift}: 겹침 ${hits.length ? hits.join('·') : '0'}, 맨 윗줄 y ${top} > 형광등 관 ${LAMP_TUBE_BOTTOM} (참고: 걸이 줄 x ${STRAP_X} 앞 픽셀 ${strap})`);
}

// 명도 차
{
  const s = placed((i) => magpieDozeHanger(i));
  let n = 0, bad = 0, worst = 999;
  each(held, (x, y, c) => {
    const b = bg.get(x, y);
    if (c === EMPTY || c === C.ink || b === EMPTY || s.get(x, y) !== c) return;
    n++;
    const stroke = Math.max(Math.abs(Y[c] - Y[b]), Math.abs(Y[C.ink] - Y[b]));
    worst = Math.min(worst, stroke);
    if (stroke < 30) bad++;
  });
  check(bad === 0, `옷걸이 심 ${n}px 중 획(심·ink)이 뒤와 30 미만 ${bad}px (가장 작은 차 ${worst})`);
}
for (const zLift of [0, 1, 2, 3]) {
  const z = blank(); const a = birdOnly(zLift), b0 = birdOnly(zLift, false);
  each(a, (x, y, c) => { if (c !== EMPTY && b0.get(x, y) === EMPTY) z.set(x, y, c); });
  let n = 0, bad = 0, worst = 999;
  each(z, (x, y, c) => { if (c === EMPTY) return; n++; const d = Math.abs(Y[c] - Y[bg.get(x, y)]); worst = Math.min(worst, d); if (d < 30) bad++; });
  check(n > 0 && bad === 0, `z(zLift ${zLift}) ${n}px 중 뒤와 30 미만 ${bad}px (가장 작은 차 ${worst}, white였으면 벽 cotton과 ${Math.abs(Y[C.white] - Y[C.cotton])})`);
}
{
  let edge = 0, okEdge = 0;
  each(birdNoZ, (x, y, c) => {
    if (c === EMPTY) return;
    const out = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => birdNoZ.get(x + dx, y + dy) === EMPTY && held.get(x + dx, y + dy) === EMPTY);
    if (!out.length) return;
    edge++;
    if (out.some(([dx, dy]) => Math.abs(Y[c] - Y[bg.get(x + dx, y + dy)]) >= 30)) okEdge++;
  });
  check(okEdge / edge >= 0.9, `까치 바깥 가장자리 ${edge}px 중 뒤와 30 이상 ${okEdge}px (${Math.round((100 * okEdge) / edge)}% ≥ 90%)`);
}
// ③ 옆 칸(fall_hook 2칸): 둥지와 겹침 0, 둥지 ギャッ 까치(gya hold)와 겹치는 픽셀 수
const fallFrames = SCENE.anims['magpie.fall_hook'].frames;
const gyaNest = SCENE.anims['magpie.gya'].frames[0];
const nestDraw = SCENE.objects.nest.draw;
const only = (draw) => { const i = blank(); draw(i); return i; };
{
  const side = only(fallFrames[1]), gya = only(gyaNest), nest = only(nestDraw);
  let onNest = 0, onGya = 0, onStrap = 0;
  each(side, (x, y, c) => { if (c === EMPTY) return; if (nest.get(x, y) !== EMPTY) onNest++; if (gya.get(x, y) !== EMPTY) onGya++; if (x === STRAP_X && y < DUCT.runY) onStrap++; });
  check(onNest === 0, `③ 옆 칸이 둥지 그림 픽셀 ${onNest}개를 덮음 (참고: ギャッ 까치와 겹침 ${onGya}px, 걸이 줄 앞 ${onStrap}px)`);
}
console.log(`참고: 까치 상자 (${DOZE_ON_NEST.x},${DOZE_ON_NEST.y}) 20×18, 부리 끝 (${tip.x},${tip.y}), 거꾸로 문 옷걸이 축 (${HELD_PIVOT.x},${HELD_PIVOT.y}), 밑변 y ${BASE_Y} · 꼭짓점 y ${APEX_Y}`);

// ── 출력
const CX = 182, CY = 12, CW = 92, CH = 80;
const cells = [
  crop(placed((i) => { nestDraw(i); magpieDozeHanger(i); }), CX, CY, CW, CH),
  crop(placed((i) => { nestDraw(i); fallFrames[0](i); gyaNest(i); }), CX, CY, CW, CH),
  crop(placed((i) => { nestDraw(i); fallFrames[1](i); gyaNest(i); }), CX, CY, CW, CH),
  crop(placed((i) => { nestDraw(i); SCENE.objects.hanger.draw(i); }), CX, CY, CW, CH),
];
const GAP = 4;
const sheet = new Image(cells.length * (CW + GAP) - GAP, CH);
fill(sheet, 0, 0, sheet.w, sheet.h, C.ink);
cells.forEach((c, i) => sheet.blit(c, i * (CW + GAP), 0));
const loop = [0, 1, 2, 3].map((zLift, i) => ({ img: crop(placed((im) => { nestDraw(im); magpieDozeHanger(im, { zLift }); }), CX, CY, CW, CH), ms: DOZE_HANGER_LOOP_MS[i] }));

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
writeFileSync(join(HERE, 'laundromat-v3-doze-hanger-4x.png'), indexedPng(sheet, 4));
writeFileSync(join(HERE, 'laundromat-v3-doze-hanger-loop-4x.png'), animatedPng(loop, 4));
writeFileSync(join(HERE, 'laundromat-v3-doze-hanger-1x.png'), indexedPng(placed((i) => { nestDraw(i); magpieDozeHanger(i); }), 1));
gray(sheet, 4, 'laundromat-v3-doze-hanger-gray-4x.png');
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
