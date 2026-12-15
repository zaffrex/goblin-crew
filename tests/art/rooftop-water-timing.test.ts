// 스테이지 4 `rooftop_scarf` 물 고리에서 두 물건(관·대야)의 보이는 모습이 같은 틱에 바뀌는지 (#1584 시트 2/2-a, Luna).
// 형식 4-2절: 보이는 플래그는 그 물건 자기 anim이 시작될 때, 없으면 첫 anim(사람 몸짓) 끝에 바뀐다(`scene.ts` `deferShown`).
// - R2 `pipe_spill_fill`: 대야에 자기 anim(`basin.fill`, with)이 없으면 プピ 쥐어짜기 끝(t61)에 대야가 먼저 물 찬 모습이 되고,
//   관 공은 `rattle` 30틱 뒤(t91)에야 빠졌다. 매 틱 "대야가 참 = 관이 열림"이어야 공 하나가 관 → 대야로 이어진다.
// - T7 뒤 `basin_drop_fill`: 바닥 웅덩이 + 공은 관 멈춘 모습 줄(`pipe.open` + `basin.down` false)이 그린다. 관은 자기 anim이 없어
//   쿵 끝에 그 줄을 끄고, 같은 틱에 `basin.drop_fill`이 웅덩이 + 공을 깔고 떨어지기 시작해야 웅덩이가 한 틱도 안 사라진다.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTERS } from '../../src/core/characters';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { createScene, sceneLayout, sceneTap, sceneTick, shownFlags, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
import { parseSpriteMeta } from '../../src/core/sprite';
import { parsePropFxMeta } from '../../src/core/propFx';
import { planAction } from '../../scripts/playtest/plan';
import { stillBusy } from '../../src/core/testkit';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const sheet = parseSceneArt(load('public', 'scenes', 'rooftop_scarf-objects.json'));
const data: SceneData = {
  screen: load('content', 'screens', 'rooftop_scarf.json') as ScreenData,
  characters: load('content', 'characters.json') as CharactersData,
  art: sheet,
  sprites: Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))])),
  texts: Object.fromEntries(Object.entries(load('content', 'text', 'ja.json') as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string')),
  propFx: parsePropFxMeta(load('public', 'ui', 'prop-fx.json')),
};
const STOMP_BASIN: Action = { char: 'mukjik', verb: 'stomp', target: 'basin' };
const SQUEAK_PIPE: Action = { char: 'ppik', verb: 'squeak', target: 'pipe' };

function play(pre: Action[], act: Action, each: (s: SceneState, n: number) => void): string[] {
  const s = createScene(data);
  while (stillBusy(s)) sceneTick(data, s);
  const run = (a: Action, cb?: (n: number) => void) => {
    let n = 0;
    for (const t of planAction(data.screen, sceneLayout(data, s), a, 'mouse', {}).taps) {
      expect(sceneTap(data, s, t.at, 0, false).kind).toBe('intent');
      while (stillBusy(s)) {
        sceneTick(data, s);
        cb?.(++n);
      }
    }
  };
  for (const a of pre) run(a);
  const rules: string[] = [];
  run(act, (n) => {
    each(s, n);
    const ev = s.current?.ev;
    if (ev?.type === 'anim' && !rules.includes(`${ev.target}.${ev.name}`)) rules.push(`${ev.target}.${ev.name}`);
  });
  return rules;
}

describe('rooftop_scarf 물 고리: 관·대야 모습이 같은 틱에 바뀐다 (#1584)', () => {
  it('R2 pipe_spill_fill: 매 틱 대야가 찬 모습이면 관도 열린 모습이다', () => {
    const bad: number[] = [];
    let flipped = 0;
    const anims = play([STOMP_BASIN], SQUEAK_PIPE, (s, n) => {
      const full = shownFlags(s, 'basin')['basin.full'] ?? false;
      const open = shownFlags(s, 'pipe')['pipe.open'] ?? false;
      if (full !== open) bad.push(n);
      if (full && !flipped) flipped = n;
    });
    expect(anims).toContain('pipe.pop_fill');
    expect(bad).toEqual([]);
    expect(flipped).toBeGreaterThan(0);
  });

  it('T7 뒤 basin_drop_fill: 관 웅덩이 줄이 꺼지는 틱 = 대야가 떨어지기 시작하는 틱', () => {
    const bad: number[] = [];
    const anims = play([SQUEAK_PIPE], STOMP_BASIN, (s, n) => {
      const pipeSees = shownFlags(s, 'pipe')['basin.down'] ?? false;
      const basinSees = shownFlags(s, 'basin')['basin.down'] ?? false;
      if (pipeSees !== basinSees) bad.push(n);
    });
    expect(anims).toContain('basin.drop_fill');
    expect(bad).toEqual([]);
  });
});
