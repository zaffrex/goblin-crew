// 스테이지 4 `rooftop_scarf` 종이 시험 "1배 흑백 이름 맞히기" 사진 (#1584, PM 12/14 코멘트, 아이디어 장 #1575).
// 행동 전 화면(시작 상태)을 1배·흑백(명도만)으로 찍고, 시작 상태 핫스팟마다 **번호만** 단다. 이름은 사진에 안 넣는다.
// 읽는 사람(이 판 설계 리뷰를 안 한 역할)은 번호마다 "뭐로 보이나" 한 낱말만 적는다. 설계 이름과 다르게 읽힌 칸은
// 그림 시작 전에 다시 칠할지 Luna·Kai가 정한다.
//
// 그림: 배경(art/scenes/rooftop_scarf.mjs) + 그려 둔 칸(스카프 S1, 관 막힘, 빈 대야, 봉에 걸친 마른 수건) + 아직 시트가 없는 깔판은
// 배경 미리보기(rooftop_scarf-bg-preview.mjs)와 같은 임시 모양 + 세 사람(배포 시트 첫 칸, 왼쪽을 봄).
// 다시 칠함(#1584 판정, Ben 첫 답 뒤): 2번 수건(상자로 읽힘) · 4번 대야(떠 보임 → 탱크 윗변 테 + 접촉 그늘) · 5번 관(옆 장대 → 엘보).
// 번호는 왼쪽 → 오른쪽 순서다(정답 순서와 무관하게 하려고). 번호표는 물건 그림을 안 덮는 자리에 둔다(검사).
//
// 실행: node docs/design/screens/rooftop_scarf-name-test.mjs
// 출력(같은 폴더):
//   rooftop_scarf-name-test-gray-1x.png  480×270 흑백 + 번호. 시험에 쓰는 사진
//   rooftop_scarf-name-test-gray-2x.png  같은 픽셀 2배(nearest). 화면에서 보기 편하게, 정보는 1배와 같음
// 정답 대조표(번호 → 핫스팟)는 이 파일 KEY에만 둔다. 읽는 사람에게는 사진 두 장만 준다.
// 빌드에 들어가지 않는 설계 자료다.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image } from '../../../art/lib/pixel.mjs';
import { fill, outlined } from '../../../art/lib/texture.mjs';
import { W, H, SPOT, START, bgDraw } from '../../../art/scenes/rooftop_scarf.mjs';
import { SCARF_S1, scarfAt } from '../../../art/scenes/rooftop_scarf.scarf.mjs';
import { BASIN_TOP, pipeStuck, basinEmpty } from '../../../art/scenes/rooftop_scarf.water.mjs';
import { rackTowel } from '../../../art/scenes/rooftop_scarf.towel.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));

// ───────────── 장면(시작 상태) ─────────────
const scene = new Image(W, H);
bgDraw(scene);

const things = new Image(W, H); // 물건만(번호표 겹침 검사용)
const PALLET = [162, 212, 50, 14];
// 수건: 첫 사진(e7c2ea4)은 임시 네모(세로 줄)라 "상자"로 읽혔다. 다시 칠한 판은 봉에 반 접혀 걸친 멈춘 모습(rooftop_scarf.towel.mjs).
things.blit(rackTowel(W, H), 0, 0);
{
  const t = new Image(W, H);
  const [x0, y0, w, h] = PALLET;
  fill(t, x0, y0, w, h, (x, y) => (y === y0 ? C.woodL : (x - x0) % 13 === 12 ? C.woodD : y === y0 + h - 1 ? C.woodD : C.wood));
  things.blit(outlined(t), 0, 0);
}
things.blit(pipeStuck(W, H), 0, 0);
things.blit(basinEmpty(W, H, BASIN_TOP), 0, 0);
scarfAt(things, SCARF_S1, SPOT.antenna);
scene.blit(things, 0, 0);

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
scene.blit(people, 0, 0);

// ───────────── 번호표 ─────────────
// 정답 대조표: 번호 → 핫스팟 ID(#1616 화면 JSON 시작 상태). 표 자리 [x, y]는 번호표 왼쪽 위(7×9).
const KEY = [
  { n: 1, id: 'scarf', at: [112, 90] }, //  안테나 스카프 위
  { n: 2, id: 'towel', at: [138, 184] }, // 건조대 수건 왼쪽
  { n: 3, id: 'mat', at: [183, 228] }, //   깔판 밑
  { n: 4, id: 'basin', at: [212, 124] }, // 물탱크 위 대야 왼쪽
  { n: 5, id: 'pipe', at: [221, 194] }, //  관 끝 왼쪽
];
const DIGITS = { // 3×5
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '##.', '..#', '##.'],
};
const TAG = { w: 7, h: 9 };
const tags = new Image(W, H);
for (const { n, at: [x0, y0] } of KEY) {
  tags.rect(x0, y0, TAG.w, TAG.h, C.ink);
  tags.rect(x0 + 1, y0 + 1, TAG.w - 2, TAG.h - 2, C.white);
  DIGITS[n].forEach((row, dy) => [...row].forEach((ch, dx) => { if (ch === '#') tags.set(x0 + 2 + dx, y0 + 2 + dy, C.ink); }));
}

// ───────────── 검사 ─────────────
const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const screenFile = join(ROOT, 'content/screens/rooftop_scarf.json');
const hotspots = existsSync(screenFile) ? JSON.parse(readFileSync(screenFile, 'utf8')).hotspots : null;
if (hotspots) {
  const startIds = Object.entries(hotspots).filter(([, h]) => !h.present).map(([id]) => id).concat(
    Object.entries(hotspots).filter(([, h]) => h.present && Object.values(h.present.flags).every((v) => v === false)).map(([id]) => id));
  check(startIds.sort().join() === KEY.map((k) => k.id).sort().join(), `번호 = 시작 상태 핫스팟 전부 (${startIds.length}개)`);
} else {
  console.log('skip 화면 JSON이 아직 main에 없음(#1616 드래프트) → 대조표는 #1616 시작 상태 5개 기준');
}
let overlap = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (tags.get(x, y) !== EMPTY && (things.get(x, y) !== EMPTY || people.get(x, y) !== EMPTY)) overlap++;
check(overlap === 0, `번호표가 물건·사람 그림을 덮는 픽셀 ${overlap} = 0`);
for (const { n, at: [x0, y0] } of KEY) check(x0 >= 0 && y0 >= 0 && x0 + TAG.w <= W && y0 + TAG.h <= H, `번호 ${n} 화면 안`);

// ───────────── 출력(흑백 = 명도만, 8비트 회색조 PNG) ─────────────
scene.blit(tags, 0, 0);
function grayPng(img, S) {
  const w = img.w * S, h = img.h * S;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = Y[img.get(Math.floor(x / S), Math.floor(y / S))];
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}
check(!scene.c.includes(EMPTY), '빈 칸 없음');
writeFileSync(join(HERE, 'rooftop_scarf-name-test-gray-1x.png'), grayPng(scene, 1));
writeFileSync(join(HERE, 'rooftop_scarf-name-test-gray-2x.png'), grayPng(scene, 2));
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
