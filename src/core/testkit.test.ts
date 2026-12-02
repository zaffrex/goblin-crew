import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import screenJson from '../../content/screens/magpie_nest.json';
import type { CharactersData, ScreenData } from './puzzle/types';
import { createScene, isBusy, sceneTick, type SceneData } from './scene';
import { BUSY_LOOP_LIMIT, stillBusy } from './testkit';

const data: SceneData = { screen: screenJson as unknown as ScreenData, characters: charactersJson as CharactersData };

describe('stillBusy (#1219 리뷰: 상한 없는 busy 루프)', () => {
  it('isBusy와 같은 답을 주고, 시작 연출을 끝까지 돌린다', () => {
    const s = createScene(data);
    expect(isBusy(s)).toBe(true);
    let ticks = 0;
    while (stillBusy(s)) {
      sceneTick(data, s);
      ticks++;
    }
    expect(ticks).toBeGreaterThan(0);
    expect(isBusy(s)).toBe(false);
  });

  it('틱 없이 계속 busy면 상한을 넘는 순간 던진다(무한 루프 대신 실패)', () => {
    const s = createScene(data);
    let n = 0;
    expect(() => {
      while (stillBusy(s)) n++; // 회귀 흉내: 대기열이 안 빈다
    }).toThrow(/stillBusy: 20000번/);
    expect(n).toBe(BUSY_LOOP_LIMIT);
  });

  it('busy가 아닌 걸 한 번 보면 셈이 0으로 돌아간다(판마다 따로 센다)', () => {
    const a = createScene(data);
    const b = createScene(data);
    for (let i = 0; i < BUSY_LOOP_LIMIT; i++) stillBusy(a);
    expect(stillBusy(b)).toBe(true); // 다른 판은 영향 없음
    for (let i = 0; i < 5000 && isBusy(a); i++) sceneTick(data, a);
    expect(stillBusy(a)).toBe(false);
    a.queue.push({ type: 'say', speaker: 'jjuk', text: 'x' } as never); // 다시 busy
    expect(isBusy(a)).toBe(true);
    expect(() => {
      for (let i = 0; i < BUSY_LOOP_LIMIT; i++) stillBusy(a);
    }).not.toThrow();
  });
});
