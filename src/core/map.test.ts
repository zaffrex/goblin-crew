import { describe, expect, it } from 'vitest';
import idsJson from '../../content/ids.json';
import mapJson from '../../content/map.json';
import orderJson from '../../content/screens/order.json';
import texts from '../../content/text/ja.json';
import { MAP_LAYOUT, MAP_LOCKED_MS, MAP_MAX_CARDS, mapCardBox, mapLockedShown, mapLockedY, mapPathDots, mapReady, mapStampAt, mapThumbBox, thumbOrigin, type Box } from './map';

const SCENE = { width: 480, height: 270 };

describe('map layout (title-and-map 3절)', () => {
  it('cards are 128×100 at y 76, x 24·176·328 for up to 3 screens, and k ≥ n has no box', () => {
    expect([0, 1, 2].map((k) => mapCardBox(k, 3))).toEqual([
      { left: 24, top: 76, width: 128, height: 100 },
      { left: 176, top: 76, width: 128, height: 100 },
      { left: 328, top: 76, width: 128, height: 100 },
    ]);
    expect([0, 1].map((k) => mapCardBox(k, 2))).toEqual([0, 1].map((k) => mapCardBox(k, 3)));
    expect(mapCardBox(3, 3)).toBeNull();
    expect(mapCardBox(-1, 3)).toBeNull();
  });

  it('cards keep 24px gaps and 24px screen margins', () => {
    const b = [0, 1, 2].map((k) => mapCardBox(k, 3)!);
    expect(b[0]!.left).toBe(24);
    expect(SCENE.width - (b[2]!.left + b[2]!.width)).toBe(24);
    expect(b[1]!.left - (b[0]!.left + b[0]!.width)).toBe(24);
  });

  it('thumbnail is 120×68 at (4, 4) inside the card and the name line starts below it', () => {
    const th = mapThumbBox(mapCardBox(0, 3)!);
    expect(th).toEqual({ left: 28, top: 80, width: 120, height: 68 });
    expect(MAP_LAYOUT.thumb.dy + MAP_LAYOUT.thumb.h).toBeLessThanOrEqual(MAP_LAYOUT.name.dy);
    expect(MAP_LAYOUT.name.dy + MAP_LAYOUT.name.h).toBeLessThanOrEqual(MAP_LAYOUT.card.h);
  });

  it('stamp cell (20×20) puts its visible 16×16 2px inside the thumbnail top-right corner (same as the mock)', () => {
    const card = mapCardBox(0, 3)!;
    const at = mapStampAt(card);
    // 목업: sx = cx + 4 + 120 - 16 - 2, sy = cy + 4 + 2, 칸은 (sx - 2, sy - 2)
    expect(at).toEqual({ x: 24 + 4 + 120 - 16 - 2 - 2, y: 76 + 4 + 2 - 2 });
    const th = mapThumbBox(card);
    expect(at.x + 2 + 16).toBeLessThanOrEqual(th.left + th.width);
    expect(at.y + 2).toBeGreaterThanOrEqual(th.top);
  });

  it('path dots start right of the first card, skip cards (±2px), and stop at the last card', () => {
    const boxes = [0, 1, 2].map((k) => mapCardBox(k, 3)!);
    const dots = mapPathDots(boxes);
    expect(dots.length).toBeGreaterThan(0);
    // 한 줄이면 지금 숫자 그대로: y 126, 카드 사이마다 156·162·168 / 306·312·318·324(3-5절 "n = 3이면 지금과 같다").
    expect(dots.every((d) => d.y === MAP_LAYOUT.pathY)).toBe(true);
    expect(dots.map((d) => d.x)).toEqual([156, 162, 168, 306, 312, 318, 324]);
    for (const { x } of dots) {
      expect(x).toBeGreaterThan(boxes[0]!.left);
      expect(x % MAP_LAYOUT.dot.step).toBe(0);
      for (const b of boxes) expect(x >= b.left - 2 && x < b.left + b.width + 2).toBe(false);
    }
    // 마지막 카드 오른쪽(456~479)에는 점이 없다: 끝 카드 `おしまい！`와 반대로 말하지 않는다(#792).
    expect(dots.some((d) => d.x >= 456)).toBe(false);
    // 카드 사이(152~176)에 점이 있다.
    expect(dots.some((d) => d.x > 154 && d.x < 174)).toBe(true);
  });

  it('path stops at the last card even with fewer cards', () => {
    const boxes = [0, 1].map((k) => mapCardBox(k, 2)!);
    const dots = mapPathDots(boxes);
    expect(dots.some((d) => d.x > 154 && d.x < 174)).toBe(true);
    expect(dots.every((d) => d.x < boxes[1]!.left)).toBe(true);
  });

  it('path is empty without cards', () => {
    expect(mapPathDots([] as Box[])).toEqual([]);
  });
});

