// 든 물건 배지 테두리 칠(#1196 Luna): 깜빡임 켜진 틱엔 테두리 + 안쪽 여백 1px이 hint, 상자 크기 그대로, 그림 자리는 안 덮는다.
import { describe, expect, it } from 'vitest';
import type { HeldBadgeLook } from '../core/heldBadge';
import { heldBadgeBox } from '../core/hud';
import { drawHud } from './hud';

const HINT = '#ff9f43';

/** fillRect를 픽셀 격자에 칠하는 가짜 ctx. 마지막 색만 남는다. */
function paint(lit: HeldBadgeLook): { at: (x: number, y: number) => string | undefined; drawn: { x: number; y: number } | null } {
  const px = new Map<string, string>();
  const ctx = {
    fillStyle: '',
    fillRect(x: number, y: number, w: number, h: number) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px.set(`${i},${j}`, this.fillStyle);
    },
  };
  let drawn: { x: number; y: number } | null = null;
  const empty = { left: 0, top: 300, width: 0, height: 0 };
  drawHud(
    ctx as unknown as CanvasRenderingContext2D,
    {},
    { band: empty, track: empty, segs: [] },
    { active: 'jjuk', gauge: 5, gaugeDrop: null, held: { ...heldBadgeBox(7, 5), lit } },
    () => true,
    (_c, at) => {
      drawn = at;
      return true;
    },
  );
  return { at: (x, y) => px.get(`${x},${y}`), drawn };
}

describe('drawHud 든 물건 배지 테두리 (#1196)', () => {
  // 동전 7×5 → (280,11) 18×14
  it('thick: 테두리·안쪽 여백 둘 다 hint, 그 안은 plum, 상자 밖은 안 칠함', () => {
    const p = paint('thick');
    expect(p.at(280, 11)).toBe(HINT);
    expect(p.at(281, 12)).toBe(HINT);
    expect(p.at(297, 24)).toBe(HINT);
    expect(p.at(296, 23)).toBe(HINT);
    expect(p.at(282, 13)).toBe('#3a3142');
    expect(p.at(279, 11)).toBeUndefined();
    expect(p.at(298, 11)).toBeUndefined();
    expect(p.drawn).toEqual({ x: 282, y: 13 });
  });

  it('edge: 테두리만 hint, 여백은 plum / none: 테두리 cream', () => {
    const e = paint('edge');
    expect(e.at(280, 11)).toBe(HINT);
    expect(e.at(281, 12)).toBe('#3a3142');
    const n = paint('none');
    expect(n.at(280, 11)).toBe('#fff8ee');
    expect(n.at(281, 12)).toBe('#3a3142');
  });
});
