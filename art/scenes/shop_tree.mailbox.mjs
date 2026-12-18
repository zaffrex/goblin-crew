// 스테이지 5 `shop_tree` 우체통 쪽 물건: 우체통 두 모습(장면 몫) · 투입구 양말 N10 · 플러그 N11 · 바닥 양말 자리 (#1585).
// 설계: docs/design/screens/shop_tree.md 6-1절(새 칸 N10·N11 = 2), 6-3절(우체통 두 모습: 토막 꽂힘 / 빔), 2-4절(그림 물건 표),
//       3-3절(R1·R6 뱉기: 처음 4칸 50ms씩을 투입구 자리에서 우체통과 같은 2px(+2, −2, +2, −2)로 떨고 그다음 낙하선).
//
// 자리·크기는 구도 시안(docs/design/screens/shop_tree-bg-sketch.mjs, #1628·#1640)과 같다.
//   우체통 MB 62~87 × 148~228 · 투입구 SLOT [68, 166, 14, 3] · 토막 끝 STUB_END (81, 167) · 토막 x 80(y 198부터 79).
//
// 모습(전부 480×270 투명 화면에 제자리로, 빌드가 잘라 at을 넣는다. 형식 기록 3절):
//   우체통  stub   기본(¬plug.out): 투입구로 줄 토막이 올라가 꽂힘, 끝은 투입구 안 white 한 점(시안 그대로, #1640 Kai 리뷰 B 반영본)
//           empty  plug.out: 토막 없음. 투입구가 속까지 plum으로 비어 보여 "속 빔"이 그림 한 장으로 읽힌다(설계 6-3, Luna 2)
//   양말 B  N10    투입구에 낀 양말(장식 물건 `sock_slot`). 발끝만 투입구에서 나와 앞면으로 늘어짐 = 편지처럼 꽂힌 모양
//           floor  바닥 양말(`sock_floor`, 빨래방 flySock 재사용 0칸)
//           pop[]  `sock_floor.pop` 자리: 0~3번 = N10 ±2(= `sock_slot.rattle`과 같은 px·ms) → 낙하선 → floor
//   플러그  N11    바닥 플러그 = 든 플러그(`carry` 겸용). 누운 머리 + 짧은 줄 꼬리가 줄 기본 끝(우체통 발치)에 닿는다
//           pop[]  `plug.pop` 자리: 0~3번 = 토막 줄 + 머리가 토막 끝 자리 ±2(줄째 떪) → 낙하선 → N11
//
// 외곽선(ADR-0007 3-1): 우체통·플러그 머리·양말은 만질 수 있는 것이라 ink 외곽선. 플러그 줄 꼬리는 줄 기본(`cord`, 장식)과
//   이어지는 같은 줄이라 외곽선 없이 얹는다(N4 손잡이 매듭과 같은 처리). N10은 장식 물건이지만 같은 픽셀이 `sock_floor.pop` 0·1번
//   칸(핫스팟)이 되고 우체통 핫스팟 안에 그려지므로 외곽선을 두른다. 빨강(red Y104) 위 분홍(pinkL Y217)이라 외곽선 없이도
//   명도 차는 넘지만, 외곽선이 없으면 R6 뒤 바닥 양말(외곽선 있음)과 다른 물건처럼 보인다.
//   투입구 윗줄(y ≤ 166)에는 외곽선을 안 둔다: 양말이 구멍 속에서 이어져 나오는 것처럼 보여야 "꽂혔다"가 읽힌다.
//
// 빌드에는 물건 시트 shop_tree.objects.mjs가 이 칸을 모아 넣는다(시트 1/2 멈춘 모습, 2/2 anim).
// 미리보기·검사: node docs/design/screens/shop_tree-mailbox-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { ellipse, fill, line, stamp, outlined } from '../lib/texture.mjs';
import { flySock, SOCK } from './laundromat.objects.mjs';
import { W, H } from './shop_tree.mjs';

