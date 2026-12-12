// 든 물건 배지·집기 알림의 때(설계 6-4-6a절, #1098). UI 상태라 퍼즐 판정·BFS·세이브와 무관하다.
// 배지는 장대 끝 그림과 같은 때(`carried()`, `take`로 대상 그림 속에 나간 물건은 그 틱부터 뺌 = `scene.ts` `badgeItem`)를 따르고, 알림은 손이 "확정"되는 때(쭉이 첫 연출 끝, `handsShown`이 풀림)에 한 번 뜬다.
// 둘은 18틱(0.30초) 어긋난다: `carried()`는 `common.pick` 1번 칸에서 바뀌고, `handsShown`은 연출 끝에 풀린다(PR #1100 리뷰).

import { HELD_BADGE_LIT_TICKS, PUT_HINT_BLINK_TICKS, PUT_HINT_PHASE_TICKS } from './hud';
import type { PutHint, SceneState } from './scene';

export interface HeldWatch {
  /** 지금 배지에 그리는 물건 ID. 없으면 null. */
  badge: string | null;
  /** 배지가 그 물건으로 나타난 틱. 테두리 강조(`HELD_BADGE_LIT_TICKS`)를 여기서 센다. */
  since: number;
  /** 지난 틱의 확정된 손(`settledHands`). */
  settled: string | undefined;
}

/**
 * 확정된 손: 손이 바뀐 행동의 쭉이 첫 연출이 끝나기 전에는 옛 손(`handsShown.hands`), 아니면 퍼즐 손.
 * 집기는 옛 손이 비어 있으니 연출이 끝나는 틱에 빈손 → 물건으로 바뀐다.
 */
export function settledHands(s: Pick<SceneState, 'handsShown' | 'puzzle'>): string | undefined {
  return s.handsShown ? s.handsShown.hands : s.puzzle.hands;
}

/** 판(장면)을 새로 만들 때. 시작 손을 그대로 적어서 첫 틱에 알림이 뜨지 않게 한다. */
export function createHeldWatch(s: Pick<SceneState, 'handsShown' | 'puzzle' | 'tick'>): HeldWatch {
  return { badge: null, since: s.tick, settled: settledHands(s) };
}

/** 확정된 손이 바뀐 틱의 알림 거리. 둘 다 null이면 알림 없음. */
export interface HandsChange {
  /** 빈손 → 물건(집기). 집기 알림 `{item}を持った`. */
  picked: string | null;
  /** 물건 → 빈손이고 그 물건이 바닥에 놓였다(`placed`에 있음). 내려놓기 알림 `{item}をおろした`. `take`(재료로 사라짐)는 null. */
  put: string | null;
}

/**
 * 매 틱 부른다. `badgeItem`은 `scene.ts` `badgeItem()`(장대 끝 그림과 같은 판정, 대상 그림 속에 나가 있는 `lent` 동안에도 든 물건. 단 그 행동이 `take`해 손에 안 돌아오면 나간 틱부터 null).
 * 배지 물건이 바뀌면 `since`를 새로 잰다. 확정된 손이 빈손이 아닌 다른 물건으로 바뀐 틱이면 `picked`(집기 알림).
 * 확정된 손이 물건 → 빈손으로 바뀐 틱에 그 물건이 `placed`(바닥에 놓인 물건 자리, `SceneState.placed`)에 있으면 `put`(내려놓기 알림).
 * `take`로 손이 빈 경우는 물건이 화면에서 사라져 `placed`에 없으니 null이다.
 */
export function watchHands(
  w: HeldWatch,
  badgeItem: string | null,
  settled: string | undefined,
  tick: number,
  placed: Readonly<Record<string, unknown>>,
): HandsChange {
  if (badgeItem !== w.badge) {
    w.badge = badgeItem;
    w.since = tick;
  }
  const prev = w.settled;
  const picked = settled !== prev && settled !== undefined ? settled : null;
  const put = settled !== prev && settled === undefined && prev !== undefined && Object.hasOwn(placed, prev) ? prev : null;
  w.settled = settled;
  return { picked, put };
}

/** 집기만 보는 옛 모양(`watchHands(...).picked`). */
export function watchHeld(w: HeldWatch, badgeItem: string | null, settled: string | undefined, tick: number): string | null {
  return watchHands(w, badgeItem, settled, tick, {}).picked;
}

/** 배지 테두리를 hint 색으로 둘지(나타난 뒤 0.5초). */
export function heldBadgeLit(w: HeldWatch, tick: number): boolean {
  return w.badge !== null && tick - w.since < HELD_BADGE_LIT_TICKS;
}

/**
 * 든 물건이 안 맞은 반응의 배지 깜빡임(#1196, `docs/decisions/2026-12-02-held-item-put-hint-blink.md` 3절).
 * 첫 말풍선이 뜬 틱부터 hint 12 → 평소 12 → hint 12틱, 그 뒤 마지막 말풍선이 닫힐 때까지 hint.
 * 끝은 "36틱과 마지막 말풍선 닫힘 중 늦은 쪽"이다. 이 틱에 켜졌으면 true, 꺼진 칸이면 false, 구간 밖이면 null.
 */
export function putHintBlink(p: PutHint | undefined, tick: number): boolean | null {
  if (!p || p.since === null || tick < p.since) return null;
  const t = tick - p.since;
  if (t < PUT_HINT_BLINK_TICKS) return Math.floor(t / PUT_HINT_PHASE_TICKS) % 2 === 0;
  return p.until === null || tick < p.until ? true : null;
}

/**
 * 배지 테두리 모양. `thick` = 테두리 + 안쪽 여백 2px hint(깜빡임 켜진 틱), `edge` = 테두리 1px hint(나타날 때 강조), `none` = 평소.
 * 둘이 겹치면 깜빡임이 이긴다(꺼진 칸도 평소로 칠한다: "생겼다"와 "여기 봐"가 섞이지 않게).
 */
export type HeldBadgeLook = 'none' | 'edge' | 'thick';

export function heldBadgeLook(w: HeldWatch, putHint: PutHint | undefined, tick: number): HeldBadgeLook {
  const blink = putHintBlink(putHint, tick);
  if (blink !== null) return blink ? 'thick' : 'none';
  return heldBadgeLit(w, tick) ? 'edge' : 'none';
}
