// 든 물건 배지 최대 자리와 배포 순서 화면의 겹침 검사(설계 ui-interaction.md 6-4-6a절 4, #1098).
// src/core 테스트는 코어 tsconfig(types: [])라 import.meta.glob·node:fs를 못 쓴다. 화면이 order.json에 붙으면 여기서 바로 잡힌다.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { HitBox } from '../../src/core/hit';
import { HELD_BADGE_ZONE } from '../../src/core/hud';

type Box = [number, number, number, number];
type ScreenBoxes = { hotspots: Record<string, { box?: Box; variants?: { box?: Box }[] }>; spots: Record<string, { box?: Box }> };

const load = <T>(rel: string): T => JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf8')) as T;
const ORDER = load<string[]>('../../content/screens/order.json');
const overlap = (a: HitBox, b: HitBox): boolean =>
  a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

describe('배지 최대 자리 (272,11)–(298,25) × 배포 순서 화면', () => {
  it('배포 순서가 비어 있지 않다', () => {
    expect(ORDER.length).toBeGreaterThan(0);
  });

  it.each(ORDER)('%s: 핫스팟·서는 자리 상자(variants 포함)와 겹치지 않는다', (id) => {
    const s = load<ScreenBoxes>(`../../content/screens/${id}.json`);
    const boxes: [string, Box][] = [];
    for (const [h, v] of Object.entries(s.hotspots)) {
      if (v.box) boxes.push([h, v.box]);
      (v.variants ?? []).forEach((x, i) => x.box && boxes.push([`${h} variants[${i}]`, x.box]));
    }
    for (const [h, v] of Object.entries(s.spots)) if (v.box) boxes.push([h, v.box]);
    expect(boxes.length).toBeGreaterThan(3);
    for (const [h, [left, top, width, height]] of boxes) expect(overlap(HELD_BADGE_ZONE, { left, top, width, height }), `${id} ${h}`).toBe(false);
  });
});
