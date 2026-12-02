// 든 물건 배지 최대 자리와 배포 순서 화면의 겹침 검사(설계 ui-interaction.md 6-4-6a절 4, #1098).
// src/core 테스트는 코어 tsconfig(types: [])라 import.meta.glob·node:fs를 못 쓴다. 화면이 order.json에 붙으면 여기서 바로 잡힌다.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { HitBox } from '../../src/core/hit';
import { HELD_BADGE_ZONE, heldBadgeBox } from '../../src/core/hud';

type Box = [number, number, number, number];
type ScreenBoxes = { hotspots: Record<string, { box?: Box; variants?: { box?: Box }[] }>; spots: Record<string, { box?: Box }> };

/** `src/engine/input.ts` `TOUCH_SLOP`(ADR-0007 결정 6). 엔진 파일은 DOM 타입이라 node 쪽 tsconfig에서 못 가져온다. */
const TOUCH_SLOP = 8;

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

  // 든 채로는 이 자리 탭이 월드보다 먼저 배지(내려놓기)로 간다(#1093 ⓕ). 터치 여유 8px까지 대상이 없어야 대상 탭을 안 뺏는다.
  it.each(ORDER)('%s: 터치 여유(8px)까지 넓힌 배지 자리와도 겹치지 않는다', (id) => {
    const s = load<ScreenBoxes>(`../../content/screens/${id}.json`);
    const z = HELD_BADGE_ZONE;
    const wide: HitBox = { left: z.left - TOUCH_SLOP, top: z.top - TOUCH_SLOP, width: z.width + 2 * TOUCH_SLOP, height: z.height + 2 * TOUCH_SLOP };
    const boxes: [string, Box][] = [];
    for (const [h, v] of Object.entries(s.hotspots)) {
      if (v.box) boxes.push([h, v.box]);
      (v.variants ?? []).forEach((x, i) => x.box && boxes.push([`${h} variants[${i}]`, x.box]));
    }
    for (const [h, v] of Object.entries(s.spots)) if (v.box) boxes.push([h, v.box]);
    for (const [h, [left, top, width, height]] of boxes) expect(overlap(wide, { left, top, width, height }), `${id} ${h}`).toBe(false);
  });
});

// 든 물건 배지 그림 크기(6-4-6a절 4). 배지는 장대 끝과 같은 칸(`carriedFrame` = 모습 줄 `carry ?? frame`)이다.
// 손에 든 동안 어떤 플래그가 켜질지 화면마다 따로 셈하지 않고, pick 대상 물건의 모습 줄 전부(`default` + `states[]`)를 본다.
// 길바닥 열쇠처럼 큰 그림은 `carry` 칸을 줄마다 달아야 여기를 통과한다(빨래방 v3 PR #1203 리뷰).
type Picture = { frame: number | null; carry?: number };
interface PickSheet {
  frames: { src: Box }[];
  objects: { ids?: string[]; default: Picture; states?: Picture[] }[];
}
type PickScreen = { rules: { target: string; do?: { pick?: boolean } }[] };

describe('든 물건 배지 그림 × 배포 순서 화면', () => {
  let checked = 0;

  it.each(ORDER)('%s: pick 대상 물건의 모든 모습 줄 칸이 배지 최대 자리 안에 든다', (id) => {
    const sheetUrl = new URL(`../../public/scenes/${id}-objects.json`, import.meta.url);
    if (!existsSync(sheetUrl)) return; // 그림 전 화면은 시트가 없다
    const sheet = JSON.parse(readFileSync(sheetUrl, 'utf8')) as PickSheet;
    const s = load<PickScreen>(`../../content/screens/${id}.json`);
    const z = HELD_BADGE_ZONE;
    for (const item of new Set(s.rules.filter((r) => r.do?.pick).map((r) => r.target))) {
      const o = sheet.objects.find((x) => x.ids?.includes(item));
      expect(o, `${id} ${item}: 시트 물건`).toBeDefined();
      [o!.default, ...(o!.states ?? [])].forEach((p, i) => {
        const f = p.carry ?? p.frame;
        if (f === null) return; // 안 그리는 모습은 배지도 없다
        const [, , w, h] = sheet.frames[f]!.src;
        const { box } = heldBadgeBox(w, h);
        const tag = `${id} ${item} ${i === 0 ? 'default' : `states[${i - 1}]`}: 칸 ${w}×${h} → 배지 ${[box.left, box.top, box.width, box.height]}`;
        expect(box.left >= z.left && box.top >= z.top && box.top + box.height <= z.top + z.height, tag).toBe(true);
        checked++;
      });
    }
  });

  it('적어도 한 화면의 들 물건을 쟀다', () => {
    expect(checked).toBeGreaterThan(0);
  });
});