/** 우체통(둥근 지붕 빨강 기둥). 시안 MB. */
export const MB = { x0: 62, x1: 87, top: 148, foot: 228 };
/** 투입구(앞면). 시안 SLOT. */
export const SLOT = [68, 166, 14, 3];
/** 토막 끝 점 = 플러그 머리가 꽂힌 자리(plug.pop 0번 칸 맞춤). 시안 STUB_END. */
export const STUB_END = [81, 167];
const STUB_X = 80, STUB_KINK = 198;
/** 줄 기본(`cord`)이 받침 밑으로 넘어가는 점. shop_tree.bucket.mjs STUB_X·MB_FOOT와 같다. */
export const CORD_FOOT = [STUB_X, MB.foot];
/**
 * 우체통·투입구 양말·뱉는 물건 앞 칸의 떨림(x). 2px로 두 번 덜컹 = 400ms(칸당 `MAILBOX_RATTLE_MS`).
 * 처음엔 1px 두 칸(100ms)이었는데, 같은 우체통의 실패 T3(`fx rattle`, 2px 0.4초)보다 약하고 1배 사진에서 안 보였다(#1691 PM 우려).
 * 2px는 공용 `fx rattle`(T3, 스테이지 4 R2 관)과 같은 폭이라 "울려서 떨린다"가 앞 판과 같은 그림 말이 된다.
 * 같은 그림이 되풀이되니 시트 그림은 ±2 두 장뿐이고(빌드가 같은 그림을 합침) 새 칸 0이다.
 */
export const RATTLE_DX = [2, -2, 2, -2];
/**
 * 떨림 한 칸 시간(ms). 50 → 100(#1711 H4 = G1-나). 묶음 2 두 회차 다 R1 "왜"에 떨림 낱말이 0이었다.
 * 50ms 칸은 83ms 간격 사진에서 ±2가 한 번씩만 잡혀 "한 번 밀림"으로 읽혔다. 100ms면 어느 간격으로 찍어도 ±2가 다 보인다.
 * 폭(±2)·칸 수(4)·그림 장 수(2)는 그대로라 새 칸 0이다.
 */
export const MAILBOX_RATTLE_MS = 100;
/** 뱉기·떨림 칸 시간(ms). 떨림 4칸(100ms) + 낙하 3칸(50ms), 전부 50ms 배수(ADR-0007 5절). */
export const POP_MS = [...RATTLE_DX.map(() => MAILBOX_RATTLE_MS), 50, 50, 50];

const R = (img, x, y, w, h, c) => img.rect(x, y, w, h, c);

// ───────────── 우체통 ─────────────

function mailboxBody(t) {
  const { x0, x1, top, foot } = MB, w = x1 - x0 + 1;
  ellipse(t, x0 + w / 2, top + 7, w / 2, 7, (x, y) => (y < top + 3 ? C.redL : C.red));
  fill(t, x0, top + 7, w, foot - 6 - top - 7, (x) => (x < x0 + 3 ? C.redL : x > x1 - 3 ? C.redD : C.red));
  R(t, x0 - 2, top + 13, w + 4, 2, C.redD); // 지붕 밑 테
  R(t, x0 + 2, 186, w - 4, 10, C.white); R(t, x0 + 3, 188, w - 10, 1, C.lint); R(t, x0 + 3, 191, w - 12, 1, C.lint); // 빈 안내판
  R(t, x0 - 2, foot - 6, w + 4, 6, C.dusk); R(t, x0 - 2, foot - 6, w + 4, 1, C.lav); // 받침
  const [sx, sy, sw, sh] = SLOT;
  R(t, sx - 1, sy - 1, sw + 2, 1, C.redD); R(t, sx, sy, sw, sh, C.plum); // 투입구(속 어둠)
}

/** 토막: 투입구에서 늘어져 앞면을 타고 받침돌 앞면까지(시안 #1640 그대로). 흰 안내판 위는 한 단 어둡게. */
function stub(t) {
  const [, sy, , sh] = SLOT;
  for (let y = sy + sh; y < MB.foot; y++) {
    const x = y < STUB_KINK ? STUB_X : STUB_X - 1;
    const onBoard = t.get(x, y) === C.white || t.get(x + 1, y) === C.white;
    t.set(x, y, onBoard ? C.yel : C.yelL); t.set(x + 1, y, onBoard ? C.yelD : C.yel);
  }
  t.set(STUB_END[0], STUB_END[1], C.white); t.set(STUB_END[0], STUB_END[1] + 1, C.lint);
}

