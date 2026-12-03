// 시작 연출 맨 앞 `hold` 물건 anim을 판을 만들 때부터 붙든다(#1181 V1, PR #1209 리뷰 3).
// v3 빨래방은 "셔터 열림 · 장대 끝 열쇠"로 시작해 시작 연출에서 셔터가 내려온다. 퍼즐 상태는 처음부터 "셔터 닫힘"이라,
// 미리 붙들지 않으면 밝아짐·시작 카드 동안 닫힌 셔터가 보이다가 연출 첫 틱에 열린 셔터로 툭 바뀐다.
// 아직 v3 그림이 없어서 빨래방 v2 시트의 `hold` anim 둘(`gap.towel_drag` 4칸, `soap_vending.spill_boxes` 5칸)로 잰다.
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import laundromatV3Json from '../../content/screens/laundromat.json';
import magpieJson from '../../content/screens/magpie_nest.json';
import parkJson from '../../content/screens/park_fountain.json';
import jaJson from '../../content/text/ja.json';
import laundromatV3Art from '../../public/scenes/laundromat-objects.json';
import magpieArt from '../../public/scenes/magpie_nest-objects.json';
import parkArt from '../../public/scenes/park_fountain-objects.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import mukjikJson from '../../public/sprites/mukjik-base.json';
import ppikJson from '../../public/sprites/ppik-base.json';
import type { CharactersData, ScreenData } from './puzzle/types';
import { createScene, heldArtView, isBusy, sceneTap, sceneTick, type SceneData, type SceneState } from './scene';
import { parseSceneArt } from './sceneArt';
import { parseSpriteMeta } from './sprite';
// hold anim 두 개(gap.towel_drag 4칸, soap_vending.spill_boxes)로 재는 합성 시작 연출은 얼려 둔 v2 빨래방으로 본다(testdata/README.md).
import laundromatJson from './testdata/laundromat-v2.screen.json';
import laundromatArt from './testdata/laundromat-v2.objects.json';

const texts = jaJson as Record<string, string>;
const sprites = { jjuk: parseSpriteMeta(jjukJson), mukjik: parseSpriteMeta(mukjikJson), ppik: parseSpriteMeta(ppikJson) };

function dataOf(screen: unknown, art: unknown, onEnter?: unknown[]): SceneData {
  const base = screen as ScreenData;
  return {
    screen: onEnter ? ({ ...base, onEnter } as ScreenData) : base,
    characters: charactersJson as CharactersData,
    art: parseSceneArt(art),
    sprites,
    texts,
  };
}

const DRAG = { anim: ['gap', 'towel_drag'] };
const SPILL = { anim: ['soap_vending', 'spill_boxes'] };
const SAY = { say: ['ppik', 'laundromat.enter'] };

const msOf = (s: SceneState): Record<string, number> => Object.fromEntries(Object.entries(heldArtView(s)).map(([k, v]) => [k, v.ms]));

