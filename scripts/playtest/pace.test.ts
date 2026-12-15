import { describe, expect, it } from 'vitest';
import { fillShowRatios, floorTarget, predictRatio, quantile, showSpan, walkSpan, type ShowResult } from './pace';
import { WALK_AREA } from '../../src/core/config';

const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height });

describe('predictRatio (실제 루프 규칙으로 게임 시간 / 벽시계)', () => {
  it('60fps면 1', () => {
    expect(predictRatio(Array(120).fill(1000 / 60), 5)).toBeCloseTo(1, 2);
  });

  it('상한 5틱이면 200ms 프레임에서 83.3/200 ≈ 0.42 (측정한 휴대폰 ×64와 같음)', () => {
    expect(predictRatio(Array(50).fill(200), 5)).toBeCloseTo(5 / 12, 2);
  });

  it('상한 15틱이면 200ms 프레임도 늦어지지 않는다', () => {
    expect(predictRatio(Array(50).fill(200), 15)).toBeCloseTo(1, 1);
  });

  it('긴 공백(탭 전환)은 상한 15틱에서도 버린다', () => {
    expect(predictRatio([5000], 15)).toBeCloseTo(250 / 5000, 3);
  });

  it('프레임이 없으면 NaN', () => {
    expect(predictRatio([], 5)).toBeNaN();
  });
});

describe('walkSpan', () => {
  it('마지막 정지 샘플부터 처음 도착 샘플까지', () => {
    const s = [
      { t: 0, x: 100, busy: false },
      { t: 50, x: 100, busy: true },
      { t: 100, x: 104, busy: true },
      { t: 150, x: 108, busy: true },
      { t: 200, x: 110, busy: false },
      { t: 250, x: 110, busy: false },
    ];
    expect(walkSpan(s)).toEqual({ fromX: 100, toX: 110, wallMs: 150 });
  });

  it('안 움직였으면 null', () => {
    expect(walkSpan([0, 50, 100].map((t) => ({ t, x: 100, busy: false })))).toBeNull();
  });
});

describe('floorTarget', () => {
  const layout = { active: 'jjuk', busy: false, chars: {}, hotspots: {}, spots: {} };

  it('왼쪽에 있으면 오른쪽 바닥, 오른쪽에 있으면 왼쪽 바닥', () => {
    expect(floorTarget(layout, 100)).toEqual({ x: 440, y: WALK_AREA.bottom - 4 });
    expect(floorTarget(layout, 300)).toEqual({ x: 40, y: WALK_AREA.bottom - 4 });
  });

  it('상자에 걸리는 점은 건너뛴다', () => {
    const l = { ...layout, hotspots: { basket: box(430, 200, 20, 60) } };
    expect(floorTarget(l, 100).x).toBe(420);
  });
});

describe('quantile', () => {
  it('중앙값과 p90', () => {
    const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(quantile(xs, 0.5)).toBe(6);
    expect(quantile(xs, 0.9)).toBe(10);
  });
});

describe('showSpan (연출 모드: 탭부터 busy가 풀린 첫 샘플까지)', () => {
  it('켜졌다 꺼진 첫 샘플 시각 − 탭 시각', () => {
    const s = [
      { t: 100, busy: false },
      { t: 150, busy: true },
      { t: 200, busy: true },
      { t: 250, busy: false },
      { t: 300, busy: false },
    ];
    expect(showSpan(s)).toBe(150);
  });

  it('아직 안 꺼졌거나 한 번도 안 켜졌으면 null', () => {
    expect(showSpan([{ t: 0, busy: false }, { t: 50, busy: true }])).toBeNull();
    expect(showSpan([{ t: 0, busy: false }, { t: 50, busy: false }])).toBeNull();
  });
});

describe('fillShowRatios', () => {
  const row = (viewport: string, rate: number, caseId: string, showMs: number, error: string | null = null): ShowResult => ({
    viewport, rate, caseId, showMs, ratio: null, frames: 0, frameMedianMs: 0, frameP90Ms: 0, frameMaxMs: 0, longFrames: 0, predictedRatio: 1, error,
  });

  it('같은 뷰포트·사례의 ×1 시간 ÷ 이 시간', () => {
    const out = fillShowRatios([row('d', 1, 'a', 4000), row('d', 8, 'a', 5000), row('m', 8, 'a', 4000), row('d', 8, 'b', 4000)]);
    expect(out.map((r) => r.ratio)).toEqual([1, 0.8, null, null]);
  });

  it('×1이 오류면 비율 없음', () => {
    const out = fillShowRatios([row('d', 1, 'a', 0, '안 끝남'), row('d', 4, 'a', 4000)]);
    expect(out.map((r) => r.ratio)).toEqual([null, null]);
  });
});
