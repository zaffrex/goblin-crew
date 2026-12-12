import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import nestJson from '../../content/screens/magpie_nest.json';
import fountainJson from '../../content/screens/park_fountain.json';
// 화면 2 v1(재킷이 손으로 내려오는 `drop` 대사) Mia 회차 재현은 얼려 둔 v1 화면으로 본다(testdata/README.md, #802).
import fountainV1Json from './testdata/park_fountain-v1.screen.json';
import { bodies, createScene, currentBubble, isBusy, mouseHoverThroughSay, sceneTap, sceneTick, takeHeldTap, TIMING, type SceneData, type SceneState } from './scene';
import { hotspotBox } from './interact';
import { CHAR_SLOTS } from './hud';
import type { HitBox } from './hit';
import type { CharactersData, ScreenData } from './puzzle/types';
import type { Point } from './viewport';
import { INTERNAL_HEIGHT, INTERNAL_WIDTH } from './config';

// ui-interaction.md 5절 예외 넷 3 개정(#601 Mia park_fountain 회차): 마우스로 행동 뒤 마지막 말풍선이 떠 있을 때
// 호버 라벨이 보여 준 *다른* 행동을 클릭하면 닫기만 하지 않고 그대로 실행한다. 같은 행동·바닥·빈 곳은 지금처럼 닫기만 한다.

const characters = charactersJson as CharactersData;
const nest: SceneData = { screen: nestJson as unknown as ScreenData, characters };
const fountain: SceneData = { screen: fountainJson as unknown as ScreenData, characters };
const fountainV1: SceneData = { screen: fountainV1Json as unknown as ScreenData, characters };
const center = (b: HitBox): Point => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });
const MOUSE = 0;
// core tsconfig에는 DOM 타입이 없다. Node 17+ 전역이라 실행은 된다. 말풍선이 떠 있는(busy) 판을 복사해야 해서 JSON 복사(Infinity·undefined 손실)는 안 쓴다.
declare function structuredClone<T>(value: T): T;

function idle(data: SceneData, s: SceneState): void {
  for (let i = 0; i < 20_000 && isBusy(s); i++) sceneTick(data, s);
  expect(isBusy(s)).toBe(false);
}
function untilSay(data: SceneData, s: SceneState, text?: string): void {
  for (let i = 0; i < 5000; i++) {
    const b = currentBubble(s);
    if (b && (text === undefined || b.text === text)) return;
    sceneTick(data, s);
  }
  throw new Error(`말풍선 ${text ?? ''}이 안 떴다`);
}
const ticks = (data: SceneData, s: SceneState, n: number): void => {
  for (let i = 0; i < n; i++) sceneTick(data, s);
};
const lastEvent = (s: SceneState): boolean => s.queue.length === 0 && s.overlays.length === 0 && Object.keys(s.hops).length === 0;
const at = (data: SceneData, s: SceneState, target: string): Point => center(hotspotBox(data.screen, s.puzzle, target)!);
const click = (data: SceneData, s: SceneState, p: Point) => sceneTap(data, s, p, MOUSE, false);

