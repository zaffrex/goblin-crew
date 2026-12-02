// 테스트 전용 도우미. 게임 코드(main.ts·engine)는 import하지 않는다.
import { isBusy, type SceneState } from './scene';

/**
 * 한 판에서 쉬지 않고 이어진 busy 물음의 상한. 20,000틱 = 333초라 지금 테스트의 가장 긴 연출(클리어 646틱)보다 30배 넘게 크다.
 */
export const BUSY_LOOP_LIMIT = 20_000;

const streak = new WeakMap<SceneState, number>();

/**
 * `while (stillBusy(s)) sceneTick(d, s)` 루프 조건에 `isBusy` 대신 쓴다. 뜻은 같고, 쉬지 않고 `BUSY_LOOP_LIMIT`번 넘게
 * busy면 던진다. 회귀로 대기열이 안 비면 vitest는 동기 무한 루프를 못 끊어서 CI가 실패 대신 러너 시간 끝(6시간)까지
 * 매달린다(#1219 Sam 리뷰). 셈은 판(`SceneState`)마다 하고, busy가 아닌 걸 한 번 보면 0으로 돌아간다.
 */
export function stillBusy(s: SceneState): boolean {
  if (!isBusy(s)) {
    streak.delete(s);
    return false;
  }
  const n = (streak.get(s) ?? 0) + 1;
  if (n > BUSY_LOOP_LIMIT) {
    streak.delete(s);
    throw new Error(`stillBusy: ${BUSY_LOOP_LIMIT}번 물어도 대기열이 안 빈다 (지금 ${s.current?.ev.type ?? '없음'}, 대기열 ${s.queue.length}개)`);
  }
  streak.set(s, n);
  return true;
}
