// 스테이지 5 `shop_tree` 물건 시트 2/2-b 미리보기·검사 (#1585): 물통·우체통·양말·플러그 anim 11개를 배경 위에 칸마다 찍는다.
//   1줄 R4 ★ 끝: 회전 끝 칸(N2) → 양말 날기 A·B 같이(+ 장식 튐 첫 두 칸) → 도착(N8·N10)
//   2줄 R5: `sock_awning.slide` 7칸 → `bucket.catch` 2칸 (R5'은 catch_pair, 그림은 N9' 하나만 다름)
//   3줄 R1: `mailbox.rattle` + `plug.pop` 같이 5칸 / R6: `mailbox.rattle` + `plug.slot_sock_rattle` + `sock_floor.pop` 같이 5칸
//   4줄 T5·R4 `bucket.fall` 3칸 · T6 `sock_awning.rattle` 2칸 · R5' `bucket.catch_pair` 2칸
// 쓰는 그림은 art/scenes/shop_tree.objects.mjs OBJECTS·ANIMS 그대로다. 화면 중 x 56~311, y 84~251만 잘라 붙인다.
// 검사(실패하면 exit 1):
//   1. 칸 시간: slide 700ms(42틱 고정), 날기 A = B(같은 틱에 착), `tree.burst` 합 ≤ 날기 합(설계 3-3 Kai 리뷰, R4 덧붙임 0틱).
//      모든 칸 50ms 배수(ADR-0007 5절), ms 수 = 칸 수.
//   2. R1·R6 위상(설계 0-00 R6, Luna (나)): 같이 뜨는 줄의 0·1번 칸 ms가 같고, `sock_floor.pop` 0·1번 칸 픽셀 = `plug.slot_sock_rattle`
//      0·1번 칸 픽셀(겹쳐서 양말 하나로 보임). 우체통 떨림 방향 = 플러그·양말 떨림 방향.
//   3. 끝 칸 = 멈춘 모습: catch → N9, catch_pair → N9', fly → N8·N10, fall → N6'(형식 4-2절, 끝나고 튀지 않게).
//   4. R5 이음: slide 끝 칸 양말이 물통 입구(떨어진 물통 상자 위 6px 안)에 닿는다(다음 틱 catch, 설계 2-4 R5 순서).
// 사용: node docs/design/screens/shop_tree-anims-b-preview.mjs → shop_tree-anims-b-2x.png
import { writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { W, H, bgDraw } from '../../../art/scenes/shop_tree.mjs';
import { OBJECTS, ANIMS } from '../../../art/scenes/shop_tree.objects.mjs';
import { BUCKET_FULL, BUCKET_LANDED } from '../../../art/scenes/shop_tree.bucket.mjs';
import { MAILBOX_FULL, SOCK_SLOT_FULL } from '../../../art/scenes/shop_tree.mailbox.mjs';
import { AWNING_FULL } from '../../../art/scenes/shop_tree.awning.mjs';
import { TREE_FULL } from '../../../art/scenes/shop_tree.tree.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const problems = [];
const B_KEYS = ['bucket.fall', 'bucket.catch', 'bucket.catch_pair', 'mailbox.rattle', 'plug.pop', 'plug.slot_sock_rattle',
  'sock_awning.fly', 'sock_awning.rattle', 'sock_awning.slide', 'sock_floor.fly_slot', 'sock_floor.pop'];

const draw = (fn) => { const t = new Image(W, H); if (fn) fn(t); return t; };
const pic = (full) => (img) => img.blit(full, 0, 0);
const same = (a, b) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a.get(x, y) !== b.get(x, y)) return false; return true; };
const bbox = (img) => {
  let l = W, r = -1, t = H, b = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (img.get(x, y) !== EMPTY) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  return { l, r, t, b };
};
const sum = (k) => ANIMS[k].ms.reduce((a, b) => a + b, 0);

