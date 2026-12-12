import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { hotspotNameId } from '../../src/core/interact';
import { stateKey } from '../../src/core/puzzle/bfs';
import { screenHost } from '../../src/core/puzzle/check';
import { hotspotPresent, type CharactersData, type PuzzleState, type ScreenData } from '../../src/core/puzzle/types';
import { DEFAULT_SCREEN, SCREEN_TEXT, screenTextKey } from '../../src/core/screenPick';

// #380: 화면마다 바뀌는 공용 글(목표 줄·시작 카드). 화면 1이 아닌 화면에 자기 글이 없으면 화면 1 목표(店のカギ)가 그대로 뜬다.
// 화면 목록은 main.ts가 번들에 넣는 content/screens/*.json과 같다(order.json이 생기면 화면이 아니라 뺀다).
const dir = (rel: string): string => fileURLToPath(new URL(rel, import.meta.url));
const texts = JSON.parse(readFileSync(dir('../../content/text/ja.json'), 'utf8')) as Record<string, string>;
const screens = readdirSync(dir('../../content/screens'))
  .filter((f) => f.endsWith('.json') && f !== 'order.json')
  .map((f) => f.replace(/\.json$/, ''));

describe('화면별 목표 줄·카드 글 (#380)', () => {
  it('화면 1이 아닌 화면은 SCREEN_TEXT 키를 전부 자기 글로 가진다', () => {
    expect(screens).toContain(DEFAULT_SCREEN);
    expect(screens).toContain('park_fountain');
    const missing = screens
      .filter((s) => s !== DEFAULT_SCREEN)
      .flatMap((s) => Object.keys(SCREEN_TEXT).filter((id) => screenTextKey(texts, s, id) === id).map((id) => `${s} ${id}`));
    expect(missing).toEqual([]);
  });
});

// #1499 Luna: 화면 2 `crumbs_rim`은 이름 글(`<화면>.name.<id>`)도 변형 `name`도 없어서 라벨에 글 키가 그대로 떴다.
// `validate.ts` `ref-text`는 변형 `name`의 글만 본다. 핫스팟 기본 이름은 변형이 이름을 덮는 상태에서는 없어도 되니
// 정적으로는 못 가른다. 그래서 BFS로 닿는 모든 상태에서, 있는(`present`) 핫스팟과 쭉이가 든 물건의 라벨 이름 키(`hotspotNameId`)가 글에 있는지 본다.
const characters = JSON.parse(readFileSync(dir('../../content/characters.json'), 'utf8')) as CharactersData;

function reachable(screen: ScreenData): PuzzleState[] {
  const host = screenHost(screen, characters);
  const seen = new Set([stateKey(host.initial)]);
  const queue = [host.initial];
  for (let i = 0; i < queue.length; i++) {
    const s = queue[i]!;
    if (host.isClear(s)) continue;
    for (const a of host.actions(s)) {
      const next = host.step(s, a).state;
      const k = stateKey(next);
      if (!seen.has(k)) {
        seen.add(k);
        queue.push(next);
      }
    }
  }
  return queue;
}

describe('핫스팟 라벨 이름 글 (#1499)', () => {
  it.each(screens)('%s: 닿는 모든 상태에서 보이는 핫스팟·든 물건 이름 글이 있다', (id) => {
    const screen = JSON.parse(readFileSync(dir(`../../content/screens/${id}.json`), 'utf8')) as ScreenData;
    const missing = new Set<string>();
    let checked = 0;
    for (const s of reachable(screen)) {
      for (const h of Object.keys(screen.hotspots)) {
        if (!hotspotPresent(screen, s.flags, h) && s.hands !== h) continue;
        const key = `${id}.name.${hotspotNameId(screen, s, h)}`;
        if (!Object.hasOwn(texts, key)) missing.add(`${h} → ${key}`);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
    expect([...missing]).toEqual([]);
  });
});
