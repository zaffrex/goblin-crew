// 핫스팟 변형 `walkUp`(#1158, `laundromat-v2.md` 16-13-5): 원거리 동사가 그 상태에서만 대상 앞까지 걸어간다.
// 빨래방 ⑥(プピ × 낀 동전 세탁기)은 세탁기 오른쪽 옆(발 x 236)까지 걸어가 불고, T8(빈 통 × プピッ)은 그대로 제자리에서 돌아서기만 한다.
// 화면 JSON은 #1093 C7 화면 JSON PR부터 `walkUp: ["squeak"]`을 가진다. 여기서는 화면을 복사해 그 줄을 덮어써서(있음/없음) 필드 동작만 본다.
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
// walkUp은 v2 빨래방 낀 동전이 처음 쓴 기능이라 얼려 둔 v2 화면으로 본다(testdata/README.md, #1181).
import laundromatJson from './testdata/laundromat-v2.screen.json';
import parkJson from '../../content/screens/park_fountain.json';
import ppikJson from '../../public/sprites/ppik-base.json';
import { explore } from './puzzle/bfs';
import { screenHost } from './puzzle/check';
import { initialState, step } from './puzzle/step';
import type { Action, CharactersData, HotspotVariant, ScreenData } from './puzzle/types';
import { parseSpriteMeta, spriteBeak, spriteBeakReach, type Pose } from './sprite';
import { approachPoint, bodies, createScene, isBusy, runAction, sceneTick, takeWalkStart, type SceneData, type SceneState } from './scene';

const base = laundromatJson as unknown as ScreenData;

/** `washer`의 `coin.stuck` 변형 한 줄의 `walkUp`을 주어진 값으로 바꾼(없으면 뺀) 빨래방(16-13-5 "자리"). */
function withWalkUp(walkUp: HotspotVariant['walkUp']): ScreenData {
  const screen = JSON.parse(JSON.stringify(base)) as ScreenData;
  const v = screen.hotspots.washer!.variants!.find((x) => x.when.flags['coin.stuck'] === true)!;
  if (walkUp) v.walkUp = walkUp;
  else delete v.walkUp;
  return screen;
}

const characters = charactersJson as CharactersData;
const data: SceneData = { screen: withWalkUp(['squeak']), characters };
const plain: SceneData = { screen: withWalkUp(undefined), characters };
const SOLUTION: readonly Action[] = base.solution!;
const SIX = SOLUTION.findIndex((a) => a.char === 'ppik' && a.verb === 'squeak' && a.target === 'washer');

function settle(d: SceneData, s: SceneState): void {
  for (let i = 0; i < 20000 && (isBusy(s) || Object.values(s.walkers).some((w) => w.target)); i++) sceneTick(d, s);
  expect(isBusy(s)).toBe(false);
}

function ready(d: SceneData): SceneState {
  const s = createScene(d);
  settle(d, s);
  takeWalkStart(s);
  return s;
}

function play(d: SceneData, s: SceneState, actions: readonly Action[]): void {
  for (const a of actions) {
    runAction(d, s, a, null);
    settle(d, s);
  }
}

