// 줄 선(그림 형식 20절, 개정 19, #1711 H1): `tetherLines`·`linePixels`·`parseSceneArt` tether 검사.
// 시트 없는 손 메타로 본다. 실제 시트(`shop_tree` plug)에 `tether`를 붙이는 건 H1-b다.
import { describe, expect, it } from 'vitest';
import { carriedPlace, linePixels, parseSceneArt, placedShifts, tetherLines, type SceneArtMeta } from './sceneArt';

/** 플러그 비슷한 물건 하나: 바닥 칸(at 81,229, 13×7)과 든 칸(10×6). 줄 끝 = 칸 왼쪽 위. 고정점 (80, 228). */
function meta(over: { tether?: unknown; tiedTether?: boolean } = {}): SceneArtMeta {
  const tether = 'tether' in over ? over.tether : [80, 228];
  return parseSceneArt({
    image: 't.png',
    screen: 't',
    bg: null,
    frames: [
      { src: [0, 0, 13, 7], at: [81, 229] }, // 0 바닥
      { src: [13, 0, 10, 6], at: [2, 2] }, // 1 든 칸(at 안 씀)
    ],
    objects: [
      {
        key: 'plug',
        ids: ['plug'],
        default: { frame: 0, layer: 'back', carry: 1, ...(tether === undefined ? {} : { tether }) },
        // 묶인 뒤 모습(예): 같은 칸이지만 줄 선 없음
        states: [{ when: { flags: { 'bucket.tied': true } }, frame: 0, layer: 'back', carry: 1, ...(over.tiedTether ? { tether } : {}) }],
      },
      { key: 'sock', ids: ['sock'], default: { frame: 0, layer: 'back' } },
    ],
    anims: {},
  });
}
const flags = (tied = false) => () => ({ 'bucket.tied': tied });

describe('tetherLines (20절)', () => {
  it('든 물건: 고정점에서 장대 끝 칸 왼쪽 위까지', () => {
    const m = meta();
    const place = carriedPlace(m, 'plug', flags(), { x: 300, y: 178 });
    expect(place).toEqual({ frame: 1, x: 295, y: 172 });
    expect(tetherLines(m, flags(), { item: 'plug', place }, {})).toEqual([
      { item: 'plug', from: { x: 80, y: 228 }, to: { x: 295, y: 172 } },
    ]);
  });

  it('놓인 물건: 멈춘 모습 칸 at + 옮김', () => {
    const m = meta();
    const shifts = placedShifts(m, { plug: { x: 200, y: 240 } }, flags());
    expect(shifts.plug).toMatchObject({ dx: 194 - 81, dy: 233 - 229 }); // 아래 가운데 = 놓인 점(홀수 폭 반올림)
    const [line] = tetherLines(m, flags(), null, shifts);
    expect(line).toEqual({ item: 'plug', from: { x: 80, y: 228 }, to: { x: 81 + shifts.plug!.dx, y: 229 + shifts.plug!.dy } });
  });

  it('제자리(든 것도 놓인 것도 아님) · 줄 끝이 고정점 1px 안이면 안 긋는다', () => {
    const m = meta();
    expect(tetherLines(m, flags(), null, {})).toEqual([]);
    // 놓였지만 제자리와 같은 점(옮김 0): 줄 끝 (81, 229)은 고정점 (80, 228)에서 1px
    expect(tetherLines(m, flags(), null, { plug: { dx: 0, dy: 0 } })).toEqual([]);
  });

  it('묶인 모습(tether 없는 줄) · tether 없는 물건 · 시트에 없는 물건은 안 긋는다', () => {
    const m = meta();
    const place = carriedPlace(m, 'plug', flags(true), { x: 300, y: 178 });
    expect(tetherLines(m, flags(true), { item: 'plug', place }, {})).toEqual([]);
    expect(tetherLines(m, flags(), { item: 'sock', place }, { sock: { dx: 50, dy: 0 } })).toEqual([]);
    expect(tetherLines(m, flags(), { item: 'ghost', place }, { ghost: { dx: 50, dy: 0 } })).toEqual([]);
    // 묶인 줄에도 tether를 두면 긋는다(줄마다 고른다)
    expect(tetherLines(meta({ tiedTether: true }), flags(true), { item: 'plug', place }, {})).toHaveLength(1);
  });

  it('든 칸이 안 잡혔으면(place null) 든 물건은 긋지 않고, 같은 물건이 옮김 표에 있어도 두 번 긋지 않는다', () => {
    const m = meta();
    expect(tetherLines(m, flags(), { item: 'plug', place: null }, { plug: { dx: 40, dy: 0 } })).toEqual([]);
  });
});

describe('linePixels', () => {
  it('양 끝 포함, 이웃 픽셀끼리 8방향으로 이어진다', () => {
    for (const [a, b] of [
      [{ x: 80, y: 228 }, { x: 295, y: 172 }],
      [{ x: 80, y: 228 }, { x: 81, y: 300 }],
      [{ x: 10, y: 10 }, { x: 3, y: 15 }],
    ] as const) {
      const px = linePixels(a, b);
      expect(px[0]).toEqual(a);
      expect(px.at(-1)).toEqual(b);
      expect(px).toHaveLength(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) + 1);
      for (let i = 1; i < px.length; i++) expect(Math.max(Math.abs(px[i]!.x - px[i - 1]!.x), Math.abs(px[i]!.y - px[i - 1]!.y))).toBe(1);
    }
    expect(linePixels({ x: 5, y: 5 }, { x: 5, y: 5 })).toEqual([{ x: 5, y: 5 }]);
  });
});

describe('parseSceneArt tether', () => {
  it('정수 점 두 개만, 장식 물건에는 못 둔다', () => {
    expect(() => meta({ tether: [80.5, 228] })).toThrow(/tether/);
    expect(() => meta({ tether: [80] })).toThrow(/tether/);
    expect(() =>
      parseSceneArt({
        image: 't.png', screen: 't', bg: null,
        frames: [{ src: [0, 0, 4, 4], at: [0, 0] }],
        objects: [{ key: 'deco', ids: [], default: { frame: 0, layer: 'back', tether: [1, 1] } }],
        anims: {},
      }),
    ).toThrow(/장식 물건에 tether/);
  });
});