// 1. 칸 시간
for (const k of B_KEYS) {
  const a = ANIMS[k];
  if (!a) { problems.push(`${k} 없음`); continue; }
  if (a.ms.length !== a.frames.length) problems.push(`${k} ms ${a.ms.length}개 ≠ 칸 ${a.frames.length}개`);
  for (const ms of a.ms) if (ms % 50) problems.push(`${k} ${ms}ms가 50ms 배수가 아니다`);
  console.log(`[1] ${k} ${a.frames.length}칸 ${sum(k)}ms`);
}
if (sum('sock_awning.slide') !== 700) problems.push(`sock_awning.slide ${sum('sock_awning.slide')}ms ≠ 700ms(42틱 고정)`);
if (sum('sock_awning.fly') !== sum('sock_floor.fly_slot')) problems.push(`날기 A ${sum('sock_awning.fly')}ms ≠ B ${sum('sock_floor.fly_slot')}ms`);
const flyMin = Math.min(sum('sock_awning.fly'), sum('sock_floor.fly_slot'));
if (sum('tree.burst') > flyMin) problems.push(`tree.burst ${sum('tree.burst')}ms > 양말 날기 ${flyMin}ms (R4 덧붙임이 늘어남)`);
console.log(`[1] tree.burst ${sum('tree.burst')}ms ≤ 양말 날기 ${flyMin}ms`);

// 2. R1·R6 위상
const pop = ANIMS['sock_floor.pop'], slot = ANIMS['plug.slot_sock_rattle'], mb = ANIMS['mailbox.rattle'], plug = ANIMS['plug.pop'];
for (let i = 0; i < 2; i++) {
  for (const [k, a] of [['sock_floor.pop', pop], ['plug.slot_sock_rattle', slot], ['plug.pop', plug]]) {
    if (a.ms[i] !== mb.ms[i]) problems.push(`${k} ${i}번 칸 ${a.ms[i]}ms ≠ mailbox.rattle ${mb.ms[i]}ms`);
  }
  const ok = same(draw(pop.frames[i]), draw(slot.frames[i]));
  console.log(`[2] sock_floor.pop ${i}번 칸 = plug.slot_sock_rattle ${i}번 칸 ${ok ? '예' : '아니오'}`);
  if (!ok) problems.push(`sock_floor.pop ${i}번 칸 픽셀이 투입구 양말 떨림과 다르다(R6 깜빡임)`);
  const dirOf = (img, ref) => bbox(img).l - bbox(ref).l;
  const mbDx = dirOf(draw(mb.frames[i]), MAILBOX_FULL.empty), sockDx = dirOf(draw(slot.frames[i]), SOCK_SLOT_FULL.N10);
  if (mbDx !== sockDx) problems.push(`${i}번 칸 떨림 방향: 우체통 ${mbDx} ≠ 투입구 양말 ${sockDx}`);
}

// 3. 끝 칸 = 멈춘 모습
for (const [k, still] of [['bucket.catch', BUCKET_FULL.N9], ['bucket.catch_pair', BUCKET_FULL["N9'"]], ['bucket.fall', BUCKET_FULL["N6'"]],
  ['sock_awning.fly', AWNING_FULL.N8], ['sock_floor.fly_slot', SOCK_SLOT_FULL.N10]]) {
  const ok = same(draw(ANIMS[k].frames.at(-1)), still);
  console.log(`[3] ${k} 끝 칸 = 멈춘 모습 ${ok ? '예' : '아니오'}`);
  if (!ok) problems.push(`${k} 끝 칸이 멈춘 모습과 다르다(끝나고 튐)`);
}

