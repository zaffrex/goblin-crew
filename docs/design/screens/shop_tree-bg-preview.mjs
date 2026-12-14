// 스테이지 5 `shop_tree` 배경 미리보기·검사 (#1585). 원본: art/scenes/shop_tree.mjs (배경)
// 실행: node docs/design/screens/shop_tree-bg-preview.mjs
// 출력(같은 폴더):
//   shop_tree-bg-1x.png        배경 전체 실제 크기(480×270). 진마씨가 보시는 기준
//   shop_tree-bg-2x.png        같은 그림 2배
//   shop_tree-bg-scene-2x.png  배경 + 시안 물건(우체통·토막·트리·대롱 양말·물통·바닥 줄) + 세 사람 시작 위치
//   shop_tree-bg-gray-2x.png   위 장면의 명도(흑백) 2배 (ADR-0007 3-6)
//   shop_tree-bg-vs-2x.png     위: 구도 시안(shop_tree-bg-sketch-2x.png) / 아래: 지금 배경 + 시안 물건
// 물건은 아직 물건 시트(art/scenes/shop_tree.objects.mjs)가 없어서 구도 시안(shop_tree-bg-sketch.mjs)이 그린 물건 층을 그대로 얹는다.
// 검사(어기면 종료 코드 1): 480×270, 빈 칸 없음, ink(0)·hint(31) 없음, 배경 PNG ≤ 100KB(ADR-0007 8절),
//   시안에서 정한 대비를 이제 진짜 배경으로 잰다(시안 shop_tree-bg-sketch.mjs와 같은 기준):
//   - 바닥 주색과 세 사람 주색 명도 차 ≥ 30 (3-4), 바닥 줄 yelL·yel vs 바닥 ≥ 30
//   - 우체통 red vs 뒤 ≥ 30, 물통 tealM vs 뒤 ≥ 30, 차양 윗면 vs 차양 위 양말 pinkL ≥ 30
//   - 분홍(pink·pinkL)은 배경에 0 (B' 셋업 = 트리 위 분홍 두 점만)
//   그리고 이 배경에서 새로 생긴 것:
//   - 트리 주색 vs 트리 뒤 배경 주색 ≥ 30 (트리 뒤를 밝게 둔다)
//   - 트리 둘레 배경에 노랑 0 (감긴 전구 줄이 노랑이라 트리 뒤 노란 점이 줄 길을 흐린다)
//   - 물통 손잡이 둘레·오른쪽 가게 배경에 노랑 0 (줄의 반대쪽 끝. 손잡이에서 줄이 벽 빛을 타고 계속 가 보이면 안 됨, Kai #1643)
//   - 차양 끝 쇠봉·끝 마개가 시안 자리 그대로(물통 밑면이 봉 위에 놓임, Sam #1585)
//   - free 띠(우체통 받침 오른쪽 ~ 트리 받침대 왼쪽)와 세 사람 시작 자리 바닥에 바닥 세 색(lint·purL·cotton) 밖 픽셀 5% 미만(볼거리가 발밑을 안 어지럽힘)
//   - 떨어진 물통 자리(N6') 바닥에 바닥 세 색 밖 픽셀 0 (떨어진 물통이 배경 무늬와 안 섞임)

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { W, H, AWN, ROD_OUT, bgDraw } from '../../../art/scenes/shop_tree.mjs';
import {
  decor, fg, decorFront, people, treeLayer, MB, BUCKET, BUCKET_Y, BUCKET_LANDED, SOCK_AWNING, TREE_X, BASE, START, WALK,
} from './shop_tree-bg-sketch.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));

const bg = new Image(W, H);
bgDraw(bg);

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
check(!bg.c.includes(C.pink) && !bg.c.includes(C.pinkL), '배경에 분홍(pink·pinkL) 0 (분홍은 양말에만)');

const floorMain = mainColor(bg, 0, 214, W, 44);
const MAIN = { 'ノビー 셔츠': C.red, 'ノビー 바지': C.dusk, 'ズッシー 멜빵': C.teal, 'ズッシー 셔츠': C.white, 'プピ 우비': C.yel };
for (const [name, c] of Object.entries(MAIN)) check(dY(c, floorMain) >= 30, `바닥 주색 #${floorMain}(Y${Y[floorMain]}) vs ${name}(Y${Y[c]}) 차 ${dY(c, floorMain)} ≥ 30`);
check(dY(C.yelL, floorMain) >= 30 && dY(C.yel, floorMain) >= 30, `바닥 줄 yelL·yel vs 바닥 차 ${dY(C.yelL, floorMain)}·${dY(C.yel, floorMain)} ≥ 30`);