describe('walkUp (#1158, 빨래방 ⑥)', () => {
  it('정답 길에 ⑥이 있다(이 검사가 지키는 행동)', () => {
    expect(SIX).toBeGreaterThan(0);
  });

  it('⑥: プピ가 세탁기 오른쪽 옆 발 x 236까지 걸어가 세탁기를 본다', () => {
    const s = ready(data);
    play(data, s, SOLUTION.slice(0, SIX));
    expect(s.puzzle.flags['coin.stuck']).toBe(true);
    const from = s.walkers.ppik.x;
    expect(from).toBeGreaterThan(236);
    runAction(data, s, SOLUTION[SIX]!, null);
    expect(s.floorTo.ppik?.x).toBe(236);
    settle(data, s);
    expect(s.walkers.ppik.x).toBe(236);
    expect(s.walkers.ppik.facing).toBe(-1);
    expect(s.puzzle.flags['coin.stuck']).toBe(false);
  });

  it('⑥ 순간 부리와 낀 동전 사이에 아무도 안 선다(PM 조건 ①, 동료는 makeRoom으로 비킴)', () => {
    const s = ready(data);
    play(data, s, SOLUTION.slice(0, SIX));
    runAction(data, s, SOLUTION[SIX]!, null);
    // プピ가 설 곳에 닿고 동료 비켜 서기도 끝날 때까지 돌린다(행동 연출은 그 뒤).
    for (let i = 0; i < 2000 && (s.walkers.ppik.x !== 236 || Object.values(s.walkers).some((w) => w.target)); i++) sceneTick(data, s);
    expect(s.walkers.ppik.x).toBe(236);
    expect(s.puzzle.flags['coin.stuck']).toBe(false);
    const b = bodies(data, s);
    const washerRight = 177 + 38;
    for (const c of ['jjuk', 'mukjik'] as const) {
      const body = b[c];
      // 세탁기 오른쪽 끝 ~ プピ 몸 왼쪽 끝 사이 띠에 동료 몸이 없다.
      expect(body.left + body.width <= washerRight || body.left >= b.ppik.left, `${c} ${JSON.stringify(body)} / ppik ${JSON.stringify(b.ppik)}`).toBe(true);
    }
  });

  it('walkUp 줄을 뺀 화면은 ⑥도 제자리에서 돌아서기만 한다', () => {
    const s = ready(plain);
    play(plain, s, SOLUTION.slice(0, SIX));
    const from = s.walkers.ppik.x;
    runAction(plain, s, SOLUTION[SIX]!, null);
    expect(s.walkers.ppik.target).toBeNull();
    settle(plain, s);
    expect(s.walkers.ppik.x).toBe(from);
  });

  it('T8(빈 통 × プピッ, coin.stuck 아님)은 x 320 제자리', () => {
    const s = ready(data);
    expect(s.puzzle.flags['coin.stuck']).toBe(false);
    const ap = approachPoint(data, s.puzzle, { char: 'ppik', verb: 'squeak', target: 'washer' }, { x: 320, y: 244 });
    expect(ap).toEqual({ x: 320, y: 244, face: -1 });
  });

  it('목록 밖 원거리 동사(look)는 coin.stuck에서도 걷지 않는다', () => {
    const s = ready(data);
    play(data, s, SOLUTION.slice(0, SIX));
    const ap = approachPoint(data, s.puzzle, { char: 'ppik', verb: 'look', target: 'washer' }, { x: 320, y: 244 });
    expect(ap).toEqual({ x: 320, y: 244, face: -1 });
    const sq = approachPoint(data, s.puzzle, { char: 'ppik', verb: 'squeak', target: 'washer' }, { x: 320, y: 244 });
    expect(sq?.x).toBe(236);
  });

  it('walkUpX가 있으면 그 발 x에 서서 대상을 본다(#802 화면 2 봉지)', () => {
    const at = (x: number | undefined): SceneData => {
      const screen = withWalkUp(['squeak']);
      const v = screen.hotspots.washer!.variants!.find((w) => w.when.flags['coin.stuck'] === true)!;
      if (x === undefined) delete v.walkUpX;
      else v.walkUpX = x;
      return { screen, characters };
    };
    const s = ready(data);
    play(data, s, SOLUTION.slice(0, SIX));
    const sq = { char: 'ppik', verb: 'squeak', target: 'washer' } as const;
    expect(approachPoint(at(undefined), s.puzzle, sq, { x: 320, y: 244 })?.x).toBe(236);
    // 세탁기 가운데(196)보다 오른쪽이라 왼쪽을 본다. 바닥 대상이라 y는 그대로다.
    expect(approachPoint(at(250), s.puzzle, sq, { x: 320, y: 244 })).toEqual({ x: 250, y: 244, face: -1 });
    // 목록 밖 동사(look)는 walkUpX를 안 읽는다(제자리 돌아서기 그대로).
    expect(approachPoint(at(250), s.puzzle, { ...sq, verb: 'look' }, { x: 320, y: 244 })?.x).toBe(320);
    // 변형이 안 맞는 상태(T8 빈 통)도 그대로 제자리.
    expect(approachPoint(at(250), initialState(base), sq, { x: 320, y: 244 })?.x).toBe(320);
  });

  it('step·BFS는 walkUp을 안 읽는다: 정답 리플레이 상태와 BFS 상태 수가 같다', () => {
    let a = initialState(data.screen);
    let b = initialState(base);
    for (const act of SOLUTION) {
      a = step(data.screen, a, act, characters).state;
      b = step(base, b, act, characters).state;
    }
    expect(a).toEqual(b);
    const ea = explore(screenHost(data.screen, characters));
    const eb = explore(screenHost(base, characters));
    expect([ea.stateCount, ea.foldedCount, ea.shortestLength]).toEqual([eb.stateCount, eb.foldedCount, eb.shortestLength]);
  });
});

