// 공원 분수 v2 6번 `crumbs_puff_top`(プピ 삑 × 테두리 부스러기): 세로 바람 기둥에 부스러기가 꼭대기로 솟는다(#802, Luna #1499).
// 솟기(`crumbs_rim.rise`)가 시작된 뒤 매 틱, 부스러기 그림은 테두리에 0개이고 솟는 칸·꼭대기 칸에 1개 이상이다.
// 전에는(`object: 'crumbs_top'`로 둔 첫 시도) 테두리 빵이 `squeeze_chicken` 끝(t61)까지 남아 솟는 빵과 둘로 보였다(t19~t60).
// `hold: true`가 없으면 솟기가 끝난 t40부터 `crumbs_top`이 보이는 t61까지 꼭대기 빵이 0개로 깜빡인다.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTERS, type CharacterId } from '../../src/core/characters';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { createScene, sceneArtView, sceneLayout, sceneTap, sceneTick, type SceneData, type SceneState } from '../../src/core/scene';
import { objectOf, parseSceneArt, sceneDraws } from '../../src/core/sceneArt';
import { parseSpriteMeta, type SpriteMeta } from '../../src/core/sprite';
import { parsePropFxMeta } from '../../src/core/propFx';
import { planAction } from '../../scripts/playtest/plan';
import { stillBusy } from '../../src/core/testkit';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const sprites = Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))])) as Record<CharacterId, SpriteMeta>;
const data: SceneData = {
  screen: load('content', 'screens', 'park_fountain.json') as ScreenData,
  characters: load('content', 'characters.json') as CharactersData,
  art: parseSceneArt(load('public', 'scenes', 'park_fountain-objects.json')),
  sprites,
  texts: Object.fromEntries(Object.entries(load('content', 'text', 'ja.json') as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string')),
  propFx: parsePropFxMeta(load('public', 'ui', 'prop-fx.json')),
};

function tap(s: SceneState, a: Action, each?: () => void): void {
  for (const t of planAction(data.screen, sceneLayout(data, s), a, 'mouse', {}).taps) {
    expect(sceneTap(data, s, t.at, 0, false).kind).toBe('intent');
    while (stillBusy(s)) {
      sceneTick(data, s);
      each?.();
    }
  }
}

describe('park_fountain v2 6번 부스러기 솟기 (#802)', () => {
  const sol = data.screen.solution ?? [];
  const at = sol.findIndex((a) => a.target === 'crumbs_rim' && a.verb === 'squeak');
  it.runIf(at > 0)('솟기가 시작된 뒤 매 틱 테두리 빵 0개, 솟는·꼭대기 빵 1개 이상(둘로 보임·깜빡임 없음)', () => {
    const art = data.art!;
    const rim = objectOf(art, 'crumbs_rim')!.default.frame as number;
    const rise = new Set<number>(art.anims['crumbs_rim.rise']!.frames);
    const s = createScene(data);
    while (stillBusy(s)) sceneTick(data, s);
    for (let i = 0; i < at; i++) tap(s, sol[i]!);
    const drawn = (): number[] => {
      const d = sceneDraws(art, sceneArtView(data, s));
      return [...d.back.filter((f): f is number => typeof f === 'number'), ...d.front, ...d.overlays.map((o) => o.frame)];
    };
    const bad: string[] = [];
    let n = 0, riseAt = -1;
    tap(s, sol[at]!, () => {
      n++;
      if (riseAt < 0 && s.overlays.some((o) => o.ev.type === 'anim' && o.ev.target === 'crumbs_rim' && o.ev.name === 'rise')) riseAt = n;
      if (riseAt < 0) return;
      const f = drawn();
      const onRim = f.filter((x) => x === rim).length, up = f.filter((x) => rise.has(x)).length;
      if (onRim !== 0 || up < 1) bad.push(`틱 ${n}: 테두리 ${onRim}, 솟는·꼭대기 ${up}`);
    });
    expect(riseAt).toBeGreaterThan(0);
    expect(s.puzzle.flags['jacket.on_hand']).toBe(true);
    expect(bad).toEqual([]);
  });
});
