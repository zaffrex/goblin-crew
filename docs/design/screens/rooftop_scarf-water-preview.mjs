// 스테이지 4 `rooftop_scarf` 물 고리(관·공·대야) S4·S5 미리보기·검사 (#1584). 원본: art/scenes/rooftop_scarf.water.mjs
// 실행: node docs/design/screens/rooftop_scarf-water-preview.mjs
// 출력(같은 폴더):
//   rooftop_scarf-water-cells-6x.png   관 막힘 | S4 | 관 열림 / 빈 대야 | S5 | S5 + 뜬 공 | 둥둥 위 칸, 6배(외곽선 포함, 배경 없이)
//   rooftop_scarf-water-r2-4x.png      R2 연출 차례(APNG, 배경 위 관·대야 자리 잘라 4배): 막힘 → 떨림 → S4 → 공 떨어짐 2자리 → S5 + 공 → 둥둥
//   rooftop_scarf-water-before-after-1x.png  R1 전(대야 탱크 위·관 막힘) | R2 뒤(S5 + 공·관 열림) 1배, 위 컬러 / 아래 흑백. 12/16 종이 시험 크기 감
// 검사(어기면 종료 코드 1):
//   - 색: 관·공 ink·lav·lint·dusk·yel·yelL·pur(+공 반짝 white 1점, #1584 X3 → 묶음 3 ⑤ 솔기 ink 대신 pur 띠, 막힌 공 둘레 물 자국 teal·aqua, X5)
//   - 막힌 공 물 자국(X5): 2~3점, 점마다 관·공에 붙음(떨어지는 방울 0), 관 끝 테 바로 밑(y ≤ 관 끝 + 1), 뒤 배경과 명도 차 ≥ 30, 대야 ink·lint·white·lav·teal·tealM·tealD·tealL·aqua, 물줄기 teal·aqua·white
//   - S5 입구 물 aqua vs 빈 대야 입구 tealD 명도 차 ≥ 30 (빔 ↔ 참이 흑백에서 갈림)
//   - S5 그린 상자 = 빈 대야 그린 상자(몸은 같은 그림, 입구 색만 다름)
//   - S4: 공이 관 끝 테 아래로 빠짐(공 윗줄 ≥ 관 끝 + 3), 공과 관 끝 사이 세로줄이 물(teal·aqua)로 이어짐, 물줄기 색 vs 뒤 배경 명도 차 ≥ 30
//   - S4 vs 관 막힘 그린 상자 움직임 ≤ 21px (G3, 결정 7475f7ce)
//   - 대야 가운데 x = 관 x (±1, 곧게 떨어짐), 떨어진 대야 윗면이 관 끝 + 4 아래
//   - 뜬 공: 물 위로 보이는 공 픽셀 ≥ 12, 공 몸이 물(aqua)에 바로 붙은 곳 0(외곽선·white 잔물결이 갈라 줌), 둥둥은 1px 차이·그린 상자 움직임 ≤ 1
//   - 공은 빨강 계열 아님(빨강은 스카프 하나, #1589 Q9): 몸 yel·띠 pur 둘 다
//   - 대야(teal) vs 탱크 위·바닥 자리 뒤 배경 주색 차 ≥ 30, 관(lav) vs 뒤 배경 주색 차 ≥ 30

import { writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { W, H, TANK, bgDraw } from '../../../art/scenes/rooftop_scarf.mjs';
import {
  PIPE_X, PIPE_END, BASIN_TOP, BASIN_LANDED, BALL, S4_BALL_AT, FLOAT_DX,
  pipeStuck, pipeOpen, pipePop, basinEmpty, basinFull, BASIN_TOP_SHADOW,
} from '../../../art/scenes/rooftop_scarf.water.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const bg = new Image(W, H);
bgDraw(bg);

const box = (img) => {
  let x0 = img.w, y0 = img.h, x1 = -1, y1 = -1;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
};
const colors = (img) => new Set([...img.c].filter((v) => v !== EMPTY));
const mainBehind = (img, skip = new Set([C.ink])) => {
  const m = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = img.get(x, y);
    if (v === EMPTY || skip.has(v)) continue;
    const b = bg.get(x, y);
    m.set(b, (m.get(b) ?? 0) + 1);
  }
  return [...m].sort((p, q) => q[1] - p[1])[0][0];
};

const stuck = pipeStuck(W, H), open = pipeOpen(W, H), pop = pipePop(W, H);
const eTop = basinEmpty(W, H, BASIN_TOP), eLand = basinEmpty(W, H, BASIN_LANDED);
const full = basinFull(W, H, BASIN_LANDED), fullBall = basinFull(W, H, BASIN_LANDED, { ball: true }), fullBob = basinFull(W, H, BASIN_LANDED, { ball: true, bob: 1 });