describe('시작 연출 맨 앞 hold 물건 anim은 처음부터 첫 칸 (#1181)', () => {
  it('판을 만든 순간(틱 0, 밝아짐·카드 동안)부터 둘 다 첫 칸(ms 0)으로 붙든다', () => {
    const s = createScene(dataOf(laundromatJson, laundromatArt, [DRAG, SPILL, SAY]));
    expect(msOf(s)).toEqual({ gap: 0, soap_vending: 0 });
    expect(s.heldArt.gap?.anim).toBe(dataOf(laundromatJson, laundromatArt).art!.anims['gap.towel_drag']);
    // 대기열은 그대로다: 연출 길이·순서·건너뛰기가 안 바뀐다.
    expect(s.queue.map((e) => e.type)).toEqual(['anim', 'anim', 'say']);
    expect(s.intro).toBe(true);
  });

  it('앞 anim이 도는 동안 뒤 anim은 첫 칸에 멈춰 있고, 차례가 오면 처음부터 재생해 끝 칸을 붙든다', () => {
    const data = dataOf(laundromatJson, laundromatArt, [DRAG, SPILL, SAY]);
    const s = createScene(data);
    sceneTick(data, s);
    // gap은 재생 중(current)이라 붙든 칸에서 빠지고, soap_vending은 그대로 첫 칸이다.
    expect(s.current?.art?.object).toBe('gap');
    expect(msOf(s)).toEqual({ soap_vending: 0 });
    for (let i = 0; i < 20; i++) sceneTick(data, s);
    expect(msOf(s).soap_vending).toBe(0);
    // gap이 끝나면 지금처럼 끝 칸을 붙들고(시간이 흐름), soap_vending이 처음부터 재생한다.
    for (let i = 0; i < 200 && s.current?.art?.object !== 'soap_vending'; i++) sceneTick(data, s);
    expect(s.current?.art?.object).toBe('soap_vending');
    expect(s.current?.t).toBe(0);
    expect(s.heldArt.soap_vending).toBeUndefined();
    expect(s.heldArt.gap?.still).toBeUndefined();
    expect(heldArtView(s).gap!.ms).toBeGreaterThan(0);
  });

  it('건너뛰면(월드 탭) 붙든 칸을 다 놓아 퍼즐 상태 모습이 된다', () => {
    const data = dataOf(laundromatJson, laundromatArt, [DRAG, SPILL, SAY]);
    const s = createScene(data);
    sceneTick(data, s);
    sceneTap(data, s, { x: 300, y: 250 }, 8, true);
    expect(s.intro).toBe(false);
    expect(s.heldArt).toEqual({});
  });

  it('끝까지 보면 대기열이 빌 때 놓는다(지금 hold 규칙 그대로)', () => {
    const data = dataOf(laundromatJson, laundromatArt, [DRAG, SPILL, SAY]);
    const s = createScene(data);
    for (let i = 0; i < 5000 && isBusy(s); i++) sceneTick(data, s);
    expect(isBusy(s)).toBe(false);
    expect(s.heldArt).toEqual({});
  });

  it.each([
    ['fx가 먼저', [{ fx: ['gatan_text', 'shutter'] }, DRAG, SAY]],
    ['hold 없는 물건 anim이 먼저', [{ anim: ['gap', 'glint'] }, DRAG, SAY]],
    ['캐릭터 anim이 먼저', [{ anim: ['mukjik', 'stomp'] }, DRAG, SAY]],
    ['say가 먼저', [SAY, DRAG]],
  ])('%s면 미리 붙들지 않는다', (_, onEnter) => {
    expect(createScene(dataOf(laundromatJson, laundromatArt, onEnter)).heldArt).toEqual({});
  });

  it('hold 없는 anim에서 멈춘다: 그 뒤 hold anim은 미리 안 붙든다', () => {
    const s = createScene(dataOf(laundromatJson, laundromatArt, [DRAG, { anim: ['gap', 'glint'] }, SPILL]));
    expect(msOf(s)).toEqual({ gap: 0 });
  });

  it('같은 물건이 둘이면 먼저 나오는 것을 붙든다', () => {
    const s = createScene(dataOf(laundromatJson, laundromatArt, [DRAG, { anim: ['gap', 'towel_cover'] }]));
    expect(s.heldArt.gap?.anim.frames.length).toBe(4);
  });

  // 화면 1·2는 시작 연출이 fx로 시작해서 미리 붙드는 칸이 없다(배포본 모습 그대로).
  it.each([
    ['magpie_nest', magpieJson, magpieArt],
    ['park_fountain', parkJson, parkArt],
  ])('%s: 배포 화면은 그대로다', (_, screen, art) => {
    expect(createScene(dataOf(screen, art)).heldArt).toEqual({});
  });

  // v3 빨래방(#1181 시트 PR 3/3)은 `shutter.intro_open`(열린 셔터)·`key.intro_carry`(object gap, 장대 끝 열쇠)로 시작한다.
  it('laundromat v3: 열린 셔터와 장대 끝 열쇠(gap)를 판을 만들 때부터 붙든다', () => {
    expect(msOf(createScene(dataOf(laundromatV3Json, laundromatV3Art)))).toEqual({ shutter: 0, gap: 0 });
  });
});
