// 바닥 걷기 비켜 서기는 바닥에 있는 집는 물건(`do.pick` 대상)도 폭의 반 넘게 안 덮는다(#1521 묶음 1-2 Luna).
// Mia 1-2 실행 21: ズッシー로 쓰레기통 앞 바닥(핫스팟 아님)을 누르자 장화가 부스러기 더미(`crumbs`)를 덮어 노란 줄 1~2줄만 남았다.
// 부스러기는 놓인 물건이 아니라 핫스팟이라 `standAside`(#1283) 검사 밖이었다.
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import fountainJson from '../../content/screens/park_fountain.json';
import { characterDef, characterHitBox, type CharacterId } from './characters';
import { walkAreaOf } from './config';
import type { HitBox } from './hit';
import { hotspotBox } from './interact';
import type { CharactersData, ScreenData } from './puzzle/types';
import { createScene, isBusy, sceneTick, standAside, STAND_ASIDE_CHAIN_MAX, takeWalkStart, type SceneData, type SceneState } from './scene';

const screen = fountainJson as unknown as ScreenData;
const data: SceneData = { screen, characters: charactersJson as CharactersData };
const area = walkAreaOf(screen);

/** 봉지가 바닥에서 터져 부스러기가 바닥에 있는 판(3번 뒤). 동료 둘은 부스러기에서 먼 곳에 세운다. */
function burst(): SceneState {
  const s = createScene(data);
  for (let i = 0; i < 5000 && isBusy(s); i++) sceneTick(data, s);
  takeWalkStart(s);
  s.puzzle = { ...s.puzzle, flags: { ...s.puzzle.flags, 'bag.down': true, 'bag.burst': true } };
  return s;
}

function place(s: SceneState, id: CharacterId, x: number, y: number): void {
  Object.assign(s.walkers[id], { x, y, target: null, walkTicks: 0 });
}

function cover(body: HitBox, b: HitBox): number {
  if (body.top >= b.top + b.height || b.top >= body.top + body.height) return 0;
  return Math.max(0, Math.min(body.left + body.width, b.left + b.width) - Math.max(body.left, b.left));
}

function bodyAt(s: SceneState, id: CharacterId, x: number, y: number): HitBox {
  const w = s.walkers[id];
  return characterHitBox(characterDef(id), x, y, x > w.x ? 1 : x < w.x ? -1 : w.facing);
}

describe('바닥 걷기는 바닥 집는 물건을 반 넘게 안 덮는다 (#1521)', () => {
  // 재 본 값(main 77a1440 데이터): 3명 × 위/아래 끝 × x 330~460 2px = 396회 중 반 넘게 덮음 98 → 0회, 가장 크게 비킴 19px.
  it('부스러기 더미 근처 바닥 어디를 눌러도 세 사람 다 더미 상자 폭의 반까지만 덮고, 48px 안에 선다', () => {
    const crumbsOf = (s: SceneState): HitBox => hotspotBox(screen, s.puzzle, 'crumbs', s.placed)!;
    let before = 0;
    let after = 0;
    let maxShift = 0;
    for (const id of ['jjuk', 'mukjik', 'ppik'] as const) {
      for (const y of [area.top, area.bottom]) {
        for (let x = 330; x <= 460; x += 2) {
          const s = burst();
          const crumbs = crumbsOf(s);
          // 동료는 왼쪽 멀리, 고르는 사람은 화면 가운데에서 걸어온다.
          const others = (['jjuk', 'mukjik', 'ppik'] as const).filter((c) => c !== id);
          place(s, others[0]!, 60, 230);
          place(s, others[1]!, 140, 230);
          place(s, id, 240, 230);
          const to = { x, y };
          if (cover(bodyAt(s, id, to.x, to.y), crumbs) * 2 > crumbs.width) before++;
          const p = standAside(data, s, id, to);
          if (cover(bodyAt(s, id, p.x, p.y), crumbs) * 2 > crumbs.width) after++;
          maxShift = Math.max(maxShift, Math.abs(p.x - to.x));
          expect(p.y).toBe(to.y);
        }
      }
    }
    expect(before).toBeGreaterThan(0);
    expect(after).toBe(0);
    expect(maxShift).toBeLessThanOrEqual(STAND_ASIDE_CHAIN_MAX);
  });

  it('부스러기가 없는 판(봉지 안 터짐)에서는 같은 자리를 눌러도 그대로 선다', () => {
    const s = createScene(data);
    for (let i = 0; i < 5000 && isBusy(s); i++) sceneTick(data, s);
    takeWalkStart(s);
    place(s, 'jjuk', 60, 230);
    place(s, 'ppik', 140, 230);
    place(s, 'mukjik', 240, 230);
    const to = { x: 394, y: area.top };
    expect(standAside(data, s, 'mukjik', to)).toEqual(to);
  });
});
