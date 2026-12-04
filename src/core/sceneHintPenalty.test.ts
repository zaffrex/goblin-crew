// 힌트 ②가 "다 쓴 덫"을 가리키면 띄우지도 세지도 않는다(#1093 1-1 다시 #18, PR #1107 Kai 리뷰).
// 빨래방: 동전이 이미 나온 자판기를 쭉이가 두 번째로 누르면 「ズッシーの重さがいるで」가 떴고, 그때 쿵은 `vend_empty` 게이지 −1이었다.
// "아직 이른 덫"(튜토리얼 시소, 공원 재킷)은 지금 벌점이어도 다음 단서라 그대로 띄운다.
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import laundromatV3Json from '../../content/screens/laundromat.json';
import magpieJson from '../../content/screens/magpie_nest.json';
import parkJson from '../../content/screens/park_fountain.json';
// 세탁기 힌트 끄기·T8 헛행동은 v2 빨래방이 처음 쓴 기능이라 얼려 둔 v2 화면으로 본다(testdata/README.md, #1181).
import laundromatJson from './testdata/laundromat-v2.screen.json';
import { hintIsPenalty, hintSpent, spentTable } from './hintSpent';
import { hotspotHintOff } from './interact';
import { initialState, step } from './puzzle/step';
import type { Action, CharactersData, ScreenData } from './puzzle/types';
import { createScene, isBusy, runAction, sceneTick, takeWalkStart, type SceneData, type SceneState } from './scene';

const characters = charactersJson as CharactersData;
const laundromat = laundromatJson as unknown as ScreenData;
const magpie = magpieJson as unknown as ScreenData;
const park = parkJson as unknown as ScreenData;
const laundromatV3 = laundromatV3Json as unknown as ScreenData;
const data: SceneData = { screen: laundromat, characters };

const POKE_VEND: Action = { char: 'jjuk', verb: 'stretch', target: 'soap_vending' };
const STOMP_VEND: Action = { char: 'mukjik', verb: 'stomp', target: 'soap_vending' };
const SQUEAK_MAGPIE: Action = { char: 'ppik', verb: 'squeak', target: 'magpie' };
const HINT = 'char.jjuk.hint_stomp';

function settle(d: SceneData, s: SceneState): void {
  for (let i = 0; i < 20000 && (isBusy(s) || Object.values(s.walkers).some((w) => w.target)); i++) sceneTick(d, s);
  expect(isBusy(s)).toBe(false);
}

function ready(d: SceneData = data): SceneState {
  const s = createScene(d);
  settle(d, s);
  takeWalkStart(s);
  return s;
}

/** 행동 하나를 하고, 그 행동이 대기열에 힌트 ② `text`를 넣었는지 돌려준다. */
function hinted(s: SceneState, a: Action, text = HINT, d: SceneData = data): boolean {
  runAction(d, s, a, null);
  const out = s.queue.some((e) => e.type === 'say' && e.text === text);
  settle(d, s);
  return out;
}

describe('hintIsPenalty / hintSpent', () => {
  it('동전 전 자판기 쿵은 벌점이 아니다(vend_coin), 동전 뒤는 벌점이고 다 썼다(vend_empty)', () => {
    const start = initialState(laundromat);
    expect(hintIsPenalty(laundromat, start, 'stomp', 'soap_vending')).toBe(false);
    expect(hintSpent(laundromat, start, 'stomp', 'soap_vending', characters)).toBe(false);
    const after = step(laundromat, start, STOMP_VEND).state;
    expect(after.flags['coin.down']).toBe(true);
    expect(hintIsPenalty(laundromat, after, 'stomp', 'soap_vending')).toBe(true);
    expect(hintSpent(laundromat, after, 'stomp', 'soap_vending', characters)).toBe(true);
  });

  it('게이지를 안 깎는 헛행동(washer_puff_empty)은 벌점이 아니다: 세탁기 squeak 힌트는 그대로 뜬다', () => {
    expect(hintIsPenalty(laundromat, initialState(laundromat), 'squeak', 'washer')).toBe(false);
  });

  it('아직 이른 덫: 시작 상태 시소·재킷은 지금 벌점이지만 다 쓴 게 아니다', () => {
    for (const [screen, ability, target] of [
      [magpie, 'stomp', 'seesaw_left'],
      [magpie, 'stomp', 'seesaw_right'],
      [park, 'stretch', 'jacket'],
    ] as const) {
      const start = initialState(screen);
      expect(hintIsPenalty(screen, start, ability, target), target).toBe(true);
      expect(hintSpent(screen, start, ability, target, characters), target).toBe(false);
    }
  });

  // PR #1107 Kai 리뷰 표: 닿는 상태 전부(BFS, `clickActions`) 중 다 쓴 상태 수. 화면이 바뀌면 숫자가 바뀌는 게 맞다. 다시 보고 고친다.
  it.each([
    ['soap_vending/stomp', 60, laundromat], // v2 픽스처: C3 B(#1093 16절)로 닿는 상태 90 → 80
    ['soap_vending/stomp', 145, laundromatV3], // v3(#1181): 닿는 상태 190 중 coin.down 뒤 29퍼즐 상태 × 게이지 5 (vend_empty). K7·K8 `hanger.picked`로 23 → 29
    ['seesaw_left/stomp', 25, magpie],
    ['seesaw_right/stomp', 15, magpie],
    ['nest/stretch', 0, magpie],
    ['jacket/stretch', 20, park],
  ] as const)('다 쓴 상태 수 %s = %i', (key, n, screen) => {
    expect(spentTable(screen, characters)?.get(key)?.size).toBe(n);
  });
});

