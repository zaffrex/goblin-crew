// 스테이지 4 `rooftop_scarf` 배경 미리보기·검사 (#1584). 원본: art/scenes/rooftop_scarf.mjs (배경)
// 실행: node docs/design/screens/rooftop_scarf-bg-preview.mjs
// 출력(같은 폴더):
//   rooftop_scarf-bg-1x.png        배경 전체 실제 크기(480×270). 진마씨가 보시는 기준
//   rooftop_scarf-bg-2x.png        같은 그림 2배
//   rooftop_scarf-bg-gray-2x.png   명도(흑백) 2배 (ADR-0007 3-6)
//   rooftop_scarf-bg-scene-2x.png  배경 + 물건 자리(시안 수준 임시 그림, 외곽선) + 세 사람 시작 위치
//   rooftop_scarf-bg-vs-2x.png     위: 구도 시안(rooftop_scarf-bg-sketch-2x.png) / 아래: 지금 배경 + 임시 물건
// 물건은 아직 물건 시트(art/scenes/rooftop_scarf.objects.mjs, 그림 PR 2)가 없어서 시안 모양 그대로 이 파일에서 임시로 그린다.
// 검사(어기면 종료 코드 1): 480×270, 빈 칸 없음, ink(0)·hint(31) 없음, 배경 PNG ≤ 100KB(ADR-0007 8절),
//   시안에서 정한 대비(시안 rooftop_scarf-bg-sketch.mjs와 같은 기준, 이제 진짜 배경으로 잰다):
//   - 하늘 주색 명도 ≥ 218 (#1584 Luna 조건 4)
//   - 바닥 주색과 세 사람 주색 명도 차 ≥ 30 (3-4)
//   - 스카프(red) vs 세 자리 뒤 배경 주색 차 ≥ 30, 마른 수건(tealL) vs 건조대 뒤 ≥ 30
//   그리고 이 배경에서 새로 생긴 것:
//   - 물탱크 몸(배경, 외곽선 없음) 주색 vs 위쪽 하늘·아래쪽 벽 주색 차 ≥ 30 (설계 C7: 물탱크 몸은 배경, 외곽선 없이도 덩어리로 읽혀야 함)
//   - 관(물건 lav) vs 관 뒤 배경 주색 차 ≥ 30, 대야(teal) vs 대야 뒤(탱크 윗면·하늘) ≥ 30
//   - 스카프 세 자리 걸린 점에 배경 쇠(dusk) 픽셀이 있다(걸 데가 그림으로 보임)
//   - 안테나 왼쪽 바닥(x 16~45, y 200~252)과 세 사람 시작 자리 주변 바닥에 바닥 세 색(lint·purL·바랜 cotton) 밖 픽셀이 5% 미만(볼거리가 발밑을 어지럽히지 않음)

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { fill, stamp, outlined } from '../../../art/lib/texture.mjs';
import { W, H, SPOT, TANK, START, FLOOR_TOP, BLEACH_GAP, bgDraw } from '../../../art/scenes/rooftop_scarf.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const R = (img, x, y, w, h, c) => img.rect(x, y, w, h, c);

const bg = new Image(W, H);
bgDraw(bg);

// ───────────── 임시 물건(시안 모양 그대로, 물건 시트가 생기면 지운다) ─────────────
const PIPE_X = 234, PIPE_END = 206;
const BASIN = [223, 126, 22, 10];
const PALLET = [162, 212, 50, 14];
const TOWEL = [148, 180, 18, 16];
const fg = new Image(W, H);
const obj = (body) => { const t = new Image(W, H); body(t); fg.blit(outlined(t), 0, 0); };
obj((t) => { // 관 + 끼인 공
  R(t, PIPE_X - 2, 166, TANK[0] - PIPE_X + 2, 5, C.lav); R(t, PIPE_X - 2, 166, TANK[0] - PIPE_X + 2, 1, C.lint);
  R(t, PIPE_X - 2, 166, 5, PIPE_END - 166, C.lav); R(t, PIPE_X - 2, 166, 1, PIPE_END - 166, C.lint);
  stamp(t, PIPE_X - 3, PIPE_END - 1, ['.rrrr.', 'rLLrrr', 'rLrrrr', 'rrrrrr', '.rrrr.'], { r: C.yel, L: C.yelL });
  R(t, PIPE_X - 3, PIPE_END - 2, 7, 2, C.dusk);
});
obj((t) => { const [x0, y0, w, h] = BASIN; fill(t, x0, y0, w, h, (x, y) => { const i = Math.floor((y - y0) / 3); if (x < x0 + i || x >= x0 + w - i) return undefined; return y === y0 ? C.lint : x < x0 + i + 3 ? C.tealM : C.teal; }); });
obj((t) => { const [x0, y0, w, h] = PALLET; fill(t, x0, y0, w, h, (x, y) => (y === y0 ? C.woodL : (x - x0) % 13 === 12 ? C.woodD : y === y0 + h - 1 ? C.woodD : C.wood)); });
obj((t) => { const [x0, y0, w, h] = TOWEL; fill(t, x0, y0, w, h, (x, y) => (y < y0 + 2 ? C.tealM : (x - x0) % 6 === 5 ? C.tealM : y > y0 + h - 3 ? C.tealM : C.tealL)); });
obj((t) => stamp(t, SPOT.antenna[0], SPOT.antenna[1] - 2, [
  'rr....................', 'rLrr.......rrr........', '.rLLrrr..rrLLrrr...r..', '..rrLLLrrLLLrrLLrrrLr.',
  '...rrrrLLLrrr.rrLLLrr.', '......rrrr......rrr.r.', '...................r..',
], { r: C.red, L: C.redL }));

