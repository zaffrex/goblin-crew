// QA 빨리 감기 시계 (#1093 1-1). browse.ts는 한 번 실행마다 처음부터 다시 재생한다. 1-1은 클릭 33번째에서
// 재생 한 번이 3분을 넘어서, 상한(클릭 40) 전에 멈췄다. 이미 본 앞부분은 페이지 시계를 빠르게 돌려 넘긴다.
// 바꾸는 건 페이지 시계(`performance.now()`, `requestAnimationFrame` 시각)뿐이다. 게임 함수·상태는 안 건드린다.
// 빠른 컴퓨터에서 같은 판을 돌린 것과 같다: 게임은 고정 틱(1/60초)이라 시계가 4배면 틱도 4배로 돈다.

/** 빨리 감기 배수. 게임은 프레임마다 최대 15틱(`MAX_STEPS_PER_FRAME`)까지만 돌아서, 4배면 15fps까지 안 잘린다. */
export const SPEEDS = [1, 2, 4] as const;
export type Speed = (typeof SPEEDS)[number];

/**
 * 페이지에 먼저 넣는 시계(`Page.addInitScript`). 게임·기록기보다 먼저 돈다.
 * `window.__qaSpeed(n)`은 지금 시각에서 이어 붙여 배수만 바꾼다(시계가 뒤로 가지 않는다).
 */
export const QA_CLOCK = `(() => {
  const realNow = performance.now.bind(performance);
  const realRaf = window.requestAnimationFrame.bind(window);
  let rate = 1;
  let baseReal = realNow();
  let baseGame = baseReal;
  const now = () => baseGame + (realNow() - baseReal) * rate;
  performance.now = now;
  window.requestAnimationFrame = (cb) => realRaf(() => cb(now()));
  Object.defineProperty(window, '__qaSpeed', { value: (r) => { baseGame = now(); baseReal = realNow(); rate = r; } });
})();`;
