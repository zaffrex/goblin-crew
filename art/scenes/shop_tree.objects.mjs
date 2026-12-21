// 스테이지 5 `shop_tree` 물건 시트 원본 1/2: 멈춘 모습·든 칸 (#1585, 설계 docs/design/screens/shop_tree.md 2-4·6절,
// 형식 docs/decisions/2026-11-16-scene-art-format-v1.md).
//
// 이 파일이 화면 SCENE(배경 + 물건)을 낸다. 배경 원본은 shop_tree.mjs의 bgDraw다. 스테이지 4와 같은 까닭으로 SCENE을 여기 둔다
// (shop_tree.mjs → 칸 파일들 → shop_tree.mjs 순환 import를 만들지 않게).
//
// 1/2(#1681)는 빨래방 v3·옥상 방식(결정 5e098725)대로 **움직이지 않는 그림만** 붙인다: 아홉 물건(핫스팟 여섯 + 장식 셋)의
// 멈춘 모습(states)과 든 칸(carry). 손으로 새로 그린 칸은 0이다. 칸은 전부 #1643·#1647·#1649·#1653·#1656·#1658에 이미 있다.
// 화면 JSON이 부르는 물건 anim 18개는 2/2가 붙였다: 2/2-a(#1684)가 트리 쪽 7개, 2/2-b(이 파일 끝 ANIMS 둘째 절)가 물통·우체통·양말·플러그 11개.
//
// 모든 그림은 480×270 투명 화면에 **제자리로** 그린다(칸 파일의 *_FULL이 이미 그 모양). 빌드(art/scene-build.mjs)가 잘라서 `at`을 적는다.
// 미리보기·검사: node docs/design/screens/shop_tree-objects-preview.mjs

import { flySock } from './laundromat.objects.mjs';
import { bgDraw } from './shop_tree.mjs';
import { TREE_FULL, TREE_SPIN_ORDER, TREE_SPIN_MS } from './shop_tree.tree.mjs';
import { BUCKET_FULL, BUCKET_FALL_MS, CORD_FULL } from './shop_tree.bucket.mjs';
import { MAILBOX_FULL, SOCK_SLOT_FULL, SOCK_FLOOR_FULL, PLUG_FULL, CORD_FOOT, POP_MS, RATTLE_DX } from './shop_tree.mailbox.mjs';
import { AWNING_FULL, ORNAMENTS_FULL, BURST_MS, BURST_SHORT_MS, RATTLE_MS, SLIDE_MS } from './shop_tree.awning.mjs';

/** 화면 크기 칸(Image)을 물건 draw(img)로 바꾼다. */
const pic = (full) => (img) => img.blit(full, 0, 0);

// ═════════════ 트리 (tree, 상자 166,88 60×72 = 원뿔 위쪽) ═════════════
// 기본 = 대롱 양말 두 짝(10×13, #1658) + 감긴 전구 줄 + 화살표 받침대(장면 몫). 회전 뒤(`tree.spun`) = 양말·감긴 줄만 뺀 합성(0칸).
// 감긴 줄은 `cord`가 아니라 트리에 굽는다(설계 2-1: T1·T4 뒤집힘 칸에서 트리와 같이 뒤집히게, 결정 212d2603).

// ═════════════ 우체통 (mailbox, 상자 60,148 30×78) ═════════════
// 기본 = 투입구로 줄 토막이 올라가 꽂힘 / `plug.out` = 빔(투입구 속까지 plum, "속 빔"이 그림 한 장으로, 설계 6-3).

// ═════════════ 투입구 양말 (sock_slot, 장식 `ids: []`) ═════════════
// `sock_b.slot`일 때만 N10(편지처럼 발끝이 나온 양말). 나머지는 안 그린다.

// ═════════════ 물통 (bucket, 상자: 차양 끝 282,118 24×24 / 바닥 282,214 24×24) ═════════════
// 기본 = 차양 끝에 반 걸쳐 기운 물통(장면 몫). 떨어지면 N6'(입구 안 tealD 한 줄 = 받는 그릇).
// 양말이 들어가면 N9(발끝 하나 달랑), 둘 다면 N9'(합성 0칸, 클리어). 첫 일치라 둘 다 → 하나 → 바닥 순서다.
// 양말 A만 들어간 경우(R5)와 양말 B만 들어간 경우(R8')는 같은 N9다. 걸친 짝은 왼쪽 테 하나로 같다(설계 6-1 N9 "R5·R8' 결과").

