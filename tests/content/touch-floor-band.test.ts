// 걷기 띠 위에만 있는 핫스팟(상자 아래 끝 ≤ 걷기 영역 위 끝)은 터치 여유로도 바닥 걷기 띠를 먹지 않는다(#1432).
// 빨래방은 걷기 띠가 y 244~252(8px)뿐인데 셔터 클릭 상자 아래 끝이 244였다. 터치 여유 8px(ADR-0007 6절)로
// 셔터 앞 바닥(x 16~160)을 어디 눌러도 `shutter` 판정이 돼서 휴대폰에서는 그쪽으로 걸어갈 수 없었다(M3 `put-coin-edge`).
// 엔진 `hitTest`는 상자 아래 끝 줄(top + height)까지 거리 0으로 본다. 그래서 띠 위 끝과 TOUCH_SLOP + 1 넘게 떨어져야 한다.
// 바닥 대상(상자가 띠 안으로 내려오는 틈·동전 등)은 일부러 띠를 덮으니 보지 않는다.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { WALK_AREA } from '../../src/core/config';

type Box = [number, number, number, number];
type Screen = { walkArea?: { top?: number }; hotspots: Record<string, { box?: Box; variants?: { box?: Box }[] }> };

/** `src/engine/input.ts` `TOUCH_SLOP`(ADR-0007 결정 6). 엔진 파일은 DOM 타입이라 node 쪽 tsconfig에서 못 가져온다. */
const TOUCH_SLOP = 8;

const load = <T>(rel: string): T => JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf8')) as T;
const ORDER = load<string[]>('../../content/screens/order.json');

describe('띠 위 핫스팟 × 터치 바닥 걷기 띠 (#1432)', () => {
  it.each(ORDER)('%s: 띠 위에만 있는 핫스팟은 터치 여유를 더해도 걷기 띠에 안 닿는다', (id) => {
    const s = load<Screen>(`../../content/screens/${id}.json`);
    const top = s.walkArea?.top ?? WALK_AREA.top;
    const bad: string[] = [];
    for (const [h, v] of Object.entries(s.hotspots)) {
      const boxes: [string, Box][] = [];
      if (v.box) boxes.push([h, v.box]);
      (v.variants ?? []).forEach((x, i) => x.box && boxes.push([`${h} variants[${i}]`, x.box]));
      for (const [name, [, y, , hgt]] of boxes) {
        const bottom = y + hgt;
        if (bottom > top) continue; // 바닥 대상: 띠 안까지 내려온다
        if (bottom + TOUCH_SLOP >= top) bad.push(`${name}: 아래 끝 ${bottom} (띠 위 끝 ${top}, ${top - TOUCH_SLOP - 1} 이하여야 함)`);
      }
    }
    expect(bad).toEqual([]);
  });
});
