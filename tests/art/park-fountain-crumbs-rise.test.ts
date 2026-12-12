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

// T8 `crumbs_puff_ground`(プピ 삑 × 바닥 부스러기): 바닥 더미가 꼭대기 높이까지 솟았다가 제자리로 떨어진다(`crumbs.toss`, #802 Luna #1499).
// toss가 시작된 뒤 끝날 때까지 매 틱, 바닥 멈춘 칸은 0개(자기 anim이라 안 그림)이고 부스러기는 딱 1개다(둘로 보임·깜빡임 없음).
// 끝난 뒤에는 바닥 멈춘 칸 1개로 돌아온다. 상태는 안 바뀐다(정답 길 밖 반응).
describe('park_fountain v2 T8 바닥 부스러기 솟았다 떨어짐 (#802)', () => {
  const sol = data.screen.solution ?? [];
  const at = sol.findIndex((a) => a.target === 'crumbs' && a.verb === 'stretch');
  it.runIf(at > 0)('toss 동안 부스러기는 매 틱 1개, 끝나면 바닥 멈춘 모습 1개', () => {
    const art = data.art!;
    const floor = objectOf(art, 'crumbs')!.default.frame as number;
    const toss = art.anims['crumbs.toss']!;
    const tossFrames = new Set<number>(toss.frames);
    const s = createScene(data);
    while (stillBusy(s)) sceneTick(data, s);
    for (let i = 0; i < at; i++) tap(s, sol[i]!);
    const drawn = (): number[] => {
      const d = sceneDraws(art, sceneArtView(data, s));
      return [...d.back.filter((f): f is number => typeof f === 'number'), ...d.front, ...d.overlays.map((o) => o.frame)];
    };
    const flags = JSON.stringify(s.puzzle.flags);
    const bad: string[] = [];
    let n = 0, tossAt = -1, tossEnd = -1, top = 999;
    tap(s, { char: 'ppik', verb: 'squeak', target: 'crumbs' }, () => {
      n++;
      const playing = s.overlays.some((o) => o.ev.type === 'anim' && o.ev.target === 'crumbs' && o.ev.name === 'toss')
        || (s.current?.ev.type === 'anim' && s.current.ev.target === 'crumbs' && s.current.ev.name === 'toss');
      if (tossAt < 0 && playing) tossAt = n;
      if (tossAt < 0 || tossEnd > 0) return;
      if (!playing) { tossEnd = n; return; }
      const f = drawn();
      const onFloor = f.filter((x) => x === floor).length, flying = f.filter((x) => tossFrames.has(x) && x !== floor);
      for (const x of flying) top = Math.min(top, art.frames[x]!.at[1]);
      if (onFloor + flying.length !== 1) bad.push(`틱 ${n}: 바닥 ${onFloor}, 나는 ${flying.length}`);
    });
    expect(tossAt).toBeGreaterThan(0);
    expect(bad).toEqual([]);
    // 꼭대기 높이(6번 꼭대기 N6 y 48 근처)까지 간다.
    expect(top).toBeLessThanOrEqual(50);
    expect(drawn().filter((x) => x === floor).length).toBe(1);
    expect(JSON.stringify(s.puzzle.flags)).toBe(flags);
  });
});
