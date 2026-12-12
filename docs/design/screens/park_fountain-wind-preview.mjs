// 화면 2 `park_fountain` v2 바람 기둥·꼭대기 부스러기 미리보기·검사 (#802, 설계 park_fountain-v2.md 6절 N7·N8·N9). 원본: art/scenes/park_fountain.wind.mjs
// 물 꺼진 배경(public/scenes/park_fountain-bg.png, 물 효과는 안 그림) + 재킷(물건 시트 칸 2) 위에 칸을 얹고 분수 둘레를 잘라 4배로 늘어놓는다.
// 캐릭터는 안 그린다(부리 점 (201, 214)는 #1499 엔진 실측: 6번 プピ 발 (220, 244) 왼쪽 보기, 삑 신호 칸 부리 [43, 34]).
// 실행: node docs/design/screens/park_fountain-wind-preview.mjs
// 출력(같은 폴더): park_fountain-wind-4x.png  순서: N8 기둥 칸 0 | N9 기둥 칸 1 | N7 꼭대기 부스러기(기둥 뒤)
// 검사(어기면 종료 코드 1): 기둥 자리(x 194~207, 위 끝이 N7 높이), anchor x = 폭의 반(좌우 뒤집어도 같은 자리), 재킷 상자와 안 겹침, 색 white·lint만,
//   실제 뒤 배경·빨래방 띠 네 개(prop-fx 검사와 같은 셈) 위 명도 차, 곧은 줄 길이(장대처럼 안 읽힘),
//   N7이 돌우산 경사 바로 위(하늘 위에만 찍힘, 아래 줄이 돔에 닿음), 재킷 왼쪽 밖, 하늘·돔·ズッシー 머리 위 명도 차.

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import {
  TOP_CRUMBS, TOP_CRUMBS_AT, topCrumbsOnDome, topCrumbs,
  WIND_COLUMN, WIND_COLUMN_ANCHOR, WIND_COLUMN_FX, drawWindColumn,
} from '../../../art/scenes/park_fountain.wind.mjs';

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
const pixels = (img) => { const out = []; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) { const c = img.get(x, y); if (c !== EMPTY) out.push([x, y, c]); } return out; };

const bg = readIndexedPng(join(ROOT, 'public/scenes/park_fountain-bg.png'));
const sheet = readIndexedPng(join(ROOT, 'public/scenes/park_fountain-objects.png'));
const meta = JSON.parse(readFileSync(join(ROOT, 'public/scenes/park_fountain-objects.json'), 'utf8'));
const jacketObj = meta.objects.find((o) => o.ids.includes('jacket'));
const jf = meta.frames[jacketObj.default.frame];
const JACKET_BOX = [212, 27, 24, 24]; // 설계 6절 N7 "꼭지 위는 재킷 상자가 덮음"
const BEAK = [201, 214]; // 6번 プピ 부리(발 (220, 244) = walkUpX 220 + 걷기 띠, 왼쪽 보기). 설계 고침 2의 (201, 170)은 발 y 200 짐작값

const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const share = (vals, ref) => vals.filter((v) => Math.abs(v - ref) >= 30).length / vals.length;

// ── N8·N9 바람 기둥
const ox = BEAK[0] - WIND_COLUMN_ANCHOR[0], oy = BEAK[1] - WIND_COLUMN_ANCHOR[1];
const frames = [0, 1].map((k) => drawWindColumn(k));
check(WIND_COLUMN_FX.pin === 'source' && WIND_COLUMN_FX.ms.join() === '100,260' && !WIND_COLUMN_FX.loop, `wind_column 메타 pin source · ms 100·260(가로 wind와 같음, H5 +0) · loop 없음`);
check(WIND_COLUMN_ANCHOR[0] * 2 === WIND_COLUMN.w, `anchor x ${WIND_COLUMN_ANCHOR[0]} = 폭 ${WIND_COLUMN.w}의 반 (왼쪽 보기 w − ax = ${WIND_COLUMN.w - WIND_COLUMN_ANCHOR[0]}, 같은 자리)`);
check(oy + WIND_COLUMN.h - 1 === BEAK[1], `기둥 아래 끝 y ${oy + WIND_COLUMN.h - 1} = 부리 ${BEAK[1]}`);
const BANDS = { dusk: Y[C.dusk], cotton: Y[C.cotton], plum: Y[C.plum], woodL: Y[C.woodL] };
frames.forEach((f, k) => {
  const px = pixels(f);
  const xs = px.map(([x]) => x + ox), ys = px.map(([, y]) => y + oy);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  check(x0 >= 194 && x1 <= 209, `N${8 + k} 가로 ${x0}~${x1} (설계 약 195~207, 부리 가운데 194~207)`);
  check(y0 >= TOP_CRUMBS_AT[1] && y0 <= TOP_CRUMBS_AT[1] + TOP_CRUMBS.h, `N${8 + k} 위 끝 y ${y0}가 N7 높이(${TOP_CRUMBS_AT[1]}~${TOP_CRUMBS_AT[1] + TOP_CRUMBS.h - 1}) 안 · 높이 ${y1 - y0 + 1}px (#1499 실측 약 172, 설계 고침 2의 128은 발 y 짐작값)`);
  const inJacket = px.filter(([x, y]) => x + ox >= JACKET_BOX[0] && x + ox < JACKET_BOX[0] + JACKET_BOX[2] && y + oy >= JACKET_BOX[1] && y + oy < JACKET_BOX[1] + JACKET_BOX[3]).length;
  check(inJacket === 0, `N${8 + k} 재킷 상자 안 픽셀 ${inJacket} = 0`);
  check(px.every(([, , c]) => c === C.white || c === C.lint), `N${8 + k} 색 white·lint만 (ink 외곽선 없음)`);
  const behind = px.map(([x, y, c]) => Math.abs(Y[c] - Y[bg.get(x + ox, y + oy)]));
  const s = behind.filter((d) => d >= 30).length / behind.length;
  check(s >= 0.6, `N${8 + k} 실제 뒤 배경과 명도 차 30 이상 ${(s * 100).toFixed(0)}% ≥ 60%`);
  for (const [band, y] of Object.entries(BANDS)) {
    const b = share(px.map(([, , c]) => Y[c]), y);
    check(b >= 0.4, `N${8 + k} 빨래방 띠 ${band} 위 ${(b * 100).toFixed(0)}% ≥ 40% (prop-fx 검사와 같은 셈)`);
  }
  let run = 0;
  for (let x = 0; x < f.w; x++) { let r = 0; for (let y = 0; y < f.h; y++) { if (f.get(x, y) === C.white) { r++; run = Math.max(run, r); } else r = 0; } }
  check(run <= 16, `N${8 + k} 끊기지 않은 white 세로 줄 최장 ${run}px ≤ 16 (128px 한 줄이면 장대·끈으로 읽힘)`);
});

