// 힌트 ②가 "다 쓴 덫"을 가리키면 띄우지 않는다(#1093 1-1 다시 #18, PR #1107 Kai 리뷰).
// 다 썼음 = 지금 그 행동이 벌점이고, 지금 상태에서 닿는 어느 상태에서도 그 행동이 벌점 아닌 쪽으로 돌아오지 않는다.
// "아직 이른 덫"(튜토리얼 시소 `seesaw_self_smack_*`, 공원 재킷 `jacket_reach_wet`)은 실패가 다음 단서라 그대로 띄운다.
// 퍼즐 규칙은 `step`과 BFS 행동(`screenHost`)만 부른다. 다시 해석하지 않는다.

import { CHARACTERS } from './characters';
import { stateKey } from './puzzle/bfs';
import { screenHost } from './puzzle/check';
import { step } from './puzzle/step';
import type { CharactersData, PuzzleState, ScreenData, Verb } from './puzzle/types';

/** 화면 상태가 이보다 많으면 판정하지 않는다(다 띄움). 지금 가장 큰 화면은 305상태. */
export const HINT_SPENT_MAX_STATES = 20_000;

/** 그 능력의 캐릭터가 지금 상태에서 그 대상을 누르면 게이지만 깎이고(기절 포함) 퍼즐 플래그는 그대로인가. */
export function hintIsPenalty(screen: ScreenData, state: PuzzleState, ability: Verb, target: string, characters?: CharactersData): boolean {
  const who = CHARACTERS.find((c) => c.ability === ability);
  if (!who) return false;
  const r = step(screen, state, { char: who.id, verb: ability, target }, characters);
  if (r.source === 'invalid') return false;
  const lost = r.state.gauge < state.gauge || r.events.some((e) => e.type === 'faint');
  if (!lost) return false;
  const keys = new Set([...Object.keys(state.flags), ...Object.keys(r.state.flags)]);
  return [...keys].every((k) => (state.flags[k] ?? false) === (r.state.flags[k] ?? false));
}

/** `hint:<대상>/<능력>` → 다 쓴 상태 키(`stateKey`) 집합. `null` = 판정 못 함(탐색이 잘림). */
type SpentTable = Map<string, Set<string>> | null;

const cache = new WeakMap<ScreenData, SpentTable>();

/** 화면마다 한 번: BFS로 닿는 상태와 간선을 모으고, 힌트 대상마다 "벌점 아닌 상태"에서 거꾸로 닿는 곳을 지운다. */
export function spentTable(screen: ScreenData, characters?: CharactersData): SpentTable {
  if (cache.has(screen)) return cache.get(screen) as SpentTable;
  const host = screenHost(screen, characters);
  const nodes: PuzzleState[] = [];
  const index = new Map<string, number>();
  const rev: number[][] = [];
  let truncated = false;
  const add = (s: PuzzleState): number => {
    const key = stateKey(s);
    const found = index.get(key);
    if (found !== undefined) return found;
    if (nodes.length >= HINT_SPENT_MAX_STATES) {
      truncated = true;
      return -1;
    }
    nodes.push(s);
    rev.push([]);
    index.set(key, nodes.length - 1);
    return nodes.length - 1;
  };
  add(host.initial);
  for (let head = 0; head < nodes.length && !truncated; head++) {
    const cur = nodes[head] as PuzzleState;
    if (host.isClear(cur)) continue;
    for (const a of host.actions(cur)) {
      const r = host.step(cur, a);
      if (r.source === 'invalid' || r.source === 'blocked') continue;
      const to = add(r.state);
      if (to >= 0 && to !== head) (rev[to] as number[]).push(head);
    }
  }
  let table: SpentTable = null;
  if (!truncated) {
    table = new Map();
    const hints: [string, Verb][] = [];
    for (const [id, h] of Object.entries(screen.hotspots)) if (h.hintAbility) hints.push([id, h.hintAbility]);
    for (const [id, sp] of Object.entries(screen.spots)) if (sp.hintAbility) hints.push([id, sp.hintAbility]);
    for (const [target, ability] of hints) {
      const penalty = nodes.map((s) => hintIsPenalty(screen, s, ability, target, characters));
      // 벌점 아닌 상태(맞음·헛행동·없음)에서 거꾸로 닿는 상태 = 아직 돌아올 수 있음.
      const live = penalty.map((p) => !p);
      const queue = live.flatMap((l, i) => (l ? [i] : []));
      for (let q = 0; q < queue.length; q++) {
        for (const p of rev[queue[q] as number] as number[]) {
          if (!live[p]) {
            live[p] = true;
            queue.push(p);
          }
        }
      }
      const spent = new Set<string>();
      nodes.forEach((s, i) => {
        if (!live[i]) spent.add(stateKey(s));
      });
      table.set(`${target}/${ability}`, spent);
    }
  }
  cache.set(screen, table);
  return table;
}

/**
 * 힌트 ②를 안 띄울 상태인가: 그 대상의 그 능력 행동이 지금 벌점이고 다시는 벌점 아닌 쪽으로 안 돌아온다.
 * BFS가 잘렸거나 지금 상태가 BFS에 없으면 거짓(지금처럼 띄움).
 */
export function hintSpent(screen: ScreenData, state: PuzzleState, ability: Verb, target: string, characters?: CharactersData): boolean {
  const table = spentTable(screen, characters);
  return table?.get(`${target}/${ability}`)?.has(stateKey(state)) ?? false;
}
