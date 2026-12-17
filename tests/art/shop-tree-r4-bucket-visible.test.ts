// 스테이지 5 `shop_tree` R4(즈시 × 묶인 물통)에서 착지한 물통이 사람 몸에 가리지 않는지 (#1692, Luna #1691).
// 예전에는 즈시가 물통 밑(발 x 294)에 서서 쿵 하고, 착지(+120틱)부터 대기열이 빌 때 비켜 서기까지 약 1.9초 물통(286~301)을 덮었다.
// 고침: `bucket.tied` 변형 `standX.stomp` 262(R5와 같은 자리) + `makeRoom`이 바닥으로 내려온 높은 대상 위에 선 동료(R3 뒤 ノビー 294)를 비킨다.
// `bucket.fall`이 시작된 틱부터 대기열이 빌 때까지 매 틱, 세 사람 몸 상자가 착지한 물통 그림 상자와 겹치는 틱 수를 센다.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTERS } from '../../src/core/characters';
import type { HitBox } from '../../src/core/hit';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { bodies, createScene, runAction, sceneTick, takeWalkStart, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
import { parseSpriteMeta } from '../../src/core/sprite';
import { stillBusy } from '../../src/core/testkit';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const screen = load('content', 'screens', 'shop_tree.json') as ScreenData;
const data: SceneData = {
  screen,
  characters: load('content', 'characters.json') as CharactersData,
  art: parseSceneArt(load('public', 'scenes', 'shop_tree-objects.json')),
  sprites: Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))])),
};
/** 착지한 물통 N6' 그림 상자(핫스팟 `bucket` note: 286,220 16×13). */
const BUCKET_DOWN = { left: 286, top: 220, width: 16, height: 13 };

const boxesOverlap = (a: HitBox, b: HitBox): boolean =>
  a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

function settle(s: SceneState): void {
  for (let i = 0; i < 20000 && (stillBusy(s) || Object.values(s.walkers).some((w) => w.target)); i++) sceneTick(data, s);
}
const bucketFalling = (s: SceneState): boolean =>
  [s.current, ...s.overlays].some((p) => p?.art?.object === 'bucket' && p.ev.type === 'anim' && p.ev.name === 'fall');

describe('shop_tree R4: 착지한 물통을 몸이 안 가린다 (#1692)', () => {
  it('bucket.fall 시작부터 대기열이 빌 때까지 몸 상자와 물통이 겹치는 틱 0', () => {
    const sol = screen.solution!;
    const r4 = sol[3]!;
    expect(r4).toEqual({ char: 'mukjik', verb: 'stomp', target: 'bucket' });
    const s = createScene(data);
    settle(s);
    takeWalkStart(s);
    for (const a of sol.slice(0, 3)) {
      runAction(data, s, a, null);
      settle(s);
    }
    expect(s.walkers.jjuk.x).toBe(294); // R3 뒤 물통 밑
    runAction(data, s, r4, null);
    let fell = false;
    let watched = 0;
    const covered: string[] = [];
    for (let t = 0; t < 20000 && (stillBusy(s) || Object.values(s.walkers).some((w) => w.target)); t++) {
      sceneTick(data, s);
      fell ||= bucketFalling(s);
      if (!fell) continue;
      watched++;
      for (const [id, b] of Object.entries(bodies(data, s))) if (boxesOverlap(b, BUCKET_DOWN)) covered.push(`${t}:${id}`);
    }
    expect(fell, 'bucket.fall을 못 봄').toBe(true);
    expect(watched).toBeGreaterThan(60);
    expect(covered).toEqual([]);
    expect(s.walkers.mukjik.x).toBe(262);
  });
});
