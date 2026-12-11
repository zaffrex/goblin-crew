// 화면 2 `park_fountain` v2 ★ 큰 웃음(2번 `bag_pop`) 말풍선 없는 칸 모음: B' 사진 셈 미리 보기 (#802, 설계 #1437 3절 ⓡ″, 결정 eadfaf00 3절)
// 화면 JSON이 아직 없어서 `frames.ts --no-bubble`을 못 돌린다. 그래서 **이미 그린 칸**(완성 배경 + 배포 물건 시트 + 봉지 칸 N3·N4·N6 +
// `パン！` + 세 사람 시트)을 설계 show 줄 순서대로 손으로 붙인다. 판정 사진이 아니다. 판정은 JSON PR의 `frames.ts --no-bubble` 모음으로 한다.
// 근사: 세 사람 자리는 시작 자리(설계 1-2절 숫자)를 봉지 옆으로 당긴 값, 분수 물줄기(엔진 효과)는 안 그린다, 칸 사이 시간은 안 맞춘다.
// 실행: node docs/design/screens/park_fountain-star-preview.mjs
// 출력(같은 폴더):
//   park_fountain-star-nobubble-1x.png  한 칸 = 화면 전체 480×270, 세로 6칸(원래 크기. 휴대폰 M3에서 1.44배로 보이는 것과 가깝게 보려면 이 파일을 그대로 본다)
//   park_fountain-star-nobubble-4x.png  봉지 둘레(x 330~450, y 140~215)만 4배, 같은 6칸 가로로
//   순서: S0 셋업(바닥에 부푼 봉지, ズッシー 옆) | S1 발 듦 | S2 쿵 = 터짐 + パン！ + 비둘기 펄쩍 | S3 관리인 자면서 탁 | S4 자명종 튐 + 오리 퍼덕 | S5 끝(부스러기)
// 검사(어기면 종료 코드 1): S0에 빵 속살(yel·yelL) 0px이고 부푼 봉지(tan) ≥ 30px(셋업이 그림), S2·S5에 빵 속살 ≥ 4px이고 tan이 S0보다 적음(반전이 그림),
//   S2·S3·S4가 S0과 봉지 밖에서도 다름(곁 반응이 그림으로 보임: 비둘기·관리인·자명종·오리), 설계 ⓡ″ show 줄의 anim이 배포 시트에 다 있음(`floor.pigeons_hop` 빼고, 41번 칸으로 대신).
//   정보(실패 아님): `パン！` 시작 칸이 ズッシー 쿵 칸·プピ와 겹친 px를 고정 점 후보(옆·위로 옮김)마다.

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { bagOnFloor, bagBurst, crumbsOnFloor, PAN_TEXT_SPOT } from '../../../art/scenes/park_fountain.bag.mjs';
import { buildFxText } from '../../../art/ui/fx-text-build.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const W = 480, H = 270;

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

const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };

// ── 배포 물건 시트(엔진이 읽는 것과 같은 파일)
const bg = readIndexedPng(join(ROOT, 'public/scenes/park_fountain-bg.png'));
const meta = JSON.parse(readFileSync(join(ROOT, 'public/scenes/park_fountain-objects.json'), 'utf8'));
const sheet = readIndexedPng(join(ROOT, 'public/scenes', meta.image));
function put(dst, i) {
  const [sx, sy, sw, sh] = meta.frames[i].src, [ax, ay] = meta.frames[i].at;
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const c = sheet.get(sx + x, sy + y);
    if (c !== EMPTY) dst.set(ax + x, ay + y, c);
  }
}
const A = meta.anims;
// 설계 #1437 3절 ⓡ″: common.stomp → bag.pop + pan_text + floor.pigeons_hop → keeper.swat_quick → alarm_clock.spring + duck.flap
for (const name of ['keeper.swat_quick', 'alarm_clock.spring', 'duck.flap']) check(A[name]?.frames.length > 0, `시트에 ${name} 있음`);
check(!A['floor.pigeons_hop'], '`floor.pigeons_hop`은 아직 이름이 없음(JSON PR에서 41번 칸 하나로 만듦) → 여기선 41번 칸을 직접 붙임');
const PIGEON_HOP = A['floor.pigeons_perch'].frames[0];

