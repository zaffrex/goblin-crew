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
import { createScene, isBusy, runAction, sceneTick, STEP_OFF_LOW_MAX, tapContext, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
import { parseSpriteMeta, type SpriteMeta } from '../../src/core/sprite';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import type { HitBox } from '../../src/core/hit';
import { pngAlpha } from './png';

const ROOT = join(import.meta.dirname, '..', '..', 'public');
const sprites: Record<CharacterId, SpriteMeta> = { jjuk: parseSpriteMeta(jjukJson), mukjik: parseSpriteMeta(mukjikJson), ppik: parseSpriteMeta(ppikJson) };
const masks: Record<string, AlphaMask> = Object.fromEntries(CHARACTERS.map((c) => [c.id, pngAlpha(join(ROOT, 'sprites', sprites[c.id].image))]));
const IDS = CHARACTERS.map((c) => c.id);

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

  it(`빨래방 ズッシー × 자판기 쿵: 동전을 안 덮는 자리가 ${STEP_OFF_LOW_MAX}px 밖(133px)이라 안 비킨다`, () => {
    const s = ready(laundromat);
    act(laundromat, s, { char: 'mukjik', verb: 'stomp', target: 'soap_vending' });
    expect(s.walkers.mukjik.x).toBe(417);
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
});
