// 처음부터 어떤 규칙이 맞는 행동까지의 길. 매 틱 재생 테스트(adr0761-timing, shop-tree-*)가 같이 쓴다(#1702 리뷰).

import { stateKey } from '../../src/core/puzzle/bfs';
import { screenHost } from '../../src/core/puzzle/check';
import { step } from '../../src/core/puzzle/step';
import type { Action, CharactersData, PuzzleState, ScreenData } from '../../src/core/puzzle/types';

/** 마지막이 그 행동. `solution`에서 맞으면 그 앞부분, 아니면 BFS 최단(클리어 상태에서는 더 안 감). 못 찾으면 null. */
export function pathTo(screen: ScreenData, characters: CharactersData, ruleId: string): Action[] | null {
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
