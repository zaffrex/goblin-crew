// 스테이지 5 `shop_tree` 물건 시트 2/2-a 미리보기·검사 (#1585): 트리 쪽 anim 7개를 배경 위에 칸마다 찍는다.
//   위 줄  R4 ★: `tree.cord_pull` 3칸(물통 낙하 자리와 같이) → `tree.spin` 4칸 → `tree.burst` 2칸(회전 뒤 트리 위)
//   아래 줄 실패: T1 `tree.tug_spin` 6칸 · T4 `tree.jolt` 2칸 · T2 `tree.burst_short` 2칸(트리 기본 위)
// 쓰는 그림은 art/scenes/shop_tree.objects.mjs OBJECTS·ANIMS 그대로다. 화면 중 트리·물통 쪽(x 136~319, y 84~251)만 잘라 붙인다.
// 검사(실패하면 exit 1):
//   1. 칸 시간: cord_pull 합 700ms(결정 145f6a5e, 24 + 42 = 66틱에 끝), spin 400ms(24틱), spin_more 800ms(H5 덧붙임 90틱 = 1500ms 안),
//      burst·burst_short 합 ≤ 양말 fly 합(설계 3-3, 2/2-b가 붙인 실제 합 = 둘 중 짧은 쪽). 모든 칸 50ms 배수(ADR-0007 5절).
//   2. 실패 반응(tug_spin·jolt)의 끝 칸 = 트리 기본 멈춘 모습(형식 4-2절, 끝나고 튀지 않게).
//   3. 트리 anim 칸은 전부 TREE_BOX 안(시트 1/2와 같은 칸 상자, 결정 212d2603 미리보기와 같은 뜻).
// 사용: node docs/design/screens/shop_tree-anims-a-preview.mjs → shop_tree-anims-a-2x.png
import { writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { W, H, bgDraw } from '../../../art/scenes/shop_tree.mjs';
import { OBJECTS, ANIMS } from '../../../art/scenes/shop_tree.objects.mjs';
import { BUCKET_FULL } from '../../../art/scenes/shop_tree.bucket.mjs';
import { TREE_BOX } from '../../../art/scenes/shop_tree.tree.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const problems = [];

const draw = (fn) => { const t = new Image(W, H); if (fn) fn(t); return t; };
const same = (a, b) => { for (let i = 0; i < W * H; i++) if (a.get(i % W, Math.floor(i / W)) !== b.get(i % W, Math.floor(i / W))) return false; return true; };

// 1. 칸 시간
const sum = (k) => ANIMS[k].ms.reduce((a, b) => a + b, 0);
const SOCK_FLY_MAX = Math.min(sum('sock_awning.fly'), sum('sock_floor.fly_slot')); // 2/2-b 양말 날기 실제 합(R4 덧붙임 0틱 조건)
for (const [k, want] of [['tree.cord_pull', 700], ['tree.spin', 400], ['tree.spin_more', 800]]) {
  console.log(`[1] ${k} ${sum(k)}ms`);
  if (sum(k) !== want) problems.push(`${k} 합 ${sum(k)}ms ≠ ${want}ms`);
}
if (sum('tree.spin_more') > 1500) problems.push(`tree.spin_more ${sum('tree.spin_more')}ms > H5 1500ms`);
for (const k of ['tree.burst', 'tree.burst_short']) {
  console.log(`[1] ${k} ${sum(k)}ms (양말 fly 상한 ${SOCK_FLY_MAX}ms)`);
  if (sum(k) > SOCK_FLY_MAX) problems.push(`${k} ${sum(k)}ms > 양말 fly ${SOCK_FLY_MAX}ms`);
}
for (const [k, a] of Object.entries(ANIMS)) {
  if (a.ms.length !== a.frames.length) problems.push(`${k} ms ${a.ms.length}개 ≠ 칸 ${a.frames.length}개`);
  for (const ms of a.ms) if (ms % 50) problems.push(`${k} ${ms}ms가 50ms 배수가 아니다`);
}

// 2. 실패 반응 끝 칸 = 멈춘 모습
const treeStill = draw(OBJECTS.tree.draw);
for (const k of ['tree.tug_spin', 'tree.jolt']) {
  const last = draw(ANIMS[k].frames.at(-1));
  const ok = same(last, treeStill);
  console.log(`[2] ${k} 끝 칸 = 트리 기본 ${ok ? '예' : '아니오'}`);
  if (!ok) problems.push(`${k} 끝 칸이 트리 기본 멈춘 모습과 다르다(끝나고 튐)`);
}

// 3. 트리 칸 상자
for (const [k, a] of Object.entries(ANIMS)) {
  if (a.object || !k.startsWith('tree.')) continue; // 트리가 그리는 anim만(2/2-b 물통·양말 anim은 b 미리보기)
  a.frames.forEach((f, i) => {
    const t = draw(f);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (t.get(x, y) === EMPTY) continue;
      if (x < TREE_BOX.x || x >= TREE_BOX.x + TREE_BOX.w || y < TREE_BOX.y || y >= TREE_BOX.y + TREE_BOX.h) {
        problems.push(`${k} 칸 ${i}: (${x},${y})가 TREE_BOX 밖`);
        return;
      }
    }
  });
}

