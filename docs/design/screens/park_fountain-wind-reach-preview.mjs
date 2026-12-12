// 화면 2 `park_fountain` v2 1번 `bag_puff`(プピ × 등받이 봉지): 바람이 봉지에 닿나 손 합성 미리 보기 (#802, 설계 #1437 1절 1번 원인 낱말 "바람 · 걸쳐짐", JSON 드래프트 #1499)
// 판정 사진이 아니다(그건 JSON PR의 `frames.ts --no-bubble`). 화면 JSON이 바람 줄을 어떻게 쓸지 정하기 전에, 이미 있는 칸으로 자리만 본다. 새 칸 0.
// 자리: 시작 자리 floor (376,244)에서 셋 x = 376 + (i−1)×40 (`scene.ts` createScene) → ノビー 336 · ズッシー 376 · プピ 416.
//   `squeak`은 걷지 않고 돌아서기만 해서(`approachPoint` TURN_VERBS) 첫 행동이면 プピ는 416에서 왼쪽(봉지 가운데 394)을 본다.
//   부리 = `ppik-base.json` `common.squeeze_chicken` 신호 칸 beak, 바람 = `public/ui/prop-fx.json` 칸 1(퍼짐), 뒤집기는 `propFx.ts` sourcePlace와 같은 셈.
// 세 칸: A 지금 JSON(#1499 `wind`, 프피 416) | B 같은 자리에 빨래방 `wind_up` | C `wind_up` + プピ 발 x 433(줄 끝이 봉지 아래에 오는 자리, 엔진에 설 곳이 있어야 함)
// 실행: node docs/design/screens/park_fountain-wind-reach-preview.mjs → 같은 폴더 park_fountain-wind-reach-4x.png (x 320~459, y 140~249 4배)
// 숫자만 찍고 실패 코드는 내지 않는다(고정 검사는 tests/art, 결정 6182ce95).
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import console from 'node:console';
import { C, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { bagOnBench } from '../../../art/scenes/park_fountain.bag.mjs';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');

function readPng(file) {
  const buf = readFileSync(file);
  let p = 8, w = 0, h = 0, bits = 8, ct = 3; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8);
    if (type === 'IHDR') { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); bits = buf[p + 16]; ct = buf[p + 17]; }
    if (type === 'IDAT') idat.push(buf.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  if (bits !== 8 || ct !== 3) throw new Error(`${file}: bits ${bits} ct ${ct}`);
  const raw = inflateSync(Buffer.concat(idat));
  const img = new Image(w, h);
  const stride = w + 1; const prev = new Uint8Array(w); const cur = new Uint8Array(w);
  for (let y = 0; y < h; y++) {
    const f = raw[y * stride];
    for (let x = 0; x < w; x++) {
      const r = raw[y * stride + 1 + x], a = x > 0 ? cur[x - 1] : 0, b = prev[x], c = x > 0 ? prev[x - 1] : 0;
      let v = r;
      if (f === 1) v = r + a; else if (f === 2) v = r + b; else if (f === 3) v = r + ((a + b) >> 1);
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v = r + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      cur[x] = v & 255;
    }
    for (let x = 0; x < w; x++) { img.c[y * w + x] = cur[x] >= 32 ? EMPTY : cur[x]; prev[x] = cur[x]; }
  }
  return img;
}
const W = 480, H = 270;
const bg = readPng(`${ROOT}/public/scenes/park_fountain-bg.png`);
const meta = JSON.parse(readFileSync(`${ROOT}/public/scenes/park_fountain-objects.json`, 'utf8'));
const sheet = readPng(`${ROOT}/public/scenes/${meta.image}`);
const put = (dst, i) => { const [sx, sy, sw, sh] = meta.frames[i].src, [ax, ay] = meta.frames[i].at; for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const c = sheet.get(sx + x, sy + y); if (c !== EMPTY) dst.set(ax + x, ay + y, c); } };
const SP = {};
for (const id of ['jjuk', 'mukjik', 'ppik']) { const m = JSON.parse(readFileSync(`${ROOT}/public/sprites/${id}-base.json`, 'utf8')); SP[id] = { m, s: readPng(`${ROOT}/public/sprites/${m.image}`) }; }
const cellOf = (id, n) => { const { m, s } = SP[id], [cw, ch] = m.cell; const cell = new Image(cw, ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) cell.set(x, y, s.get(n * cw + x, y)); return cell; };
function drawChar(dst, id, n, x, y, facing) {
  const { m } = SP[id]; const [w] = m.cell; const [ax, ay] = m.anchor;
  const left = facing === 1 ? x - ax : x - (w - ax);
  const cell = cellOf(id, n);
  if (facing === 1) dst.blit(cell, left, y - ay); else dst.blit(cell, left, y - ay, { flipAx: w / 2 });
  return { left, top: y - ay };
}
const pfx = JSON.parse(readFileSync(`${ROOT}/public/ui/prop-fx.json`, 'utf8'));
const pimg = readPng(`${ROOT}/public/ui/${pfx.image ?? 'prop-fx.png'}`);
function drawFx(dst, name, frame, at) {
  const a = pfx.anims[name]; const [sx, sy, w, h] = a.frames[frame];
  const flip = at.facing === -1; const ax = flip ? w - a.anchor[0] : a.anchor[0];
  const x0 = Math.round(at.x - ax), y0 = Math.round(at.y - a.anchor[1]);
  let n = 0, box = [Infinity, Infinity, -1, -1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = pimg.get(sx + x, sy + y); if (c === EMPTY) continue;
    const dx = flip ? w - 1 - x : x; const px = x0 + dx, py = y0 + y; dst.set(px, py, c); n++;
    box = [Math.min(box[0], px), Math.min(box[1], py), Math.max(box[2], px), Math.max(box[3], py)];
  }
  return box;
}
// 시작 자리: floor (376,244), 셋 x = 376 + (i−1)×40 (scene.ts createScene). プピ는 봉지(가운데 394)가 왼쪽이라 왼쪽을 본다(squeak은 안 걷고 돌아서기만).
const sq = SP.ppik.m.anims['common.squeeze_chicken'];
const cueFrame = sq.frames[sq.cue]; const beakPt = sq.beak[sq.cue];
function scene(fxName, ppikX) {
  const im = new Image(W, H); im.blit(bg, 0, 0);
  for (const o of meta.objects) { const f = o.default?.frame; if (f !== undefined && f !== null) put(im, f); }
  bagOnBench(im); // main 시트엔 아직 봉지가 없다(#1499가 붙임). 같은 그림 함수로 N1을 찍는다
  drawChar(im, 'jjuk', 0, 336, 244, 1);
  drawChar(im, 'mukjik', 0, 376, 244, 1);
  const facing = 394 < ppikX ? -1 : 1;
  const { left, top } = drawChar(im, 'ppik', cueFrame, ppikX, 244, facing);
  const beak = { x: facing === 1 ? left + beakPt[0] : left + (48 - beakPt[0]), y: top + beakPt[1], facing };
  const box = drawFx(im, fxName, 1, beak);
  return { im, beak, box };
}
const BAG = [388, 164, 399, 177];
const cases = [['wind', 416], ['wind_up', 416], ['wind_up', 433]];
const shots = cases.map(([n, x]) => { const r = scene(n, x); const gapY = BAG[3] < r.box[1] ? r.box[1] - BAG[3] - 1 : 0; const gapX = r.box[2] < BAG[0] ? BAG[0] - r.box[2] - 1 : r.box[0] > BAG[2] ? r.box[0] - BAG[2] - 1 : 0; console.log(`${n} プピ발 x ${x}: 부리 (${r.beak.x},${r.beak.y}) 바람 상자 x ${r.box[0]}~${r.box[2]} y ${r.box[1]}~${r.box[3]} / 봉지 N1 x 388~399 y 164~177 → 세로 틈 ${gapY}px 가로 틈 ${gapX}px`); return r.im; });
const [x0, y0, cw, ch] = [320, 140, 140, 110], gap = 2;
const out = new Image(cw * shots.length + gap * (shots.length - 1), ch, C.ink);
shots.forEach((im, n) => { for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) out.set(n * (cw + gap) + x, y, im.get(x0 + x, y0 + y)); });
writeFileSync(join(HERE, 'park_fountain-wind-reach-4x.png'), indexedPng(out, 4));
console.log('ok park_fountain-wind-reach-4x.png');