// 4. R5 이음: 미끄러짐 끝 칸 양말 아래 끝이 물통 입구(위 끝) 6px 안
{
  const end = bbox(draw(ANIMS['sock_awning.slide'].frames.at(-1)));
  const [bx, by, bw] = BUCKET_LANDED;
  const ok = end.b >= by - 1 && end.b <= by + 6 && end.r >= bx && end.l <= bx + bw;
  console.log(`[4] slide 끝 칸 양말 (${end.l}~${end.r}, 아래 ${end.b}) ↔ 물통 입구 (${bx}~${bx + bw - 1}, 위 ${by}) ${ok ? '닿음' : '안 닿음'}`);
  if (!ok) problems.push('slide 끝 칸 양말이 물통 입구에 안 닿는다(받기 틱에 양말이 튐)');
}

// 그림: 장면 = 배경 + 물건(바꿔 끼움)
const CROP = { x: 56, y: 84, w: 256, h: 168 };
const DEF = {
  tree: OBJECTS.tree.draw, mailbox: OBJECTS.mailbox.draw, sock_slot: null, bucket: OBJECTS.bucket.draw, cord: OBJECTS.cord.draw,
  sock_awning: OBJECTS.sock_awning.draw, plug: null, sock_floor: null, ornaments: null,
};
const ORDER = ['tree', 'mailbox', 'sock_slot', 'bucket', 'cord', 'sock_awning', 'plug', 'sock_floor', 'ornaments'];
function scene(over) {
  const s = { ...DEF, ...over };
  const img = draw(bgDraw);
  for (const k of ORDER) if (s[k]) img.blit(draw(s[k]), 0, 0);
  const out = new Image(CROP.w, CROP.h);
  for (let y = 0; y < CROP.h; y++) for (let x = 0; x < CROP.w; x++) out.set(x, y, img.get(CROP.x + x, CROP.y + y));
  return out;
}
const after = OBJECTS.tree.states[0].draw;
const slack = OBJECTS.cord.states[0].draw;
const landed = pic(BUCKET_FULL["N6'"]);
const empty = pic(MAILBOX_FULL.empty);
const r4base = { tree: after, bucket: landed, cord: slack, mailbox: empty, sock_awning: null };
const fa = ANIMS['sock_awning.fly'].frames, fb = ANIMS['sock_floor.fly_slot'].frames, burst = ANIMS['tree.burst'].frames;
const rows = [
  [
    scene({ ...r4base, tree: pic(TREE_FULL.N2) }),
    ...fb.map((b, i) => scene({ ...r4base, sock_awning: fa[Math.min(i, fa.length - 1)], sock_slot: b, ornaments: burst[i] ?? null })),
  ],
  [
    ...ANIMS['sock_awning.slide'].frames.map((f) => scene({ bucket: landed, cord: slack, tree: after, mailbox: empty, sock_awning: f })),
    ...ANIMS['bucket.catch'].frames.map((f) => scene({ bucket: f, cord: slack, tree: after, mailbox: empty, sock_awning: null })),
  ],
  [
    ...plug.frames.map((p, i) => scene({ mailbox: mb.frames[i] ?? empty, plug: p })),
    ...pop.frames.map((p, i) => scene({ ...r4base, mailbox: mb.frames[i] ?? empty, sock_slot: slot.frames[i] ?? null, sock_floor: p })),
  ],
  [
    ...ANIMS['bucket.fall'].frames.map((f) => scene({ bucket: f })),
    ...ANIMS['sock_awning.rattle'].frames.map((f) => scene({ sock_awning: f })),
    ...ANIMS['bucket.catch_pair'].frames.map((f) => scene({ ...r4base, bucket: f })),
  ],
];
const COLS = Math.max(...rows.map((r) => r.length));
const sheet = new Image(COLS * (CROP.w + 4), rows.length * (CROP.h + 4));
rows.forEach((r, j) => r.forEach((s, i) => sheet.blit(s, i * (CROP.w + 4), j * (CROP.h + 4))));
writeFileSync(join(HERE, 'shop_tree-anims-b-2x.png'), indexedPng(sheet, 2));
console.log(`그림: shop_tree-anims-b-2x.png (${rows.map((r) => r.length).join(' / ')}칸)`);

if (problems.length) {
  console.error(`검사 실패 ${problems.length}건:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('검사 통과');
