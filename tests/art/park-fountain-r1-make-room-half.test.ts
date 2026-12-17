// 화면 2 `park_fountain` 1번(プピ × 등받이 봉지)에서 떨어진 봉지 위 즈시가 **안 비키는지** 고정한다(#1692, Luna·PM #1698).
// `makeRoom`은 이 행동으로 바닥에 내려온 높은 대상 그림을 동료 몸이 **절반 넘게**(`HIDE_MAX` 0.5, 넓이 비율) 가릴 때만 그 동료를 비킨다.
// 스테이지 5 R4 ノビー는 착지한 물통을 100% 가려 비킨다(`shop-tree-r4-bucket-visible.test.ts`). 화면 2 즈시(x 376)는 봉지 그림을 41.7% 가려
// 안 비킨다. 1번 바람·봉지가 떨어지는 순간에 즈시가 걸으면 눈이 화면 가운데로 끌린다(Luna 12/16 사진).
// 문턱 근처는 1px로 갈린다: 즈시 발 377은 50%(안 비킴), 378은 58%(비킴). 지금 정답 길은 376이라 2px 여유다.
// 이 판이 바뀌어 여기가 깨지면 "왜 이번엔 비키지/안 비키지"를 문턱(절반)으로 먼저 본다.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTERS } from '../../src/core/characters';
import type { HitBox } from '../../src/core/hit';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { bodies, createScene, runAction, sceneTick, takeWalkStart, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSceneArt, restingBox } from '../../src/core/sceneArt';
import { parseSpriteMeta } from '../../src/core/sprite';
import { stillBusy } from '../../src/core/testkit';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const screen = load('content', 'screens', 'park_fountain.json') as ScreenData;
const data: SceneData = {
  screen,
  characters: load('content', 'characters.json') as CharactersData,
  art: parseSceneArt(load('public', 'scenes', 'park_fountain-objects.json')),
  sprites: Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))])),
};
const sol = screen.solution!;

function settle(s: SceneState): void {
  for (let i = 0; i < 20000 && (stillBusy(s) || Object.values(s.walkers).some((w) => w.target)); i++) sceneTick(data, s);
}
/** 그림 상자 중 몸 상자에 덮인 넓이 비율(`scene.ts` `hiddenShare`와 같은 셈). */
function hidden(art: HitBox, body: HitBox): number {
  const w = Math.min(art.left + art.width, body.left + body.width) - Math.max(art.left, body.left);
  const h = Math.min(art.top + art.height, body.top + body.height) - Math.max(art.top, body.top);
  return w <= 0 || h <= 0 ? 0 : (w * h) / (art.width * art.height);
}
/** 처음 판에서 즈시를 발 x에 세우고 1번을 한다. 그 틱의 봉지 그림 가림 비율과 비켜 서기를 돌려준다. */
function firstAction(mukjikX?: number): { s: SceneState; share: number } {
  const s = createScene(data);
  settle(s);
  takeWalkStart(s);
  if (mukjikX !== undefined) s.walkers.mukjik.x = mukjikX;
  const body = bodies(data, s).mukjik;
  runAction(data, s, sol[0]!, null);
  const art = restingBox(data.art!, 'bag', s.puzzle.flags)!;
  return { s, share: hidden(art, body) };
}

describe('park_fountain 1번: 떨어진 봉지를 절반 넘게 가리는 동료만 비킨다 (#1692 문턱)', () => {
  it('정답 길 즈시(376)는 바닥 봉지 그림을 절반 이하(41.7%)로 가려 안 비킨다', () => {
    expect(sol[0]).toEqual({ char: 'ppik', verb: 'squeak', target: 'bag' });
    const { s, share } = firstAction();
    expect(s.walkers.mukjik.x).toBe(376);
    expect(share).toBeCloseTo(5 / 12, 3);
    expect(s.stepOff.mukjik).toBeFalsy();
    settle(s);
    expect(s.walkers.mukjik.x).toBe(376);
  });

  it('문턱 양쪽: 발 377(50%, 절반 넘지 않음)은 안 비키고 378(58%)은 비킨다', () => {
    const at377 = firstAction(377);
    expect(at377.share).toBeCloseTo(0.5, 3);
    expect(at377.s.stepOff.mukjik).toBeFalsy();
    const at378 = firstAction(378);
    expect(at378.share).toBeGreaterThan(0.5);
    expect(at378.s.stepOff.mukjik?.to.x).toBeDefined();
  });
});