describe('map layout, 4~6 screens in two snake rows (title-and-map 3-5절)', () => {
  const boxesFor = (n: number): Box[] => Array.from({ length: n }, (_, k) => mapCardBox(k, n)!);
  const overlap = (a: Box, b: Box): boolean =>
    a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
  const back: Box = { left: MAP_LAYOUT.back.x, top: MAP_LAYOUT.back.y, width: MAP_LAYOUT.back.w, height: MAP_LAYOUT.back.h };
  const lockedRow = (n: number): Box => {
    const { w, h } = MAP_LAYOUT.locked;
    return { left: (SCENE.width - w) / 2, top: mapLockedY(n), width: w, height: h };
  };
  const inside = (b: Box): boolean => b.left >= 0 && b.top >= 0 && b.left + b.width <= SCENE.width && b.top + b.height <= SCENE.height;

  it('6 slots: row 1 at y 44 left → right, row 2 at y 158 right → left (4th card right under the 3rd)', () => {
    expect(MAP_MAX_CARDS).toBe(6);
    expect(boxesFor(6).map((b) => [b.left, b.top])).toEqual([
      [24, 44], [176, 44], [328, 44],
      [328, 158], [176, 158], [24, 158],
    ]);
    // 4·5판은 6판 자리의 앞쪽 그대로다.
    expect(boxesFor(4)).toEqual(boxesFor(6).slice(0, 4));
    expect(boxesFor(5)).toEqual(boxesFor(6).slice(0, 5));
    for (const b of boxesFor(6)) expect([b.width, b.height]).toEqual([MAP_LAYOUT.card.w, MAP_LAYOUT.card.h]);
  });

  it('locked line is y 200 for ≤3 screens and y 15 (back button height) for 4~6', () => {
    expect([1, 2, 3].map(mapLockedY)).toEqual([200, 200, 200]);
    expect([4, 5, 6].map(mapLockedY)).toEqual([15, 15, 15]);
  });

  it.each([4, 5, 6])('n = %i: cards, back button and locked line do not overlap and stay inside 480×270', (n) => {
    const all = [...boxesFor(n), back, lockedRow(n)];
    for (const b of all) expect(inside(b)).toBe(true);
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) expect(overlap(all[i]!, all[j]!)).toBe(false);
  });

  it('the y 200 locked line would cover the 2nd row thumbnails (why it moves up)', () => {
    expect(overlap(lockedRow(3), mapThumbBox(mapCardBox(3, 4)!))).toBe(true);
  });

  it.each([4, 5, 6])('n = %i: path dots sit only between neighbours k → k+1 and never on a card', (n) => {
    const boxes = boxesFor(n);
    const dots = mapPathDots(boxes);
    const size = MAP_LAYOUT.dot.size;
    const dotBox = (d: { x: number; y: number }): Box => ({ left: d.x, top: d.y, width: size, height: size });
    // 카드(양옆 2px 포함) 위에는 없다.
    for (const d of dots) for (const b of boxes) expect(overlap(dotBox(d), { left: b.left - 2, top: b.top - 2, width: b.width + 4, height: b.height + 4 })).toBe(false);
    // 점마다 어느 이웃 쌍의 두 카드 사이 띠(가로면 같은 y, 세로면 같은 x) 안에 있다. 이웃 아닌 쌍 사이(1번 → 6번 등)는 없다.
    const between = (d: { x: number; y: number }, a: Box, b: Box): boolean =>
      a.top === b.top
        ? d.y === a.top + a.height / 2 && d.x >= Math.min(a.left, b.left) + a.width && d.x + size <= Math.max(a.left, b.left)
        : a.left === b.left && d.x === a.left + a.width / 2 - size / 2 && d.y >= Math.min(a.top, b.top) + a.height && d.y + size <= Math.max(a.top, b.top);
    for (const d of dots) expect(boxes.slice(0, -1).some((a, k) => between(d, a, boxes[k + 1]!))).toBe(true);
    // 이웃 쌍마다 점이 하나 이상 있다(길이 끊기지 않는다).
    for (let k = 0; k + 1 < n; k++) expect(dots.some((d) => between(d, boxes[k]!, boxes[k + 1]!))).toBe(true);
  });

  it('3 → 4 is two vertical dots at x 391, y 147·153 (3-5절 표)', () => {
    const boxes = boxesFor(4);
    const vertical = mapPathDots(boxes).filter((d) => d.x === 391);
    expect(vertical).toEqual([{ x: 391, y: 147 }, { x: 391, y: 153 }]);
    // 둘째 줄 가로 길은 카드 가운데 y 208.
    expect(mapPathDots(boxesFor(5)).filter((d) => d.y === 208).map((d) => d.x)).toEqual([306, 312, 318, 324]);
  });

  it('there is no slot for a 7th screen', () => {
    expect(Array.from({ length: 7 }, (_, k) => mapCardBox(k, 7))).toEqual(Array(7).fill(null));
  });
});