// ───────────── 세 사람(배포 시트 첫 칸, 왼쪽을 봄) ─────────────
function readIndexedPng(file) {
  const buf = readFileSync(file);
  let p = 8, w = 0, h = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8);
    if (type === 'IHDR') { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); if (buf[p + 17] !== 3) throw new Error('인덱스 PNG만 읽는다'); }
    if (type === 'IDAT') idat.push(buf.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const img = new Image(w, h);
  for (let y = 0; y < h; y++) {
    if (raw[y * (w + 1)] !== 0) throw new Error('필터 0만 읽는다');
    for (let x = 0; x < w; x++) { const i = raw[y * (w + 1) + 1 + x]; img.c[y * w + x] = i >= 32 ? EMPTY : i; }
  }
  return img;
}
const people = new Image(W, H);
for (const [id, [sx, sy]] of Object.entries(START)) {
  const meta = JSON.parse(readFileSync(join(ROOT, 'public/sprites', `${id}-base.json`), 'utf8'));
  const sheet = readIndexedPng(join(ROOT, 'public/sprites', meta.image));
  const [cw, ch] = meta.cell, [ax, ay] = meta.anchor;
  const cell = new Image(cw, ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) cell.set(x, y, sheet.get(x, y));
  people.blit(cell, sx - (cw - ax), sy - ay, { flipAx: cw / 2 });
}

// ───────────── 검사 ─────────────
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const mainColor = (img, x0, y0, w, h) => {
  const n = new Map();
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const c = img.get(x, y); if (c !== EMPTY) n.set(c, (n.get(c) ?? 0) + 1); }
  return [...n].sort((a, b) => b[1] - a[1])[0][0];
};
const dY = (a, b) => Math.abs(Y[a] - Y[b]);

check(bg.w === 480 && bg.h === 270, '480×270');
check(!bg.c.includes(EMPTY), '빈 칸 없음');
check(!bg.c.includes(C.ink) && !bg.c.includes(C.hint), '배경에 ink(0)·hint(31) 없음');
const bgBytes = indexedPng(bg, 1).length;
check(bgBytes <= 100 * 1024, `배경 1배 PNG ${bgBytes} bytes ≤ 100KB`);

