// 든 물건 배지·집기 알림의 때(설계 6-4-6a절, #1098). UI 상태라 퍼즐 판정·BFS·세이브와 무관하다.
// 배지는 장대 끝 그림과 같은 때(`carried()`)를 따르고, 알림은 손이 "확정"되는 때(쭉이 첫 연출 끝, `handsShown`이 풀림)에 한 번 뜬다.
// 둘은 18틱(0.30초) 어긋난다: `carried()`는 `common.pick` 1번 칸에서 바뀌고, `handsShown`은 연출 끝에 풀린다(PR #1100 리뷰).

import { HELD_BADGE_LIT_TICKS } from './hud';
import type { SceneState } from './scene';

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

/**
 * 매 틱 부른다. `badgeItem`은 `carried()?.item`(장대 끝 그림과 같은 판정, 대상 그림 속에 나가 있는 `lent` 동안에도 든 물건).
 * 배지 물건이 바뀌면 `since`를 새로 잰다. 확정된 손이 빈손이 아닌 다른 물건으로 바뀐 틱이면 그 물건 ID를 돌려준다(집기 알림).
 * 내려놓기·`take`(손이 빔)는 null이다(알림 없음, 배지가 사라지는 것으로 충분하다).
 */
export function watchHeld(w: HeldWatch, badgeItem: string | null, settled: string | undefined, tick: number): string | null {
  if (badgeItem !== w.badge) {
    w.badge = badgeItem;
    w.since = tick;
  }
  const picked = settled !== w.settled && settled !== undefined ? settled : null;
  w.settled = settled;
  return picked;
}

/** 배지 테두리를 hint 색으로 둘지(나타난 뒤 0.5초). */
export function heldBadgeLit(w: HeldWatch, tick: number): boolean {
  return w.badge !== null && tick - w.since < HELD_BADGE_LIT_TICKS;
}
