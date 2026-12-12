// 든 물건이 대상 그림 속에 나가 있는 동안 손에서 뺀다(#1086 Theo·Luna 우려 "수건 두 장", `scene.ts` `lent`).
// 빨래방 `gap_dry`(마른 수건이 틈 밖을 들떠 지나감)·`gap_drag`(젖은 수건으로 덮어 끌어옴)는 수건을 손에 든 채 끝나는 `item` 행동이다.
// 손이 안 바뀌어서 `deferHands`가 안 걸리고, 틈 그림(`gap.towel_slip`·`towel_cover`)이 수건을 그리는 동안 장대 끝 수건도 같이 그려졌다
// (재 보니 `gap_dry` 46틱 0.77초, 클리어 26틱 0.43초). 그 동안 손에도 제자리에도 안 그리고(`at: null`), 틈 anim이 끝나면 손으로 돌아온다.
// v3(#1181)에서 수건이 빠져서 v2 빨래방을 얼려 둔 데이터로 본다(`src/core/testdata/README.md`). v3 옷걸이 `gap.hook_drag`가 시트에 붙으면 그쪽으로 옮긴다.

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Action, CharacterId, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { badgeItem, carried, createScene, cuedArtView, isBusy, runAction, sceneArtView, sceneTick, type SceneData } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
import { parseSpriteMeta, type SpriteMeta } from '../../src/core/sprite';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const screen = load('src', 'core', 'testdata', 'laundromat-v2.screen.json') as ScreenData;
const characters = load('content', 'characters.json') as CharactersData;
const sprites = Object.fromEntries(
  (['jjuk', 'mukjik', 'ppik'] as const).map((c) => [c, parseSpriteMeta(load('public', 'sprites', `${c}-base.json`))]),
) as Record<CharacterId, SpriteMeta>;
const data: SceneData = { screen, characters, art: parseSceneArt(load('src', 'core', 'testdata', 'laundromat-v2.objects.json')), sprites };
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
    // 정답 3번째(쭉이가 바닥 더미 수건 집기, 설계 16-2)까지 = 마른 수건을 든 상태.
    expect(timeline(3, GAP)).toEqual(['gap=- hand=drawn rest=out', 'gap=on hand=hidden rest=out', 'gap=- hand=drawn rest=out']);
  });

  it('gap_drag(클리어, 수건 take): towel_cover 칸 신호부터 손 수건을 안 그리고, 장대 연출 끝에 빈손이 된다', () => {
    // #1091이 클리어에 `take: ["towel"]`을 넣었다. 손은 결정 d86e6c85대로 쭉이 첫 연출(`common.stretch`) 끝에 빈다.
    // 그 전 칸 신호로 `towel_cover`가 뜨는 순간부터 손에서 빠진다. `towel_cover`는 `hold`라 겹침이 끝나도(`gap=-`) 붙든 칸이 그린다.
    const n = SOLUTION.length - 1;
    expect(SOLUTION[n]).toEqual(GAP);
    expect(timeline(n, GAP)).toEqual([
      'gap=- hand=drawn rest=out',
      'gap=on hand=hidden rest=out',
      'gap=- hand=hidden rest=out',
      'gap=on hand=none rest=out',
      'gap=- hand=none rest=out',
    ]);
  });

  it('대상 물건 anim이 없는 `take` 행동(세탁기 `towel_in`·`coin_stick`)과 물건 없는 행동은 `lent`를 안 적는다', () => {
    // `towel_in`·`coin_stick`은 show가 `common.stretch` + 대사뿐이라 세탁기 물건 anim이 없다. 손은 지금처럼 `deferHands`대로 그린다.
    const s = sceneAfter(3);
    expect(SOLUTION[3]).toEqual({ char: 'jjuk', verb: 'item', target: 'washer', item: 'towel' });
    runAction(data, s, SOLUTION[3]!, null);
    expect(s.lent).toBeUndefined();
    const c = sceneAfter(5);
    expect(SOLUTION[5]).toEqual({ char: 'jjuk', verb: 'item', target: 'washer', item: 'coin' });
    runAction(data, c, SOLUTION[5]!, null);
    expect(c.puzzle.hands).toBeUndefined();
    expect(c.lent).toBeUndefined();
    const t = sceneAfter(2);
    runAction(data, t, { char: 'jjuk', verb: 'stretch', target: 'gap' }, null);
    expect(t.lent).toBeUndefined();
  });

  it('배지: 손에 돌아오는 gap_dry는 내내 수건, take하는 gap_drag는 손에서 빠진 틱부터 빈다 (#1499 Luna 12/12)', () => {
    // 배지가 장대 끝 그림(`carried()`)만 따르면 `gap_drag`에서 수건이 틈 그림으로 나간 뒤에도 장대 연출 끝까지 배지에 남았다(화면에 하나·배지에 하나).
    const badges = (n: number): string[] => {
      const s = sceneAfter(n);
      runAction(data, s, GAP, null);
      const out: string[] = [];
      for (let k = 0; isBusy(s) && k < 5000; k++) {
        const h = carried(data, s);
        const line = `hand=${h?.at ? 'drawn' : h ? 'hidden' : 'none'} badge=${badgeItem(data, s) ?? '-'}`;
        if (out.at(-1) !== line) out.push(line);
        sceneTick(data, s);
      }
      return out;
    };
    expect(badges(3)).toEqual(['hand=drawn badge=towel', 'hand=hidden badge=towel', 'hand=drawn badge=towel']);
    expect(badges(SOLUTION.length - 1)).toEqual(['hand=drawn badge=towel', 'hand=hidden badge=-', 'hand=none badge=-']);
  });
});
