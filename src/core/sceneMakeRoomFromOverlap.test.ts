// 자리 비켜 주기(makeRoom) 길 갈래, 지금 몸이 이미 보여 줄 그림과 겹친 경우(#802 묶음 2 Luna 사진, T3 바닥 봉지).
// 1번(プピ × 봉지) 뒤 ズッシー는 x 376(몸 354~393)이라 봉지 상자(382~406)에 걸쳐 있다. ノビー가 `standX.stretch` 374로 오면
// ズッシー가 비키는데, 길 조건이 모든 x에서 빠져 분수대 왼쪽 104까지 272px를 걸었다. 봉지가 납작해지는 1560ms에 화면에서
// 가장 크게 움직이는 게 ズッシー라 눈이 왼쪽으로 끌려갔다.
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import parkJson from '../../content/screens/park_fountain.json';
import type { Action, CharactersData, ScreenData } from './puzzle/types';
import { createScene, runAction, sceneTick, takeWalkStart, STEP_OFF_LOW_MAX, type SceneData, type SceneState } from './scene';
import { stillBusy } from './testkit';

const data: SceneData = { screen: parkJson as unknown as ScreenData, characters: charactersJson as CharactersData };
const sol = data.screen.solution!;
const T3: Action = { char: 'jjuk', verb: 'stretch', target: 'bag' };

function settle(s: SceneState): void {
  for (let i = 0; i < 20000 && (stillBusy(s) || Object.values(s.walkers).some((w) => w.target)); i++) sceneTick(data, s);
}

// #1692 뒤: 1번 자체가 봉지를 바닥으로 떨어뜨리므로(행동 앞 상자 156~180 → 뒤 182~206) `makeRoom`이 1번 때 봉지 위 ズッシー를 바로 비킨다.
// 그래서 T3까지 기다리지 않고 1번에서 같은 길 갈래(지금 몸이 그림과 겹침 → 멀어지는 쪽)를 탄다. T3 때는 이미 비켜 있어 다시 안 움직인다.
describe('makeRoom 길 갈래: 처음부터 그림과 겹친 동료 (#802 T3 바닥, #1692 뒤 1번)', () => {
  it('1번: 떨어진 봉지 위 ズッシー가 봉지에서 멀어지는 왼쪽으로 96px 안에서 비키고 봉지를 안 덮는다', () => {
    const s = createScene(data);
    settle(s);
    takeWalkStart(s);
    const from = s.walkers.mukjik.x;
    expect(from).toBe(376);
    runAction(data, s, sol[0]!, null);
    const to = s.stepOff.mukjik?.to.x;
    expect(to).toBeDefined();
    expect(to!).toBeLessThan(from);
    expect(from - to!).toBeLessThanOrEqual(STEP_OFF_LOW_MAX);
    settle(s);
    expect(s.walkers.mukjik.x).toBe(to);
    expect(s.walkers.mukjik.facing).toBe(1);
  });

  it('1번 뒤 T3: ズッシー는 이미 비켜 있어 다시 안 움직인다', () => {
    const s = createScene(data);
    settle(s);
    takeWalkStart(s);
    runAction(data, s, sol[0]!, null);
    settle(s);
    const at = s.walkers.mukjik.x;
    runAction(data, s, T3, null);
    expect(s.stepOff.mukjik).toBeFalsy();
    settle(s);
    expect(s.walkers.mukjik.x).toBe(at);
  });
});
