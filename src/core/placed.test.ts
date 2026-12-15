// 내려놓은 물건의 놓인 자리(ADR-1031 4절, #1065): 상자·그림이 쭉이 발 점으로 가고, 다시 들거나 `present`가 꺼지면 지운다.
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import screenJson from '../../content/screens/magpie_nest.json';
import sheetJson from '../../public/scenes/magpie_nest-objects.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import { frameNudges } from './fxShape';
import { hotspotBox, placedBox, resolveTap } from './interact';
import { characterDef, characterHitBox } from './characters';
import type { HitBox } from './hit';
import type { CharactersData, ScreenData } from './puzzle/types';
import { carried, createScene, isBusy, runAction, sceneArtView, sceneLayout, sceneTick, shownFlags, standAside, tapContext, type SceneData, type SceneState } from './scene';
import { carriedPlace, liftPlaced, parseSceneArt, placedShifts, sceneDraws, type SceneArtMeta, type SceneDraws } from './sceneArt';
import { parseSpriteMeta, type SpriteMeta } from './sprite';
import { stillBusy } from './testkit';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const characters = charactersJson as CharactersData;
const art = parseSceneArt(sheetJson) as SceneArtMeta;
const BASKET_FRAME = 15;
/** 바구니 기본 상자 [144, 212, 32, 24]. */
const BASKET = { left: 144, top: 212, width: 32, height: 24 };
/**
 * x 300에서 오른쪽을 보고 놓으면: 몸 상자(시트 `hit` [12, 0, 28, 64], `anchor` [25, 64]) 앞 끝 300 + 15,
 * 틈 2, 바구니 폭/2 16 → 333. 상자 317~349가 쭉이 몸(287~315)과 안 겹친다(#1066 Luna 리뷰).
 */
const FRONT_X = 300 + 15 + 2 + 16;

/** 실제 쭉이 시트, `common.pick` 0번 칸 `carry` = null(#1056 형식). */
function jjuk(): SpriteMeta {
  return parseSpriteMeta(clone(jjukJson));
}

/** 화면 1에 바구니 집기·내려놓기·쓰기 규칙을 앞에 붙인다(carried.test.ts와 같은 모양 + `put`). */
function pickScreen(): ScreenData {
  const s = clone(screenJson) as unknown as ScreenData;
  s.flags = { ...s.flags, 'basket.used': false };
  s.hotspots.basket!.present = { flags: { 'basket.used': false } };
  s.rules.unshift(
    { id: 'pick_basket', target: 'basket', verb: 'stretch', do: { pick: true }, show: [{ anim: ['jjuk', 'common.pick'] }] },
    { id: 'put_basket', target: 'basket', verb: 'item', when: { item: 'basket' }, do: { put: true } },
    {
      id: 'use_basket', target: 'hook', verb: 'item', when: { item: 'basket' },
      do: { set: { 'basket.used': true }, take: ['basket'] }, show: [{ anim: ['jjuk', 'common.pick_high'] }],
    },
  );
  return s;
}

function settle(d: SceneData, s: SceneState): void {
  for (let n = 0; isBusy(s) && n < 5000; n++) sceneTick(d, s);
  expect(isBusy(s)).toBe(false);
}

function setup(): { d: SceneData; s: SceneState } {
  const d: SceneData = { screen: pickScreen(), characters, art, sprites: { jjuk: jjuk() } };
  const s = createScene(d);
  settle(d, s);
  return { d, s };
}

/** 바구니를 집고 쭉이를 x(기본 300)로 옮겨 `facing`(기본 오른쪽)을 보게 하고 내려놓는다. */
function putAt300(d: SceneData, s: SceneState, x = 300, facing: 1 | -1 = 1): void {
  runAction(d, s, { char: 'jjuk', verb: 'stretch', target: 'basket' }, null);
  settle(d, s);
  s.walkers.jjuk.x = x;
  s.walkers.jjuk.facing = facing;
  runAction(d, s, { char: 'jjuk', verb: 'item', target: 'basket', item: 'basket' }, null);
  expect(s.puzzle.hands).toBeUndefined();
}

describe('placedBox', () => {
  it('크기 그대로, 아래 가운데를 점에 (가로 반올림)', () => {
    expect(placedBox(BASKET, { x: 300, y: 244 })).toEqual({ left: 284, top: 220, width: 32, height: 24 });
    expect(placedBox({ ...BASKET, width: 31 }, { x: 300, y: 244 })).toEqual({ left: 285, top: 220, width: 31, height: 24 });
  });
});