function drawMailbox(withStub) {
  const t = new Image(W, H);
  mailboxBody(t);
  if (withStub) stub(t);
  return outlined(t);
}

// ───────────── 투입구 양말 N10 ─────────────

// 발끝(8×8): 윗줄 셋은 투입구 안(y 166~168)에서 나오는 다리, 아래는 앞면으로 곧게 늘어졌다가 발이 오른쪽으로 꺾인 L자.
// 첫 시안(둥근 7줄)은 4배에서 "혀 내민 우체통"으로 읽혀서, 다리 폭을 4px로 좁히고 발을 옆으로 뺐다.
// 빛은 왼쪽 위(pinkL), 오른쪽·밑 pink. 흰 고무단은 우체통 속이라 안 보인다(분홍 = 양말 약속, 다른 물건은 분홍 0).
const SLOT_SOCK_ROWS = [
  'pppppP..',
  'pppppP..',
  'pppppP..',
  '.ppppP..',
  '.ppppP..',
  '.pppppP.',
  '.ppppppP',
  '..PPPPP.',
];
const SOCK_KEY = { p: C.pinkL, P: C.pink };
/** N10 양말 왼쪽 위(투입구 윗줄). 투입구 x 68~81 안, 양옆에 plum 투입구가 2px·4px 남아 "구멍에 꽂힘"이 보인다. */
export const SLOT_SOCK_AT = [70, SLOT[1]];

function drawSlotSock(dx = 0) {
  const t = new Image(W, H);
  stamp(t, SLOT_SOCK_AT[0] + dx, SLOT_SOCK_AT[1], SLOT_SOCK_ROWS, SOCK_KEY);
  const out = outlined(t);
  for (let y = 0; y <= SLOT[1]; y++) for (let x = 0; x < W; x++) if (out.get(x, y) === C.ink) out.set(x, y, -1); // 투입구 윗줄 위 외곽선 빼기
  return out;
}

// ───────────── 플러그 N11 ─────────────

// 누운 플러그 머리(7×5): 몸 dusk + 왼쪽 위 lav 빛, 핀 둘(white)이 오른쪽으로. 물통 손잡이 매듭의 선 플러그(PLUG_ROWS)를 눕힌 모양.
const PLUG_LYING = [
  '.ddd...',
  'dLdddww',
  'dLddd..',
  'ddddddw',
  '.ddd...',
];
const PLUG_KEY = { d: C.dusk, L: C.lav, w: C.white };
/** 바닥 플러그 머리 왼쪽 위. 우체통 받침 오른쪽 아래, 걷기 띠(x 91~) 바로 앞. 머리 밑 y 235 = 걷기 영역(200~252) 안. */
export const PLUG_AT = [87, 231];
/** 줄 꼬리 점(줄 기본 끝 → 머리 왼쪽 가운데). 굵기 2(위 yelL, 아래 yel), 외곽선 없음. */
const TAIL = [[CORD_FOOT[0] + 1, CORD_FOOT[1] + 1], [83, 231], [PLUG_AT[0] - 1, PLUG_AT[1] + 2]];

/**
 * 토막 픽셀만(우체통을 rdx만큼 옮긴 자리). 꽂힘 우체통 − 빔 우체통 차이라 흰 안내판 위 한 단 어두운 색·끝 white 점까지 그대로다.
 * `plug.pop` 떨림 칸이 이걸 같이 그려서, 떠는 동안 투입구 → 받침까지 늘어진 줄이 우체통과 같이 떨고 튀는 칸에 비로소 빠진다.
 * 전에는 떨림 칸이 머리만이라 우체통이 빔 모습으로 바뀌는 틱에 앞면 줄이 먼저 사라졌다(12/16 말풍선 끈 사진, 200ms 끊김).
 */
function stubOnly(rdx) {
  const on = new Image(W, H), off = new Image(W, H), out = new Image(W, H);
  on.blit(drawMailbox(true), rdx, 0); off.blit(drawMailbox(false), rdx, 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on.get(x, y) !== off.get(x, y)) out.set(x, y, on.get(x, y));
  return out;
}

