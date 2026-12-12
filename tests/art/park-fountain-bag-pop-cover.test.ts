// 공원 분수 v2 ★ `bag_pop`(ズッシー 쿵 × 바닥 봉지): 터지는 동안 봉지 N3 자리를 덮는 캐릭터 픽셀이 0이다(#802, Luna #1499 B' 반전 그림).
// 전에는 ズッシー 설 곳(x 363)에 서 있던 ノビー(336)가 자리 비켜 주기(`makeRoom`)로 x 462까지 봉지 앞을 건너가다
// 쿵 신호 틱(봉지 `pop` 시작)에 머리로 터지는 칸을 다 가렸다. 이제 가는 길이 행동 대상을 안 지나는 곳(96px 안)을 먼저 찾아 x 326에 선다.
// 터진 뒤 매 틱 봉지·부스러기 그림이 하나 이상이다. `bag.pop`(400ms)이 `common.stomp`보다 먼저 끝나고 `crumbs`는 stomp 끝에 보여서,
// `hold: true`가 없으면 약 200ms 부스러기가 0개로 깜빡였다(Luna #1499 `22c9bc2`).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTERS, type CharacterId } from '../../src/core/characters';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { charFacing, charPose, createScene, sceneArtView, sceneLayout, sceneTap, sceneTick, type SceneData, type SceneState } from '../../src/core/scene';
import { objectOf, parseSceneArt, sceneDraws } from '../../src/core/sceneArt';
import { parseSpriteMeta, spriteFrame, spriteOpaqueAt, type SpriteMeta } from '../../src/core/sprite';
import { parsePropFxMeta } from '../../src/core/propFx';
import type { AlphaMask } from '../../src/core/alpha';
import { planAction } from '../../scripts/playtest/plan';
import { stillBusy } from '../../src/core/testkit';
import { pngAlpha } from './png';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const sprites = Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))])) as Record<CharacterId, SpriteMeta>;
const masks = Object.fromEntries(CHARACTERS.map((c) => [c.id, pngAlpha(join(ROOT, 'public', 'sprites', sprites[c.id].image))])) as Record<CharacterId, AlphaMask>;
const data: SceneData = {
  screen: load('content', 'screens', 'park_fountain.json') as ScreenData,
  characters: load('content', 'characters.json') as CharactersData,
  art: parseSceneArt(load('public', 'scenes', 'park_fountain-objects.json')),
  sprites,
  texts: Object.fromEntries(Object.entries(load('content', 'text', 'ja.json') as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string')),
  propFx: parsePropFxMeta(load('public', 'ui', 'prop-fx.json')),
};
/** 바닥 봉지 N3 그림 상자(설계 #1437, 핫스팟 `bag` note). */
const N3 = { left: 388, top: 188, width: 12, height: 14 };

function tap(s: SceneState, a: Action, each?: () => void): void {
  for (const t of planAction(data.screen, sceneLayout(data, s), a, 'mouse', {}).taps) {
    expect(sceneTap(data, s, t.at, 0, false).kind).toBe('intent');
    while (stillBusy(s)) {
      sceneTick(data, s);
      each?.();
    }
  }
}

function coverOf(s: SceneState, id: CharacterId): number {
  const meta = sprites[id];
  const frame = spriteFrame(meta, charPose(data, s, id));
  if (frame === null || frame === undefined) return 0;
  const w = s.walkers[id];
  let n = 0;
  for (let y = N3.top; y < N3.top + N3.height; y++) {
    for (let x = N3.left; x < N3.left + N3.width; x++) if (spriteOpaqueAt(meta, masks[id], frame, w.x, w.y, charFacing(data, s, id), x, y)) n++;
  }
  return n;
}

describe('park_fountain v2 ★ 봉지 터짐 가림 (#802)', () => {
  const sol = data.screen.solution ?? [];
  const has = sol[1]?.verb === 'stomp' && sol[1]?.target === 'bag';
  it.runIf(has)('봉지 pop이 도는 매 틱, 봉지 N3 자리를 덮는 캐릭터 픽셀이 0이다', () => {
    const s = createScene(data);
    while (stillBusy(s)) sceneTick(data, s);
    tap(s, sol[0]!);
    expect(s.puzzle.flags['bag.down']).toBe(true);
    const bad: string[] = [];
    let n = 0, popTicks = 0;
    tap(s, sol[1]!, () => {
      n++;
      if (!s.overlays.some((o) => o.ev.type === 'anim' && o.ev.target === 'bag') && !(s.current?.ev.type === 'anim' && s.current.ev.target === 'bag')) return;
      popTicks++;
      for (const c of CHARACTERS) {
        const k = coverOf(s, c.id);
        if (k > 0) bad.push(`틱 ${n} ${c.id} x ${s.walkers[c.id].x}: ${k}px`);
      }
    });
    expect(popTicks).toBeGreaterThan(0);
    expect(bad).toEqual([]);
    // 비켜 선 ノビー는 봉지 왼쪽, 걸은 거리 96px 안.
    expect(s.walkers.jjuk.x).toBeLessThan(N3.left);
    expect(Math.abs(s.walkers.jjuk.x - 336)).toBeLessThanOrEqual(96);
  });

  it.runIf(has)('봉지가 터진 뒤 매 틱 봉지·부스러기 그림이 하나 이상이다(깜빡임 없음)', () => {
    const s = createScene(data);
    while (stillBusy(s)) sceneTick(data, s);
    tap(s, sol[0]!);
    const pic = new Set<number>([...data.art.anims['bag.pop']!.frames, objectOf(data.art, 'crumbs')!.default.frame as number]);
    const bad: string[] = [];
    let n = 0, popAt = -1;
    const count = (): number => {
      const d = sceneDraws(data.art, sceneArtView(data, s));
      return [...d.back.filter((f): f is number => typeof f === 'number'), ...d.front, ...d.overlays.map((o) => o.frame)].filter((f) => pic.has(f)).length;
    };
    tap(s, sol[1]!, () => {
      n++;
      if (popAt < 0 && s.overlays.some((o) => o.ev.type === 'anim' && o.ev.target === 'bag')) popAt = n;
      if (popAt >= 0 && count() < 1) bad.push(`틱 ${n}`);
    });
    expect(popAt).toBeGreaterThan(0);
    expect(count()).toBeGreaterThanOrEqual(1);
    expect(bad).toEqual([]);
  });
});