describe('놓인 자리 (ADR-1031 4절)', () => {
  it('내려놓기: 쭉이 몸 앞이 놓인 자리, 상자·레이아웃·클릭이 다 그리로 간다', () => {
    const { d, s } = setup();
    expect(s.placed).toEqual({});
    putAt300(d, s);
    expect(s.placed).toEqual({ basket: { x: FRONT_X, y: s.walkers.jjuk.y } });
    const moved = placedBox(BASKET, { x: FRONT_X, y: s.walkers.jjuk.y });
    expect(hotspotBox(d.screen, s.puzzle, 'basket', s.placed)).toEqual(moved);
    expect(hotspotBox(d.screen, s.puzzle, 'basket')).toEqual(BASKET);
    settle(d, s);
    expect(sceneLayout(d, s).hotspots.basket).toEqual(moved);
    // 묵직이를 골라 놓인 바구니 왼쪽 끝을 누르면 바구니 행동이다. 옛 자리는 이제 빈 바닥이다.
    s.ui.active = 'mukjik';
    const ctx = tapContext(d, s);
    const hit = resolveTap(ctx, s.ui, { x: moved.left + 1, y: moved.top + moved.height - 2 }, 0);
    expect(hit.kind === 'act' ? hit.action.target : hit.kind).toBe('basket');
    const old = resolveTap(ctx, s.ui, { x: BASKET.left + 4, y: BASKET.top + BASKET.height - 2 }, 0);
    expect(old.kind === 'act' ? old.action.target : old.kind).not.toBe('basket');
  });

  it('클릭: 놓인 물건이 겹친 다른 핫스팟(id가 앞이어도)을 이긴다. 그림 순서(liftPlaced)와 같다', () => {
    // 빨래방 놓인 `hanger` 왼쪽이 `gap`에 지던 모양(#1264 Luna 리뷰): id가 `basket`보다 앞인 바닥 핫스팟을 놓인 자리 밑에 깐다.
    const screen = pickScreen();
    const moved = placedBox(BASKET, { x: FRONT_X, y: 244 });
    screen.hotspots.a_mat = { box: [moved.left - 20, moved.top, 30, moved.height] };
    const d: SceneData = { screen, characters, art, sprites: { jjuk: jjuk() } };
    const s = createScene(d);
    settle(d, s);
    s.ui.active = 'mukjik';
    const overlap = { x: moved.left + 4, y: moved.top + moved.height - 2 };
    const before = resolveTap(tapContext(d, s), s.ui, overlap, 0);
    expect(before.kind === 'act' ? before.action.target : before.kind).toBe('a_mat');
    s.ui.active = 'jjuk';
    putAt300(d, s);
    settle(d, s);
    expect(s.placed.basket).toEqual({ x: FRONT_X, y: s.walkers.jjuk.y });
    s.ui.active = 'mukjik';
    const ctx = tapContext(d, s);
    const hit = resolveTap(ctx, s.ui, overlap, 0);
    expect(hit.kind === 'act' ? hit.action.target : hit.kind).toBe('basket');
    // 겹치지 않는 깔개 왼쪽은 그대로 깔개다.
    const mat = resolveTap(ctx, s.ui, { x: moved.left - 16, y: overlap.y }, 0);
    expect(mat.kind === 'act' ? mat.action.target : mat.kind).toBe('a_mat');
  });

  it('그림: 멈춘 모습 칸이 놓인 점에 아래 가운데로 옮겨진다', () => {
    const { d, s } = setup();
    putAt300(d, s);
    settle(d, s);
    const flagsOf = (k: string) => shownFlags(s, k);
    const shifts = placedShifts(art, s.placed, flagsOf);
    const p = carriedPlace(art, 'basket', flagsOf, s.placed.basket!)!;
    const f = art.frames[BASKET_FRAME]!;
    expect(p.frame).toBe(BASKET_FRAME);
    expect(shifts.basket).toEqual({ at: s.placed.basket, dx: p.x - f.at[0], dy: p.y - f.at[1] });
    const draws = sceneDraws(art, sceneArtView(d, s));
    expect(draws.byObject['basket']).toContain(BASKET_FRAME);
    expect(frameNudges(art, draws, shifts).get(BASKET_FRAME)).toEqual(shifts.basket);
  });

  it('다시 집기: 걸어가는 곳은 놓인 자리, 연출 동안 지우지 않고 끝나면 지운다', () => {
    const { d, s } = setup();
    putAt300(d, s);
    settle(d, s);
    s.walkers.jjuk.x = 420;
    runAction(d, s, { char: 'jjuk', verb: 'stretch', target: 'basket' }, null);
    expect(s.puzzle.hands).toBe('basket');
    // 바닥 대상: 놓인 상자(317~349) 오른쪽 옆으로 간다. 옛 자리(144~176)로 가면 안 된다.
    const to = s.walkers.jjuk.target?.x ?? s.floorTo.jjuk?.x;
    expect(to).toBeGreaterThan(349);
    expect(to).toBeLessThan(400);
    let ticks = 0;
    while (stillBusy(s) && carried(d, s) === null) {
      expect(s.placed.basket).toBeDefined();
      sceneTick(d, s);
      ticks++;
    }
    expect(ticks).toBeGreaterThan(0);
    settle(d, s);
    expect(s.placed).toEqual({});
    expect(carried(d, s)?.item).toBe('basket');
  });

  it('재료로 쓰기(take) → present 꺼짐: 놓인 자리가 없다. 다시 나와도 기본 자리', () => {
    const { d, s } = setup();
    putAt300(d, s);
    settle(d, s);
    runAction(d, s, { char: 'jjuk', verb: 'stretch', target: 'basket' }, null);
    settle(d, s);
    runAction(d, s, { char: 'jjuk', verb: 'item', target: 'hook', item: 'basket' }, null);
    settle(d, s);
    expect(s.placed).toEqual({});
    expect(hotspotBox(d.screen, s.puzzle, 'basket', s.placed)).toBeNull();
    s.puzzle.flags['basket.used'] = false;
    expect(hotspotBox(d.screen, s.puzzle, 'basket', s.placed)).toEqual(BASKET);
  });

  it('바닥에 놓인 채 present가 꺼지면 연출이 끝날 때 지운다', () => {
    const { d, s } = setup();
    putAt300(d, s);
    settle(d, s);
    s.puzzle.flags['basket.used'] = true;
    sceneTick(d, s);
    expect(s.placed).toEqual({});
  });

  it('왼쪽을 보면 몸 앞이 왼쪽이다(뒤집기)', () => {
    const { d, s } = setup();
    putAt300(d, s, 300, -1);
    // 왼쪽을 보면 몸 상자가 285~313이라 앞 끝은 285. 285 − 2 − 16 = 267.
    expect(s.placed.basket).toEqual({ x: 300 - 15 - 2 - 16, y: s.walkers.jjuk.y });
  });

  it('앞이 걷기 영역 밖이면 등 뒤, 등 뒤도 밖이면 발 x', () => {
    // 걷기 영역 규칙만 본다: 동료는 멀리 치운다(동료 피하기는 #1259 describe).
    const away = (s: SceneState, xs: [number, number]): void => {
      (['mukjik', 'ppik'] as const).forEach((id, i) => Object.assign(s.walkers[id], { x: xs[i], target: null }));
    };
    const { d, s } = setup();
    away(s, [120, 180]);
    // 오른쪽 벽(걷기 영역 오른쪽 463) 가까이: 앞 440 + 33 = 473 → 상자 457~488이 넘는다. 등 뒤 440 − 13 − 2 − 16 = 409.
    putAt300(d, s, 440, 1);
    expect(s.placed.basket).toEqual({ x: 409, y: s.walkers.jjuk.y });
    const box = hotspotBox(d.screen, s.puzzle, 'basket', s.placed)!;
    expect(box.left + box.width - 1).toBeLessThanOrEqual(463);
    // 왼쪽을 보고 왼쪽 벽(16) 가까이: 앞 30 − 15 − 2 − 16 = −3 → 넘는다. 등 뒤 30 + 13 + 2 + 16 = 61.
    const t = setup();
    away(t.s, [300, 400]);
    putAt300(t.d, t.s, 30, -1);
    expect(t.s.placed.basket).toEqual({ x: 61, y: t.s.walkers.jjuk.y });
    // 걷기 영역을 좁혀 앞뒤 둘 다 넘으면 발 x.
    const n = setup();
    n.d.screen.walkArea = { left: 280, right: 330 };
    putAt300(n.d, n.s, 300, 1);
    expect(n.s.placed.basket).toEqual({ x: 300, y: n.s.walkers.jjuk.y });
  });

  it('제자리에서 집기만 하면 놓인 자리가 안 생긴다. 새 판은 비어 있다', () => {
    const { d, s } = setup();
    runAction(d, s, { char: 'jjuk', verb: 'stretch', target: 'basket' }, null);
    settle(d, s);
    expect(s.placed).toEqual({});
    putAt300(d, s);
    expect(Object.keys(s.placed)).toEqual(['basket']);
    expect(createScene(d).placed).toEqual({});
  });
});