describe('마우스, 행동 뒤 마지막 말풍선 클릭 (예외 넷 3, #601)', () => {
  /** 쭉이로 둥지를 뻗어(높이 부족) 그 말풍선이 마지막 이벤트로 뜬 순간. */
  function nestSay(): SceneState {
    const s = createScene(nest);
    idle(nest, s);
    click(nest, s, at(nest, s, 'nest'));
    untilSay(nest, s, 'magpie_nest.nest_too_short');
    expect(lastEvent(s)).toBe(true);
    return s;
  }

  it('잠금 뒤 다른 물건 클릭: 말풍선을 닫고 그 행동을 바로 실행한다', () => {
    const s = nestSay();
    ticks(nest, s, TIMING.saySkipAfter);
    expect(click(nest, s, at(nest, s, 'magpie'))).toMatchObject({ kind: 'intent', intent: { kind: 'act', action: { char: 'jjuk', verb: 'stretch', target: 'magpie' } } });
    untilSay(nest, s);
    expect(currentBubble(s)?.text).toBe('magpie_nest.magpie_high_five');
  });

  it('잠금 뒤 같은 물건 클릭: 닫기만 한다(💥 칸 게이지를 두 번 잃지 않게)', () => {
    const s = nestSay();
    ticks(nest, s, TIMING.saySkipAfter);
    const puzzle = JSON.stringify(s.puzzle);
    expect(click(nest, s, at(nest, s, 'nest')).kind).toBe('skipSay');
    idle(nest, s);
    expect(JSON.stringify(s.puzzle)).toBe(puzzle);
  });

  it('잠금 뒤 바닥 클릭: 닫기만 하고 걷지 않는다(대사 넘기다 걸어가지 않게)', () => {
    const s = nestSay();
    ticks(nest, s, TIMING.saySkipAfter);
    expect(click(nest, s, { x: 300, y: 250 }).kind).toBe('skipSay');
    idle(nest, s);
    expect(s.walkers.jjuk.target).toBeNull();
  });

  it('잠금 뒤 화면 속 동료 몸 클릭: 닫고 전환한다', () => {
    const s = nestSay();
    ticks(nest, s, TIMING.saySkipAfter);
    expect(click(nest, s, center(bodies(nest, s).ppik))).toMatchObject({ kind: 'intent', intent: { kind: 'switch', char: 'ppik' } });
    expect(s.ui.active).toBe('ppik');
    expect(currentBubble(s)).toBeNull();
  });

  it('잠금 전 다른 행동 클릭은 맡아 뒀다가 잠금이 풀리는 틱에 실행한다(#601 6회차)', () => {
    const s = nestSay();
    ticks(nest, s, 30);
    const p = at(nest, s, 'magpie');
    expect(click(nest, s, p).kind).toBe('held');
    // 잠금 전에는 말풍선이 그대로이고 꺼낼 게 없다.
    expect(currentBubble(s)?.text).toBe('magpie_nest.nest_too_short');
    expect(takeHeldTap(nest, s)).toBeNull();
    let got: Point | null = null;
    let tick = 0;
    for (let i = 0; i < TIMING.saySkipAfter && !got; i++) {
      sceneTick(nest, s);
      got = takeHeldTap(nest, s);
      tick = s.tick;
    }
    expect(got).toEqual(p);
    // 잠금이 풀린 첫 틱에 꺼낸다. 엔진이 같은 점을 다시 누르면 잠금 뒤 클릭과 같다(닫고 실행).
    expect(s.current?.ev.type === 'say' && s.current.t).toBe(TIMING.saySkipAfter);
    expect(tick).toBeGreaterThan(0);
    expect(click(nest, s, got!)).toMatchObject({ kind: 'intent', intent: { kind: 'act', action: { char: 'jjuk', verb: 'stretch', target: 'magpie' } } });
    expect(s.heldTap).toBeNull();
  });

  it('잠금 전 같은 행동·바닥 클릭은 지금처럼 버린다(말풍선 그대로, 맡지 않음)', () => {
    const s = nestSay();
    ticks(nest, s, 30);
    expect(click(nest, s, at(nest, s, 'nest')).kind).toBe('ignored');
    expect(click(nest, s, { x: 60, y: 235 }).kind).toBe('ignored');
    expect(s.heldTap).toBeNull();
    expect(currentBubble(s)?.text).toBe('magpie_nest.nest_too_short');
  });

  it('맡아 둔 클릭은 새 탭(얼굴 칸 포함)이 오면 지워진다', () => {
    const s = nestSay();
    ticks(nest, s, 10);
    expect(click(nest, s, at(nest, s, 'magpie')).kind).toBe('held');
    click(nest, s, center(CHAR_SLOTS.ppik));
    expect(s.heldTap).toBeNull();
    ticks(nest, s, TIMING.saySkipAfter);
    expect(takeHeldTap(nest, s)).toBeNull();
  });

  it('park_fountain 6회차 재현: 물이 멈춘 대사가 뜬 틱에 노비로 바꿔 재킷 클릭 → 잠금이 풀리면 장대가 나간다', () => {
    const s = createScene(fountain);
    idle(fountain, s);
    click(fountain, s, center(CHAR_SLOTS.ppik));
    click(fountain, s, at(fountain, s, 'duck'));
    untilSay(fountain, s, 'park_fountain.fountain_off');
    expect(lastEvent(s)).toBe(true);
    click(fountain, s, center(CHAR_SLOTS.jjuk));
    const p = at(fountain, s, 'jacket');
    expect(click(fountain, s, p).kind).toBe('held');
    let got: Point | null = null;
    for (let i = 0; i < 200 && !got; i++) {
      sceneTick(fountain, s);
      got = takeHeldTap(fountain, s);
    }
    expect(got).toEqual(p);
    expect(click(fountain, s, got!)).toMatchObject({ kind: 'intent', intent: { kind: 'act', action: { char: 'jjuk', verb: 'stretch', target: 'jacket' } } });
    untilSay(fountain, s, 'park_fountain.high');
  });

  it('연출 중간 말풍선(뒤에 이벤트가 남음)은 다른 물건 클릭도 닫기만 한다(예외 넷 4)', () => {
    const s = createScene(fountain);
    idle(fountain, s);
    click(fountain, s, center(CHAR_SLOTS.ppik));
    click(fountain, s, at(fountain, s, 'duck')); // S2(#802): 물을 끄는 건 프피 × 오리(duck_alarm)
    untilSay(fountain, s, 'park_fountain.keeper_wake');
    expect(lastEvent(s)).toBe(false);
    ticks(fountain, s, TIMING.saySkipAfter);
    expect(click(fountain, s, at(fountain, s, 'alarm_clock')).kind).toBe('skipSay');
    idle(fountain, s);
    // 자명종 행동은 안 나갔다: 남은 연출(물 멈춤 → プピ 대사)만 끝났다.
    expect(s.puzzle.flags['fountain.off']).toBe(true);
  });

  // v1 S2(#802)부터 정답 순서가 하나(오리 → 흙길 쿵 → 집기)라, 집기 바로 앞 마지막 말풍선은 물 멈춤(fountain_off)이 아니라
  // 재킷이 손으로 내려온 대사(drop)다. Mia 회차의 상황(앞 단계 마지막 말풍선 중 쭉이로 바꿔 재킷 클릭)은 그대로 본다.
  it('park_fountain Mia 회차 재현: 재킷이 내려온 대사 중 쭉이로 바꿔 재킷 클릭 → 바로 집는다', () => {
    const s = createScene(fountainV1);
    idle(fountainV1, s);
    click(fountainV1, s, center(CHAR_SLOTS.ppik));
    click(fountainV1, s, at(fountainV1, s, 'duck'));
    idle(fountainV1, s);
    expect(s.puzzle.flags['fountain.off']).toBe(true);
    click(fountainV1, s, center(CHAR_SLOTS.mukjik));
    click(fountainV1, s, at(fountainV1, s, 'jacket'));
    untilSay(fountainV1, s, 'park_fountain.drop');
    expect(s.puzzle.flags['jacket.on_hand']).toBe(true);
    expect(lastEvent(s)).toBe(true);
    // 얼굴 칸 전환은 말풍선 중에도 바로 된다(예외 셋). 말풍선은 그대로다.
    click(fountainV1, s, center(CHAR_SLOTS.jjuk));
    expect(s.ui.active).toBe('jjuk');
    expect(currentBubble(s)?.text).toBe('park_fountain.drop');
    ticks(fountainV1, s, TIMING.saySkipAfter);
    // 전에는 이 클릭이 말풍선만 닫고 버려져서, 호버 라벨 「スーツの上着までのばす」만 남고 장대가 안 나갔다.
    expect(click(fountainV1, s, at(fountainV1, s, 'jacket'))).toMatchObject({ kind: 'intent', intent: { kind: 'act', action: { char: 'jjuk', verb: 'stretch', target: 'jacket' } } });
    expect(s.puzzle.flags['jacket.taken']).toBe(true);
  });
});

