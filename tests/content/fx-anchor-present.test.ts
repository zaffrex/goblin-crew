import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { FX_STYLE, FX_TEXT_SPOT, fxTextSpot } from '../../src/core/fx';
import { particleFx } from '../../src/core/fxShape';
import { hotspotBox } from '../../src/core/interact';
import { stateKey } from '../../src/core/puzzle/bfs';
import { screenHost } from '../../src/core/puzzle/check';
import { step } from '../../src/core/puzzle/step';
import type { CharactersData, PuzzleState, ScreenData } from '../../src/core/puzzle/types';

// #1460: fx 자리는 엔진(`main.ts`)이 `fxTextSpotAt(...) || anchorOf(target, sceneLayout(...))`로 고른다. `sceneLayout`은 `step` 뒤
// 상태로 핫스팟 상자를 만들어서, 규칙이 대상 핫스팟의 `present`를 끄면 그 규칙 `show`의 fx는 상자가 없어 **아무것도 안 그린다**
// (글자도 임시 별도 없음, 대기열은 그대로 기다림). 빨래방 `gap_hook`의 `ピシッ`·`カシャン`이 v3(#1233)부터 이랬다.
// 그런 fx는 상자를 안 보는 고정 점 예외(`FX_TEXT_SPOT`의 `{ x, y }`)가 있어야 한다. `'actor'`·`'feet'`·기본 자리는 상자를 본다.
//
// "없어진다"는 규칙 `do.set`이 대상 `present.flags` 중 하나를 다른 값으로 두는 경우만 센다(그러면 step 뒤 반드시 없다).
// 다른 규칙이 미리 꺼 둔 경우·`take`로 사라지는 들 물건 등은 이 검사 밖이다.
const dir = (rel: string): string => fileURLToPath(new URL(rel, import.meta.url));

const characters = JSON.parse(readFileSync(dir('../../content/characters.json'), 'utf8')) as CharactersData;

const screens: ScreenData[] = readdirSync(dir('../../content/screens'))
  .filter((f) => f.endsWith('.json') && f !== 'order.json')
  .map((f) => JSON.parse(readFileSync(dir(`../../content/screens/${f}`), 'utf8')) as ScreenData);

type Hit = { where: string; effect: string; target: string };

/**
 * 엔진이 이 fx에 `FX_TEXT_SPOT` 고정 점(`{ x, y }`)을 쓰는가. 엔진은 `FX_STYLE`에 있는 글자만 `fxTextSpotAt`을 본다
 * (`main.ts` `(style && fxTextSpotAt(f, layout)) || anchorOf(...)`). 표 밖 효과(임시 별, 물 입자)는 고정 점이 있어도 상자를 본다
 * (#1467 Luna 리뷰 우려 1).
 */
function fixedSpotUsed(effect: string, target: string, screen: string): boolean {
  const spot = fxTextSpot(effect, target, screen);
  return spot !== null && typeof spot === 'object' && FX_STYLE[effect] !== undefined;
}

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
      .filter((h) => !fixedSpotUsed(h.effect, h.target, screen.id))
      .map((h) => `${h.where} ${h.effect}@${h.target}: 대상이 이 규칙으로 없어져 자리가 없음 → FX_TEXT_SPOT '${screen.id}:${h.effect}@${h.target}'에 고정 점을 두거나(FX_STYLE 글자만) 대상을 바꾼다`);
    expect(missing).toEqual([]);
  });

  it('검사가 빈 검사가 아니다: 빨래방 gap_hook 두 글자를 찾는다', () => {
    const laundromat = screens.find((s) => s.id === 'laundromat')!;
    const found = vanishingFx(laundromat).map((h) => `${h.where.split('.')[0]} ${h.effect}`);
    expect(found).toEqual(expect.arrayContaining(['laundromat/gap_hook snap_text', 'laundromat/gap_hook clatter_text']));
  });
});

// #1462 꼬리: 위 검사는 "같은 규칙이 대상을 없앤다"만 정적으로 본다. 정답 길 밖 반응, 다른 규칙이 미리 꺼 둔 대상,
// `take`·집기로 손에 든 대상(`hotspotBox`가 null)은 못 보고, `?playtest=1` 재생(`noanchor` 폴백)도 정답 길만 지난다.
// 여기서는 화면마다 닿는 상태 전부(BFS, `screenHost` 행동) × 행동마다 `step`을 하고, 나온 fx 이벤트가 그 뒤 상태에서
// 엔진(`main.ts` `anchorOf`·`fxTextSpotAt`)이 그릴 자리를 갖는지 본다. 자리 = 캐릭터 몸, 상자 있는 서는 자리, 있는 핫스팟 상자.
// 글자는 `FX_TEXT_SPOT` 고정 점이 있으면 상자 없이도 된다. 입자(`particleFx`)는 고정 점을 안 보니 상자가 있어야 한다.