// ═════════════ 줄 (cord, 장식 `ids: []`) ═════════════
// 기본 = 나가는 점 EXIT (196,132)에서 트리 앞으로 늘어져 → 바닥 → 우체통 발치(결정 493b31bd, 장면 몫).
// `bucket.tied` = N4(손잡이까지 곧은 줄 + 매듭·플러그 머리) / 묶음·바닥 = N5(느슨). 묶기 전 바닥 물통(T5)은 기본 그대로(설계 2-1).
// 물통 손잡이 매듭이 물통 위로 보여야 해서 물통 다음에 그린다(미리보기 shop_tree-cord-preview.mjs와 같은 순서).

// ═════════════ 차양 위 양말 (sock_awning, 상자 292,124 24×24) ═════════════
// N8 하나(발끝이 차양 끝에 걸침). 핫스팟 `present`(sock_a.awning ∧ ¬sock_a.in_bucket)가 꺼지면 엔진이 안 그린다.

// ═════════════ 플러그 (plug, 상자 78,228 24×24) ═════════════
// N11 = 바닥 플러그 = 든 플러그(설계 6-1 "carry 겸용"). 머리 7×5 + 줄 꼬리가 우체통 발치(줄 기본 끝)에 닿는다.
// 든 칸은 같은 그림을 원점 쪽으로 옮겨 쓴다(꼬리째, 형식 17절 "어디에 그려도 된다"). 장대 끝에서도 "줄 끝 플러그"로 읽히게 꼬리를 남긴다.
// 묶이면(`bucket.tied`) `present`가 꺼져 안 보이고, 그 플러그 머리는 줄 N4 매듭 쪽이 그린다.
const PLUG_CARRY_SHIFT = [-(CORD_FOOT[0] - 1), -(CORD_FOOT[1] - 1)];
const plugCarry = (img) => img.blit(PLUG_FULL.N11, ...PLUG_CARRY_SHIFT);

// ═════════════ 바닥 양말 (sock_floor, 상자 82,228 24×24) ═════════════
// 빨래방 flySock(12×7) 재사용(설계 6-2, 0칸). 든 칸도 같은 flySock을 원점 쪽에 찍는다(장대 끝 양말, 설계 6-2 "장대 끝").
const sockCarry = (img) => flySock(img, 1, 1);

// ═════════════ 튀는 장식 (ornaments, 장식 `ids: []`) ═════════════
// 멈춘 모습이 없다(T2·R4 anim 동안만 보임, 2/2).

export const OBJECTS = {
  // 적은 순서 = 뒤 → 앞(같은 층 안). 트리 → 우체통 → 투입구 양말 → 물통 → 줄(트리·우체통 발치·물통 손잡이 앞) → 차양 위 양말 → 바닥 물건.
  // 줄이 트리 앞을 지나는 건 결정 493b31bd·#1640(늘어진 토막을 트리 뒤에 두면 가려져 Sam이 못 읽었음)대로다.
  tree: {
    draw: pic(TREE_FULL.default),
    states: [{ when: { flags: { 'tree.spun': true } }, draw: pic(TREE_FULL.after) }],
  },
  mailbox: {
    draw: pic(MAILBOX_FULL.stub),
    states: [{ when: { flags: { 'plug.out': true } }, draw: pic(MAILBOX_FULL.empty) }],
  },
  sock_slot: {
    ids: [],
    draw: null,
    states: [{ when: { flags: { 'sock_b.slot': true } }, draw: pic(SOCK_SLOT_FULL.N10) }],
  },
  bucket: {
    draw: pic(BUCKET_FULL.default),
    states: [
      { when: { flags: { 'sock_a.in_bucket': true, 'sock_b.in_bucket': true } }, draw: pic(BUCKET_FULL["N9'"]) },
      { when: { flags: { 'sock_a.in_bucket': true } }, draw: pic(BUCKET_FULL.N9) },
      { when: { flags: { 'sock_b.in_bucket': true } }, draw: pic(BUCKET_FULL.N9) },
      { when: { flags: { 'bucket.down': true } }, draw: pic(BUCKET_FULL["N6'"]) },
    ],
  },
  cord: {
    ids: [],
    draw: pic(CORD_FULL.default),
    states: [
      { when: { flags: { 'bucket.tied': true, 'bucket.down': true } }, draw: pic(CORD_FULL.N5) },
      { when: { flags: { 'bucket.tied': true } }, draw: pic(CORD_FULL.N4) },
    ],
  },
  sock_awning: {
    draw: pic(AWNING_FULL.N8),
  },
  plug: {
    draw: pic(PLUG_FULL.N11),
    carry: plugCarry,
    // H1-b(#1711): 든 동안·놓인 동안 우체통 발치에서 플러그 꼬리 첫 점까지 줄 선(형식 20절).
    tether: CORD_FOOT,
  },
  sock_floor: {
    draw: pic(SOCK_FLOOR_FULL.floor),
    carry: sockCarry,
  },
  ornaments: {
    ids: [],
    draw: null,
  },
};

