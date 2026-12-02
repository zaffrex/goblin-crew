// 시소 끝 깡충 올라서기·내려서기(#397, `docs/design/screens/magpie_nest.md` 1-5-2·1-5-3절).
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import screenJson from '../../content/screens/magpie_nest.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import mukjikJson from '../../public/sprites/mukjik-base.json';
import ppikJson from '../../public/sprites/ppik-base.json';
import type { CharacterId } from './characters';
import { parseSpriteMeta, spriteFrame } from './sprite';
import type { CharactersData, ScreenData } from './puzzle/types';
import { bodies, charPose, createScene, HOP, isBusy, runAction, sceneTap, sceneTick, type SceneData, type SceneState } from './scene';
import type { Point } from './viewport';
import { stillBusy } from './testkit';

const base: SceneData = { screen: screenJson as unknown as ScreenData, characters: charactersJson as CharactersData };
const sprites = { jjuk: parseSpriteMeta(jjukJson), mukjik: parseSpriteMeta(mukjikJson), ppik: parseSpriteMeta(ppikJson) };
const withSheets: SceneData = { ...base, sprites };
const LEFT = { x: 220, y: 214 };
const LEFT_BOARD = { x: 226, y: 240 };
const RIGHT = { x: 284, y: 214 };

function ready(data: SceneData): SceneState {
  const s = createScene(data);
  while (stillBusy(s)) sceneTick(data, s);
  return s;
}

/** 바닥 점(400, 230) 근처의 묵직이·삑삑이(시작 x 400·440)를 왼쪽 끝으로 비켜 둔다. 비켜 서기(#825)와 섞이지 않게. */
function clearRight(s: SceneState): void {
  for (const id of ['mukjik', 'ppik'] as const) Object.assign(s.walkers[id], { x: 30, y: 252 });
}

interface Frame {
  at: Point;
  hop: 0 | 1 | null;
  facing: 1 | -1;
}

/** busy가 끝날 때까지 돌리며 한 캐릭터의 틱마다 위치·깡충 칸을 적는다. */
function record(data: SceneData, s: SceneState, id: CharacterId): Frame[] {
  const out: Frame[] = [];
  for (let i = 0; i < 2000 && isBusy(s); i++) {
    sceneTick(data, s);
    const w = s.walkers[id];
    out.push({ at: { x: w.x, y: w.y }, hop: charPose(data, s, id).hop ?? null, facing: w.facing });
  }
  expect(isBusy(s)).toBe(false);
  return out;
}

const pos = (s: SceneState, id: CharacterId): Point => ({ x: s.walkers[id].x, y: s.walkers[id].y });

/** 깡충 칸 번호가 바뀌는 구간: [칸, 이어진 틱 수][]. */
function runs(frames: Frame[]): [0 | 1, number][] {
  const out: [0 | 1, number][] = [];
  for (const f of frames) {
    if (f.hop === null) continue;
    const last = out[out.length - 1];
    if (last && last[0] === f.hop) last[1] += 1;
    else out.push([f.hop, 1]);
  }
  return out;
}