describe('동료 몸 피하기 (#1259)', () => {
  const overlaps = (a: HitBox, b: HitBox): boolean =>
    a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
  /** 동료를 x에 세운다(걷기 멈춤). */
  const standAt = (s: SceneState, id: 'mukjik' | 'ppik', x: number): void => {
    const w = s.walkers[id];
    w.x = x;
    w.y = s.walkers.jjuk.y;
    w.target = null;
  };
  const mateBox = (s: SceneState, id: 'mukjik' | 'ppik'): HitBox => characterHitBox(characterDef(id), s.walkers[id].x, s.walkers[id].y, s.walkers[id].facing);

  it('앞에 동료가 서 있으면 등 뒤에 놓는다 (Mia 묶음 2-1 r11: 100엔이 プピ 몸 뒤 0px)', () => {
    const { d, s } = setup();
    runAction(d, s, { char: 'jjuk', verb: 'stretch', target: 'basket' }, null);
    settle(d, s);
    standAt(s, 'ppik', FRONT_X);
    standAt(s, 'mukjik', 100);
    s.walkers.jjuk.x = 300;
    s.walkers.jjuk.facing = 1;
    runAction(d, s, { char: 'jjuk', verb: 'item', target: 'basket', item: 'basket' }, null);
    // 등 뒤 = 300 − 13 − 2 − 16 = 269. 상자 253~285는 プピ 몸과 안 겹친다.
    expect(s.placed.basket).toEqual({ x: 269, y: s.walkers.jjuk.y });
  });

  it('앞뒤 둘 다 동료면 동료 옆 빈 곳 중 발에 가장 가까운 곳, 상자는 누구 몸과도 안 겹친다', () => {
    const { d, s } = setup();
    runAction(d, s, { char: 'jjuk', verb: 'stretch', target: 'basket' }, null);
    settle(d, s);
    standAt(s, 'ppik', FRONT_X);
    standAt(s, 'mukjik', 269);
    s.walkers.jjuk.x = 300;
    s.walkers.jjuk.facing = 1;
    runAction(d, s, { char: 'jjuk', verb: 'item', target: 'basket', item: 'basket' }, null);
    const at = s.placed.basket!;
    expect(at.x).not.toBe(FRONT_X);
    expect(at.x).not.toBe(269);
    const box = hotspotBox(d.screen, s.puzzle, 'basket', s.placed)!;
    for (const id of ['mukjik', 'ppik'] as const) expect(overlaps(box, mateBox(s, id))).toBe(false);
    expect(box.left).toBeGreaterThanOrEqual(16);
    expect(box.left + box.width - 1).toBeLessThanOrEqual(463);
    // 발 x 300에서 가장 가까운 후보: プピ 오른쪽 또는 ズッシー 왼쪽(둘 다 70px 안팎).
    expect(Math.abs(at.x - 300)).toBeLessThanOrEqual(72);
  });

  it('앞뒤가 둘 다 동료로 막혀도 쭉이 자기 몸 밑에는 안 놓는다 (tests/content/placed-visible.test.ts 빨래방 동전 0px)', () => {
    const { d, s } = setup();
    runAction(d, s, { char: 'jjuk', verb: 'stretch', target: 'basket' }, null);
    settle(d, s);
    // 앞·등 뒤 후보를 둘 다 막되 조금 떨어져 서면, 가장 가까운 동료 옆 후보가 쭉이 발밑(몸 287~315와 겹침)이 된다.
    standAt(s, 'ppik', FRONT_X + 16);
    standAt(s, 'mukjik', 269 - 16);
    s.walkers.jjuk.x = 300;
    s.walkers.jjuk.facing = 1;
    runAction(d, s, { char: 'jjuk', verb: 'item', target: 'basket', item: 'basket' }, null);
    const box = hotspotBox(d.screen, s.puzzle, 'basket', s.placed)!;
    const me = characterHitBox(characterDef('jjuk'), 300, s.walkers.jjuk.y, 1);
    expect(overlaps(box, me)).toBe(false);
    for (const id of ['mukjik', 'ppik'] as const) expect(overlaps(box, mateBox(s, id))).toBe(false);
  });

  it('동료가 걷는 중이면 목표 자리를 피한다', () => {
    const { d, s } = setup();
    runAction(d, s, { char: 'jjuk', verb: 'stretch', target: 'basket' }, null);
    settle(d, s);
    standAt(s, 'mukjik', 100);
    standAt(s, 'ppik', 420);
    s.walkers.ppik.target = { x: FRONT_X, y: s.walkers.jjuk.y };
    s.walkers.jjuk.x = 300;
    s.walkers.jjuk.facing = 1;
    runAction(d, s, { char: 'jjuk', verb: 'item', target: 'basket', item: 'basket' }, null);
    expect(s.placed.basket).toEqual({ x: 269, y: s.walkers.jjuk.y });
  });

  it('동료가 멀리 있으면 예전 그대로 몸 앞', () => {
    const { d, s } = setup();
    standAt(s, 'mukjik', 100);
    standAt(s, 'ppik', 420);
    putAt300(d, s);
    expect(s.placed.basket).toEqual({ x: FRONT_X, y: s.walkers.jjuk.y });
  });
});