const skyMain = mainColor(bg, 0, 0, W, 166);
check(Y[skyMain] >= 218, `하늘 주색 #${skyMain}(Y${Y[skyMain]}) ≥ 218`);
const floorMain = mainColor(bg, 0, 214, W, 44);
const MAIN = { 'ノビー 셔츠': C.red, 'ノビー 바지': C.dusk, 'ズッシー 멜빵': C.teal, 'ズッシー 셔츠': C.white, 'プピ 우비': C.yel };
for (const [name, c] of Object.entries(MAIN)) check(dY(c, floorMain) >= 30, `바닥 주색 #${floorMain}(Y${Y[floorMain]}) vs ${name}(Y${Y[c]}) 차 ${dY(c, floorMain)} ≥ 30`);
for (const [name, [hx, hy]] of Object.entries(SPOT)) {
  const back = mainColor(bg, hx + 2, hy - 2, 20, 7);
  check(dY(C.red, back) >= 30, `스카프 red(Y${Y[C.red]}) vs ${name} 자리 뒤 #${back}(Y${Y[back]}) 차 ${dY(C.red, back)} ≥ 30`);
  let hook = false;
  for (let y = hy - 1; y <= hy + 1; y++) for (let x = hx - 1; x <= hx + 1; x++) if (bg.get(x, y) === C.dusk) hook = true;
  check(hook, `${name} 걸린 점 (${hx}, ${hy}) ±1에 쇠(dusk) 픽셀 있음`);
}
const towelBack = mainColor(bg, ...TOWEL);
check(dY(C.tealL, towelBack) >= 30, `마른 수건 tealL(Y${Y[C.tealL]}) vs 뒤 #${towelBack}(Y${Y[towelBack]}) 차 ${dY(C.tealL, towelBack)} ≥ 30`);
{
  const [x0, y0, w, h] = TANK;
  const body = mainColor(bg, x0 + 4, y0 + 2, w - 12, h - 4);
  const above = mainColor(bg, x0, y0 - 12, w, 8);
  const below = mainColor(bg, x0 + 8, 180, w - 16, 14);
  check(dY(body, above) >= 30, `물탱크 몸 #${body}(Y${Y[body]}) vs 위 하늘 #${above}(Y${Y[above]}) 차 ${dY(body, above)} ≥ 30`);
  check(dY(body, below) >= 30, `물탱크 몸 #${body}(Y${Y[body]}) vs 밑 벽 #${below}(Y${Y[below]}) 차 ${dY(body, below)} ≥ 30`);
  // 윗변 줄 하나하나가 하늘과 30 이상(#1584 이름 맞히기 4번: 윗줄 white·cotton이 하늘에 녹아 대야가 떠 보였다)
  const rim = mainColor(bg, x0 + 1, y0, w - 8, 1);
  check(dY(rim, above) >= 30, `물탱크 윗변 줄 #${rim}(Y${Y[rim]}) vs 위 하늘 #${above}(Y${Y[above]}) 차 ${dY(rim, above)} ≥ 30`);
  const left = mainColor(bg, x0, y0 + 2, 1, h - 2);
  const leftBack = mainColor(bg, x0 - 6, y0 + 2, 4, h - 2);
  check(dY(left, leftBack) >= 30, `물탱크 왼쪽 끝 줄 #${left}(Y${Y[left]}) vs 왼쪽 뒤 #${leftBack}(Y${Y[leftBack]}) 차 ${dY(left, leftBack)} ≥ 30`);
  const pipeBack = mainColor(bg, PIPE_X - 2, 172, 5, PIPE_END - 172);
  check(dY(C.lav, pipeBack) >= 30, `관 lav(Y${Y[C.lav]}) vs 관 뒤 #${pipeBack}(Y${Y[pipeBack]}) 차 ${dY(C.lav, pipeBack)} ≥ 30`);
  const basinBack = mainColor(bg, ...BASIN);
  check(dY(C.teal, basinBack) >= 30, `대야 teal(Y${Y[C.teal]}) vs 대야 뒤 #${basinBack}(Y${Y[basinBack]}) 차 ${dY(C.teal, basinBack)} ≥ 30`);
}
const busy = (x0, y0, w, h) => {
  let n = 0;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (![C.lint, C.purL, C.cotton].includes(bg.get(x, y))) n++;
  return n / (w * h);
};
{
  const b = busy(16, 200, 30, 53);
  check(b < 0.05, `안테나 왼쪽 바닥(x 16~45, y 200~252) 바닥 세 색 밖 ${(b * 100).toFixed(1)}% < 5%`);
  const s = busy(320, 214, 140, 40);
  check(s < 0.05, `시작 자리 바닥(x 320~459, y 214~253) 바닥 세 색 밖 ${(s * 100).toFixed(1)}% < 5%`);
  // 물 퍼즐 자리(깔판·대야·물탱크 밑) 바닥에 흰 바랜 점 0: 물 자국으로 읽히지 않게(Kai #1597 리뷰)
  const [gx0, gx1] = BLEACH_GAP;
  let white = 0;
  for (let y = FLOOR_TOP + 3; y < 258; y++) for (let x = gx0; x <= gx1; x++) if (bg.get(x, y) === C.cotton) white++;
  check(white === 0, `물 퍼즐 자리 바닥(x ${gx0}~${gx1}, y ${FLOOR_TOP + 3}~257) 흰 바랜 점(cotton) ${white}개 = 0`);
}

// ───────────── 출력 ─────────────
const scene = new Image(W, H);
scene.blit(bg, 0, 0); scene.blit(fg, 0, 0); scene.blit(people, 0, 0);
writeFileSync(join(HERE, 'rooftop_scarf-bg-1x.png'), indexedPng(bg, 1));
writeFileSync(join(HERE, 'rooftop_scarf-bg-2x.png'), indexedPng(bg, 2));
writeFileSync(join(HERE, 'rooftop_scarf-bg-scene-2x.png'), indexedPng(scene, 2));
{
  const sketch = readIndexedPng(join(HERE, 'rooftop_scarf-bg-sketch-2x.png'));
  const vs = new Image(W * 2, H * 4 + 8, C.dusk);
  vs.blit(sketch, 0, 0);
  const big = new Image(W * 2, H * 2);
  for (let y = 0; y < H * 2; y++) for (let x = 0; x < W * 2; x++) big.set(x, y, scene.get(x >> 1, y >> 1));
  vs.blit(big, 0, H * 2 + 8);
  writeFileSync(join(HERE, 'rooftop_scarf-bg-vs-2x.png'), indexedPng(vs, 1));
}
{
  const S = 2, w = W * S, h = H * S;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = Y[scene.get(Math.floor(x / S), Math.floor(y / S))];
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  writeFileSync(join(HERE, 'rooftop_scarf-bg-gray-2x.png'), Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