const mbBack = mainColor(bg, MB.x0, MB.top, MB.x1 - MB.x0 + 1, 40);
check(dY(C.red, mbBack) >= 30, `우체통 red(Y${Y[C.red]}) vs 뒤 #${mbBack}(Y${Y[mbBack]}) 차 ${dY(C.red, mbBack)} ≥ 30`);
const bkBack = mainColor(bg, BUCKET.x0, BUCKET_Y, BUCKET.w, BUCKET.h);
check(dY(C.tealM, bkBack) >= 30, `물통 tealM(Y${Y[C.tealM]}) vs 뒤 #${bkBack}(Y${Y[bkBack]}) 차 ${dY(C.tealM, bkBack)} ≥ 30`);
const awnTop = mainColor(bg, SOCK_AWNING[0], AWN.top + 1, SOCK_AWNING[2], 1);
check(dY(C.pinkL, awnTop) >= 30, `차양 윗면 빛 줄 #${awnTop}(Y${Y[awnTop]}) vs 차양 위 양말 pinkL 차 ${dY(C.pinkL, awnTop)} ≥ 30 (R4 뒤)`);
{
  const treeMain = mainColor(treeLayer, TREE_X - 30, 96, 60, 100);
  // 트리 뒤: 트리 외곽 양옆 6px 띠(트리 몸 높이)
  const left = mainColor(bg, TREE_X - 44, 150, 6, 46), right = mainColor(bg, TREE_X + 39, 150, 6, 46), top = mainColor(bg, TREE_X - 14, 90, 6, 20);
  for (const [name, b] of [['왼쪽', left], ['오른쪽', right], ['꼭대기 옆', top]]) check(dY(treeMain, b) >= 30, `트리 주색 #${treeMain}(Y${Y[treeMain]}) vs ${name} 뒤 #${b}(Y${Y[b]}) 차 ${dY(treeMain, b)} ≥ 30`);
}
{
  // 트리 둘레(줄이 감기고 늘어지는 곳) 배경에 노랑 0: 전구 줄(yelL·yel·yelD)과 안 섞이게
  let yellow = 0;
  for (let y = 80; y < 200; y++) for (let x = TREE_X - 50; x <= TREE_X + 50; x++) if ([C.yel, C.yelL, C.yelD].includes(bg.get(x, y))) yellow++;
  check(yellow === 0, `트리 둘레 배경(x ${TREE_X - 50}~${TREE_X + 50}, y 80~199) 노랑 픽셀 ${yellow} = 0 (전구 줄과 안 섞임)`);
  // 물통 손잡이 둘레 + 오른쪽 가게(깃발 줄 오른쪽 끝 포함): 줄 반대쪽 끝
  let shopYellow = 0;
  for (let y = 24; y < 196; y++) for (let x = 280; x < W; x++) if ([C.yel, C.yelL, C.yelD].includes(bg.get(x, y))) shopYellow++;
  check(shopYellow === 0, `물통 손잡이 둘레·가게 배경(x 280~${W - 1}, y 24~195) 노랑 픽셀 ${shopYellow} = 0 (줄이 손잡이에서 끝나 보임)`);
}
{
  // 차양 끝 쇠봉·끝 마개(시안 #1640과 같은 자리)
  let rod = true;
  for (let x = AWN.x0 - ROD_OUT; x <= AWN.x1; x++) if (bg.get(x, AWN.top) !== C.dusk) rod = false;
  check(rod, `차양 윗면 앞 쇠봉 dusk 한 줄 x ${AWN.x0 - ROD_OUT}~${AWN.x1}, y ${AWN.top}`);
  const cap = bg.get(AWN.x0 - ROD_OUT, AWN.top + 1) === C.dusk && bg.get(AWN.x0 - 1, AWN.top - 1) === C.dusk;
  check(cap, `차양 끝 마개 ${ROD_OUT}×3 (x ${AWN.x0 - ROD_OUT}, y ${AWN.top - 1}~${AWN.top + 1})`);
}
const busy = (x0, y0, w, h) => {
  let n = 0;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (![C.lint, C.purL, C.cotton].includes(bg.get(x, y))) n++;
  return n / (w * h);
};
{
  const x0 = MB.x1 + 4, x1 = TREE_X - BASE.w / 2 - 4;
  const b = busy(x0, WALK.y0, x1 - x0 + 1, WALK.y1 - WALK.y0 + 1);
  check(b < 0.05, `free 띠 바닥(x ${x0}~${x1}, y ${WALK.y0}~${WALK.y1}) 바닥 세 색 밖 ${(b * 100).toFixed(1)}% < 5%`);
  const xs = Object.values(START).map(([x]) => x);
  const s0 = Math.min(...xs) - 24, s1 = Math.min(W - 1, Math.max(...xs) + 24);
  const s = busy(s0, 214, s1 - s0 + 1, 40);
  check(s < 0.05, `시작 자리 바닥(x ${s0}~${s1}, y 214~253) 바닥 세 색 밖 ${(s * 100).toFixed(1)}% < 5%`);
  const l = busy(...BUCKET_LANDED);
  check(l === 0, `떨어진 물통 자리 ${BUCKET_LANDED} 바닥 세 색 밖 ${(l * 100).toFixed(1)}% = 0`);
}

// ───────────── 출력 ─────────────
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
const scene = new Image(W, H);
scene.blit(bg, 0, 0); scene.blit(decor, 0, 0); scene.blit(fg, 0, 0); scene.blit(decorFront, 0, 0); scene.blit(people, 0, 0);
writeFileSync(join(HERE, 'shop_tree-bg-1x.png'), indexedPng(bg, 1));
writeFileSync(join(HERE, 'shop_tree-bg-2x.png'), indexedPng(bg, 2));
writeFileSync(join(HERE, 'shop_tree-bg-scene-2x.png'), indexedPng(scene, 2));
writeFileSync(join(HERE, 'shop_tree-bg-gray-2x.png'), grayPng(scene, 2));
{
  const sketch = readIndexedPng(join(HERE, 'shop_tree-bg-sketch-2x.png'));
  const vs = new Image(W * 2, H * 4 + 8, C.dusk);
  vs.blit(sketch, 0, 0);
  const big = new Image(W * 2, H * 2);
  for (let y = 0; y < H * 2; y++) for (let x = 0; x < W * 2; x++) big.set(x, y, scene.get(x >> 1, y >> 1));
  vs.blit(big, 0, H * 2 + 8);
  writeFileSync(join(HERE, 'shop_tree-bg-vs-2x.png'), indexedPng(vs, 1));
}
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
