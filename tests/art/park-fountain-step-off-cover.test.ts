// 공원 분수 v2 높은 대상 뒤 비켜 서기 × 분수 테두리 `stepOffCover`(#802 #1499 T6, Luna (다)).
// v2에서 테두리 `fountain`(128..320, 192px)이 부스러기를 받는 사슬 대상이 되자, 높은 대상 뒤 비켜 서기(온 쪽 끝까지 먼저)가
// 띠를 다 피하려고 T6 ノビー 224 → 360(136px), 6번 プピ 220 → 408(188px)를 되돌아 걸었다.
// `fountain.stepOffCover: 0.25`로 몸이 테두리 폭의 1/4까지는 덮어도 되게 했다. 테두리 빵·오리는 그대로 피한다(Luna 조건 1).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { characterDef, characterHitBox, CHARACTERS } from '../../src/core/characters';
import type { HitBox } from '../../src/core/hit';
import { hotspotBox } from '../../src/core/interact';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { charFacing, createScene, sceneLayout, sceneTap, sceneTick, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
import { parseSpriteMeta } from '../../src/core/sprite';
import { parsePropFxMeta } from '../../src/core/propFx';
import { planAction } from '../../scripts/playtest/plan';
import { stillBusy } from '../../src/core/testkit';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const data: SceneData = {
  screen: load('content', 'screens', 'park_fountain.json') as ScreenData,
  characters: load('content', 'characters.json') as CharactersData,
  art: parseSceneArt(load('public', 'scenes', 'park_fountain-objects.json')),
  sprites: Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))])),
  texts: Object.fromEntries(Object.entries(load('content', 'text', 'ja.json') as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string')),
  propFx: parsePropFxMeta(load('public', 'ui', 'prop-fx.json')),
};
const boxesOverlap = (a: HitBox, b: HitBox): boolean =>
  a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
const T6: Action = { char: 'jjuk', verb: 'item', target: 'jacket', item: 'crumbs' };

const walking = (s: SceneState): boolean => s.stepOffIdle !== null || CHARACTERS.some((c) => s.walkers[c.id].target !== null);
function settle(s: SceneState): void {
  for (let k = 0; (stillBusy(s) || walking(s)) && k < 20_000; k++) sceneTick(data, s);
}

/** 한 행동을 탭으로 하고, 행동하는 사람의 행동 자리 x(대상 앞에 다 걸어간 x)와 다 선 뒤 x를 준다. */
function act(s: SceneState, a: Action): { at: number; end: number } {
  let at = NaN;
  for (const t of planAction(data.screen, sceneLayout(data, s), a, 'mouse', {}).taps) {
    expect(sceneTap(data, s, t.at, 0, false).kind).toBe('intent');
    for (let k = 0; k < 20_000 && (stillBusy(s) || walking(s)); k++) {
      if (Number.isNaN(at) && s.current?.ev.type === 'anim') at = s.walkers[a.char].x;
      sceneTick(data, s);
    }
  }
  return { at, end: s.walkers[a.char].x };
}

/** 그 사람이 지금 선 몸 상자가 덮는 낮은 단서(테두리 빵·오리) 이름. */
function covered(s: SceneState, char: Action['char']): string[] {
  const w = s.walkers[char];
  const body = characterHitBox(characterDef(char), w.x, w.y, charFacing(data, s, char));
  return ['crumbs_rim', 'duck'].filter((id) => {
    const b = hotspotBox(data.screen, s.puzzle, id, s.placed);
    return b !== null && boxesOverlap(body, b);
  });
}

describe('park_fountain v2 비켜 서기 × 분수 테두리 stepOffCover (#802)', () => {
  it('fountain만 stepOffCover를 단다', () => {
    const ids = Object.entries(data.screen.hotspots).filter(([, h]) => h.stepOffCover !== undefined).map(([id]) => id);
    expect(ids).toEqual(['fountain']);
  });

  it('T6 ノビー는 재킷 앞에서 96px 안으로 비켜 서고, 테두리 빵·오리를 안 덮는다', () => {
    const s = createScene(data);
    settle(s);
    for (const a of data.screen.solution!.slice(0, 4)) act(s, a);
    expect(s.puzzle.hands).toBe('crumbs');
    const r = act(s, T6);
    expect(Math.abs(r.end - r.at)).toBeLessThanOrEqual(96); // 예전 136px
    expect(covered(s, 'jjuk')).toEqual([]);
  });

  it('6번 プピ는 테두리 빵을 분 자리(walkUpX 220)에 그대로 남는다', () => {
    const s = createScene(data);
    settle(s);
    for (const a of data.screen.solution!.slice(0, 5)) act(s, a);
    const six = data.screen.solution![5]!;
    expect(six).toMatchObject({ char: 'ppik', verb: 'squeak', target: 'crumbs_rim' });
    const r = act(s, six);
    expect(r.end).toBe(220); // 예전 408(188px)
    expect(covered(s, 'ppik')).toEqual([]);
  });
});