describe('시소 끝 올라서기 (#397 1-5-2절)', () => {
  it('바닥 점까지 걸은 뒤 깡충: 판 밑으로 대각선 걷기가 없다', () => {
    const s = ready(base);
    runAction(base, s, { char: 'jjuk', verb: 'move', target: 'seesaw_left' }, null);
    const frames = record(base, s, 'jjuk');
    expect(pos(s, 'jjuk')).toEqual(LEFT);
    expect(s.puzzle.at.jjuk).toBe('seesaw_left');
    // 깡충 전에는 바닥 점까지 바닥(y ≥ 240)으로만 간다.
    const firstHop = frames.findIndex((f) => f.hop !== null);
    expect(firstHop).toBeGreaterThan(0);
    for (const f of frames.slice(0, firstHop)) expect(f.at.y).toBeGreaterThanOrEqual(LEFT_BOARD.y);
    expect(frames[firstHop]!.at).toEqual(LEFT_BOARD);
    // 웅크림 → 공중 → 착지, 표 시간(시트 없음: 100/150/50ms = 6/9/3틱).
    expect(runs(frames)).toEqual([[0, 6], [1, 9], [0, 3]]);
    // 깡충 동안 서는 자리(왼쪽)를 본다.
    for (const f of frames.slice(firstHop)) expect(f.facing).toBe(-1);
  });

  it('착지 직전 공중 칸에서 발이 판 윗면(y 214) 위에 있다(위에서 내려와 선다, 1-5-3절 h > 6.5)', () => {
    // 바닥 점(y 240)은 판 앞이라 공중 앞부분의 y > 214는 판 앞을 지나는 것이다. 뚫어 보이는 건 착지 직전에 판 아래에서 올라올 때다.
    for (const id of ['jjuk', 'ppik', 'mukjik'] as const) {
      for (const target of ['seesaw_left', 'seesaw_right'] as const) {
        const s = ready(withSheets);
        runAction(withSheets, s, { char: id, verb: 'move', target }, null);
        const frames = record(withSheets, s, id);
        const air = frames.filter((f) => f.hop === 1);
        expect(air.length).toBeGreaterThan(0);
        // 묵직이(h 8)는 213.7이라 그리면 판 윗면 줄(214)에 닿은 채 내려온다. 판 아래(> 214)가 아니면 된다.
        expect(air[air.length - 1]!.at.y, `${id} → ${target}`).toBeLessThan(214);
        expect(pos(s, id)).toEqual(target === 'seesaw_left' ? LEFT : RIGHT);
      }
    }
  });

  it('시트 `step_up` ms로 시간을 재고, 그 칸으로 그린다', () => {
    const s = ready(withSheets);
    runAction(withSheets, s, { char: 'mukjik', verb: 'move', target: 'seesaw_right' }, null);
    let seen: number[] = [];
    for (let i = 0; i < 2000 && isBusy(s); i++) {
      sceneTick(withSheets, s);
      const pose = charPose(withSheets, s, 'mukjik');
      if (pose.hop != null) seen.push(spriteFrame(sprites.mukjik, pose)!);
    }
    const up = sprites.mukjik.anims.step_up!;
    expect('ms' in up && up.ms).toEqual([150, 150]);
    seen = seen.filter((f, i) => i === 0 || seen[i - 1] !== f);
    expect(seen).toEqual([up.frames[0], up.frames[1], up.frames[0]]);
  });

  it('`step_up`이 없는 시트는 서 있기 첫 칸, 시트가 없으면 실루엣(null)', () => {
    const pose = { walkedPx: null, holding: false, event: null, clockMs: 0, hop: 1 as const };
    const anims = { ...sprites.jjuk.anims };
    delete anims.step_up;
    expect(spriteFrame({ ...sprites.jjuk, anims }, pose)).toBe(sprites.jjuk.anims.idle!.frames[0]);
    expect(spriteFrame(sprites.jjuk, pose)).toBe(sprites.jjuk.anims.step_up!.frames[1]);
  });

  it('정답 경로 첫 행동(쭉이 → 왼쪽 끝) 시간: 바닥 점 걷기 + 깡충 300ms', () => {
    const s = ready(withSheets);
    runAction(withSheets, s, { char: 'jjuk', verb: 'move', target: 'seesaw_left' }, null);
    const ticks = record(withSheets, s, 'jjuk').length;
    // 134px ÷ 1.5px/틱 = 90틱 + 깡충 18틱. 예전(판 위 자리까지 직선 143px)은 96틱이었다.
    expect(ticks).toBeGreaterThanOrEqual(90 + 18);
    expect(ticks).toBeLessThanOrEqual(90 + 18 + 2);
  });
});