// ───────────── 검사 ─────────────
/** 공 몸 색: yel·yelL + 띠 pur(묶음 3 ⑤, 솔기 ink를 바꿈). */
const BALL_C = [C.yel, C.yelL, C.pur];
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };

{
  const pipeOk = new Set([C.ink, C.lav, C.lint, C.dusk, C.yel, C.yelL, C.pur, C.white]); // white = 공 반짝 1점(X3), pur = 공 띠(묶음 3 ⑤)
  const water = new Set([C.teal, C.aqua, C.white]);
  const seepOk = new Set([C.teal, C.aqua]); // 막힌 공 둘레 물 자국(X5)
  const bad = [...[...colors(open)].filter((v) => !pipeOk.has(v)), ...[...colors(stuck)].filter((v) => !pipeOk.has(v) && !seepOk.has(v))];
  const badPop = [...colors(pop)].filter((v) => !pipeOk.has(v) && !water.has(v));
  check(bad.length === 0 && badPop.length === 0, `관·공 색 ink·lav·lint·dusk·yel·yelL·pur(+공 반짝 white, 막힘 물 자국 teal·aqua), S4 물 teal·aqua·white (밖 ${bad.length + badPop.length}색)`);
  // 막힌 공 물 자국(#1584 X5): 2~3점, 점마다 관·공(외곽선 포함) 픽셀과 4방향으로 붙음 = 떨어지는 방울 0(1-1 「しずく」 읽기를 안 키움)
  const seep = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (seepOk.has(stuck.get(x, y))) seep.push([x, y]);
  const solid = (x, y) => { const v = stuck.get(x, y); return v !== EMPTY && !seepOk.has(v); };
  const loose = seep.filter(([x, y]) => ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => solid(x + dx, y + dy)));
  check(seep.length >= 2 && seep.length <= 3 && loose.length === 0, `막힌 공 물 자국 ${seep.length}점(2~3), 관·공에서 떨어진 점 ${loose.length} = 0 (방울 아님)`);
  const seepYs = seep.map(([, y]) => y);
  const seepDiff = Math.min(...seep.map(([x, y]) => Math.abs(Y[stuck.get(x, y)] - Y[bg.get(x, y)])));
  check(seepDiff >= 30, `막힌 공 물 자국 vs 뒤 배경 명도 차 최소 ${seepDiff} ≥ 30 (외곽선 밖이라 공 yel에 안 녹음)`);
  check(seep.length > 0 && Math.max(...seepYs) <= PIPE_END + 1, `막힌 공 물 자국은 관 끝 테 바로 밑(y ≤ ${PIPE_END + 1}), 아래 끝 y ${Math.max(...seepYs)}`);
  const basinOk = new Set([C.ink, C.lint, C.white, C.lav, C.teal, C.tealM, C.tealD, C.tealL, C.aqua, C.yel, C.yelL, C.pur]);
  const badB = [eTop, eLand, full, fullBall, fullBob].flatMap((im) => [...colors(im)].filter((v) => !basinOk.has(v) && !(im === eTop && v === C.dusk)));
  check(badB.length === 0, `대야 색 ink·lint·white·lav·teal 4단·aqua(+뜬 공 yel·yelL·pur, 탱크 위 접촉 그늘 dusk) (밖 ${badB.length}색)`);
  // 탱크 위 대야 접촉 그늘(#1584 이름 맞히기 4번): 탱크 윗면 안(x ≥ 탱크 왼끝)에만, 대야 바닥 오른쪽, 외곽선 밖.
  const [sx, sy, sw] = BASIN_TOP_SHADOW;
  const shadowPx = [...Array(sw).keys()].filter((i) => eTop.get(sx + i, sy) === C.dusk).length;
  check(shadowPx >= 4 && sx >= TANK[0] && sy === TANK[1] + 1, `탱크 위 대야 접촉 그늘 dusk ${shadowPx}px ≥ 4, 탱크 윗면 빛 줄(y ${TANK[1] + 1}) 위 x ${sx}~${sx + sw - 1}`);
}
{
  const [x, y] = BASIN_LANDED;
  const inE = eLand.get(x + 10, y + 1), inF = full.get(x + 10, y + 1);
  const d = Math.abs(Y[inE] - Y[inF]);
  check(inE === C.tealD && inF === C.aqua && d >= 30, `입구 안: 빔 tealD vs 참 aqua 명도 차 ${d} ≥ 30`);
  const a = box(eLand), b = box(full);
  check(a.x0 === b.x0 && a.x1 === b.x1 && a.y0 === b.y0 && a.y1 === b.y1, `S5 그린 상자 = 빈 대야 그린 상자 (${b.x0},${b.y0})~(${b.x1},${b.y1})`);
}
{
  const [bx, by] = S4_BALL_AT;
  check(by >= PIPE_END + 3, `S4 공 윗줄 y ${by} ≥ 관 끝 ${PIPE_END} + 3 (빠졌다)`);
  let joined = true;
  for (let y = PIPE_END; y < by; y++) if (![C.teal, C.aqua].includes(pop.get(PIPE_X, y))) joined = false;
  check(joined, `S4 관 끝 → 공 사이 x ${PIPE_X} 세로줄이 물로 이어짐 (물이 공을 민다)`);
  const ballPx = [...Array(BALL.w * BALL.h).keys()].filter((k) => BALL_C.includes(pop.get(bx + (k % BALL.w), by + Math.floor(k / BALL.w)))).length;
  check(ballPx >= 22, `S4 공 픽셀 ${ballPx} ≥ 22 (다 보임)`);
  for (const c of [C.teal, C.aqua]) {
    const behind = new Map();
    for (let y = PIPE_END; y < by + BALL.h + 2; y++) for (let x = PIPE_X - 7; x <= PIPE_X + 7; x++) if (pop.get(x, y) === c) { const b = bg.get(x, y); behind.set(b, (behind.get(b) ?? 0) + 1); }
    const m = [...behind].sort((p, q) => q[1] - p[1])[0][0];
    check(Math.abs(Y[c] - Y[m]) >= 30, `S4 물줄기 ${c === C.teal ? 'teal' : 'aqua'} vs 뒤 배경 명도 차 ${Math.abs(Y[c] - Y[m])} ≥ 30`);
  }
  const a = box(stuck), b = box(pop);
  const dx = Math.min(Math.abs(a.x0 - b.x0), Math.abs(a.x1 - b.x1)), dy = Math.min(Math.abs(a.y0 - b.y0), Math.abs(a.y1 - b.y1));
  check(Math.max(dx, dy) <= 21, `막힘 → S4 움직임 ${Math.max(dx, dy)}px ≤ 21 (G3)`);
}
{
  const mid = BASIN_LANDED[0] + BASIN_LANDED[2] / 2;
  check(Math.abs(mid - (PIPE_X + 0.5)) <= 1 && BASIN_TOP[0] === BASIN_LANDED[0], `대야 가운데 x ${mid} = 관 x ${PIPE_X + 0.5} (±1), 위·아래 같은 x (곧게 떨어짐)`);
  check(BASIN_LANDED[1] >= PIPE_END + 4, `떨어진 대야 윗면 y ${BASIN_LANDED[1]} ≥ 관 끝 ${PIPE_END} + 4`);
}
{
  const yel = (im) => [...im.c].filter((v) => BALL_C.includes(v)).length;
  check(yel(fullBall) >= 12, `뜬 공 보이는 픽셀 ${yel(fullBall)} ≥ 12`);
  let touch = 0;
  for (const im of [fullBall, fullBob]) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!BALL_C.includes(im.get(x, y))) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (im.get(x + dx, y + dy) === C.aqua) touch++;
  }
  check(touch === 0, `뜬 공 몸이 물(aqua)에 바로 붙은 곳 ${touch} = 0`);
  const a = box(fullBall), b = box(fullBob);
  check(a.y0 - b.y0 === 1 && a.y1 === b.y1 && a.x0 === b.x0 && a.x1 === b.x1, `둥둥 위 칸: 그린 상자 위 끝만 1px 위 (${a.y0} → ${b.y0})`);
  check(Math.abs(FLOAT_DX - BASIN_LANDED[2] / 2) >= 1, `뜬 공 가운데 dx ${FLOAT_DX}가 대야 가운데 ${BASIN_LANDED[2] / 2}를 비킴 (코로 안 읽히게)`);
}
check(BALL_C.every((c) => ![C.red, C.redL, C.redD].includes(c)), '공은 빨강 계열 아님(몸 yel·띠 pur)');
for (const [name, im, main] of [['탱크 위 대야', eTop, C.teal], ['바닥 대야(빔)', eLand, C.teal], ['바닥 대야(참)', full, C.teal], ['관', stuck, C.lav]]) {
  const m = mainBehind(im, new Set([C.ink, ...BALL_C, C.lint, C.white, C.aqua, C.tealL]));
  const d = Math.abs(Y[main] - Y[m]);
  check(d >= 30, `${name}: 주색 vs 뒤 배경 주색 명도 차 ${d} ≥ 30`);
}

