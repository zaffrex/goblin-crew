// 낮은 대상 뒤 비켜 서기 (#1093 ⓔ, `ui-interaction.md` 5-1-1절 개정).
// Mia 2-3 #39-41: ズッシー × 건조기를 눌렀는데 그 앞에 선 ノビー(동전을 막 집음)로 전환됐다. 비켜 서기(#862)는 높은 대상 뒤에만 걸려서 못 막았다.
// 판정은 엔진처럼 시트 알파를 넘겨 `tapContext` → `resolveTap`으로 한다.

import { describe, expect, it } from 'vitest';
import { join } from 'node:path';
import charactersJson from '../../content/characters.json';
import nestJson from '../../content/screens/magpie_nest.json';
import nestArtJson from '../../public/scenes/magpie_nest-objects.json';
import laundromatJson from '../../content/screens/laundromat.json';
import laundromatArtJson from '../../public/scenes/laundromat-objects.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import mukjikJson from '../../public/sprites/mukjik-base.json';
import ppikJson from '../../public/sprites/ppik-base.json';
import type { AlphaMask } from '../../src/core/alpha';
import { CHARACTERS, type CharacterId } from '../../src/core/characters';
import { hotspotBox, resolveTap } from '../../src/core/interact';
import { bodies, createScene, isBusy, runAction, sceneTick, STEP_OFF_LOW_MAX, tapContext, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
import { parseSpriteMeta, type SpriteMeta } from '../../src/core/sprite';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import type { HitBox } from '../../src/core/hit';
import { pngAlpha } from './png';

const ROOT = join(import.meta.dirname, '..', '..', 'public');
const sprites: Record<CharacterId, SpriteMeta> = { jjuk: parseSpriteMeta(jjukJson), mukjik: parseSpriteMeta(mukjikJson), ppik: parseSpriteMeta(ppikJson) };
const masks: Record<string, AlphaMask> = Object.fromEntries(CHARACTERS.map((c) => [c.id, pngAlpha(join(ROOT, 'sprites', sprites[c.id].image))]));
const IDS = CHARACTERS.map((c) => c.id);
const boxesOverlap = (a: HitBox, b: HitBox): boolean =>
  a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

function screenData(screen: unknown, artJson: unknown): SceneData {
  const art = parseSceneArt(artJson);
  const objects = pngAlpha(join(ROOT, 'scenes', art.image));
  return { screen: screen as ScreenData, characters: charactersJson as CharactersData, art, sprites, alpha: { sprite: (id) => masks[id] ?? null, objects: () => objects } };
}
const laundromat = screenData(laundromatJson, laundromatArtJson);
const nest = screenData(nestJson, nestArtJson);

const walking = (s: SceneState): boolean => IDS.some((c) => s.walkers[c].target !== null);
function ready(d: SceneData): SceneState {
  const s = createScene(d);
  for (let i = 0; i < 5000 && isBusy(s); i++) sceneTick(d, s);
  return s;
}
/** 행동 하나를 하고 연출·엔진 걷기(비켜 서기 포함)가 다 끝날 때까지 돌린다. */
function act(d: SceneData, s: SceneState, a: Action): void {
  s.ui = { active: a.char, selected: null };
  runAction(d, s, a, null);
  for (let i = 0; i < 5000 && (isBusy(s) || walking(s)); i++) sceneTick(d, s);
  expect(isBusy(s) || walking(s)).toBe(false);
}
/** 상자 픽셀 중 `active`로 눌렀을 때 동료 전환이 되는 수. */
function eatenPx(d: SceneData, s: SceneState, box: HitBox, active: CharacterId): number {
  const ctx = tapContext(d, s);
  let n = 0;
  for (let x = box.left; x < box.left + box.width; x++) {
    for (let y = box.top; y < box.top + box.height; y++) if (resolveTap(ctx, { active, selected: null }, { x, y }, 0).kind === 'switch') n++;
  }
  return n;
}

describe('낮은 대상 뒤 비켜 서기 (#1093 ⓔ)', () => {
  it('빨래방 쭉이 × 동전(왼쪽에서 옴): 집은 뒤 건조기를 덮지 않는 자리로 비킨다 (Mia 2-3 #39-41)', () => {
    const s = ready(laundromat);
    act(laundromat, s, { char: 'mukjik', verb: 'stomp', target: 'soap_vending' });
    const dryer = hotspotBox(laundromat.screen, s.puzzle, 'dryer_3')!;
    s.ui = { active: 'jjuk', selected: null };
    runAction(laundromat, s, { char: 'jjuk', verb: 'stretch', target: 'coin' }, null);
    // 대사 없는 행동이라 집는 연출 동안은 설 곳(x 369)에 있다. 대기열이 비면 걷는다.
    let standX: number | null = null;
    for (let i = 0; i < 5000 && isBusy(s); i++) {
      sceneTick(laundromat, s);
      if (isBusy(s) && s.current?.ev.type === 'anim') standX = s.walkers.jjuk.x;
    }
    expect(standX).toBe(369);
    expect(s.walkers.jjuk.target).not.toBeNull();
    for (let i = 0; i < 5000 && walking(s); i++) sceneTick(laundromat, s);
    expect(s.walkers.jjuk.x).toBe(293);
    expect(369 - 293).toBeLessThanOrEqual(STEP_OFF_LOW_MAX);
    expect(s.walkers.jjuk.facing).toBe(1); // 처음 대상(동전 자리) 쪽
    for (const c of ['mukjik', 'ppik'] as const) expect(eatenPx(laundromat, s, dryer, c), c).toBe(0);
  });

  // 전: 기본 자리 417에서 쿵하면 바닥 100엔을 덮었는데, 안 덮는 자리가 ${STEP_OFF_LOW_MAX}px 밖(133px)이라 안 비켰다.
  // #1574 Luna: 쿵 자리를 standX 430으로 옮겨 처음부터 동전을 안 덮는다(seams.ts 몸 가림 표 173틱 0% → 줄 없음).
  it('빨래방 ズッシー × 자판기 쿵: standX 430에 서서 바닥 100엔을 안 덮고, 비키지도 않는다', () => {
    const s = ready(laundromat);
    act(laundromat, s, { char: 'mukjik', verb: 'stomp', target: 'soap_vending' });
    expect(s.walkers.mukjik.x).toBe(430);
    // 클릭 상자(386,229 24×24)가 아니라 바닥에 멈춘 동전 그림 칸(spill_coin 마지막 칸)과 맞댄다
    expect(boxesOverlap(bodies(laundromat, s).mukjik, lastCell('soap_vending.spill_coin'))).toBe(false);
  });

  it('튜토리얼 쭉이 × 왼쪽 시소 끝: 오른쪽 시소 끝 가운데가 더는 전환으로 안 먹힌다 (전: 56%·가운데 전환)', () => {
    const s = ready(nest);
    act(nest, s, { char: 'jjuk', verb: 'stretch', target: 'seesaw_left' });
    const b = nest.screen.spots.seesaw_right!.box!;
    const box = { left: b[0], top: b[1], width: b[2], height: b[3] };
    for (const c of ['mukjik', 'ppik'] as const) expect(eatenPx(nest, s, box, c), c).toBe(0);
  });
  it('빨래방 ズッシー × 까치(높은 대상): 설 곳 x 86이 틈(물건 사슬 대상, hintAbility 없음)을 덮어서 비킨다', () => {
    const s = ready(laundromat);
    const gap = hotspotBox(laundromat.screen, s.puzzle, 'gap')!;
    expect(laundromat.screen.hotspots.gap!.hintAbility).toBeUndefined();
    act(laundromat, s, { char: 'mukjik', verb: 'stomp', target: 'magpie' });
    expect(s.walkers.mukjik.x).not.toBe(86);
    for (const c of ['jjuk', 'ppik'] as const) expect(eatenPx(laundromat, s, gap, c), c).toBe(0);
  });

  /** 시트 anim 마지막 칸 그림 상자(화면 좌표). */
  const lastCell = (key: string): HitBox => {
    const a = laundromat.art!.anims[key]!;
    const f = laundromat.art!.frames[a.frames[a.frames.length - 1]!]!;
    return { left: f.at[0], top: f.at[1], width: f.src[2], height: f.src[3] };
  };
  const solution = (laundromatJson as unknown as { solution: Action[] }).solution;
  const WAKE_MAGPIE: Action = { char: 'ppik', verb: 'squeak', target: 'magpie' };
  const VEND_STOMP: Action = { char: 'mukjik', verb: 'stomp', target: 'soap_vending' };

  it('빨래방 v3 R2: 떨어진 세모 옷걸이(행동 뒤 바닥 상자)를 ズッシー가 깔고 서지 않는다, 가까운 쪽으로 96px 안 (#1181 Luna 실측 ①)', () => {
    const s = ready(laundromat);
    for (const a of solution.slice(0, 2)) act(laundromat, s, a);
    const fromX = s.walkers.mukjik.x;
    act(laundromat, s, solution[2]!);
    const hanger = hotspotBox(laundromat.screen, s.puzzle, 'hanger')!;
    expect(hanger.top + hanger.height).toBeGreaterThan(200); // 바닥으로 내려왔다
    const body = bodies(laundromat, s).mukjik;
    expect(boxesOverlap(body, hanger)).toBe(false);
    expect(s.walkers.mukjik.x).toBe(180.5); // 온 쪽(오른쪽)은 동료 둘 너머 355.5(126px)
    expect(Math.abs(s.walkers.mukjik.x - 229.5)).toBeLessThanOrEqual(STEP_OFF_LOW_MAX);
    expect(s.walkers.mukjik.facing).toBe(1); // 옷걸이 쪽
    expect(fromX).toBe(430); // R5 쿵 자리(standX, #1574)
  });

  // Mia 6-1 #5(실행 7): ズッシー × 세로 덕트(높은 대상) 쿵으로 옷걸이가 떨어진 뒤, 비켜 서기가 "온 쪽 끝까지"(#862)를 따라
  // 동료 둘과 옷걸이 너머 1번 세탁기 앞까지 186px를 걸었다. Mia는 "덕트 옆이 아니라 스위치 밑에 서서 ドスン"으로 읽었다.
  // 행동이 바닥에 낮은 그림(`hold` 물건 anim 마지막 칸, 여기선 `hanger.drop`)을 만들었으면 대상이 내려온 R2처럼 가까운 곳 96px 안이다.
  it.each([
    ['처음 판(왼쪽에서 옴)', [WAKE_MAGPIE], 416],
    ['100엔 뒤(자판기에서 옴)', [VEND_STOMP, WAKE_MAGPIE], 367],
  ] as const)(`빨래방 v3 덕트 쿵 R2, %s: 비켜 서도 설 곳에서 ${STEP_OFF_LOW_MAX}px 안 (Mia 6-1 #5)`, (_label, pre, endX) => {
    const s = ready(laundromat);
    for (const a of pre) act(laundromat, s, a);
    const duct: Action = { char: 'mukjik', verb: 'stomp', target: 'duct' };
    s.ui = { active: 'mukjik', selected: null };
    runAction(laundromat, s, duct, null);
    const standX = 367; // 덕트 상자 가운데(높은 대상 설 곳)
    let far = 0;
    for (let i = 0; i < 5000 && (isBusy(s) || walking(s)); i++) {
      sceneTick(laundromat, s);
      if (s.puzzle.flags['hanger.down']) far = Math.max(far, Math.abs(s.walkers.mukjik.x - standX));
    }
    expect(s.puzzle.flags['hanger.down']).toBe(true);
    expect(far, '쿵 뒤 설 곳에서 가장 멀리 간 거리').toBeLessThanOrEqual(STEP_OFF_LOW_MAX);
    expect(s.walkers.mukjik.x).toBe(endX);
  });

  it('빨래방 v3 R4: 기댄 옷걸이(`gap.lean`)·열쇠 채는 까치(`magpie.snatch`) 칸이 떠 있는 동안 아무 몸도 그 상자와 안 겹친다 (#1181 Luna 실측 ②)', () => {
    const s = ready(laundromat);
    for (const a of solution.slice(0, 5)) act(laundromat, s, a);
    const r4 = solution[5]!;
    expect(r4).toMatchObject({ char: 'jjuk', verb: 'item', target: 'gap' });
    const keep = [lastCell('gap.lean'), lastCell('magpie.snatch')];
    s.ui = { active: r4.char, selected: null };
    runAction(laundromat, s, r4, null);
    let seen = 0;
    for (let i = 0; i < 5000 && (isBusy(s) || walking(s)); i++) {
      sceneTick(laundromat, s);
      const ev = s.current?.ev;
      const leaning = ev?.type === 'say' || (ev?.type === 'anim' && ['lean_glint', 'peek', 'snatch'].includes(ev.name));
      if (!leaning) continue;
      seen++;
      const b = bodies(laundromat, s);
      for (const c of IDS) for (const k of keep) expect(boxesOverlap(b[c], k), `${c} tick ${s.tick}`).toBe(false);
    }
    expect(seen).toBeGreaterThan(60);
    // 끝난 뒤: ズッシー는 자리 비켜 주기로 옷걸이 오른쪽, ノビー는 끌어온 자리 그대로.
    expect(s.walkers.mukjik.x).toBeGreaterThan(keep[1]!.left + keep[1]!.width);
    expect(s.walkers.mukjik.x).toBe(235);
    expect(s.walkers.jjuk.x).toBe(137);
  });
});