describe('시소 끝 내려서기·판 위 걷기 (#397 1-5-2절)', () => {
  function onLeft(data: SceneData): SceneState {
    const s = ready(data);
    runAction(data, s, { char: 'jjuk', verb: 'move', target: 'seesaw_left' }, null);
    while (stillBusy(s)) sceneTick(data, s);
    expect(pos(s, 'jjuk')).toEqual(LEFT);
    return s;
  }

  it('바닥으로 떠나면 먼저 바닥 점으로 뛰어내린다(웅크림 없이 공중 → 착지)', () => {
    const s = onLeft(base);
    clearRight(s);
    runAction(base, s, { char: 'jjuk', verb: 'move', target: 'floor' }, { x: 400, y: 230 });
    const frames = record(base, s, 'jjuk');
    expect(runs(frames)).toEqual([[1, 6], [0, 3]]);
    const landed = frames.findIndex((f) => f.hop === null);
    expect(frames[landed - 1]!.at).toEqual(LEFT_BOARD);
    // 공중 동안 바닥 점보다 위로 솟는다(판에서 떨어지듯 미끄러지지 않음).
    expect(Math.min(...frames.filter((f) => f.hop === 1).map((f) => f.at.y))).toBeLessThan(LEFT.y);
    // 뛰어내리는 동안 바닥 점(오른쪽)을 본다.
    expect(frames[0]!.facing).toBe(1);
    expect(pos(s, 'jjuk')).toEqual({ x: 400, y: 230 });
  });

  it('끝 ↔ 끝은 판 위로 걷는다(깡충 없음, y 214 그대로)', () => {
    const s = onLeft(base);
    runAction(base, s, { char: 'jjuk', verb: 'move', target: 'seesaw_right' }, null);
    const frames = record(base, s, 'jjuk');
    expect(frames.every((f) => f.hop === null && f.at.y === 214)).toBe(true);
    expect(pos(s, 'jjuk')).toEqual(RIGHT);
  });

  it('끝이 차 있으면 바닥 점까지 걸어 그 끝을 보고 멈춘다(뛰지 않음, 16번)', () => {
    const s = onLeft(base);
    runAction(base, s, { char: 'ppik', verb: 'move', target: 'seesaw_left' }, null);
    const frames = record(base, s, 'ppik');
    expect(s.puzzle.at.ppik).toBe('floor');
    expect(frames.every((f) => f.hop === null)).toBe(true);
    expect(pos(s, 'ppik')).toEqual(LEFT_BOARD);
    expect(s.walkers.ppik.facing).toBe(-1);
    // 이미 바닥 점에 서 있으면 다시 걷지 않는다.
    runAction(base, s, { char: 'ppik', verb: 'move', target: 'seesaw_left' }, null);
    expect(s.queue.some((e) => e.type === 'walk')).toBe(false);
  });

  it('탭 건너뛰기는 깡충까지 건너뛰어 판 위 자리에 바로 선다', () => {
    const s = ready(base);
    runAction(base, s, { char: 'jjuk', verb: 'move', target: 'seesaw_left' }, null);
    // 바닥 점에 닿아 깡충이 시작될 때까지.
    while (!s.hops.jjuk) sceneTick(base, s);
    expect(sceneTap(base, s, { x: 300, y: 150 }, 0, false)).toEqual({ kind: 'skipWalk' });
    expect(pos(s, 'jjuk')).toEqual(LEFT);
    expect(s.hops.jjuk).toBeUndefined();
    sceneTick(base, s);
    expect(isBusy(s)).toBe(false);
    expect(pos(s, 'jjuk')).toEqual(LEFT);
  });

  it('내려서기 시간은 셋 같다(공중 100ms + 착지 50ms)', () => {
    expect(HOP.down.airMs + HOP.landMs).toBe(150);
    for (const id of ['jjuk', 'ppik', 'mukjik'] as const) expect(HOP.up[id].h).toBeGreaterThan(6.5);
  });
});

