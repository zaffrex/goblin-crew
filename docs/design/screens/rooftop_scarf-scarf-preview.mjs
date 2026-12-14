// 스테이지 4 `rooftop_scarf` 스카프 펄럭 S1·S2 미리보기·검사 (#1584). 원본: art/scenes/rooftop_scarf.scarf.mjs
// 실행: node docs/design/screens/rooftop_scarf-scarf-preview.mjs
// 출력(같은 폴더):
//   rooftop_scarf-scarf-cells-8x.png   S1 | S2 칸 8배(외곽선 포함)
//   rooftop_scarf-scarf-spots-4x.png   세 자리(안테나·건조대·환기관)마다 배경 위 S1 | S2, 4배
//   rooftop_scarf-scarf-loop-4x.png    세 자리를 한 줄로 이은 펄럭 루프(APNG, 150·150ms), 4배
//   rooftop_scarf-scarf-scene-2x.png   배경 전체 + 안테나 자리 S1(나머지 두 자리는 비움), 2배. 1배로 볼 때 크기 감 확인용
// 검사(어기면 종료 코드 1):
//   - 칸 크기 같음(28×14), 두 칸 매듭 자리 픽셀 같음(걸린 채 펄럭)
//   - 색은 ink(외곽선)·red·redL·redD만
//   - 칸 사이 움직임 ≤ 21px (설계 G3, 결정 7475f7ce): 덜 움직인 쪽 끝 기준
//   - 꼬리가 실제로 오간다: 두 칸 오른쪽 끝 4열의 몸 가운데 y 차 ≥ 3px (덜 움직이면 펄럭으로 안 보임)
//   - 세 자리 모두: 스카프 주색 vs 그 자리 뒤 배경 주색 명도 차 ≥ 30 (ADR-0007 3-4), 칸이 화면 안
//   - 루프 칸 시간 50ms 배수

import { writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { W, H, SPOT, bgDraw } from '../../../art/scenes/rooftop_scarf.mjs';
import { SCARF, SCARF_PIN, SCARF_FLUTTER_MS, SCARF_S1, SCARF_S2, scarfAt } from '../../../art/scenes/rooftop_scarf.scarf.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const bg = new Image(W, H);
bgDraw(bg);

const up = (img, s) => {
  const o = new Image(img.w * s, img.h * s);
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.set(x, y, img.get(Math.floor(x / s), Math.floor(y / s)));
  return o;
};
const box = (img) => {
  let x0 = img.w, y0 = img.h, x1 = -1, y1 = -1;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
};

// ───────────── 검사 ─────────────
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const cells = [SCARF_S1, SCARF_S2];

check(cells.every((c) => c.w === SCARF.w && c.h === SCARF.h), `칸 크기 ${SCARF.w}×${SCARF.h}`);
{
  const [px, py] = SCARF_PIN;
  const same = [[-1, -1], [0, -1], [-1, 0], [0, 0], [0, -2]].every(([dx, dy]) => SCARF_S1.get(px + dx, py + dy) === SCARF_S2.get(px + dx, py + dy) && SCARF_S1.get(px + dx, py + dy) !== EMPTY);
  check(same, `매듭(${px},${py}) 둘레 5px가 두 칸에서 같음`);
}
{
  const ok = new Set([C.ink, C.red, C.redL, C.redD]);
  const bad = cells.flatMap((c) => [...c.c].filter((v) => v !== EMPTY && !ok.has(v)));
  check(bad.length === 0, `색은 ink·red·redL·redD만 (밖 ${bad.length}px)`);
}
{
  const [a, b] = cells.map(box);
  const dx = Math.min(Math.abs(a.x0 - b.x0), Math.abs(a.x1 - b.x1));
  const dy = Math.min(Math.abs(a.y0 - b.y0), Math.abs(a.y1 - b.y1));
  check(Math.max(dx, dy) <= 21, `칸 사이 움직임 ${Math.max(dx, dy)}px ≤ 21 (G3)`);
}
{
  const tailMid = (c) => {
    const ys = [];
    for (let x = SCARF.w - 6; x < SCARF.w - 2; x++) for (let y = 0; y < c.h; y++) { const v = c.get(x, y); if (v !== EMPTY && v !== C.ink) ys.push(y); }
    return ys.reduce((s, v) => s + v, 0) / ys.length;
  };
  const d = Math.abs(tailMid(SCARF_S1) - tailMid(SCARF_S2));
  check(d >= 3, `꼬리 오감: 끝 4열 몸 가운데 y 차 ${d.toFixed(1)}px ≥ 3`);
}
check(SCARF_FLUTTER_MS.every((ms) => ms % 50 === 0), `루프 칸 시간 ${SCARF_FLUTTER_MS.join('·')}ms, 50ms 배수`);

const SPOTS = [['안테나', SPOT.antenna], ['건조대', SPOT.rack], ['환기관', SPOT.vent]];
for (const [name, at] of SPOTS) {
  for (const [ci, cell] of cells.entries()) {
    const ox = at[0] - SCARF_PIN[0], oy = at[1] - SCARF_PIN[1];
    const inside = ox >= 1 && oy >= 1 && ox + SCARF.w <= W - 1 && oy + SCARF.h <= H - 1;
    const behind = new Map();
    for (let y = 0; y < SCARF.h; y++) for (let x = 0; x < SCARF.w; x++) {
      const v = cell.get(x, y);
      if (v === EMPTY || v === C.ink) continue;
      const b = bg.get(ox + x, oy + y);
      behind.set(b, (behind.get(b) ?? 0) + 1);
    }
    const main = [...behind].sort((p, q) => q[1] - p[1])[0][0];
    const d = Math.abs(Y[C.red] - Y[main]);
    check(inside && d >= 30, `${name} S${ci + 1}: 화면 안 · red vs 뒤 주색 명도 차 ${d} ≥ 30`);
  }
}

// ───────────── 그림 ─────────────
{
  const pad = 2, s = 8;
  const sheet = new Image((SCARF.w + pad) * 2 + pad, SCARF.h + pad * 2, C.lint);
  cells.forEach((c, i) => sheet.blit(c, pad + i * (SCARF.w + pad), pad));
  writeFileSync(join(HERE, 'rooftop_scarf-scarf-cells-8x.png'), indexedPng(sheet, s));
}
const crops = (cell) => SPOTS.map(([, at]) => {
  const cw = 56, ch = 30, x0 = at[0] - 14, y0 = at[1] - 14;
  const im = new Image(W, H);
  im.blit(bg, 0, 0);
  scarfAt(im, cell, at);
  const o = new Image(cw, ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) o.set(x, y, im.get(x0 + x, y0 + y));
  return o;
});
{
  const rows = cells.map(crops);
  const gap = 2, cw = rows[0][0].w, ch = rows[0][0].h;
  const out = new Image(cw * 3 + gap * 2, ch * 2 + gap, C.dusk);
  rows.forEach((row, r) => row.forEach((c, i) => out.blit(c, i * (cw + gap), r * (ch + gap))));
  writeFileSync(join(HERE, 'rooftop_scarf-scarf-spots-4x.png'), indexedPng(out, 4));
  const frames = cells.map((cell, i) => {
    const row = crops(cell);
    const f = new Image(cw * 3 + gap * 2, ch, C.dusk);
    row.forEach((c, j) => f.blit(c, j * (cw + gap), 0));
    return { img: up(f, 4), ms: SCARF_FLUTTER_MS[i] };
  });
  writeFileSync(join(HERE, 'rooftop_scarf-scarf-loop-4x.png'), animatedPng(frames, 1));
}
{
  const im = new Image(W, H);
  im.blit(bg, 0, 0);
  scarfAt(im, SCARF_S1, SPOT.antenna);
  writeFileSync(join(HERE, 'rooftop_scarf-scarf-scene-2x.png'), indexedPng(im, 2));
}

if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
