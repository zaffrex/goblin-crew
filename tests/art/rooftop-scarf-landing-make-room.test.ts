// 옥상 스카프가 날아와 앉는 자리 앞에 선 동료가 비킨다 (#1584, Luna (나) 둘째 줄).
// Mia 묶음 2-1 #21(`r23-b21`·`r24-mid22`): ノビー(x 202)·ズッシー(x 170)가 y 200에 서 있는데 プピ × 안테나 스카프가
// 스카프를 건조대(180,167 34×24, 아래 끝 191)로 날렸다. 아래 끝이 `HIGH_TARGET_LINE` 200 위라 엔진은 높은 대상으로 보고
// 피하지 않았고, 두 몸(y 136~200)이 스카프를 648px·168px(816px 중) 가렸다. 엔진 클릭 재생으로 같은 자리를 만들었다.
// #1742 뒤 옥상 걷기 영역 위 끝이 207이라 y 200에는 못 선다. 가장 가까운 자리 y 207(몸 y 143~207)에 세운다. 거기서도 고치기 전 가림은 648px·288px다.

import { describe, expect, it } from 'vitest';
import { join } from 'node:path';
import charactersJson from '../../content/characters.json';
import screenJson from '../../content/screens/rooftop_scarf.json';
import artJson from '../../public/scenes/rooftop_scarf-objects.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import mukjikJson from '../../public/sprites/mukjik-base.json';
import ppikJson from '../../public/sprites/ppik-base.json';
import type { AlphaMask } from '../../src/core/alpha';
import { CHARACTERS, type CharacterId } from '../../src/core/characters';
import { HIGH_TARGET_LINE } from '../../src/core/config';
import type { HitBox } from '../../src/core/hit';
import { hotspotBox } from '../../src/core/interact';
import { bodies, createScene, isBusy, runAction, sceneTick, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
import { parseSpriteMeta, type SpriteMeta } from '../../src/core/sprite';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { pngAlpha } from './png';

const ROOT = join(import.meta.dirname, '..', '..', 'public');
const sprites: Record<CharacterId, SpriteMeta> = { jjuk: parseSpriteMeta(jjukJson), mukjik: parseSpriteMeta(mukjikJson), ppik: parseSpriteMeta(ppikJson) };
const masks: Record<string, AlphaMask> = Object.fromEntries(CHARACTERS.map((c) => [c.id, pngAlpha(join(ROOT, 'sprites', sprites[c.id].image))]));
const art = parseSceneArt(artJson);
const objects = pngAlpha(join(ROOT, 'scenes', art.image));
const d: SceneData = {
  screen: screenJson as unknown as ScreenData,
  characters: charactersJson as CharactersData,
  art,
  sprites,
  alpha: { sprite: (id) => masks[id] ?? null, objects: () => objects },
};
const IDS = CHARACTERS.map((c) => c.id);
const solution = (screenJson as unknown as { solution: Action[] }).solution;
const walking = (s: SceneState): boolean => IDS.some((c) => s.walkers[c].target !== null);
const area = (a: HitBox, b: HitBox): number =>
  Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));

function act(s: SceneState, a: Action): void {
  s.ui = { active: a.char, selected: null };
  runAction(d, s, a, null);
  for (let i = 0; i < 20000 && (isBusy(s) || walking(s)); i++) sceneTick(d, s);
  expect(isBusy(s) || walking(s)).toBe(false);
}

describe('옥상 스카프가 건조대에 앉을 때 그 앞 동료가 비킨다 (#1584 Mia 2-1 #21)', () => {
  const BLOW: Action = { char: 'ppik', verb: 'squeak', target: 'scarf' };

  it('정답 길 6번(プピ × 안테나 스카프) 앞, ノビー·ズッシー를 Mia 자리 x 202·170, 걷기 영역 위 끝 y 207에 세우면 앉은 스카프를 안 가린다', () => {
    const s = createScene(d);
    for (let i = 0; i < 5000 && isBusy(s); i++) sceneTick(d, s);
    const k = solution.findIndex((a) => a.char === BLOW.char && a.verb === BLOW.verb && a.target === BLOW.target);
    expect(k).toBeGreaterThan(0);
    for (const a of solution.slice(0, k)) act(s, a);
    for (const [c, x] of [['jjuk', 202], ['mukjik', 170]] as const) {
      s.walkers[c].x = x;
      s.walkers[c].y = 207; // Mia는 y 200이었다. #1742 뒤 위 끝 207
    }
    act(s, BLOW);
    const scarf = hotspotBox(d.screen, s.puzzle, 'scarf', s.placed)!;
    expect([scarf.left, scarf.top, scarf.width, scarf.height]).toEqual([180, 167, 34, 24]); // 건조대
    expect(scarf.top + scarf.height).toBeLessThanOrEqual(HIGH_TARGET_LINE); // 엔진 기준으로는 높은 대상
    const b = bodies(d, s);
    for (const c of IDS) expect(area(b[c], scarf), c).toBe(0); // 전(y 207): jjuk 648 · mukjik 288
    // 비킨 거리는 짧게: 재 보니 ノビー 202 → 263(61px), ズッシー 170 → 156(14px)
    expect(s.walkers.jjuk.y).toBe(207);
    expect(Math.abs(s.walkers.jjuk.x - 202)).toBeLessThanOrEqual(96);
    expect(Math.abs(s.walkers.mukjik.x - 170)).toBeLessThanOrEqual(96);
  });
});
