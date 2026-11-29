// 빨래방 v2 N11 묵직이(ズッシー) 얼굴 덮은 수건 미리보기·검사 (#1067, laundromat-v2.md 7절 3번·9-2절 N11).
// 원본: art/scenes/laundromat.towel.mjs `faceTowel`, 시트 anim art/scenes/laundromat.mjs `towel.fall` → `towel.face`(머리 위 anchor) → `towel.slide`.
// 실행: node docs/design/screens/laundromat-v2-face-preview.mjs
// 출력(같은 폴더):
//   laundromat-v2-face-4x.png        ズッシー 서 있기 머리 둘레 4배: 맨얼굴 / face 세 칸(내려앉기·멈춤·흘러내림), 위 줄 오른쪽 봄·아래 줄 왼쪽 봄
//   laundromat-v2-face-1x.png        진짜 배경 한 화면 1배: 수건 상자 밑(발 132,244)에서 얼굴을 덮은 순간
//   laundromat-v2-face-anim-3x.png   ③ 흐름 APNG(진짜 배경 자른 곳 3배): fall 3칸 → face 3칸 → slide 3칸 → 바닥 더미(N3). 칸 시간은 시트 ms 그대로
//   laundromat-v2-face-anim-left-3x.png  같은 흐름, 왼쪽 봄(정답 길: 자판기에서 와서 x 132에 선 판, #1095 PM 리뷰). 수건이 가슴 앞을 지나 등 쪽 더미로 간다
// 검사(어기면 종료 코드 1):
//   - 멈춤 칸(face[1])이 얼굴 상자 안 눈 줄(+14~+19) 전부와 코·입(+20~+21의 앞쪽 반)의 맨얼굴 픽셀을 0px 남긴다(오른쪽·왼쪽 봄 둘 다).
//     +20~+21 뒤쪽 반(두 자락 사이 볼·수염)은 보여도 된다
//   - 같은 칸에서 턱(+22~+25) 맨얼굴 픽셀이 20px 이상 보인다("천 밑에 얼굴이 있다", 반구 헬멧으로 안 읽히게)
//   - 앞·뒤 두 끝에 단 띠(M 가로줄) 2줄 이상 + 술(한 칸 걸러 빈 칸) 2개 이상
//   - 흘러내림(face[2]) → slide → 바닥 더미: 칸 사이 그림 가운데 이동 21px 안(발 y 244·252, 오른쪽·왼쪽 봄 네 경우)

import { writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, EMPTY, Image, indexedPng, animatedPng } from '../../../art/lib/pixel.mjs';
import { SCENE } from '../../../art/scenes/laundromat.mjs';
import { ANCHOR_ORIGIN } from '../../../art/scene-build.mjs';
import { FACE_TOWEL_ROWS_RAW } from '../../../art/scenes/laundromat.towel.mjs';
import { drawFrame, pose } from '../../../art/sprites/mukjik.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 480, H = 270;
const problems = [];
const A = SCENE.anims;
const FALL = A['towel.fall'], FACE = A['towel.face'], SLIDE = A['towel.slide'];
const save = (name, img) => writeFileSync(join(HERE, name), indexedPng(img));
const only = (d) => { const t = new Image(W, H); d(t); return t; };
const pixels = (img) => { const out = []; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) { const c = img.get(x, y); if (c !== EMPTY) out.push([x, y, c]); } return out; };
const center = (img) => { const p = pixels(img); const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };

// ── ズッシー 서 있기 칸(public/sprites/mukjik-base.json anchor [27, 64], head [12, 2, 24, 24]) + 엔진 headPlace 규칙
const { K } = drawFrame(pose('stand', 0));
K.outline();
const AXC = 27, FB = [12, 2, 24, 24];
const [OX, OY] = ANCHOR_ORIGIN;
/** 서 있기 칸 하나 + 머리 위 칸들을 발 (fx, fy), 방향 facing으로 그린 층(사람 층 / 머리 위 층) */
function layers(fx, fy, facing, heads) {
  const body = new Image(W, H), head = new Image(W, H);
  const x0 = fx - AXC, y0 = fy - 64;
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 48; x++) {
      const c = K.get(x, y);
      if (c !== EMPTY) body.set(facing > 0 ? x0 + x : fx + (AXC - 1 - x), y0 + y, c);
    }
  const fcx = facing > 0 ? x0 + FB[0] + FB[2] / 2 : fx + AXC - FB[0] - FB[2] / 2;
  const fty = y0 + FB[1];
  for (const d of heads)
    for (const [x, y, c] of pixels(only(d))) {
      const rx = x - OX, ry = y - OY, sx = facing > 0 ? fcx + rx : fcx - 1 - rx;
      if (sx >= 0 && sx < W && fty + ry >= 0 && fty + ry < H) head.set(sx, fty + ry, c);
    }
  return { body, head, face: { x: facing > 0 ? x0 + FB[0] : fx + AXC - FB[0] - FB[2], y: fty } };
}
function scene(flags = {}, extra = []) {
  const img = new Image(W, H);
  SCENE.bg(img);
  for (const [key, o] of Object.entries(SCENE.objects)) {
    let d = o.draw;
    for (const s of o.states ?? []) if (Object.entries(s.when.flags).every(([k, v]) => (flags[k] ?? false) === v)) { d = s.draw; break; }
    if (key === 'towel' && flags.hideTowel) continue;
    if (key === 'magpie' && flags['magpie.gone']) continue;
    if (d) d(img);
  }
  for (const l of extra) img.blit(l, 0, 0);
  return img;
}
const crop = (img, x0, y0, w, h) => { const o = new Image(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.c[y * w + x] = img.c[(y0 + y) * img.w + x0 + x]; return o; };
const scale = (img, k) => { const o = new Image(img.w * k, img.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.c[y * o.w + x] = img.c[Math.floor(y / k) * img.w + Math.floor(x / k)]; return o; };
function strip(imgs, cols) {
  const w = imgs[0].w, h = imgs[0].h, rows = Math.ceil(imgs.length / cols);
  const o = new Image(cols * (w + 1) - 1, rows * (h + 1) - 1);
  o.c.fill(C.dusk);
  imgs.forEach((im, i) => o.blit(im, (i % cols) * (w + 1), Math.floor(i / cols) * (h + 1)));
  return o;
}

const FEET = [132, 244]; // 수건 상자(116,40 32×36) 가운데 x, 걷기 영역 위 끝
const down = { 'magpie.gone': true, 'towel.down': true };
const air = { 'magpie.gone': true, hideTowel: true };

// ── 1. 4배 머리 둘레
const rows4 = [];
for (const facing of [1, -1]) {
  for (const heads of [[], ...FACE.frames.map((d) => [d])]) {
    const { body, head } = layers(FEET[0], FEET[1], facing, heads);
    rows4.push(crop(scene(air, [body, head]), FEET[0] - 30, FEET[1] - 74, 60, 50));
  }
}
save('laundromat-v2-face-4x.png', scale(strip(rows4, 4), 4));
{
  const { body, head } = layers(FEET[0], FEET[1], 1, [FACE.frames[1]]);
  save('laundromat-v2-face-1x.png', scene(air, [body, head]));
}

// ── 2. 가림 검사(멈춤 칸)
for (const facing of [1, -1]) {
  const bare = layers(FEET[0], FEET[1], facing, []);
  const { head, face } = layers(FEET[0], FEET[1], facing, [FACE.frames[1]]);
  let eyes = 0, chin = 0;
  const midX = face.x + FB[2] / 2;
  for (let ry = 14; ry <= 25; ry++)
    for (let x = face.x; x < face.x + FB[2]; x++) {
      const y = face.y + ry;
      if (bare.body.get(x, y) === EMPTY || head.get(x, y) !== EMPTY) continue;
      const front = facing > 0 ? x >= midX - 1 : x < midX + 1;
      if (ry <= 19 || (ry <= 21 && front)) eyes++;
      else if (ry >= 22) chin++;
    }
  const side = facing > 0 ? '오른쪽 봄' : '왼쪽 봄';
  if (eyes) problems.push(`${side}: 눈·코·입 맨얼굴 ${eyes}px이 보인다`);
  if (chin < 20) problems.push(`${side}: 턱(+22~+25) 맨얼굴 ${chin}px < 20(반구 헬멧처럼 다 덮음)`);
  console.log(`${side}: 눈~입 보임 ${eyes}px, 턱 보임 ${chin}px`);
}

// ── 3. 두 끝 단 띠·술
{
  const R = FACE_TOWEL_ROWS_RAW, mid = Math.floor(R[0].length / 2);
  for (const [name, cols] of [['뒤 끝', [0, mid - 6]], ['앞 끝', [mid + 6, R[0].length]]]) {
    const band = R.filter((r) => { const s = r.slice(...cols); return /MMMM/.test(s) && !/[LA]/.test(s.replace(/\./g, '')); }).length;
    const fringeRow = [...R].reverse().find((r) => /[LMA]/.test(r.slice(...cols)));
    const fringe = (fringeRow.slice(...cols).match(/L\.(?=L)/g) ?? []).length;
    if (band < 2) problems.push(`${name}: 단 띠 ${band}줄 < 2`);
    if (fringe < 2) problems.push(`${name}: 술 ${fringe}개 < 2`);
    console.log(`${name}: 단 띠 ${band}줄, 술 ${fringe}개`);
  }
}

// ── 4. 흘러내림 → slide → 더미 칸 사이 이동
const pileOnly = new Image(W, H);
SCENE.objects.towel.states.find((s) => s.when.flags['towel.down']).draw(pileOnly);
for (const facing of [1, -1])
  for (const fy of [244, 252]) {
    const chain = [layers(FEET[0], fy, facing, [FACE.frames.at(-1)]).head, ...SLIDE.frames.map(only), pileOnly];
    for (let i = 1; i < chain.length; i++) {
      const [ax, ay] = center(chain[i - 1]), [bx, by] = center(chain[i]);
      const d = Math.hypot(bx - ax, by - ay);
      if (d > 21) problems.push(`${facing > 0 ? '오른쪽' : '왼쪽'} 봄·발 y ${fy}: ${i - 1} → ${i} 가운데 이동 ${d.toFixed(1)}px > 21`);
    }
  }

// ── 5. ③ 흐름 APNG(오른쪽 봄 / 왼쪽 봄 = 정답 길)
for (const [facing, name] of [[1, 'laundromat-v2-face-anim-3x.png'], [-1, 'laundromat-v2-face-anim-left-3x.png']]) {
  const frames = [];
  const win = (img) => crop(img, 84, 52, 120, 200);
  const stand = (heads) => { const l = layers(FEET[0], FEET[1], facing, heads); return [l.body, l.head]; };
  frames.push({ img: win(scene({ 'magpie.gone': true }, stand([]))), ms: 600 });
  FALL.frames.forEach((d, i) => { const [b] = stand([]); frames.push({ img: win(scene(air, [b, only(d)])), ms: FALL.ms[i] }); });
  FACE.frames.forEach((d, i) => frames.push({ img: win(scene(air, stand([d]))), ms: FACE.ms[i] }));
  SLIDE.frames.forEach((d, i) => { const [b] = stand([]); frames.push({ img: win(scene(air, [b, only(d)])), ms: SLIDE.ms[i] }); });
  frames.push({ img: win(scene(down, stand([]))), ms: 1200 });
  writeFileSync(join(HERE, name), animatedPng(frames, 3));
}
{
  const total = [...FALL.ms, ...FACE.ms, ...SLIDE.ms].reduce((a, b) => a + b, 0);
  console.log(`③ 수건 연출 합 ${total}ms (fall ${FALL.ms.reduce((a, b) => a + b)} + face ${FACE.ms.reduce((a, b) => a + b)} + slide ${SLIDE.ms.reduce((a, b) => a + b)})`);
}

if (problems.length) {
  for (const p of problems) console.error(`✗ ${p}`);
  process.exit(1);
}
console.log('ok: N11 얼굴 덮은 수건 미리보기, 검사 통과');