describe('화면 2 v2 1번 봉지 × プピ (walkUpX 433, 설계 park_fountain-v2.md 고침 5, #802)', () => {
  const park: SceneData = { screen: parkJson as unknown as ScreenData, characters };
  const sq = { char: 'ppik', verb: 'squeak', target: 'bag' } as const;

  it('등받이 봉지는 어디서 와도 발 x 433에 서서 왼쪽(봉지)을 본다', () => {
    const s = initialState(park.screen);
    for (const x of [40, 300, 416, 433, 460]) {
      const p = approachPoint(park, s, sq, { x, y: 244 });
      expect([x, p?.x, p?.face]).toEqual([x, 433, -1]);
    }
  });

  it('바닥에 떨어진 봉지(bag.down)는 walkUp 변형이 안 맞아 제자리에서 돌아서기만 한다', () => {
    const s = initialState(park.screen);
    s.flags['bag.down'] = true;
    expect(approachPoint(park, s, sq, { x: 300, y: 244 })?.x).toBe(300);
  });
});

describe('화면 2 v2 T8 바닥 빵 × プピ (walkUpBeak, Luna #1499 (가), #802)', () => {
  const ppik = parseSpriteMeta(ppikJson);
  const park: SceneData = { screen: parkJson as unknown as ScreenData, characters, sprites: { ppik } };
  const sq = { char: 'ppik', verb: 'squeak', target: 'crumbs' } as const;
  const burst = () => {
    const s = initialState(park.screen);
    s.flags['bag.burst'] = true;
    return s;
  };
  // 부리 점이 처음 보는 칸: squeeze_chicken 신호 칸 1 = 바람이 시작되는 칸(결정 c1e980a8).
  const cuePose: Pose = { walkedPx: null, holding: false, event: { name: 'common.squeeze_chicken', ms: 200 }, clockMs: 0 };

  it('시트 부리 거리는 신호 칸 1 기준 19px(발 → 부리)', () => {
    expect(spriteBeakReach(ppik)).toBe(19);
  });

  it('오른쪽에서 오면 발 413, 왼쪽에서 오면 375에 서서 빵을 보고, 신호 칸 부리 x가 빵 상자 가운데 394다', () => {
    const s = burst();
    for (const [from, foot, face] of [[460, 413, -1], [420, 413, -1], [300, 375, 1], [40, 375, 1]] as const) {
      const p = approachPoint(park, s, sq, { x: from, y: 244 });
      expect([from, p?.x, p?.face]).toEqual([from, foot, face]);
      const beak = spriteBeak(ppik, cuePose, p!.x, 244, p!.face!);
      expect([from, beak?.x]).toEqual([from, 394]);
    }
  });

  it('내려놓은 자리로 옮겨도 그 상자 가운데에 부리를 맞춘다', () => {
    const p = approachPoint(park, burst(), sq, { x: 460, y: 244 }, { crumbs: { x: 250, y: 220 } });
    expect([p?.x, p?.face]).toEqual([250 + 19, -1]);
  });

  it('시트가 없으면 예전 바닥 대상 규칙(가장자리 옆)이다', () => {
    const plainPark: SceneData = { screen: park.screen, characters };
    expect(approachPoint(plainPark, burst(), sq, { x: 460, y: 244 })?.x).toBe(427);
  });
});

describe('화면 2 v2 테두리 빵 × ズッシー 쿵 (standX 219, Luna #1499, #802)', () => {
  const park: SceneData = { screen: parkJson as unknown as ScreenData, characters };
  const st = { char: 'mukjik', verb: 'stomp', target: 'crumbs_rim' } as const;
  const onRim = () => {
    const s = initialState(park.screen);
    s.flags['crumbs.on_rim'] = true;
    return s;
  };

  it('어디서 와도 발 x 219에 서서 왼쪽(빵 상자 가운데 211)을 본다', () => {
    for (const x of [40, 211, 300, 460]) {
      const p = approachPoint(park, onRim(), st, { x, y: 244 });
      expect([x, p?.x, p?.face]).toEqual([x, 219, -1]);
    }
  });

  it('standX에 없는 동사는 그대로다: 장대는 높은 대상 가운데 밑(211), プピ는 walkUpX 220', () => {
    expect(approachPoint(park, onRim(), { ...st, char: 'jjuk', verb: 'stretch' }, { x: 300, y: 244 })?.x).toBe(211);
    expect(approachPoint(park, onRim(), { ...st, char: 'ppik', verb: 'squeak' }, { x: 300, y: 244 })?.x).toBe(220);
  });

  it('step은 standX를 안 읽는다: 지우고 돌려도 같은 상태', () => {
    const plain = JSON.parse(JSON.stringify(park.screen)) as ScreenData;
    delete plain.hotspots.crumbs_rim!.variants![0]!.standX;
    expect(step(park.screen, onRim(), st, characters).state).toEqual(step(plain, onRim(), st, characters).state);
  });
});