describe('판 끝에서 다른 대상 한 번 누르기 = 내려서기 → 대상 앞까지 걷기 → 행동 (#416, 1-5-2절·5-1절)', () => {
  const ENDS = { seesaw_left: { board: LEFT_BOARD }, seesaw_right: { board: { x: 290, y: 240 } } } as const;
  const VERB = { jjuk: 'stretch', mukjik: 'stomp', ppik: 'squeak' } as const;
  // 판 밖 물건 2개 이상 + 높은 대상 + 다른 판 끝.
  const TARGETS = ['basket', 'long_johns', 'magpie', 'nest'] as const;

  /** 같은 행동을 그 바닥 점에 바닥으로 선 사람이 할 때 서는 곳·방향(5-1절 기준). */
  function fromFloor(id: CharacterId, at: Point, verb: string, target: string): { at: Point; facing: 1 | -1 } {
    const s = ready(base);
    s.walkers[id].x = at.x;
    s.walkers[id].y = at.y;
    runAction(base, s, { char: id, verb: verb as never, target }, null);
    // 행동 뒤 비켜 서기(#862·#1093 ⓔ)는 바닥에서 걸어간 행동에만 붙고 판에서 내려온 길에는 안 붙는다. 그래서 비켜 서기 전 설 곳과 비교한다.
    for (const e of s.queue) if (e.type === 'say') delete e.stepOff;
    s.stepOffIdle = null;
    while (stillBusy(s)) sceneTick(base, s);
    return { at: pos(s, id), facing: s.walkers[id].facing };
  }

  // 삑삑이 꽥은 원거리라 판에서 내려오지 않는다(#419, `sceneTilt.test.ts` "판 끝 삑삑이 꽥").
  for (const id of ['jjuk', 'mukjik'] as const) {
    for (const end of ['seesaw_left', 'seesaw_right'] as const) {
      it(`${id} @ ${end}`, () => {
        // 쭉이가 판 끝에서 둥지에 뻗기는 내려오지 않는다(#688, 아래 따로).
        for (const target of TARGETS.filter((t) => !(id === 'jjuk' && t === 'nest'))) {
          const s = ready(base);
          runAction(base, s, { char: id, verb: 'move', target: end }, null);
          while (stillBusy(s)) sceneTick(base, s);
          runAction(base, s, { char: id, verb: VERB[id], target }, null);
          // 한 번 누름에 걷기 하나 + 행동 연출이 모두 대기열에 있다(씹히지 않음).
          expect(s.queue[0]).toMatchObject({ type: 'walk', from: end, to: 'floor' });
          expect(s.queue.some((e) => e.type === 'anim' && e.target === id)).toBe(true);
          const frames = record(base, s, id);
          // 먼저 바닥 점으로 뛰어내린다(웅크림 없음).
          expect(runs(frames)[0]).toEqual([1, 6]);
          const landed = frames.findIndex((f) => f.hop === null);
          expect(frames[landed - 1]!.at).toEqual(ENDS[end].board);
          // 그다음 바닥 점에서 바닥으로 선 사람과 같은 설 곳·방향(판 밑으로 되돌아가지 않는다).
          const want = fromFloor(id, ENDS[end].board, VERB[id], target);
          expect({ at: pos(s, id), facing: s.walkers[id].facing }, `${id} ${end} → ${target}`).toEqual(want);
          expect(s.puzzle.at[id]).toBe('floor');
        }
      });
    }
  }

  for (const end of ['seesaw_left', 'seesaw_right'] as const) {
    it(`쭉이 @ ${end} → 둥지 뻗기: 판에서 내려오지 않고 그 자리에서 높이 부족 실패 (#688)`, () => {
      const s = ready(base);
      runAction(base, s, { char: 'jjuk', verb: 'move', target: end }, null);
      while (stillBusy(s)) sceneTick(base, s);
      const before = pos(s, 'jjuk');
      runAction(base, s, { char: 'jjuk', verb: 'stretch', target: 'nest' }, null);
      expect(s.queue.some((e) => e.type === 'walk')).toBe(false);
      expect(s.queue.some((e) => e.type === 'anim' && e.target === 'jjuk' && e.name === 'common.reach_wobble')).toBe(true);
      const frames = record(base, s, 'jjuk');
      // 뛰어내리지 않고, 발은 처음부터 끝까지 판 위 그 자리다.
      expect(frames.every((f) => f.hop === null)).toBe(true);
      expect(frames.every((f) => f.at.x === before.x && f.at.y === before.y)).toBe(true);
      expect(s.walkers.jjuk.facing).toBe(-1); // 둥지(왼쪽 위)를 본다
      expect(s.puzzle.at.jjuk).toBe(end);
    });
  }

  it('묵직이가 서 있던 판 끝을 쿵: 판 옆 바닥(바닥에서 쿵 할 때와 같은 곳)에서 그 끝을 보고 찧는다(15번)', () => {
    const s = ready(base);
    runAction(base, s, { char: 'mukjik', verb: 'move', target: 'seesaw_right' }, null);
    while (stillBusy(s)) sceneTick(base, s);
    runAction(base, s, { char: 'mukjik', verb: 'stomp', target: 'seesaw_right' }, null);
    while (stillBusy(s)) sceneTick(base, s);
    expect(pos(s, 'mukjik')).toEqual(fromFloor('mukjik', { x: 290, y: 240 }, 'stomp', 'seesaw_right').at);
    // 판 끝(오른쪽 가장자리 288) 바깥에 서서 왼쪽을 본다.
    expect(s.walkers.mukjik.x).toBeGreaterThan(288);
    expect(s.walkers.mukjik.facing).toBe(-1);
  });

  it('바닥 클릭(move floor)은 지금처럼 누른 점으로 간다', () => {
    const s = ready(base);
    runAction(base, s, { char: 'jjuk', verb: 'move', target: 'seesaw_left' }, null);
    while (stillBusy(s)) sceneTick(base, s);
    clearRight(s);
    runAction(base, s, { char: 'jjuk', verb: 'move', target: 'floor' }, { x: 400, y: 230 });
    while (stillBusy(s)) sceneTick(base, s);
    expect(pos(s, 'jjuk')).toEqual({ x: 400, y: 230 });
  });

  it('바닥 클릭(move floor) 점에 동료가 서 있으면 비켜 선 점으로 내려간다(#825)', () => {
    const s = ready(base);
    runAction(base, s, { char: 'jjuk', verb: 'move', target: 'seesaw_left' }, null);
    while (stillBusy(s)) sceneTick(base, s);
    runAction(base, s, { char: 'jjuk', verb: 'move', target: 'floor' }, { x: 400, y: 230 });
    while (stillBusy(s)) sceneTick(base, s);
    const at = pos(s, 'jjuk');
    expect(at.y).toBe(230);
    expect(at.x).not.toBe(400);
    const b = bodies(base, s);
    for (const id of ['mukjik', 'ppik'] as const) {
      const o = b[id];
      const j = b.jjuk;
      expect(j.left + j.width <= o.left || o.left + o.width <= j.left).toBe(true);
    }
  });
});
