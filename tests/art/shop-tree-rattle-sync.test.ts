// 스테이지 5 `shop_tree` 우체통 떨림(`mailbox.rattle`)과 `with`로 같이 뜨는 물건 anim이 같은 틱에 같은 칸을 보이는지 (#1701 리뷰).
// R1 `plug.pop` 떨림 칸은 우체통 앞면 토막 줄을 같이 그리고(#1701), R6 `sock_floor.pop`·`plug.slot_sock_rattle`은 투입구 양말을
// 우체통과 같은 2px로 흔든다. 줄·양말은 우체통과 다른 물건 칸이라, 시작 틱이나 칸 ms가 하나라도 어긋나면 그 칸 동안
// 줄·양말이 우체통에서 4px 떨어져 떠 보인다. 픽셀 자리는 `shop_tree-mailbox-preview.mjs`가 보고, 여기서는 시간만 고정한다.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTERS } from '../../src/core/characters';
import { stateKey } from '../../src/core/puzzle/bfs';
import { screenHost } from '../../src/core/puzzle/check';
import { step } from '../../src/core/puzzle/step';
import type { Action, CharactersData, PuzzleState, ScreenData } from '../../src/core/puzzle/types';
import { createScene, sceneLayout, sceneTap, sceneTick, type Playing, type SceneData } from '../../src/core/scene';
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

const sheet = data.art!;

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

/** show에 `mailbox.rattle`과 `with` 물건 anim이 같이 있는 규칙 → 짝 anim 키들. */
const PAIRS: [string, string[]][] = screen.rules.flatMap((r) => {
  const anims = (r.show ?? []).flatMap((x) => ('anim' in x ? [{ key: `${x.anim[0]}.${x.anim[1]}`, with: !!x.with }] : []));
  const i = anims.findIndex((a) => a.key === 'mailbox.rattle');
  if (i < 0) return [];
  const mates: string[] = [];
  for (const a of anims.slice(i + 1)) {
    if (!a.with) break;
    mates.push(a.key);
  }
  return mates.length ? [[r.id, mates] as [string, string[]]] : [];
});

const RATTLE = 'mailbox.rattle';
const rattleMs = (): number[] => sheet.anims[RATTLE]!.ms;

/** 마지막 행동의 탭부터 매 틱, 키마다 도는 anim의 `t`(시작 뒤 틱)를 모은다. 안 돌면 null. */
function trace(path: Action[], keys: string[]): Map<string, (number | null)[]> {
  const s = createScene(data);
  while (stillBusy(s)) sceneTick(data, s);
  const out = new Map(keys.map((k) => [k, [] as (number | null)[]]));
  path.forEach((a, i) => {
    const last = i === path.length - 1;
    for (const t of planAction(screen, sceneLayout(data, s), a, 'mouse', {}).taps) {
      expect(sceneTap(data, s, t.at, 0, false).kind).toBe('intent');
      while (stillBusy(s)) {
        sceneTick(data, s);
        if (!last) continue;
        for (const k of keys) {
          const p = [s.current, ...s.overlays].find(
            (q: Playing | null) => q?.ev.type === 'anim' && `${q.ev.target}.${q.ev.name}` === k,
          );
          out.get(k)!.push(p ? p.t : null);
        }
      }
    }
  });
  return out;
}

describe('shop_tree 우체통 떨림: with 짝 anim이 같은 틱·같은 칸 ms로 같이 떤다 (#1701)', () => {
  it('대상 규칙이 R1(플러그)·R6(양말) 둘이다', () => {
    expect(Object.fromEntries(PAIRS)).toEqual({
      mailbox_squeak_plug: ['plug.pop'],
      mailbox_squeak_sock: ['sock_floor.pop', 'plug.slot_sock_rattle'],
    });
  });

  it.each(PAIRS.flatMap(([, mates]) => mates))('%s: 떨림 칸 ms가 mailbox.rattle과 같다', (key) => {
    const ms = sheet.anims[key]!.ms;
    expect(ms.length, `${key} 칸이 떨림 칸 수보다 적음`).toBeGreaterThanOrEqual(rattleMs().length);
    expect(
      ms.slice(0, rattleMs().length),
      `${key} 앞 ${rattleMs().length}칸 ms를 mailbox.rattle ${JSON.stringify(rattleMs())}과 같이 바꿔 주세요(줄·양말이 우체통에서 떨어져 보임)`,
    ).toEqual(rattleMs());
  });

  it.each(PAIRS)('%s: 떨림이 도는 매 틱 짝 anim이 같은 t로 돈다', (ruleId, mates) => {
    const path = pathTo(ruleId);
    expect(path, `${ruleId}에 닿는 길이 없음`).not.toBeNull();
    const tr = trace(path!, [RATTLE, ...mates]);
    const rattle = tr.get(RATTLE)!;
    const ticks = rattle.flatMap((t, i) => (t === null ? [] : [i]));
    expect(ticks.length, '떨림이 안 돎').toBeGreaterThan(0);
    for (const k of mates) {
      const off = ticks.filter((i) => tr.get(k)![i] !== rattle[i]);
      expect(
        off.map((i) => `틱 ${i}: rattle t=${rattle[i]} ${k} t=${tr.get(k)![i]}`),
        `${ruleId}: ${k}가 떨림과 다른 틱에 돎`,
      ).toEqual([]);
    }
  });
});
