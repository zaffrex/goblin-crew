import { describe, expect, it } from 'vitest';
import { QA_CLOCK } from './clock.ts';

// 페이지 대신 가짜 window·performance로 QA_CLOCK을 돌린다. 진짜 시계는 `real`로 손으로 넘긴다.
function fakePage() {
  let real = 1000;
  const frames: ((t: number) => void)[] = [];
  const performance = { now: () => real };
  const window = {
    requestAnimationFrame: (cb: (t: number) => void) => frames.push(cb),
  } as Record<string, unknown>;
  new Function('window', 'performance', QA_CLOCK)(window, performance);
  return {
    advance: (ms: number) => (real += ms),
    now: () => performance.now(),
    speed: (r: number) => (window.__qaSpeed as (r: number) => void)(r),
    raf: window.requestAnimationFrame as (cb: (t: number) => void) => number,
    flush: () => frames.splice(0).forEach((f) => f(real)),
  };
}

describe('QA_CLOCK (#1093)', () => {
  it('keeps the real clock at speed 1', () => {
    const p = fakePage();
    expect(p.now()).toBe(1000);
    p.advance(500);
    expect(p.now()).toBe(1500);
  });

  it('runs the page clock 4x from the moment speed changes, and never jumps back on speed 1', () => {
    const p = fakePage();
    p.advance(100);
    p.speed(4);
    p.advance(250);
    expect(p.now()).toBe(1100 + 1000);
    p.speed(1);
    expect(p.now()).toBe(2100);
    p.advance(300);
    expect(p.now()).toBe(2400);
  });

  it('hands requestAnimationFrame callbacks the scaled clock, which the game loop uses for its tick count', () => {
    const p = fakePage();
    p.speed(4);
    const seen: number[] = [];
    p.raf((t) => seen.push(t));
    p.advance(1000 / 60);
    p.flush();
    expect(seen[0]).toBeCloseTo(1000 + 4000 / 60, 6);
  });
});