// #776: 마지막 말풍선 중 마우스 호버 라벨은 그 클릭이 말풍선을 닫고 그대로 실행될 때만 띄운다. "라벨이 보이면 그 클릭은 그대로 된다".
describe('마지막 말풍선 중 마우스 호버 라벨 판정 (#776)', () => {
  function nestSay(): SceneState {
    const s = createScene(nest);
    idle(nest, s);
    click(nest, s, at(nest, s, 'nest'));
    untilSay(nest, s, 'magpie_nest.nest_too_short');
    return s;
  }
  const hover = (data: SceneData, s: SceneState, p: Point) => mouseHoverThroughSay(data, s, p);

  it('잠금 뒤: 다른 물건·동료 몸은 띄우고, 같은 물건·바닥·HUD 칸은 안 띄운다', () => {
    const s = nestSay();
    ticks(nest, s, TIMING.saySkipAfter);
    expect(hover(nest, s, at(nest, s, 'magpie'))).toBe(true);
    expect(hover(nest, s, center(bodies(nest, s).ppik))).toBe(true);
    expect(hover(nest, s, at(nest, s, 'nest'))).toBe(false);
    expect(hover(nest, s, { x: 300, y: 250 })).toBe(false);
    expect(hover(nest, s, center(CHAR_SLOTS.ppik))).toBe(false);
    // 얼굴 칸 오른쪽 끝 1px: 클릭 판정(`hitTest`)은 칸, `HUD_AREA`(`inBox`)는 밖이다. 클릭은 말풍선을 안 닫는 HUD 몫이니 라벨도 없다.
    for (const b of Object.values(CHAR_SLOTS)) {
      const edge = { x: b.left + b.width, y: b.top + b.height / 2 };
      expect(hover(nest, s, edge)).toBe(false);
      const c = structuredClone(s);
      expect(click(nest, c, edge).kind).toBe('intent'); // HUD 몫(지금 사람 칸이면 `none`, 아니면 `switch`)
      expect(currentBubble(c)?.text).toBe('magpie_nest.nest_too_short');
    }
  });

  it('잠금 전에는 다른 물건 위여도 안 띄운다(클릭이 버려지니까)', () => {
    const s = nestSay();
    ticks(nest, s, 30);
    expect(hover(nest, s, at(nest, s, 'magpie'))).toBe(false);
  });

  it('연출 중간 말풍선(뒤에 이벤트가 남음)에는 안 띄운다(예외 넷 4)', () => {
    const s = createScene(fountain);
    idle(fountain, s);
    click(fountain, s, center(CHAR_SLOTS.ppik));
    click(fountain, s, at(fountain, s, 'duck')); // S2(#802): 물을 끄는 건 프피 × 오리(duck_alarm)
    untilSay(fountain, s, 'park_fountain.keeper_wake');
    ticks(fountain, s, TIMING.saySkipAfter);
    expect(hover(fountain, s, at(fountain, s, 'alarm_clock'))).toBe(false);
  });

  it('말풍선이 없는 연출 중·쉴 때는 거짓이다(쉴 때 라벨은 원래 경로)', () => {
    const s = createScene(nest);
    idle(nest, s);
    expect(hover(nest, s, at(nest, s, 'magpie'))).toBe(false);
    click(nest, s, at(nest, s, 'nest'));
    sceneTick(nest, s);
    expect(currentBubble(s)).toBeNull();
    expect(hover(nest, s, at(nest, s, 'magpie'))).toBe(false);
  });

  // 판정과 실제 클릭이 어긋나지 않는지 화면 전체 격자로 본다: 라벨이 뜬 점은 클릭하면 실행·전환, 안 뜬 점은 실행되지 않는다.
  it.each([
    ['magpie_nest 잠금 뒤', TIMING.saySkipAfter],
    ['magpie_nest 잠금 전', 30],
  ])('격자 전체에서 호버 판정 = 클릭 결과 (%s)', (_name, wait) => {
    const base = nestSay();
    ticks(nest, base, wait);
    let shown = 0;
    for (let y = 1; y < INTERNAL_HEIGHT; y += 6) {
      for (let x = 1; x < INTERNAL_WIDTH; x += 6) {
        const p = { x, y };
        const s = structuredClone(base);
        const h = hover(nest, s, p);
        const r = click(nest, s, p);
        const acts = r.kind === 'intent' && (r.intent.kind === 'act' || r.intent.kind === 'switch') && currentBubble(s)?.text !== 'magpie_nest.nest_too_short';
        expect({ p, h }).toEqual({ p, h: acts });
        if (h) shown++;
      }
    }
    if (wait === 30) expect(shown).toBe(0);
    else expect(shown).toBeGreaterThan(0);
  });

  it('park_fountain Mia 순서: 재킷이 내려온 대사 중 쭉이로 바꾸면 재킷 위에 라벨이 뜨고, 격자 전체가 클릭 결과와 같다', () => {
    const base = createScene(fountainV1);
    idle(fountainV1, base);
    click(fountainV1, base, center(CHAR_SLOTS.ppik));
    click(fountainV1, base, at(fountainV1, base, 'duck'));
    idle(fountainV1, base);
    click(fountainV1, base, center(CHAR_SLOTS.mukjik));
    click(fountainV1, base, at(fountainV1, base, 'jacket'));
    untilSay(fountainV1, base, 'park_fountain.drop');
    click(fountainV1, base, center(CHAR_SLOTS.jjuk));
    expect(hover(fountainV1, base, at(fountainV1, base, 'jacket'))).toBe(false); // 잠금 전
    ticks(fountainV1, base, TIMING.saySkipAfter);
    expect(hover(fountainV1, base, at(fountainV1, base, 'jacket'))).toBe(true);
    for (let y = 1; y < INTERNAL_HEIGHT; y += 6) {
      for (let x = 1; x < INTERNAL_WIDTH; x += 6) {
        const p = { x, y };
        const s = structuredClone(base);
        const h = hover(fountainV1, s, p);
        const r = click(fountainV1, s, p);
        const acts = r.kind === 'intent' && (r.intent.kind === 'act' || r.intent.kind === 'switch') && currentBubble(s)?.text !== 'park_fountain.drop';
        expect({ p, h }).toEqual({ p, h: acts });
      }
    }
  });
});