describe('바닥 걷기 비켜 서기가 놓인 물건을 반 넘게 안 덮는다 (#1283)', () => {
  /** 놓은 바구니 상자 317~349(FRONT_X 333). 쭉이 몸 287~315. プピ는 x 420에서 왼쪽으로 걸어온다: 몸 = x − 19 ~ x + 14. */
  const ready = (): { d: SceneData; s: SceneState } => {
    const { d, s } = setup();
    s.walkers.mukjik.x = 100;
    s.walkers.mukjik.target = null;
    s.walkers.ppik.x = 420;
    s.walkers.ppik.y = s.walkers.jjuk.y;
    s.walkers.ppik.target = null;
    putAt300(d, s);
    settle(d, s);
    expect(s.placed.basket).toEqual({ x: FRONT_X, y: s.walkers.jjuk.y });
    return { d, s };
  };

  it('바구니 한가운데 바닥을 누르면 오른쪽 반까지만 덮는 x 352에 선다(왼쪽은 쭉이가 막음)', () => {
    const { d, s } = ready();
    const y = s.walkers.jjuk.y;
    // 몸 333~366이 바구니 317~349 중 오른쪽 16px(= 폭 32의 반)만 덮는다.
    expect(standAside(d, s, 'ppik', { x: FRONT_X, y })).toEqual({ x: 352, y });
  });

  it('반 넘게 안 덮는 곳을 누르면 그대로 선다', () => {
    const { d, s } = ready();
    const y = s.walkers.jjuk.y;
    expect(standAside(d, s, 'ppik', { x: 360, y })).toEqual({ x: 360, y });
  });

  it('놓인 물건이 없으면 예전 그대로(동료만 피함). 같은 탭이 놓인 바구니가 있으면 352로 간다', () => {
    const { d, s } = setup();
    s.walkers.ppik.x = 420;
    s.walkers.ppik.y = s.walkers.jjuk.y;
    s.walkers.ppik.target = null;
    s.walkers.jjuk.x = 300;
    const y = s.walkers.jjuk.y;
    // 몸 321~354는 쭉이 몸(287~315)과 안 겹친다.
    expect(standAside(d, s, 'ppik', { x: 340, y })).toEqual({ x: 340, y });
    const r = ready();
    expect(standAside(r.d, r.s, 'ppik', { x: 340, y })).toEqual({ x: 352, y });
  });
});