describe('힌트 ② 다 쓴 덫 건너뛰기 (#1093, laundromat)', () => {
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

  it('안 뜬 폴백은 세지 않는다: 다른 대상 행동이 끼어도 자판기 횟수는 비어 있다', () => {
    const s = ready();
    hinted(s, STOMP_VEND);
    hinted(s, POKE_VEND);
    hinted(s, SQUEAK_MAGPIE);
    expect(s.counts['hint:soap_vending']).toBeUndefined();
  });
});

describe('아직 이른 덫의 시작 힌트는 그대로 (PR #1107 Kai 리뷰 회귀)', () => {
  it.each([
    ['seesaw_left', 'char.ppik.hint_stomp', magpie],
    ['seesaw_right', 'char.ppik.hint_stomp', magpie],
    ['jacket', 'char.ppik.hint_stretch', park],
  ] as const)('시작 상태 プピ × %s 2번째에 %s', (target, text, screen) => {
    const d: SceneData = { screen, characters };
    const a: Action = { char: 'ppik', verb: 'squeak', target };
    const s = ready(d);
    expect(hinted(s, a, text, d)).toBe(false);
    expect(hinted(s, a, text, d)).toBe(true);
  });
});

// #1116 Kai: 빈 통에서 쭉이가 세탁기를 두 번 찌르면 「これはプピの担当ちゃう？」가 떴는데, 그때 プピ × 세탁기는 `washer_puff_empty`(헛행동)이다.
// 세탁기 힌트 ② 폴백은 빈 통에서만 난다(수건이 들면 쭉이 찌르기가 `washer_poke_full`·`washer_poke_coin` 규칙). 그래서 빈 통만 끈다.
describe('힌트 ② 상태별 끄기 variants[].hint: false (#1116, laundromat washer)', () => {
  const POKE_WASHER: Action = { char: 'jjuk', verb: 'stretch', target: 'washer' };
  const SQUEAK_TEXT = 'char.jjuk.hint_squeak';

  it('빈 통: 쭉이 × 세탁기를 몇 번 찔러도 힌트가 없고, 세지도 않는다', () => {
    const s = ready();
    expect(s.puzzle.flags['washer.towel'] ?? false).toBe(false);
    for (let i = 0; i < 3; i++) expect(hinted(s, POKE_WASHER, SQUEAK_TEXT)).toBe(false);
    expect(s.counts['hint:washer']).toBeUndefined();
  });

  it('첫 일치 variants로 고른다: 빈 통 꺼짐, 수건 든 통 켜짐(washer_full 줄), 핫스팟 아닌 ID는 false', () => {
    const start = initialState(laundromat);
    expect(hotspotHintOff(laundromat, start, 'washer')).toBe(true);
    const full = { ...start, flags: { ...start.flags, 'washer.towel': true } };
    expect(hotspotHintOff(laundromat, full, 'washer')).toBe(false);
    expect(hotspotHintOff(laundromat, start, 'soap_vending')).toBe(false);
    expect(hotspotHintOff(laundromat, start, 'floor')).toBe(false);
  });
});