// ── N7 꼭대기 부스러기
const n7 = new Image(480, 270); topCrumbsOnDome(n7);
const p7 = pixels(n7);
const SKY = [C.aqua, C.cotton];
const x7 = p7.map(([x]) => x);
check(Math.min(...x7) >= 198 && Math.max(...x7) <= 210, `N7 가로 ${Math.min(...x7)}~${Math.max(...x7)} (설계 약 198~210)`);
check(Math.max(...x7) < JACKET_BOX[0], `N7 오른쪽 끝 ${Math.max(...x7)} < 재킷 상자 ${JACKET_BOX[0]}`);
check(p7.every(([x, y]) => SKY.includes(bg.get(x, y))), `N7 픽셀이 전부 하늘 위(돔을 안 덮음)`);
const cols = new Map(); for (const [x, y] of p7) cols.set(x, Math.max(cols.get(x) ?? -1, y));
const resting = [...cols].filter(([x, y]) => !SKY.includes(bg.get(x, y + 1))).length;
check(resting >= 8, `N7 세로줄 ${cols.size}개 중 맨 아래 점이 돔 바로 위에 닿은 줄 ${resting} ≥ 8 (떠 있지 않고 얹힘)`);
const onDome = p7.filter(([x, y]) => !SKY.includes(bg.get(x, y + 1)));
const dd = onDome.map(([x, y, c]) => Math.abs(Y[c] - Y[bg.get(x, y + 1)]));
check(dd.every((d) => d >= 30), `N7 돔에 닿은 점과 돔(lint) 명도 차 최소 ${Math.min(...dd)} ≥ 30`);
const sky = share(p7.map(([, , c]) => Y[c]), Y[C.aqua]);
check(sky >= 0.75, `N7 하늘(aqua Y${Y[C.aqua]}) 위 명도 차 30 이상 ${(sky * 100).toFixed(0)}% ≥ 75% (tan 빛 1px만 빠짐)`);
const head = share(p7.map(([, , c]) => Y[c]), Y[C.tan]);
check(head >= 0.6, `N7 ズッシー 머리(tan Y${Y[C.tan]}) 위 명도 차 30 이상 ${(head * 100).toFixed(0)}% ≥ 60% (T5)`);
const t = new Image(TOP_CRUMBS.w, TOP_CRUMBS.h); topCrumbs(t, 0, 0);
check(pixels(t).length === p7.length, `N7 칸 ${TOP_CRUMBS.w}×${TOP_CRUMBS.h} 안에 다 들어감`);

// ── 미리보기 PNG
const CROP = { x: 176, y: 28, w: 64, h: 150 };
const SCALE = 4, GAP = 2;
const scene = (extra) => {
  const s = new Image(480, 270); s.blit(bg, 0, 0);
  for (let y = 0; y < jf.src[3]; y++) for (let x = 0; x < jf.src[2]; x++) { const c = sheet.get(jf.src[0] + x, jf.src[1] + y); if (c !== EMPTY) s.set(jf.at[0] + x, jf.at[1] + y, c); }
  extra(s); return s;
};
const panels = [
  scene((s) => s.blit(frames[0], ox, oy)),
  scene((s) => s.blit(frames[1], ox, oy)),
  scene((s) => topCrumbsOnDome(s)),
];
const out = new Image(panels.length * (CROP.w + GAP) - GAP, CROP.h, C.ink);
panels.forEach((s, i) => { for (let y = 0; y < CROP.h; y++) for (let x = 0; x < CROP.w; x++) out.set(i * (CROP.w + GAP) + x, y, s.get(CROP.x + x, CROP.y + y)); });
writeFileSync(join(HERE, 'park_fountain-wind-4x.png'), indexedPng(out, SCALE));
console.log(`wrote park_fountain-wind-4x.png (${out.w * SCALE}×${out.h * SCALE})`);

if (problems.length) { console.log(`\n${problems.length}건 실패`); process.exit(1); }
