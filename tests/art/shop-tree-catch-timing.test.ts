// 스테이지 5 `shop_tree` R5·R5'에서 차양 양말 미끄러짐(`sock_awning.slide`)이 끝난 다음 틱에 물통 받기(`bucket.catch*`)가 시작하는지 (#1688 리뷰).
// slide는 쿵(`mukjik.common.stomp`)에 `with`로 겹쳐 뜨고, 받기는 slide가 아니라 쿵(current)이 끝나야 시작한다.
// 지금은 slide 시작(쿵 +24틱) + slide 42틱 = 쿵 66틱이라 딱 맞는다. 즈시 `stomp` 칸 ms나 slide 칸 ms가 바뀌면
// 빈 틱(양말이 사라짐)이나 겹침(양말 두 개)이 생기므로, 매 틱 재생으로 "slide 끝 틱 + 1 = 받기 첫 틱"을 고정한다.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTERS } from '../../src/core/characters';
import { stateKey } from '../../src/core/puzzle/bfs';
import { screenHost } from '../../src/core/puzzle/check';
import { step } from '../../src/core/puzzle/step';
import type { Action, CharactersData, PuzzleState, ScreenData } from '../../src/core/puzzle/types';
import { createScene, sceneLayout, sceneTap, sceneTick, type Playing, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
import { parseSpriteMeta } from '../../src/core/sprite';
import { parsePropFxMeta } from '../../src/core/propFx';
import { planAction } from '../../scripts/playtest/plan';
import { stillBusy } from '../../src/core/testkit';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const screen = load('content', 'screens', 'shop_tree.json') as ScreenData;
const characters = load('content', 'characters.json') as CharactersData;
const data: SceneData = {
  screen,
  characters,
  art: parseSceneArt(load('public', 'scenes', 'shop_tree-objects.json')),
  sprites: Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))])),
  texts: Object.fromEntries(Object.entries(load('content', 'text', 'ja.json') as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string')),
  propFx: parsePropFxMeta(load('public', 'ui', 'prop-fx.json')),
};

/** 처음부터 그 규칙이 맞는 행동까지. `solution`에서 맞으면 그 앞부분, 아니면 BFS 최단. */
function pathTo(ruleId: string): Action[] | null {
  const host = screenHost(screen, characters);
  let s = host.initial;
  const sol = screen.solution ?? [];
  for (let i = 0; i < sol.length; i++) {
    const r = step(screen, s, sol[i]!, characters);
    if (r.ruleId === ruleId) return sol.slice(0, i + 1);
    s = r.state;
  }
  const parent = new Map<string, { from: string; a: Action } | null>([[stateKey(host.initial), null]]);
  const queue: PuzzleState[] = [host.initial];
  while (queue.length) {
    const cur = queue.shift()!;
    const k = stateKey(cur);
    if (host.isClear(cur)) continue;
    for (const a of host.actions(cur)) {
      const r = step(screen, cur, a, characters);
      if (r.source === 'invalid') continue;
      if (r.ruleId === ruleId) {
        const path: Action[] = [a];
        for (let p = parent.get(k); p; p = parent.get(p.from)) path.unshift(p.a);
        return path;
      }
      const nk = stateKey(r.state);
      if (parent.has(nk)) continue;
      parent.set(nk, { from: k, a });
      queue.push(r.state);
    }
  }
  return null;
}

const playing = (s: SceneState, target: string, name: (n: string) => boolean): boolean =>
  [s.current, ...s.overlays].some((p: Playing | null) => p?.ev.type === 'anim' && p.ev.target === target && name(p.ev.name));

/** 마지막 행동의 탭부터 매 틱, slide가 도는 틱과 받기가 도는 틱을 모은다. */
function slideAndCatch(path: Action[]): { slide: number[]; caught: number[] } {
  const s = createScene(data);
  while (stillBusy(s)) sceneTick(data, s);
  const slide: number[] = [];
  const caught: number[] = [];
  path.forEach((a, i) => {
    const last = i === path.length - 1;
    for (const t of planAction(screen, sceneLayout(data, s), a, 'mouse', {}).taps) {
      expect(sceneTap(data, s, t.at, 0, false).kind).toBe('intent');
      let n = 0;
      while (stillBusy(s)) {
        sceneTick(data, s);
        n++;
        if (!last) continue;
        if (playing(s, 'sock_awning', (x) => x === 'slide')) slide.push(n);
        if (playing(s, 'bucket', (x) => x.startsWith('catch'))) caught.push(n);
      }
    }
  });
  return { slide, caught };
}

/** show에 `sock_awning.slide` 다음 `bucket.catch*`가 있는 규칙 전부(R5 `catch`, R5' `catch_pair`). */
const RULES = screen.rules
  .filter((r) => {
    const anims = (r.show ?? []).flatMap((x) => ('anim' in x ? [`${x.anim[0]}.${x.anim[1]}`] : []));
    const i = anims.indexOf('sock_awning.slide');
    return i >= 0 && anims.slice(i + 1).some((a) => a.startsWith('bucket.catch'));
  })
  .map((r) => r.id);

describe('shop_tree 차양 양말: slide 끝 다음 틱에 물통 받기가 시작한다 (#1688)', () => {
  it('대상 규칙이 R5·R5\' 둘이다', () => {
    expect(RULES).toEqual(expect.arrayContaining(['sock_awning_stomp', 'sock_awning_stomp_clear']));
  });

  it.each(RULES)('%s: 빈 틱 0, 겹친 틱 0', (ruleId) => {
    const path = pathTo(ruleId);
    expect(path, `${ruleId}에 닿는 길이 없음`).not.toBeNull();
    const { slide, caught } = slideAndCatch(path!);
    expect(slide.length, 'slide가 안 돎').toBeGreaterThan(0);
    expect(caught.length, '받기가 안 돎').toBeGreaterThan(0);
    // slide는 끊김 없이 한 번 돈다.
    expect(slide.at(-1)! - slide[0]! + 1).toBe(slide.length);
    // slide 마지막 틱 바로 다음 틱이 받기 첫 틱이다(빈 틱도, 같이 도는 틱도 없다).
    expect(
      caught[0],
      `${ruleId}: slide ${slide[0]}~${slide.at(-1)}틱, 받기 ${caught[0]}틱 시작. 받기는 쿵(mukjik common.stomp) 끝에 시작하니 즈시 stomp ms와 slide 시작+길이를 같이 맞춰 주세요`,
    ).toBe(slide.at(-1)! + 1);
  });
});