// ═════════════ anim 2/2-a: 트리 쪽 7개 (설계 3-3·4-1·6-2) ═════════════
// 손으로 새로 그린 칸은 0이다. 칸은 전부 위 멈춘 모습과 같은 *_FULL(N1~N3·flip·ornaments·cord pull)이다.
// 형식 4-2절: 상태를 바꾸는 anim(spin·burst·cord_pull)은 첫 칸 = 출발, 끝난 뒤 멈춘 모습이 도착이다. 실패 반응(tug_spin·jolt)은 끝 칸 = 지금 멈춘 모습.

/** 화면 크기 칸을 dx만큼 옮겨 찍는다(1px 흔들기, 설계 6-2 "코드 흔들기 1px"). */
const picAt = (full, dx = 0, dy = 0) => (img) => img.blit(full, dx, dy);
const spinRound = TREE_SPIN_ORDER.map((k) => pic(TREE_FULL[k]));

// R4 양말 두 짝 날기 길(flySock 12×7 몸 왼쪽 위, [x, y, 좌우 뒤집기]). 빨래방 flySock은 고무단이 왼쪽이고 뒤집으면 오른쪽이다.
//   A(오른 짝 → 차양 위 N8): 회전 끝 칸 N2의 뒤 짝(TREE_X + 1, 100, 고무단이 축 쪽)에서 오른쪽 위로 튕겨 올랐다가 차양으로 내려앉는다.
//     셋째 자리에서 뒤집혀(공중제비) N8과 같은 "고무단 오른쪽"으로 도착한다. 이웃 칸 뜀 20·20·18 → N8 18px.
//   B(왼 짝 → 투입구 N10): 앞 짝(TREE_X − 6, 96, 고무단이 축 쪽 = 오른쪽)에서 왼쪽 아래로 우체통 투입구까지. 뒤집은 채 그대로 날아
//     고무단이 꼬리, 발끝이 앞이다. 이웃 칸 뜀 20·20·20·20 → N10 19px.
//   둘 다 칸 사이 21px 안이라 MOTION_ALLOW가 필요 없다(설계 3-3 표의 `flight` 줄은 안 쓴다). 첫 칸은 트리에서 떨어진 자리라 이전 anim과는 안 잰다.
// ms: 설계 3-3 60·60·60·100(280ms)을 50ms 배수로. 두 짝이 같은 틱에 "착" 내려앉게 둘 다 350ms = 21틱으로 맞춘다.
//   A는 4자리라 도착 칸을 150ms로 늘렸다. `tree.burst` 200ms ≤ 350ms라 R4 덧붙임은 0틱 그대로다(설계 3-3 Kai 리뷰).
const SOCK_A_FLY = [[216, 92, false], [236, 90, false], [256, 100, true], [274, 116, true]];
const SOCK_A_FLY_MS = [50, 50, 50, 50, 150];
const SOCK_B_FLY = [[164, 88, true], [144, 94, true], [124, 108, true], [104, 128, true], [86, 148, true]];
const SOCK_B_FLY_MS = [50, 50, 50, 50, 50, 100];
/** flySock 한 마리를 자리에 찍은 칸. */
const flyAt = ([x, y, flip]) => (img) => flySock(img, x, y, { flip });