// ── 세 사람(시트 칸 n = x n×48, 한 줄)
const sprite = (id) => {
  const m = JSON.parse(readFileSync(join(ROOT, 'public/sprites', `${id}-base.json`), 'utf8'));
  return { m, s: readIndexedPng(join(ROOT, 'public/sprites', m.image)) };
};
const SP = { jjuk: sprite('jjuk'), mukjik: sprite('mukjik'), ppik: sprite('ppik') };
const cellOf = (id, n) => {
  const { m, s } = SP[id], [cw, ch] = m.cell;
  const cell = new Image(cw, ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) cell.set(x, y, s.get(n * cw + x, y));
  return cell;
};
const bodyX = (cell) => { let x0 = Infinity, x1 = -1; for (let y = 0; y < cell.h; y++) for (let x = 0; x < cell.w; x++) if (cell.get(x, y) !== EMPTY) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } return [x0, x1]; };
/** 몸(idle 칸) 오른쪽 끝이 right가 되게, 또는 왼쪽 끝이 left가 되게 세운다. 발 y = 200(HIGH_TARGET_LINE 줄). 왼쪽 보기는 칸 반전. */
function stander(id, { left, right, faceLeft = false }) {
  const idle = cellOf(id, SP[id].m.anims.idle.frames[0]);
  let [x0, x1] = bodyX(idle);
  if (faceLeft) [x0, x1] = [idle.w - 1 - x1, idle.w - 1 - x0];
  const ox = right !== undefined ? right - x1 : left - x0;
  return { id, ox, oy: 200 - SP[id].m.anchor[1], faceLeft, box: [ox + x0, ox + x1] };
}
// ズッシー 몸 오른쪽 끝 387 = 바닥 봉지 N3 왼쪽(388) 바로 옆(설계 3절 "맞닿음 0px"). ノビー는 그 왼쪽, プピ는 봉지 오른쪽 401부터 왼쪽을 봄.
const Z = stander('mukjik', { right: 387 });
const N = stander('jjuk', { right: Z.box[0] - 3 });
const P = stander('ppik', { left: 401, faceLeft: true });
console.log(`자리(근사): ノビー x ${N.box.join('~')} · ズッシー x ${Z.box.join('~')} · プピ x ${P.box.join('~')} (시작 자리 322~350 · 355~392 · 401~432를 봉지 옆으로 당김)`);
function draw(dst, st, n) {
  const cell = cellOf(st.id, n);
  if (st.faceLeft) dst.blit(cell, st.ox, st.oy, { flipAx: cell.w / 2 });
  else dst.blit(cell, st.ox, st.oy);
}

// ── パン！ (src/core/fxText.ts fxTextAt 셈: 칸 아래 끝 = y − 4 − floor(t/6), x = x − floor(w/2))
const pan = buildFxText().items.find((it) => it.name === 'pan_text').img;
const panAt = (t) => ({ x: PAN_TEXT_SPOT.x - Math.floor(pan.w / 2), y: PAN_TEXT_SPOT.y - 4 - Math.floor(t / 6) - pan.h });

// ── 칸 6개
const stomp = SP.mukjik.m.anims['common.stomp'].frames; // [발 듦 …, cue = 발 닿음]
const cue = stomp[SP.mukjik.m.anims['common.stomp'].cue[0]];
const objDefault = (o) => o.default?.frame;
const PANELS = [
  { name: 'S0 셋업', zz: stomp[0], bag: 'floor', pan: null, over: {} },
  { name: 'S1 발 듦', zz: stomp[1], bag: 'floor', pan: null, over: {} },
  { name: 'S2 쿵', zz: cue, bag: 'burst', pan: 0, over: { pigeons: PIGEON_HOP } },
  { name: 'S3 탁', zz: stomp[stomp.length - 1], bag: 'crumbs', pan: 12, over: { keeper: A['keeper.swat_quick'].frames[0] } },
  { name: 'S4 튐·퍼덕', zz: SP.mukjik.m.anims.idle.frames[0], bag: 'crumbs', pan: 24, over: { alarm_clock: A['alarm_clock.spring'].frames[1], duck: A['duck.flap'].frames[0] } },
  { name: 'S5 끝', zz: SP.mukjik.m.anims.idle.frames[0], bag: 'crumbs', pan: null, over: {} },
];
function compose(p) {
  const im = new Image(W, H); im.blit(bg, 0, 0);
  for (const o of meta.objects) {
    const f = o.key in p.over ? p.over[o.key] : objDefault(o);
    if (f !== undefined && f !== null) put(im, f);
  }
  ({ floor: bagOnFloor, burst: bagBurst, crumbs: crumbsOnFloor })[p.bag](im);
  draw(im, N, SP.jjuk.m.anims.idle.frames[0]);
  draw(im, Z, p.zz);
  draw(im, P, SP.ppik.m.anims.idle.frames[0]);
  if (p.pan !== null) { const at = panAt(p.pan); im.blit(pan, at.x, at.y); }
  return im;
}
const shots = PANELS.map(compose);