/**
 * 플러그 머리 + 꼬리를 (dx, dy)만큼 옮겨 그린다. tail=false면 머리만(뱉는 떨림 칸: 꼬리는 아직 토막 속).
 * stub에 떨림 dx를 주면 그 칸에 토막(투입구 → 받침 앞면 줄)을 같이 그리고 머리를 그 위에 얹는다.
 */
function drawPlug(dx = 0, dy = 0, { tail = true, stub } = {}) {
  const head = new Image(W, H);
  stamp(head, PLUG_AT[0] + dx, PLUG_AT[1] + dy, PLUG_LYING, PLUG_KEY);
  let out = outlined(head);
  if (stub !== undefined) { const s = stubOnly(stub); s.blit(out, 0, 0); out = s; }
  if (tail) {
    for (let i = 0; i < TAIL.length - 1; i++) {
      const [ax, ay] = TAIL[i], [bx, by] = TAIL[i + 1];
      line(out, ax + dx, ay + dy, bx + dx, by + dy, (x, y) => { if (out.get(x, y + 1) < 0) out.set(x, y + 1, C.yel); return C.yelL; });
    }
  }
  return out;
}
/** 머리 가운데(뱉기 0번 칸 맞춤 점). */
export const PLUG_HEAD_CENTER = [PLUG_AT[0] + 3, PLUG_AT[1] + 2]; // dusk 몸 6×5의 가운데(반올림)

// 뱉기 자리: 떨림 칸(0~3번)은 머리 가운데가 토막 끝 + 떨림, 그 뒤 3칸은 투입구 → 바닥 낙하선(툭 튀어 앞으로 조금 나오며 떨어짐).
const PLUG_FROM = [STUB_END[0] - PLUG_HEAD_CENTER[0], STUB_END[1] - PLUG_HEAD_CENTER[1]]; // (−9, −66)
const PLUG_POP_OFFSETS = [
  ...RATTLE_DX.map((dx) => [PLUG_FROM[0] + dx, PLUG_FROM[1]]),
  [-5, -46], [-3, -28], [-1, -11],
];

// ───────────── 바닥 양말 ─────────────

/** 바닥 양말(flySock 12×7) 몸 왼쪽 위. 플러그 자리(그때는 물통에 묶여 없음)와 같은 곳. 밑 y 237 = 걷기 영역 안. */
export const SOCK_FLOOR_AT = [88, 231];
function drawFloorSock(x, y) {
  const t = new Image(W, H);
  flySock(t, x, y);
  return t;
}
// 뱉기: 떨림 칸(0~3번) = N10 + 떨림(같은 그림 함수·같은 px), 그 뒤 3칸은 flySock 낙하선.
const SOCK_FALL = [[80, 178], [84, 196], [86, 214]];

// ───────────── 내보내기 ─────────────

export const MAILBOX_FULL = {
  stub: drawMailbox(true),
  empty: drawMailbox(false),
  /** `mailbox.rattle` 칸(빔 모습). R1은 빔 모습으로 바뀐 틱에 떨고, R6도 빔 모습이다. */
  rattle: RATTLE_DX.map((dx) => { const im = new Image(W, H); im.blit(drawMailbox(false), dx, 0); return im; }),
};
export const SOCK_SLOT_FULL = {
  N10: drawSlotSock(),
  /** `sock_slot.rattle` 떨림 칸(끝나면 draw: null). */
  rattle: RATTLE_DX.map((dx) => drawSlotSock(dx)),
};
export const SOCK_FLOOR_FULL = {
  floor: drawFloorSock(...SOCK_FLOOR_AT),
  pop: [...RATTLE_DX.map((dx) => drawSlotSock(dx)), ...SOCK_FALL.map(([x, y]) => drawFloorSock(x, y))],
};
export const PLUG_FULL = {
  N11: drawPlug(),
  pop: PLUG_POP_OFFSETS.map(([dx, dy], i) =>
    i < RATTLE_DX.length ? drawPlug(dx, dy, { tail: false, stub: RATTLE_DX[i] }) : drawPlug(dx, dy)),
};
export { SOCK };
