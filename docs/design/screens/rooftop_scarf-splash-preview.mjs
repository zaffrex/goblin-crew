// 스테이지 4 `rooftop_scarf` 짜기 물 튐 S6·S7 미리보기·검사 (#1584). 원본: art/scenes/rooftop_scarf.splash.mjs
// 실행: node docs/design/screens/rooftop_scarf-splash-preview.mjs
// 출력(같은 폴더):
//   rooftop_scarf-splash-cells-6x.png  S6 | S7 | S7 빈 건조대(T6) 칸 6배(배경 위, 깔판 자리 잘라서)
//   rooftop_scarf-splash-r7-4x.png     R7 ★ 차례(APNG 4배): 펄럭 S1·S2 → S6 → S7 → 처짐 S3 (ズッシー는 캐릭터 시트 몫이라 안 그림)
//   rooftop_scarf-splash-bprime-1x.png B' 말풍선 끈 사진 감: 셋업(S1) | 반전(S7) | 뒤(S3) 1배, 위 컬러 / 아래 흑백
// 검사(어기면 종료 코드 1):
//   - 색: teal·tealM·aqua·white만(물은 연출이라 ink·외곽선 없음, ADR-0007 3-1)
//   - 위 끝 y: S6·S7 둘 다 WRING_SRC y − RISE ± 4 (= 170±4, 설계 6-1)
//   - S6 기둥이 수건 꼭대기 바로 위에서 위 끝까지 끊김 없이 이어짐(물이 수건에서 나온다)
//   - S7 오른쪽 갈래가 건조대 스카프(S1·S2) 그린 상자를 지나감(물이 스카프에 닿는다), 오른쪽 갈래가 왼쪽보다 멀리(바람)
//   - S6 → S7 그린 상자 움직임 ≤ 21px (G3, 결정 7475f7ce)
//   - 뒤 배경과 명도 차 ≥ 30인 물 픽셀 ≥ 80% (벽 cotton 앞에서 녹지 않음)
//   - 스카프 위에 겹친 물 픽셀 중 스카프 색과 명도 차 ≥ 30인 것 ≥ 25% (white 햇빛 줄이 붉은 천 위에서 읽힘)
//   - 칸 시간 50ms 배수(ADR-0007 5절)

import { writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { W, H, SPOT, bgDraw } from '../../../art/scenes/rooftop_scarf.mjs';
import { SCARF_S1, SCARF_S2, SCARF_S3, SCARF_DROOP_PIN, scarfAt } from '../../../art/scenes/rooftop_scarf.scarf.mjs';
import { WRING_SRC, RISE, SPLASH_MS, ARC_REACH, splashRise, splashSpread } from '../../../art/scenes/rooftop_scarf.splash.mjs';
import { floorTowel, PILE_W } from '../../../art/scenes/laundromat.towel.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const bg = new Image(W, H);
bgDraw(bg);

const box = (img) => {
  let x0 = img.w, y0 = img.h, x1 = -1, y1 = -1;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
};
const layer = (fn) => { const t = new Image(W, H); fn(t); return t; };

const s6 = splashRise(W, H), s7 = splashSpread(W, H);
const scarf1 = layer((t) => scarfAt(t, SCARF_S1, SPOT.rack));
const scarf2 = layer((t) => scarfAt(t, SCARF_S2, SPOT.rack));
const scarf3 = layer((t) => scarfAt(t, SCARF_S3, SPOT.rack, SCARF_DROOP_PIN));
// 깔판 위 흠뻑 수건(N3 젖은 색, 시트 PR에서 soakedPile로 바뀜). 꼭대기 가운데가 WRING_SRC에 오게.
const pile = layer((t) => floorTowel(t, WRING_SRC[0] - PILE_W / 2, WRING_SRC[1] - 1, { wet: true }));

// ───────────── 검사 ─────────────
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };

{
  const ok = new Set([C.teal, C.tealM, C.aqua, C.white]);
  const bad = [s6, s7].flatMap((im) => [...im.c].filter((v) => v !== EMPTY && !ok.has(v)));
  check(bad.length === 0, `물 색 teal·tealM·aqua·white만, ink 없음 (밖 ${bad.length}px)`);
}
const want = WRING_SRC[1] - RISE;
for (const [n, im] of [['S6', s6], ['S7', s7]]) {
  const b = box(im);
  check(Math.abs(b.y0 - want) <= 4, `${n} 위 끝 y ${b.y0} = ${want}±4`);
}
{
  const [sx, sy] = WRING_SRC;
  const top = box(s6).y0;
  let gap = 0;
  for (let y = sy - 1; y >= top + 1; y--) if (![sx - 1, sx, sx + 1].some((x) => s6.get(x, y) !== EMPTY)) gap++;
  check(gap === 0, `S6 기둥 수건 꼭대기 y ${sy - 1} → 위 끝 ${top + 1} 끊긴 줄 ${gap} = 0`);
}
{
  const sb = box(scarf1);
  let hit = 0;
  for (let y = sb.y0; y <= sb.y1; y++) for (let x = WRING_SRC[0] + 3; x <= sb.x1; x++) if (s7.get(x, y) !== EMPTY) hit++;
  check(hit >= 12, `S7 오른쪽 갈래가 스카프 상자 (${sb.x0},${sb.y0})~(${sb.x1},${sb.y1}) 안 지나는 물 ${hit}px ≥ 12`);
  const b = box(s7);
  const l = WRING_SRC[0] - b.x0, r = b.x1 - WRING_SRC[0];
  check(r > l && ARC_REACH.right > ARC_REACH.left, `S7 오른쪽 퍼짐 ${r}px > 왼쪽 ${l}px (바람 왼쪽 → 오른쪽)`);
}
{
  const a = box(s6), b = box(s7);
  const dx = Math.min(Math.abs(a.x0 - b.x0), Math.abs(a.x1 - b.x1)), dy = Math.min(Math.abs(a.y0 - b.y0), Math.abs(a.y1 - b.y1));
  check(Math.max(dx, dy) <= 21, `S6 → S7 그린 상자 움직임 ${Math.max(dx, dy)}px ≤ 21 (G3)`);
}
for (const [n, im] of [['S6', s6], ['S7', s7]]) {
  let all = 0, good = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = im.get(x, y);
    if (v === EMPTY) continue;
    all++;
    if (Math.abs(Y[v] - Y[bg.get(x, y)]) >= 30) good++;
  }
  check(good / all >= 0.8, `${n} 뒤 배경과 명도 차 ≥ 30인 물 ${good}/${all} = ${Math.round((good / all) * 100)}% ≥ 80%`);
}
for (const [n, sc] of [['S1', scarf1], ['S2', scarf2]]) {
  let all = 0, good = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = s7.get(x, y), u = sc.get(x, y);
    if (v === EMPTY || u === EMPTY || u === C.ink) continue;
    all++;
    if (Math.abs(Y[v] - Y[u]) >= 30) good++;
  }
  check(all > 0 && good / all >= 0.25, `S7이 ${n} 스카프 천 위에 겹친 물 ${all}px 중 천과 명도 차 ≥ 30 ${good}px = ${Math.round((good / all) * 100)}% ≥ 25%`);
}
check(SPLASH_MS.every((ms) => ms % 50 === 0), `칸 시간 ${SPLASH_MS.join('·')}ms 50ms 배수`);

// ───────────── 그림 ─────────────
const sceneWith = (...layers) => { const im = new Image(W, H); im.blit(bg, 0, 0); for (const l of layers) im.blit(l, 0, 0); return im; };
const crop = (im, x0, y0, w, h) => { const o = new Image(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.set(x, y, im.get(x0 + x, y0 + y)); return o; };
const up = (img, s) => { const o = new Image(img.w * s, img.h * s); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.set(x, y, img.get(Math.floor(x / s), Math.floor(y / s))); return o; };
const cx0 = 150, cy0 = 160, cw = 76, ch = 66; // 건조대 + 깔판 자리
{
  const gap = 3;
  const panels = [sceneWith(scarf1, pile, s6), sceneWith(scarf1, pile, s7), sceneWith(pile, s7)];
  const sheet = new Image(cw * 3 + gap * 4, ch + gap * 2, C.white);
  panels.forEach((p, i) => sheet.blit(crop(p, cx0, cy0, cw, ch), gap + i * (cw + gap), gap));
  writeFileSync(join(HERE, 'rooftop_scarf-splash-cells-6x.png'), indexedPng(sheet, 6));
}
{
  const fr = (im, ms) => ({ img: up(crop(im, cx0, cy0, cw, ch), 4), ms });
  const frames = [
    fr(sceneWith(scarf1, pile), 200), fr(sceneWith(scarf2, pile), 200), fr(sceneWith(scarf1, pile), 200), fr(sceneWith(scarf2, pile), 200),
    fr(sceneWith(scarf1, pile, s6), SPLASH_MS[0]),
    fr(sceneWith(scarf2, pile, s7), SPLASH_MS[1]),
    fr(sceneWith(scarf3, pile), 1200),
  ];
  writeFileSync(join(HERE, 'rooftop_scarf-splash-r7-4x.png'), animatedPng(frames, 1));
}
{
  const grays = [C.ink, C.plum, C.dusk, C.lav, C.lint, C.cotton, C.white];
  const toGray = (v) => (v === EMPTY ? v : grays.reduce((b, g) => (Math.abs(Y[g] - Y[v]) < Math.abs(Y[b] - Y[v]) ? g : b), grays[0]));
  const gray = (im) => { const o = new Image(im.w, im.h); for (let i = 0; i < im.c.length; i++) o.c[i] = toGray(im.c[i]); return o; };
  const shots = [sceneWith(scarf1, pile), sceneWith(scarf1, pile, s7), sceneWith(scarf3, pile)].map((p) => crop(p, cx0, cy0, cw, ch));
  const gap = 4;
  const out = new Image(cw * 3 + gap * 2, ch * 2 + gap, C.white);
  shots.forEach((s, i) => { out.blit(s, i * (cw + gap), 0); out.blit(gray(s), i * (cw + gap), ch + gap); });
  writeFileSync(join(HERE, 'rooftop_scarf-splash-bprime-1x.png'), indexedPng(out, 1));
}

if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
