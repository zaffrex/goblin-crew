// 스테이지 5 `shop_tree` 물건 시트 원본 1/2: 멈춘 모습·든 칸 (#1585, 설계 docs/design/screens/shop_tree.md 2-4·6절,
// 형식 docs/decisions/2026-11-16-scene-art-format-v1.md).
//
// 이 파일이 화면 SCENE(배경 + 물건)을 낸다. 배경 원본은 shop_tree.mjs의 bgDraw다. 스테이지 4와 같은 까닭으로 SCENE을 여기 둔다
// (shop_tree.mjs → 칸 파일들 → shop_tree.mjs 순환 import를 만들지 않게).
//
// 1/2(이 PR)는 빨래방 v3·옥상 방식(결정 5e098725)대로 **움직이지 않는 그림만** 붙인다: 아홉 물건(핫스팟 여섯 + 장식 셋)의
// 멈춘 모습(states)과 든 칸(carry). 손으로 새로 그린 칸은 0이다. 칸은 전부 #1643·#1647·#1649·#1653·#1656·#1658에 이미 있다.
// 화면 JSON이 부르는 물건 anim(tree.spin, bucket.fall, plug.pop …)은 2/2가 붙인다. 그 사이 엔진은 없는 anim을 30틱 쉬고 넘어간다(형식 4절).
//
// 모든 그림은 480×270 투명 화면에 **제자리로** 그린다(칸 파일의 *_FULL이 이미 그 모양). 빌드(art/scene-build.mjs)가 잘라서 `at`을 적는다.
// 미리보기·검사: node docs/design/screens/shop_tree-objects-preview.mjs

import { flySock } from './laundromat.objects.mjs';
import { bgDraw } from './shop_tree.mjs';
import { TREE_FULL } from './shop_tree.tree.mjs';
import { BUCKET_FULL, CORD_FULL } from './shop_tree.bucket.mjs';
import { MAILBOX_FULL, SOCK_SLOT_FULL, SOCK_FLOOR_FULL, PLUG_FULL, CORD_FOOT } from './shop_tree.mailbox.mjs';
import { AWNING_FULL } from './shop_tree.awning.mjs';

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

// ═════════════ 플러그 (plug, 상자 84,228 24×24) ═════════════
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

export const SCENE = {
  id: 'shop_tree',
  draft: false,
  bg: bgDraw,
  objects: OBJECTS,
  anims: {},
};
