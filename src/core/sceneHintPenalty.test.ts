// 힌트 ②가 벌점 행동을 가리키면 띄우지도 세지도 않는다(#1093 1-1 다시 #18).
// 빨래방: 동전이 이미 나온 자판기를 쭉이가 두 번째로 누르면 「ズッシーの重さがいるで」가 떴고, 그때 쿵은 `vend_empty` 게이지 −1이었다.
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import laundromatJson from '../../content/screens/laundromat.json';
import { initialState, step } from './puzzle/step';
import type { Action, CharactersData, ScreenData } from './puzzle/types';
import { createScene, hintIsPenalty, isBusy, runAction, sceneTick, takeWalkStart, type SceneData, type SceneState } from './scene';

const screen = laundromatJson as unknown as ScreenData;
const data: SceneData = { screen, characters: charactersJson as CharactersData };

const POKE_VEND: Action = { char: 'jjuk', verb: 'stretch', target: 'soap_vending' };
const STOMP_VEND: Action = { char: 'mukjik', verb: 'stomp', target: 'soap_vending' };
const SQUEAK_MAGPIE: Action = { char: 'ppik', verb: 'squeak', target: 'magpie' };
const HINT = 'char.jjuk.hint_stomp';

function settle(s: SceneState): void {
  for (let i = 0; i < 20000 && (isBusy(s) || Object.values(s.walkers).some((w) => w.target)); i++) sceneTick(data, s);
  expect(isBusy(s)).toBe(false);
}

function ready(): SceneState {
  const s = createScene(data);
  settle(s);
  takeWalkStart(s);
  return s;
}

/** 행동 하나를 하고, 그 행동이 대기열에 힌트 ②를 넣었는지 돌려준다. */
function hinted(s: SceneState, a: Action): boolean {
  runAction(data, s, a, null);
  const out = s.queue.some((e) => e.type === 'say' && e.text === HINT);
  settle(s);
  return out;
}

describe('hintIsPenalty', () => {
  it('동전 전 자판기 쿵은 벌점이 아니다(vend_coin), 동전 뒤는 벌점이다(vend_empty)', () => {
    const start = initialState(screen);
    expect(hintIsPenalty(screen, start, 'stomp', 'soap_vending')).toBe(false);
    const after = step(screen, start, STOMP_VEND).state;
    expect(after.flags['coin.down']).toBe(true);
    expect(hintIsPenalty(screen, after, 'stomp', 'soap_vending')).toBe(true);
  });

  it('게이지를 안 깎는 헛행동(washer_hum)은 벌점이 아니다: 세탁기 squeak 힌트는 그대로 뜬다', () => {
    expect(hintIsPenalty(screen, initialState(screen), 'squeak', 'washer')).toBe(false);
  });
});

describe('힌트 ② 벌점 건너뛰기 (#1093, laundromat)', () => {
  it('동전 전: 쭉이 × 자판기 2번째에 힌트가 뜬다(지금과 같음)', () => {
    const s = ready();
    expect(hinted(s, POKE_VEND)).toBe(false);
    expect(hinted(s, POKE_VEND)).toBe(true);
  });

  it('Mia 순서: 쭉이 × 자판기 → 쿵(동전) → 쭉이 × 자판기는 힌트 없음, 몇 번을 눌러도 없음', () => {
    const s = ready();
    expect(hinted(s, POKE_VEND)).toBe(false);
    hinted(s, STOMP_VEND);
    expect(s.puzzle.flags['coin.down']).toBe(true);
    for (let i = 0; i < 3; i++) expect(hinted(s, POKE_VEND)).toBe(false);
  });

  it('벌점이라 안 뜬 폴백은 세지 않는다: 다른 대상 행동이 끼어도 자판기 횟수는 1에 머문다', () => {
    const s = ready();
    hinted(s, STOMP_VEND);
    hinted(s, POKE_VEND);
    hinted(s, SQUEAK_MAGPIE);
    expect(s.counts['hint:soap_vending']).toBeUndefined();
  });
});