// ───────────── 그림 ─────────────
const crop = (im, x0, y0, w, h, fillC = EMPTY) => {
  const o = new Image(w, h, fillC);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = im.get(x0 + x, y0 + y); if (v !== EMPTY) o.set(x, y, v); }
  return o;
};
const up = (img, s) => {
  const o = new Image(img.w * s, img.h * s);
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.set(x, y, img.get(Math.floor(x / s), Math.floor(y / s)));
  return o;
};
{
  // 칸 판: 윗줄 관(막힘 | S4 | 열림), 아랫줄 대야(빔 | S5 | S5+공 | 둥둥)
  const pw = 20, ph = 52, px0 = PIPE_X - 10, py0 = 162;
  const bw = 28, bh = 16, bx0 = BASIN_LANDED[0] - 3, by0 = BASIN_LANDED[1] - 4;
  const gap = 3;
  const sheet = new Image(Math.max((pw + gap) * 3, (bw + gap) * 4) + gap, ph + bh + gap * 3, C.cotton);
  [stuck, pop, open].forEach((im, i) => sheet.blit(crop(im, px0, py0, pw, ph), gap + i * (pw + gap), gap));
  [eLand, full, fullBall, fullBob].forEach((im, i) => sheet.blit(crop(im, bx0, by0, bw, bh), gap + i * (bw + gap), ph + gap * 2));
  writeFileSync(join(HERE, 'rooftop_scarf-water-cells-6x.png'), indexedPng(sheet, 6));
}
const sceneWith = (...layers) => { const im = new Image(W, H); im.blit(bg, 0, 0); for (const l of layers) im.blit(l, 0, 0); return im; };
const ballAt = (x, y) => { const t = new Image(W, H); t.blit(crop(pipePop(W, H), S4_BALL_AT[0] - 1, S4_BALL_AT[1] - 1, BALL.w + 2, BALL.h + 2), x - 1, y - 1); return t; };
const shift = (im, dx) => { const o = new Image(W, H); o.blit(im, dx, 0); return o; };
{
  // R2: 대야는 이미 바닥(R1 뒤). 떨림 1px 두 칸 → S4 → 공 떨어짐 2자리(관 열림 + 공) → S5 + 공 → 둥둥.
  const cx0 = PIPE_X - 26, cy0 = 160, cw = 52, ch = 70;
  const fr = (im, ms) => ({ img: up(crop(im, cx0, cy0, cw, ch), 4), ms });
  const [bx, by] = S4_BALL_AT;
  const frames = [
    fr(sceneWith(eLand, stuck), 600),
    fr(sceneWith(eLand, shift(stuck, 1)), 50),
    fr(sceneWith(eLand, shift(stuck, -1)), 50),
    fr(sceneWith(eLand, pop), 150),
    fr(sceneWith(eLand, open, ballAt(bx, by + 3)), 50),
    fr(sceneWith(eLand, open, ballAt(bx + 1, BASIN_LANDED[1] - 2)), 50),
    fr(sceneWith(fullBall, open), 400),
    fr(sceneWith(fullBob, open), 400),
    fr(sceneWith(fullBall, open), 400),
    fr(sceneWith(fullBob, open), 400),
  ];
  writeFileSync(join(HERE, 'rooftop_scarf-water-r2-4x.png'), animatedPng(frames, 1));
}
{
  // 1배 전·후(컬러 위, 흑백 아래). 종이 시험에서 1배로 보는 크기 감.
  const cx0 = PIPE_X - 40, cy0 = 116, cw = 80, ch = 116;
  const before = crop(sceneWith(eTop, stuck), cx0, cy0, cw, ch), after = crop(sceneWith(fullBall, open), cx0, cy0, cw, ch);
  // 흑백: 팔레트에서 명도가 가장 가까운 회색 쪽(ink·dusk·lav·lint·cotton·white) 색으로 바꾼다
  const grays = [C.ink, C.plum, C.dusk, C.lav, C.lint, C.cotton, C.white];
  const toGray = (v) => (v === EMPTY ? v : grays.reduce((b, g) => (Math.abs(Y[g] - Y[v]) < Math.abs(Y[b] - Y[v]) ? g : b), grays[0]));
  const gray = (im) => { const o = new Image(im.w, im.h); for (let i = 0; i < im.c.length; i++) o.c[i] = toGray(im.c[i]); return o; };
  const gap = 4;
  const out = new Image(cw * 2 + gap, ch * 2 + gap, C.white);
  out.blit(before, 0, 0); out.blit(after, cw + gap, 0);
  out.blit(gray(before), 0, ch + gap); out.blit(gray(after), cw + gap, ch + gap);
  writeFileSync(join(HERE, 'rooftop_scarf-water-before-after-1x.png'), indexedPng(out, 1));
}

if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