// ── 검사: 셋업·반전이 그림인가 (봉지 둘레 x 380~410, y 160~205에서 색 셈)
const count = (im, cs, [x0, y0, x1, y1] = [380, 160, 410, 205]) => { let n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (cs.includes(im.get(x, y))) n++; return n; };
const BREAD = [C.yel, C.yelL];
// パン！ 글자도 yelL이라 빵 셈은 글자 칸 아래(y ≥ 189)만 본다
const breadIn = (im) => count(im, BREAD, [380, 189, 410, 205]);
const tanIn = (im) => count(im, [C.tan], [380, 186, 410, 205]);
check(breadIn(shots[0]) === 0 && tanIn(shots[0]) >= 30, `S0 셋업: 빵 속살 ${breadIn(shots[0])}px = 0, 부푼 봉지 tan ${tanIn(shots[0])}px ≥ 30 (터지기 전 모습이 그림)`);
for (const i of [2, 5]) check(breadIn(shots[i]) >= 4 && tanIn(shots[i]) < tanIn(shots[0]), `${PANELS[i].name}: 빵 속살 ${breadIn(shots[i])}px ≥ 4, tan ${tanIn(shots[i])} < S0 ${tanIn(shots[0])} (터짐이 그림)`);
const diffOutsideBag = (a, b) => { let n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (x >= 330 && x <= 450 && y >= 120) continue; if (a.get(x, y) !== b.get(x, y)) n++; } return n; };
for (const i of [2, 3, 4]) check(diffOutsideBag(shots[i], shots[0]) > 0, `${PANELS[i].name}: 봉지·세 사람 밖에서 S0과 다른 px ${diffOutsideBag(shots[i], shots[0])} > 0 (곁 반응이 그림)`);

// 정보: パン！ 시작 칸이 ズッシー 쿵 칸·プピ 서 있기 칸과 겹친 px. 고정 점 x를 오른쪽으로 dx 옮기면 어떻게 되나(근사 자리 기준)
{
  const overlap = (at, st, n) => {
    const cell = cellOf(st.id, n);
    let over = 0;
    for (let y = 0; y < pan.h; y++) for (let x = 0; x < pan.w; x++) {
      if (pan.get(x, y) === EMPTY) continue;
      let cx = at.x + x - st.ox; const cy = at.y + y - st.oy;
      if (st.faceLeft) cx = cell.w - 1 - cx;
      if (cx >= 0 && cy >= 0 && cx < cell.w && cy < cell.h && cell.get(cx, cy) !== EMPTY) over++;
    }
    return over;
  };
  const at0 = panAt(0);
  console.log(`info パン！ 시작 칸 x ${at0.x}~${at0.x + pan.w - 1}, y ${at0.y}~${at0.y + pan.h - 1}`);
  for (const [dx, dy] of [[0, 0], [4, 0], [8, 0], [0, -4], [0, -8], [0, -12], [0, -16], [0, -20]]) {
    const at = { x: at0.x + dx, y: at0.y + dy };
    console.log(`info   고정 점 (${PAN_TEXT_SPOT.x + dx}, ${PAN_TEXT_SPOT.y + dy}): ズッシー 쿵 칸 겹침 ${overlap(at, Z, cue)}px · プピ 겹침 ${overlap(at, P, SP.ppik.m.anims.idle.frames[0])}px`);
  }
}

// ── 출력
{
  const gap = 4, out = new Image(W, H * shots.length + gap * (shots.length - 1), C.ink);
  shots.forEach((im, n) => out.blit(im, 0, n * (H + gap)));
  writeFileSync(join(HERE, 'park_fountain-star-nobubble-1x.png'), indexedPng(out, 1));
}
{
  const [x0, y0, cw, ch] = [330, 140, 120, 76], gap = 2;
  const out = new Image(cw * shots.length + gap * (shots.length - 1), ch, C.ink);
  shots.forEach((im, n) => { for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) out.set(n * (cw + gap) + x, y, im.get(x0 + x, y0 + y)); });
  writeFileSync(join(HERE, 'park_fountain-star-nobubble-4x.png'), indexedPng(out, 4));
}
if (problems.length) { console.error(`\n${problems.length}건 실패`); process.exit(1); }
console.log('\n모두 통과');