describe('thumbOrigin (3-3절, content/map.json)', () => {
  // 숫자는 Luna가 content/map.json 한 곳만 고치면 되게 여기 박지 않는다 (#890 리뷰).
  it('reads every deployed origin as-is and each fits in the scene', () => {
    const entries = Object.entries(mapJson.thumbOrigin);
    expect(entries.length).toBeGreaterThan(0);
    for (const [id, [x, y]] of entries) {
      expect(thumbOrigin(mapJson, id, SCENE)).toEqual({ origin: { x, y }, error: null });
    }
  });

  it('a screen without art yet has no origin and no error (dusk fill)', () => {
    expect(thumbOrigin(mapJson, 'no_art_yet', SCENE)).toEqual({ origin: null, error: null });
    expect(thumbOrigin(null, 'magpie_nest', SCENE)).toEqual({ origin: null, error: null });
  });

  it('rejects values that are not integers or fall outside the scene', () => {
    for (const v of [[1.5, 0], [-1, 0], [361, 0], [0, 203], [0], 'x']) {
      const r = thumbOrigin({ thumbOrigin: { a: v } }, 'a', SCENE);
      expect(r.origin).toBeNull();
      expect(r.error).toMatch(/thumbOrigin\.a/);
    }
    // 끝에 딱 맞는 값은 된다(480 − 120, 270 − 68).
    expect(thumbOrigin({ thumbOrigin: { a: [360, 202] } }, 'a', SCENE).origin).toEqual({ x: 360, y: 202 });
  });

  // 배포 순서가 아니라 화면 매니페스트(content/ids.json, save-ids 테스트가 화면 파일과 맞춤)로 본다. 새 판(ADR-1635)은
  // order.json 한 줄 PR보다 자르는 자리가 먼저 들어올 수 있다. 오타·지운 판은 그대로 잡는다.
  it('every origin in content/map.json belongs to a known screen (content/ids.json)', () => {
    for (const id of Object.keys(mapJson.thumbOrigin)) expect(idsJson.screens).toContain(id);
  });
});

describe('locked line (3-2절)', () => {
  it('shows for 2 seconds after the last locked press', () => {
    expect(mapLockedShown(null, 1000)).toBe(false);
    expect(mapLockedShown(1000, 1000)).toBe(true);
    expect(mapLockedShown(1000, 1000 + MAP_LOCKED_MS - 1)).toBe(true);
    expect(mapLockedShown(1000, 1000 + MAP_LOCKED_MS)).toBe(false);
  });
});

describe('mapReady', () => {
  const T = texts as Record<string, string>;
  it('is true for the deployed text and order', () => {
    expect(mapReady(T, orderJson)).toBe(true);
  });

  it('is false when a map key or a screen name is missing', () => {
    const omit = (k: string): Record<string, string> => Object.fromEntries(Object.entries(T).filter(([key]) => key !== k));
    expect(mapReady(omit('ui.map.back'), orderJson)).toBe(false);
    expect(mapReady(omit('park_fountain.map.name'), orderJson)).toBe(false);
    expect(mapReady({ ...T, 'ui.map.locked': '' }, orderJson)).toBe(false);
  });

  it('is true up to 6 screens (two rows, 3-5절) and false from 7', () => {
    const order = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    const t = { ...T, ...Object.fromEntries(order.map((id) => [`${id}.map.name`, id])) };
    for (const n of [1, 3, 4, 5, 6]) expect(mapReady(t, order.slice(0, n))).toBe(true);
    expect(mapReady(t, order)).toBe(false);
  });
});