describe('liftPlaced (#1259, 셔터 뒤 0px)', () => {
  const draws = (): SceneDraws => ({
    back: [1, { key: 'dust' } as unknown as SceneDraws['back'][number], 15, 2, 3],
    front: [9],
    overlays: [{ sortY: 200, frame: 8 }],
    heads: [],
    byObject: {},
    props: [],
  });

  it('놓인 물건 칸은 back 맨 끝으로, 나머지·효과 자리 순서와 front·overlays는 그대로', () => {
    const d = draws();
    const key = art.objects.find((o) => o.ids.includes('basket'))!.key;
    d.byObject[key] = [15];
    const out = liftPlaced(art, d, ['basket']);
    expect(out.back).toEqual([1, d.back[1], 2, 3, 15]);
    expect(out.front).toEqual([9]);
    expect(out.overlays).toEqual(d.overlays);
    expect(d.back).toEqual([1, d.back[1], 15, 2, 3]);
  });

  it('놓인 물건이 없으면 같은 객체를 돌려준다', () => {
    const d = draws();
    expect(liftPlaced(art, d, [])).toBe(d);
  });

  it('실제 시트: 바구니를 내려놓으면 바구니 칸이 back 마지막 숫자 칸이다', () => {
    const { d, s } = setup();
    putAt300(d, s);
    settle(d, s);
    const out = liftPlaced(art, sceneDraws(art, sceneArtView(d, s)), Object.keys(s.placed));
    const nums = out.back.filter((f): f is number => typeof f === 'number');
    expect(nums.at(-1)).toBe(BASKET_FRAME);
  });
});
