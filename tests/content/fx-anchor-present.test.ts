import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { fxTextSpot } from '../../src/core/fx';
import type { ScreenData } from '../../src/core/puzzle/types';

// #1460: fx 자리는 엔진(`main.ts`)이 `fxTextSpotAt(...) || anchorOf(target, sceneLayout(...))`로 고른다. `sceneLayout`은 `step` 뒤
// 상태로 핫스팟 상자를 만들어서, 규칙이 대상 핫스팟의 `present`를 끄면 그 규칙 `show`의 fx는 상자가 없어 **아무것도 안 그린다**
// (글자도 임시 별도 없음, 대기열은 그대로 기다림). 빨래방 `gap_hook`의 `ピシッ`·`カシャン`이 v3(#1233)부터 이랬다.
// 그런 fx는 상자를 안 보는 고정 점 예외(`FX_TEXT_SPOT`의 `{ x, y }`)가 있어야 한다. `'actor'`·`'feet'`·기본 자리는 상자를 본다.
//
// "없어진다"는 규칙 `do.set`이 대상 `present.flags` 중 하나를 다른 값으로 두는 경우만 센다(그러면 step 뒤 반드시 없다).
// 다른 규칙이 미리 꺼 둔 경우·`take`로 사라지는 들 물건 등은 이 검사 밖이다.
const dir = (rel: string): string => fileURLToPath(new URL(rel, import.meta.url));

const screens: ScreenData[] = readdirSync(dir('../../content/screens'))
  .filter((f) => f.endsWith('.json') && f !== 'order.json')
  .map((f) => JSON.parse(readFileSync(dir(`../../content/screens/${f}`), 'utf8')) as ScreenData);

type Hit = { where: string; effect: string; target: string };

/** 규칙이 대상 핫스팟을 확실히 없애는데 그 규칙 show에 그 대상 fx가 있는 줄. */
function vanishingFx(screen: ScreenData): Hit[] {
  const out: Hit[] = [];
  for (const rule of screen.rules ?? []) {
    const set = (rule.do?.set ?? {}) as Record<string, boolean>;
    (rule.show ?? []).forEach((line, i) => {
      const fx = (line as { fx?: unknown }).fx;
      if (!Array.isArray(fx) || typeof fx[0] !== 'string' || typeof fx[1] !== 'string') return;
      const [effect, target] = fx as [string, string];
      const present = screen.hotspots[target]?.present?.flags as Record<string, boolean> | undefined;
      if (!present) return;
      if (Object.entries(present).some(([flag, want]) => flag in set && set[flag] !== want)) {
        out.push({ where: `${screen.id}/${rule.id}.show[${i}]`, effect, target });
      }
    });
  }
  return out;
}

describe('사라지는 대상에 뜨는 fx는 고정 자리가 있다 (#1460)', () => {
  it.each(screens.map((s) => [s.id, s] as const))('%s', (_id, screen) => {
    const missing = vanishingFx(screen)
      .filter((h) => {
        const spot = fxTextSpot(h.effect, h.target, screen.id);
        return spot === null || typeof spot !== 'object';
      })
      .map((h) => `${h.where} ${h.effect}@${h.target}: 대상이 이 규칙으로 없어져 자리가 없음 → FX_TEXT_SPOT '${screen.id}:${h.effect}@${h.target}'에 고정 점을 두거나 대상을 바꾼다`);
    expect(missing).toEqual([]);
  });

  it('검사가 빈 검사가 아니다: 빨래방 gap_hook 두 글자를 찾는다', () => {
    const laundromat = screens.find((s) => s.id === 'laundromat')!;
    const found = vanishingFx(laundromat).map((h) => `${h.where.split('.')[0]} ${h.effect}`);
    expect(found).toEqual(expect.arrayContaining(['laundromat/gap_hook snap_text', 'laundromat/gap_hook clatter_text']));
  });
});
