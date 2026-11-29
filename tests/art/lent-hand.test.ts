// 든 물건이 대상 그림 속에 나가 있는 동안 손에서 뺀다(#1086 Theo·Luna 우려 "수건 두 장", `scene.ts` `lent`).
// 빨래방 `gap_dry`(마른 수건이 틈 밖을 들떠 지나감)·`gap_drag`(젖은 수건으로 덮어 끌어옴)는 수건을 손에 든 채 끝나는 `item` 행동이다.
// 손이 안 바뀌어서 `deferHands`가 안 걸리고, 틈 그림(`gap.towel_slip`·`towel_cover`)이 수건을 그리는 동안 장대 끝 수건도 같이 그려졌다
// (재 보니 `gap_dry` 46틱 0.77초, 클리어 26틱 0.43초). 그 동안 손에도 제자리에도 안 그리고(`at: null`), 틈 anim이 끝나면 손으로 돌아온다.

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Action, CharacterId, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { carried, createScene, cuedArtView, isBusy, runAction, sceneArtView, sceneTick, type SceneData } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
import { parseSpriteMeta, type SpriteMeta } from '../../src/core/sprite';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const screen = load('content', 'screens', 'laundromat.json') as ScreenData;
const characters = load('content', 'characters.json') as CharactersData;
const sprites = Object.fromEntries(
  (['jjuk', 'mukjik', 'ppik'] as const).map((c) => [c, parseSpriteMeta(load('public', 'sprites', `${c}-base.json`))]),
) as Record<CharacterId, SpriteMeta>;
const data: SceneData = { screen, characters, art: parseSceneArt(load('public', 'scenes', 'laundromat-objects.json')), sprites };
const SOLUTION: readonly Action[] = screen.solution ?? [];
const GAP: Action = { char: 'jjuk', verb: 'item', target: 'gap', item: 'towel' };

/** 정답 앞 `n`개를 끝까지 재생한 장면. */
function sceneAfter(n: number) {
  const s = createScene(data);
  const drain = (): void => {
    for (let k = 0; isBusy(s) && k < 5000; k++) sceneTick(data, s);
  };
  drain();
  for (const a of SOLUTION.slice(0, n)) {
    runAction(data, s, a, null);
    drain();
  }
  return s;
}

/** 행동 하나를 틱마다 돌려 "틈 anim 겹침 / 손에 그림 / 제자리에서 빠짐"이 바뀌는 줄만 모은다. */
function timeline(n: number, a: Action): string[] {
  const s = sceneAfter(n);
  expect(s.puzzle.hands).toBe('towel');
  runAction(data, s, a, null);
  const out: string[] = [];
  for (let k = 0; isBusy(s) && k < 5000; k++) {
    const h = carried(data, s);
    const line = `gap=${cuedArtView(s).gap ? 'on' : '-'} hand=${h?.at ? 'drawn' : h ? 'hidden' : 'none'} rest=${sceneArtView(data, s).absent!('towel') ? 'out' : 'drawn'}`;
    if (out.at(-1) !== line) out.push(line);
    sceneTick(data, s);
  }
  return out;
}

describe('든 물건이 대상 그림 속에 나가 있는 동안 손에서 뺀다 (#1086)', () => {
  it('gap_dry: towel_slip 동안 손 수건을 안 그리고, 끝나면 손으로 돌아온다', () => {
    // 정답 4번째(쭉이가 바닥 더미 수건 집기)까지 = 마른 수건을 든 상태.
    expect(timeline(4, GAP)).toEqual(['gap=- hand=drawn rest=out', 'gap=on hand=hidden rest=out', 'gap=- hand=drawn rest=out']);
  });

  it('gap_drag(클리어): towel_cover 동안 손 수건을 안 그린다', () => {
    const n = SOLUTION.length - 1;
    expect(SOLUTION[n]).toEqual(GAP);
    expect(timeline(n, GAP)).toEqual(['gap=- hand=drawn rest=out', 'gap=on hand=hidden rest=out', 'gap=- hand=drawn rest=out']);
  });

  it('손이 바뀌는 행동(세탁기에 넣기)과 물건 없는 행동은 `lent`를 안 적는다', () => {
    const s = sceneAfter(4);
    runAction(data, s, SOLUTION[4]!, null);
    expect(s.lent).toBeUndefined();
    const t = sceneAfter(3);
    runAction(data, t, { char: 'jjuk', verb: 'stretch', target: 'gap' }, null);
    expect(t.lent).toBeUndefined();
  });
});
