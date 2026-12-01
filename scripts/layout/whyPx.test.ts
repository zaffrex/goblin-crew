import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { boxGap, diffPictures, loadWhyPx, propChanges } from './whyPx';
import type { SceneArtMeta } from '../../src/core/sceneArt';
import { screenIds } from './load';
import { SCREEN_H, SCREEN_W } from '../../src/core/puzzle/validate';

/** 화면 크기 빈 그림에 [x, y, w, h] 상자들을 색 c로 칠한다. */
function paint(boxes: [number, number, number, number][], c = 200): Uint8ClampedArray {
  const out = new Uint8ClampedArray(SCREEN_W * SCREEN_H * 4);
  for (const [x, y, w, h] of boxes) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const p = (j * SCREEN_W + i) * 4;
        out[p] = c;
        out[p + 3] = 255;
      }
    }
  }
  return out;
}

describe('why-px (#1181)', () => {
  it('사라짐·생김·색 바뀜을 따로 센다', () => {
    const a = paint([[10, 10, 4, 2], [50, 50, 3, 3]]);
    const b = paint([[50, 50, 3, 3], [100, 100, 2, 2]]);
    b[(50 * SCREEN_W + 50) * 4] = 7; // 한 픽셀 색만
    const d = diffPictures(a, b);
    expect([d.gone, d.added, d.recolored]).toEqual([8, 4, 1]);
    expect(d.box).toEqual([10, 10, 92, 92]);
  });

  it('3px 안으로 붙은 덩어리는 합치고, 더 먼 것은 따로 둔다(큰 순)', () => {
    const d = diffPictures(paint([]), paint([[0, 0, 5, 5], [8, 0, 2, 2], [30, 0, 1, 1]]));
    expect(d.parts).toEqual([
      { box: [0, 0, 10, 5], px: 29 },
      { box: [30, 0, 1, 1], px: 1 },
    ]);
  });

  it('같은 그림이면 0, 상자 없음', () => {
    const d = diffPictures(paint([[5, 5, 5, 5]]), paint([[5, 5, 5, 5]]));
    expect(d).toEqual({ gone: 0, added: 0, recolored: 0, box: null, parts: [] });
  });

  it('boxGap: 겹치거나 맞닿으면 0, 가로·세로 빈칸은 유클리드', () => {
    expect(boxGap([0, 0, 10, 10], [5, 5, 10, 10])).toBe(0);
    expect(boxGap([0, 0, 10, 10], [10, 0, 5, 5])).toBe(0);
    expect(boxGap([0, 0, 10, 10], [13, 14, 5, 5])).toBe(5);
  });

  it('propChanges: 멈춘 모습 줄 prop이 바뀐 그림 물건만, 효과 자리는 뺀다', () => {
    const meta = {
      image: 'x.png',
      screen: 'x',
      bg: null,
      frames: [],
      anims: {},
      objects: [
        { key: 'towel', ids: ['towel'], default: { frame: 0, layer: 'back' }, states: [{ when: { flags: { soaked: true } }, frame: 1, layer: 'back', prop: 'wet' }] },
        { key: 'cup', ids: ['cup'], default: { frame: 2, layer: 'back', prop: 'warm' } },
        { key: 'water', ids: [], effect: 'jet', area: [0, 0, 1, 1], colors: [0, 0, 0, 0], default: { mode: 'off' }, states: [{ when: { flags: { soaked: true } }, mode: 'on' }] },
      ],
    } as unknown as SceneArtMeta;
    expect(propChanges(meta, {}, { soaked: true })).toEqual(['towel —→wet']);
    expect(propChanges(meta, { soaked: true }, {})).toEqual(['towel wet→—']);
    expect(propChanges(meta, {}, {})).toEqual([]);
  });

  const withSheet = screenIds().filter((id) => existsSync(`public/scenes/${id}-objects.json`));
  it.each(withSheet)('%s: 정답 길 전부 잰다, 집기(손 빈손 → 물건)는 제자리 그림이 사라진다', (id) => {
    const rows = loadWhyPx(id)!;
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows.filter((x) => x.hands && x.hands[0] === null)) {
      expect(r.gone, `${id} #${r.n} ${r.action.target}`).toBeGreaterThan(0);
    }
  });

  it.each(withSheet)('%s: 대상 그림은 대상 물건 칸 안에서만 잡히고, 덩어리 px 합 = 전체 px', (id) => {
    const rows = loadWhyPx(id)!;
    expect(rows.some((r) => r.targetArt !== null)).toBe(true);
    for (const r of rows) {
      if (!r.targetArt) continue;
      const [x, y, w, h] = r.targetArt.box;
      expect(x >= 0 && y >= 0 && x + w <= SCREEN_W && y + h <= SCREEN_H, `${id} #${r.n}`).toBe(true);
      expect(r.targetArt.parts.reduce((a, p) => a + p.px, 0), `${id} #${r.n}`).toBe(r.targetArt.px);
    }
  });
});