// 그림: 장면 = 배경 + 물건(트리·물통·줄은 바꿔 끼움). 물통 낙하 칸은 BUCKET_FULL.fall(2/2-b `bucket.fall`과 같은 칸).
const CROP = { x: 136, y: 84, w: 184, h: 168 };
function scene({ tree, bucket, cord, ornaments = null }) {
  const img = draw(bgDraw);
  for (const layer of [tree, OBJECTS.mailbox.draw, bucket, cord, OBJECTS.sock_awning.draw, ornaments]) if (layer) img.blit(draw(layer), 0, 0);
  const out = new Image(CROP.w, CROP.h);
  for (let y = 0; y < CROP.h; y++) for (let x = 0; x < CROP.w; x++) out.set(x, y, img.get(CROP.x + x, CROP.y + y));
  return out;
}
const pic = (full) => (img) => img.blit(full, 0, 0);
const tied = OBJECTS.cord.states.find((s) => s.when.flags['bucket.down'] === undefined).draw; // N4
const slack = OBJECTS.cord.states[0].draw; // N5
const after = OBJECTS.tree.states[0].draw;
const landed = pic(BUCKET_FULL["N6'"]);

const top = [
  scene({ tree: OBJECTS.tree.draw, bucket: OBJECTS.bucket.draw, cord: tied }), // R4 직전(N4)
  ...ANIMS['tree.cord_pull'].frames.map((c, i) => scene({ tree: OBJECTS.tree.draw, bucket: i < 2 ? pic(BUCKET_FULL.fall[i]) : landed, cord: c })),
  ...ANIMS['tree.spin'].frames.map((t) => scene({ tree: t, bucket: landed, cord: slack })),
  ...ANIMS['tree.burst'].frames.map((o) => scene({ tree: after, bucket: landed, cord: slack, ornaments: o })),
];
const bottom = [
  ...ANIMS['tree.tug_spin'].frames.map((t) => scene({ tree: t, bucket: OBJECTS.bucket.draw, cord: OBJECTS.cord.draw })),
  ...ANIMS['tree.jolt'].frames.map((t) => scene({ tree: t, bucket: OBJECTS.bucket.draw, cord: OBJECTS.cord.draw })),
  ...ANIMS['tree.burst_short'].frames.map((o) => scene({ tree: OBJECTS.tree.draw, bucket: OBJECTS.bucket.draw, cord: OBJECTS.cord.draw, ornaments: o })),
];
const COLS = Math.max(top.length, bottom.length);
const sheet = new Image(COLS * (CROP.w + 4), CROP.h * 2 + 4);
top.forEach((s, i) => sheet.blit(s, i * (CROP.w + 4), 0));
bottom.forEach((s, i) => sheet.blit(s, i * (CROP.w + 4), CROP.h + 4));
writeFileSync(join(HERE, 'shop_tree-anims-a-2x.png'), indexedPng(sheet, 2));
console.log(`그림: shop_tree-anims-a-2x.png (위 R4 ${top.length}칸 / 아래 T1·T4·T2 ${bottom.length}칸)`);

if (problems.length) {
  console.error(`검사 실패 ${problems.length}건:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('검사 통과');