type Reached = { rows: string[]; fx: number; rescued: string[] };

/** 닿는 상태 전부에서 자리 없는 fx 줄(`화면 출처:규칙 효과@대상`, 겹치면 하나)과 고정 점이 살린 줄. */
function unanchoredFx(screen: ScreenData): Reached {
  const host = screenHost(screen, characters);
  const seen = new Set<string>([stateKey(host.initial)]);
  const queue: PuzzleState[] = [host.initial];
  const rows = new Set<string>();
  const rescued = new Set<string>();
  let fx = 0;
  while (queue.length > 0) {
    const s = queue.shift()!;
    if (host.isClear(s)) continue;
    for (const a of host.actions(s)) {
      // `host.step`은 이벤트 타입을 잃어서 `step`을 바로 부른다(같은 함수).
      const r = step(screen, s, a, characters);
      if (r.source === 'invalid') continue;
      for (const e of r.events) {
        if (e.type !== 'fx') continue;
        fx++;
        const box = e.target in screen.start.at || screen.spots[e.target]?.box !== undefined || hotspotBox(screen, r.state, e.target) !== null;
        if (box) continue;
        const fixed = fixedSpotUsed(e.effect, e.target, screen.id);
        const where = `${screen.id} ${r.source}${r.ruleId ? `:${r.ruleId}` : ''} ${e.effect}@${e.target}`;
        if (!fixed) rows.add(`${where}: 자리 상자가 없어 안 그려짐 → 대상을 바꾸거나 FX_TEXT_SPOT '${screen.id}:${e.effect}@${e.target}' 고정 점(FX_STYLE 글자만)`);
        else if (particleFx(e.effect)) rows.add(`${where}: 글자는 고정 점에 뜨지만 입자는 자리가 없어 안 그려짐`);
        else rescued.add(where);
      }
      const k = stateKey(r.state);
      if (!seen.has(k)) {
        seen.add(k);
        queue.push(r.state);
      }
    }
  }
  return { rows: [...rows], fx, rescued: [...rescued] };
}

describe('닿는 상태 전부에서 fx는 그릴 자리가 있다 (#1462 정답 길 밖)', () => {
  const reached = new Map(screens.map((s) => [s.id, unanchoredFx(s)]));

  it.each(screens.map((s) => [s.id] as const))('%s', (id) => {
    const r = reached.get(id)!;
    expect(r.fx).toBeGreaterThan(0);
    expect(r.rows).toEqual([]);
  });

  it('검사가 빈 검사가 아니다: 빨래방 gap_hook 두 글자는 고정 점이 살린다', () => {
    expect(reached.get('laundromat')!.rescued).toEqual(
      expect.arrayContaining(['laundromat rule:gap_hook snap_text@gap', 'laundromat rule:gap_hook clatter_text@gap']),
    );
  });
});

// #1467 Luna 리뷰 우려 1: 효과 이름을 적은 `FX_TEXT_SPOT` 줄(`효과@대상`, `화면:효과@대상`)은 그 효과가 `FX_STYLE`에 있어야 엔진이 본다.
// 없으면 그 줄은 죽은 줄이다(고정 점·`'actor'`·`'feet'` 모두). 대상만 적은 줄(`nest`)은 효과를 안 가려서 여기서 안 본다.
describe('FX_TEXT_SPOT 효과 줄은 엔진이 보는 글자다', () => {
  const keyed = Object.keys(FX_TEXT_SPOT).filter((k) => k.includes('@'));

  it('효과 이름이 FX_STYLE에 있다', () => {
    const dead = keyed
      .map((k) => ({ k, effect: (k.split('@')[0] ?? '').split(':').pop() ?? '' }))
      .filter(({ effect }) => FX_STYLE[effect] === undefined)
      .map(({ k, effect }) => `${k}: '${effect}'가 FX_STYLE에 없어 엔진이 이 자리를 안 씀`);
    expect(dead).toEqual([]);
  });

  it('검사가 빈 검사가 아니다: 효과 줄이 있다', () => {
    expect(keyed).toEqual(expect.arrayContaining(['laundromat:snap_text@gap', 'laundromat:clatter_text@gap']));
  });
});