export const ANIMS = {
  // R4 ★: 쿵 끝(66틱)에 트리가 팽이처럼 한 바퀴. 정면 → 눌림 → 뒤집기 → 눌림, 수평 양말은 네 칸 다 있다(설계 6-1). 100×4 = 24틱.
  // 끝나면 멈춘 모습은 `tree.spun`(양말·감긴 줄 없는 합성)이고, 양말은 그 틱에 sock 쪽 fly가 데려간다(2/2-b).
  'tree.spin': { ms: TREE_SPIN_MS, frames: spinRound },
  // R4 덧붙임(H5_PLAIN에서 뺄 줄): 같은 한 바퀴를 두 번 더. 바퀴당 24틱, 2바퀴 48틱(설계 3-3 "3바퀴까지 되지만 2바퀴로 시작").
  'tree.spin_more': { ms: [...TREE_SPIN_MS, ...TREE_SPIN_MS], frames: [...spinRound, ...spinRound] },
  // T1 ノビー × 트리: 장대가 줄에 엉켜 받침대째 끌려 돌다(기본 ↔ flipAx 두 번) 뽀잉 되돌아옴(1px 좌우). 회전 칸 N1~N3은 안 쓴다:
  // 수평 양말이 ★를 미리 보여 주기 때문(설계 0절 "T1·T4 회전"). 화분·받침대는 안 뒤집혀서 "받침대째 돈다"는 ▷ 무늬가 맡는다(결정 212d2603).
  // 100·100·100·50·50·100 = 500ms.
  'tree.tug_spin': {
    ms: [100, 100, 100, 50, 50, 100],
    frames: [pic(TREE_FULL.flip), pic(TREE_FULL.default), pic(TREE_FULL.flip), picAt(TREE_FULL.default, 1), picAt(TREE_FULL.default, -1), pic(TREE_FULL.default)],
  },
  // T4 든 플러그 × 트리: 덜컥 한 칸(flipAx 한 번) 뒤 제자리. T1보다 작게(설계 4-2 "4분의 1 바퀴 대신 덜컥 한 칸"). 150·100 = 250ms.
  'tree.jolt': { ms: [150, 100], frames: [pic(TREE_FULL.flip), pic(TREE_FULL.default)] },
  // R4 with 묶음: 유리 장식이 가운데 단 가장자리에서 바깥 위로 17px씩 튐(N7' fly 길). 100·100 = 200ms ≤ 양말 fly 합(설계 3-3 Kai 리뷰).
  // 장식 물건 `ornaments`가 그린다(결정 0d74c83f). 멈춘 모습이 없어(draw: null) 끝나면 사라진다.
  'tree.burst': { object: 'ornaments', ms: BURST_MS, frames: ORNAMENTS_FULL.fly.map(pic) },
  // T2 ズッシー × 트리: 장식만 우수수(아래 단 가장자리에서 아래로 16px → 인도에 내려앉음, 4×4 굵은 공). 양말·감긴 줄은 트리 기본 그대로.
  // 100·100·100 = 300ms(G3 #1711 M5). 끝나면 draw: null이라 사라진다(트리 장식 수는 안 바뀜, 설계 6-1).
  'tree.burst_short': { object: 'ornaments', ms: BURST_SHORT_MS, frames: ORNAMENTS_FULL.short.map(pic) },
  // R4 with(`bucket.fall`과 같은 틱): 줄이 떨어지는 물통 손잡이를 따라 팽팽하게 당겨짐. N4 함수로 끝점만 기운 2자리 → 바닥 손잡이.
  // 50·50·600 = 700ms = 42틱, 24 + 42 = 66틱(쿵 끝 = 회전 시작)에 끝나고 멈춘 모습 N5로 풀린다(결정 145f6a5e). 장식 물건 `cord`가 그린다.
  'tree.cord_pull': { object: 'cord', ms: [50, 50, 600], frames: CORD_FULL.pull.map(pic) },

  // ═════════════ anim 2/2-b: 물통·우체통·양말·플러그 11개 (설계 2-4·3-3·6-2) ═════════════
  // 손으로 새로 그린 칸은 0이다. 낙하·떨림·미끄러짐 칸은 #1647·#1653·#1656이 이미 구워 둔 *_FULL이고,
  // 양말 두 짝 날기는 빨래방 flySock(N7, 0칸)을 길 자리마다 찍은 것이다.

  // R4·T5: 기운 물통 2자리 → N6'(바닥에 섬). 50·50·100 = 200ms = 12틱(설계 3-3, #1649 실측). 끝나면 멈춘 모습 N6'(`bucket.down`).
  'bucket.fall': { ms: BUCKET_FALL_MS, frames: [...BUCKET_FULL.fall.map(pic), pic(BUCKET_FULL["N6'"])] },
  // R5 받기 "쏙": 양말이 들어간 무게로 N9가 1px 내려앉았다 제자리. 100·50 = 150ms. 끝 칸 = 멈춘 모습 N9라 끝나고 안 튄다.
  // `sock_awning.slide` 끝 칸(물통 입구)이 66틱, 이 anim 첫 칸이 67틱이다(설계 2-4 R5 순서).
  'bucket.catch': { ms: [100, 50], frames: [picAt(BUCKET_FULL.N9, 0, 1), pic(BUCKET_FULL.N9)] },
  // R5' 받기(클리어): 같은 쏙을 N9'으로. N9로 받으면 첫 짝이 사라졌다 생기니 처음부터 두 짝이다(설계 0-00 Luna 1).
  'bucket.catch_pair': { ms: [100, 50], frames: [picAt(BUCKET_FULL["N9'"], 0, 1), pic(BUCKET_FULL["N9'"])] },

  // R1·R6·빈 울림: 우체통(빔 모습) ±2px 떨림 4칸, 100×4 = 400ms(그림은 ±2 두 장, `RATTLE_DX`). R1은 이 틱에 이미 `plug.out`이라 빔 모습이 맞다(설계 2-4 R1 순서).
  'mailbox.rattle': { ms: POP_MS.slice(0, RATTLE_DX.length), frames: MAILBOX_FULL.rattle.map(pic) },
  // R1 뱉기: 떨림 4칸은 플러그 머리가 토막 끝 자리에서 우체통과 같은 ±2로 떨고, 그 뒤 3칸이 투입구 → 바닥 낙하선. 100×4 + 50×3 = 550ms.
  'plug.pop': { ms: POP_MS, frames: PLUG_FULL.pop.map(pic) },
  // R6 묶음 셋째 줄(대상 키는 plug, 그림은 투입구 양말 `sock_slot`, 결정 0d74c83f): N10 ±2 떨림 4칸만. 그다음은 `sock_slot`이
  // draw: null이라 `sock_floor.pop`만 떨어진다. 떨림 칸 픽셀·ms = `sock_floor.pop` 떨림 칸(설계 0-00 R6, 미리보기 검사 2).
  'plug.slot_sock_rattle': { object: 'sock_slot', ms: POP_MS.slice(0, RATTLE_DX.length), frames: SOCK_SLOT_FULL.rattle.map(pic) },
  // R6 뱉기: 떨림 4칸 = N10 떨림(위와 같은 그림), 그 뒤 3칸 = flySock 낙하선 → 멈춘 모습 바닥 양말. 100×4 + 50×3 = 550ms.
  'sock_floor.pop': { ms: POP_MS, frames: SOCK_FLOOR_FULL.pop.map(pic) },

  // T6 ノビー × 차양 위 양말: 위로 3px → 1px 통 튀었다 제자리. 50·50 = 100ms.
  'sock_awning.rattle': { ms: RATTLE_MS, frames: AWNING_FULL.rattle.map(pic) },
  // R5·R5': 쿵 틱 튀기(위 3 → 1px, T6 rattle 두 장, G2-가 #1711) + 버팀(왼쪽으로 1 → 2 → 3px, 한 방향만) + 떨어짐 3자리 + 물통 입구.
  // 50·50 + 100·150·150 + 50×4 = 700ms = 42틱 고정
  // (24 + 42 = 66틱 = 쿵 끝, 다음 틱 bucket.catch). 끝나면 `sock_awning` present가 꺼져 안 그린다.
  'sock_awning.slide': { ms: SLIDE_MS, frames: AWNING_FULL.slide.map(pic) },

  // R4 ★ 끝(spin_more 뒤, with 묶음): 수평 양말 두 짝이 프로펠러에서 튕겨 나간다. 아래 SOCK_A_FLY·SOCK_B_FLY.
  'sock_awning.fly': { ms: SOCK_A_FLY_MS, frames: [...SOCK_A_FLY.map(flyAt), pic(AWNING_FULL.N8)] },
  'sock_floor.fly_slot': { object: 'sock_slot', ms: SOCK_B_FLY_MS, frames: [...SOCK_B_FLY.map(flyAt), pic(SOCK_SLOT_FULL.N10)] },
};

export const SCENE = {
  id: 'shop_tree',
  draft: false,
  bg: bgDraw,
  objects: OBJECTS,
  anims: ANIMS,
};
