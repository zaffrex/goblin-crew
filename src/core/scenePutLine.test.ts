// 내려놓기 한 줄(#1584 ④, Luna 안 ⓒ): 쭉이가 물건을 내려놓으면 놓는 연출 뒤에 ノビー가 `{item}、ここ置いとくで`를 말한다.
// 퍼즐 상태·`step` 이벤트는 그대로이고 엔진 대기열에만 붙는다. 글 키가 없으면 안 붙는다(놓기 알림 `ui.put_done`과 같은 규칙).
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import screenJson from '../../content/screens/magpie_nest.json';
import textJson from '../../content/text/ja.json';
import type { CharactersData, ScreenData } from './puzzle/types';
import { createScene, currentBubble, isBusy, PUT_LINE, runAction, sayDuration, sceneTick, TIMING, type SceneData, type SceneState } from './scene';
import { sayText } from './sayText';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const characters = charactersJson as CharactersData;
const TEXTS = textJson as Record<string, string>;

/** 화면 1에 바구니 집기·내려놓기 규칙을 앞에 붙인다(placed.test.ts와 같은 모양). */
function pickScreen(): ScreenData {
  const s = clone(screenJson) as unknown as ScreenData;
  s.rules.unshift(
    { id: 'pick_basket', target: 'basket', verb: 'stretch', do: { pick: true }, show: [{ anim: ['jjuk', 'common.pick'] }] },
    { id: 'put_basket', target: 'basket', verb: 'item', when: { item: 'basket' }, do: { put: true }, show: [{ anim: ['jjuk', 'common.put'] }] },
  );
  return s;
}

function settle(d: SceneData, s: SceneState): void {
  for (let n = 0; isBusy(s) && n < 5000; n++) sceneTick(d, s);
  expect(isBusy(s)).toBe(false);
}

/** 바구니를 집고 쉰 뒤 내려놓는다. 대사가 뜨면 그 말풍선, 끝까지 안 뜨면 null. */
function putBubble(texts: Record<string, string> | undefined): ReturnType<typeof currentBubble> {
  const d: SceneData = { screen: pickScreen(), characters, ...(texts ? { texts } : {}) };
  const s = createScene(d);
  settle(d, s);
  runAction(d, s, { char: 'jjuk', verb: 'stretch', target: 'basket' }, null);
  for (let n = 0; isBusy(s) && n < 5000; n++) {
    expect(currentBubble(s)?.text).not.toBe(PUT_LINE); // 집기에는 안 뜬다
    sceneTick(d, s);
  }
  expect(s.puzzle.hands).toBe('basket');
  runAction(d, s, { char: 'jjuk', verb: 'item', target: 'basket', item: 'basket' }, null);
  expect(s.puzzle.hands).toBeUndefined();
  for (let n = 0; isBusy(s) && n < 5000; n++) {
    const b = currentBubble(s);
    if (b) return b;
    sceneTick(d, s);
  }
  return null;
}

describe('내려놓기 한 줄 (#1584 ④)', () => {
  it('글 키가 있으면 놓는 연출 뒤 ノビー가 놓은 물건 이름으로 말한다', () => {
    const b = putBubble(TEXTS);
    expect(b).toEqual({ speaker: 'jjuk', text: PUT_LINE, item: 'magpie_nest.name.basket' });
    expect(sayText(TEXTS, b!.text, b!.speaker, b!.item)).toBe('洗濯かご、\nここ置いとくで');
  });

  it('말풍선 길이는 이름을 채운 글로 잰다', () => {
    // 「洗濯かご、ここ置いとくで」 = 12자 → 60 + 8 × 12 = 156틱.
    expect(sayDuration({ texts: TEXTS }, 'jjuk', PUT_LINE, 'magpie_nest.name.basket')).toBe(TIMING.sayBase + TIMING.sayPerChar * 12);
  });

  it('글 키가 없으면 안 붙는다(화면 변화 0)', () => {
    const rest = Object.fromEntries(Object.entries(TEXTS).filter(([k]) => k !== PUT_LINE));
    expect(putBubble(rest)).toBeNull();
    expect(putBubble(undefined)).toBeNull();
  });

  it('이름 글이 없으면 이름 ID를 그대로 채운다(sayText 폴백과 같은 모양)', () => {
    expect(sayText({ [PUT_LINE]: '{item}、\nここ' }, PUT_LINE, 'jjuk', 'x.name.y')).toBe('x.name.y、\nここ');
  });
});
