// Screen checker (#67): wires the real `step` into the generic BFS explorer (ADR-0096) and
// replays the screen's `solution`. Part 1 = M1 required items; damage-dependence warnings come in part 2.

import { explore, requiredAbilitiesBoth, type BfsHost, type ExploreResult, type PathStep } from './bfs';
import { initialState, step } from './step';
import type { AbilityVerb, Action, CharacterId, CharactersData, ChainKind, PuzzleState, RuleDef, ScreenData } from './types';
import { characterDef } from '../characters';
import { PICKER, hotspotPresent } from './types';

/**
 * BFS가 시도할 행동(ADR-1031 3절 "CI 시간"): 한 번 누르기로 낼 수 있는 동사만이다.
 * 동사 버튼이 없어서(#311) 누르기는 `move`(서는 자리·바닥) 아니면 그 캐릭터 자기 능력이고, 든 물건·파티 아이템은 `item`이다.
 * `look`·`hand`와 남의 능력은 누르기로 안 나온다. UI(`interact.ts` `targetIntent`)가 내는 행동은 전부 이 안에 있다
 * (`tests/content/click-actions.test.ts`). 거꾸로는 아니다: 서는 자리마다 `move`와 능력을 둘 다 넣어 UI보다 조금 넓다.
 */
export function clickActions(screen: ScreenData, s: PuzzleState, chars: readonly CharacterId[], targets: readonly string[]): Action[] {
  const out: Action[] = [];
  for (const char of chars) {
    const ability = characterDef(char).ability;
    for (const target of targets) {
      if (target in screen.spots) out.push({ char, verb: 'move', target });
      out.push({ char, verb: ability, target });
      for (const item of s.items) out.push({ char, verb: 'item', target, item });
      // 든 물건은 쭉이만 쓴다(ADR-1031). 파티 아이템과 ID가 겹치지 않는다(검사 `hands-item-overlap`).
      if (char === PICKER && s.hands !== undefined) out.push({ char, verb: 'item', target, item: s.hands });
    }
  }
  return out;
}

export function screenHost(screen: ScreenData, characters?: CharactersData): BfsHost<PuzzleState, Action> {
  const targets = [...new Set([...Object.keys(screen.spots), ...Object.keys(screen.hotspots)])];
  // Characters of this screen come from `start.at`, not the global roster.
  const chars = Object.keys(screen.start.at) as Action['char'][];
  return {
    initial: initialState(screen),
    step: (s, a) => step(screen, s, a, characters),
    isClear: (s) => s.flags[screen.exitFlag] === true,
    actions: (s) => clickActions(screen, s, chars, targets),
  };
}

export interface ScreenReport {
  explore: ExploreResult<PuzzleState, Action>;
  /** Warnings (not CI failures): damage-dependent clear, damage shortcut, states that clear only by damage. */
  damageWarnings: string[];
  /** Warnings (not CI failures) about `solution` itself, e.g. longer than the BFS shortest. Kept apart from `damageWarnings`: a deliberately long solution must not fail the damage-free playthrough tests. */
  solutionWarnings: string[];
  /** true = removing the ability makes clear unreachable. `null` = could not be judged (the search was truncated). */
  requiredAbilities: Record<string, boolean | null>;
  /** Same over the full graph; shown in the report only when it differs from `requiredAbilities`. */
  requiredAbilitiesFull: Record<string, boolean | null>;
  /** Empty when `solution` replays cleanly to a clear without fainting. */
  solutionProblems: string[];
  /** ADR-1031 C1·C2·C4(b)·C7 counts over `solution` (report line). */
  chain: ChainSummary;
  /** ADR-1031 C1·C2·C4(b)·C7 failures. Empty = pass. Screens in `CHAIN_EXEMPT` only get C7. */
  chainErrors: string[];
  /** ADR-1031 C6 clicks/depth/width and C4(a) picker share over `solution` (report line). */
  shape: ChainShape;
  /** C6·C4(a)·node-count warnings (not CI failures, #1361). */
  chainWarnings: string[];
  /** ADR-0018 M5 ability-verb counts over `solution` (report line). */
  abilities: AbilityShare;
  /** ADR-0018 M5 warning (not a CI failure): one ability over half of the ability verbs. */
  abilityWarnings: string[];
  /** Hotspot `variants` rows that are never the first match in any reached state (failures). Empty when truncated. */
  variantErrors: string[];
}

/** Warning (not a failure): `solution` is longer than the BFS shortest, so the shortest route may skip the designed beats. */
export function solutionLengthWarning(screen: ScreenData, e: ExploreResult<PuzzleState, Action>): string | null {
  if (e.truncated || !screen.solution?.length) return null;
  const shortest = e.safeClearReachable ? e.safeShortestLength : e.shortestLength;
  if (shortest === null || screen.solution.length <= shortest) return null;
  return `solution ${screen.solution.length}수 > 최단 ${shortest}수: 최단 길로 깨면 설계한 박자를 건너뛸 수 있음 (의도된 길이면 무시)`;
}

export function replaySolution(screen: ScreenData, characters?: CharactersData): string[] {
  const problems: string[] = [];
  const solution = screen.solution;
  if (!solution || solution.length === 0) return ['solution 없음'];
  let s = initialState(screen);
  solution.forEach((a, i) => {
    try {
      const r = step(screen, s, a, characters);
      if (r.source === 'invalid' || r.source === 'blocked') problems.push(`step ${i}: ${r.source}`);
      if (r.events.some((e) => e.type === 'faint')) problems.push(`step ${i}: faint`);
      const clear = r.events.some((e) => e.type === 'clear');
      if (clear !== (i === solution.length - 1)) problems.push(`step ${i}: clear ${clear ? '너무 일찍' : '없음'}`);
      s = r.state;
    } catch (e) {
      problems.push(`step ${i}: ${String(e)}`);
    }
  });
  return problems;
}

/** ADR-0018 R1: distinct `anim` names the screen uses, not counting shared `common.*` ones. */
export function uniqueReactions(screen: ScreenData): number {
  const names = new Set<string>();
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>;
      const a = o.anim;
      if (Array.isArray(a) && typeof a[1] === 'string' && !a[1].startsWith('common.')) names.add(a[1]);
      Object.values(o).forEach(walk);
    }
  };
  walk([screen.rules, screen.fallbacks, screen.onEnter, screen.spots]);
  return names.size;
}

const fmtPath = (path: PathStep<Action>[]): string =>
  path.map((p) => `${p.action.char}.${p.action.verb}@${p.action.target}${p.faint ? '(기절)' : p.damage ? '(피해)' : ''}`).join(' > ');

export function damageWarnings(e: ExploreResult<PuzzleState, Action>): string[] {
  const w: string[] = [];
  if (e.truncated) return w;
  if (e.clearReachable && !e.safeClearReachable) w.push('피해 없이는 클리어에 닿지 않음');
  else if (e.shortestLength !== null && e.safeShortestLength !== null && e.shortestLength < e.safeShortestLength)
    w.push(`피해 지름길: 피해 포함 ${e.shortestLength}수 < 피해 없이 ${e.safeShortestLength}수 경로 ${fmtPath(e.shortestPath ?? [])}`);
  for (const d of e.damageWarnings)
    w.push(`피해로만 탈출하는 상태 ${JSON.stringify({ at: d.state.at, flags: d.state.flags, items: d.state.items, hands: d.state.hands })} 게이지 ${d.gauges.join(',')} 경로 ${fmtPath(d.path)}`);
  return w;
}

// --- 물건 사슬 검사(ADR-1031 2절 C1·C2·C4(b)·C7, 실패) ---

/**
 * ADR-1031 사슬 예외(C7만 보고 C1·C2·C4(b)는 건너뛴다). ADR-1590 1절로 `magpie_nest` 하나로 굳었다:
 * 진마씨가 통과시킨 튜토리얼이라 퍼즐을 안 바꾼다. 테스트가 "이 목록 = `magpie_nest` 하나"를 고정한다. 새 화면은 못 넣는다.
 */
export const CHAIN_EXEMPT: readonly string[] = ['magpie_nest'];
/**
 * 튜토리얼 화면(ADR-0018 M6, ADR-0905 순서의 첫 판). C7과 M6 클릭 2~4(경고)만 보고 C1·C2·C4(b)는 안 본다.
 * ADR-1590이 C1 "집기 ≥1"을 지우고 "첫 집기 화면" C10으로 옮겼다(`tests/content/first-pick-screen.test.ts`).
 */
export const CHAIN_TUTORIAL: readonly string[] = ['magpie_nest'];
/** C1 일반 화면 하한: `solution`에서 맞은 `combine`+`use` 규칙 수. */
export const CHAIN_USE_MIN = 3;
/** C7: 쭉이가 들 수 있는 서로 다른 물건 수 상한(`pick` 규칙 대상, 결합으로 생긴 물건 포함). */
export const PICK_MAX = 4;

/** `solution` 리플레이에서 규칙이 맞은 행동 하나. `on` = 그 행동으로 false/없음 → true가 된 플래그. */
export interface FiredRule {
  i: number;
  char: CharacterId;
  rule: RuleDef;
  on: string[];
}

export interface ChainSummary {
  fired: FiredRule[];
  /** C1: 맞은 `combine`+`use` 규칙의 서로 다른 id 수(일반, 같은 규칙 반복은 1개), `pick` 행동 수(튜토리얼). */
  uses: number;
  picks: number;
  /** C2: 변화가 켠 플래그를 그 뒤 결합이 `when.flags` true로 본 쌍 `[변화 i, 결합 j, 플래그]`. */
  changeIntoCombine: [number, number, string][];
  /** C4(b): 쭉이 말고 화면에 있는 캐릭터별 `change`·`combine` 규칙 수. */
  stateChangers: Partial<Record<CharacterId, number>>;
  /** C7: `pick` 규칙 대상 물건 ID(정렬). */
  pickIds: string[];
}

const isKind = (r: RuleDef, ...k: ChainKind[]): boolean => r.chain !== undefined && k.includes(r.chain);

/** `solution`을 돌리며 규칙이 맞은 행동만 모은다. 막히거나 예외가 나면 거기서 멈춘다(문제는 `replaySolution`이 따로 낸다). */
export function firedRules(screen: ScreenData, characters?: CharactersData): FiredRule[] {
  const out: FiredRule[] = [];
  const byId = new Map(screen.rules.map((r) => [r.id, r]));
  let s = initialState(screen);
  for (const [i, a] of (screen.solution ?? []).entries()) {
    let r;
    try {
      r = step(screen, s, a, characters);
    } catch {
      break;
    }
    if (r.source === 'invalid' || r.source === 'blocked') break;
    const rule = r.source === 'rule' && r.ruleId !== undefined ? byId.get(r.ruleId) : undefined;
    if (rule) {
      const on = Object.keys(r.state.flags).filter((k) => r.state.flags[k] === true && s.flags[k] !== true);
      out.push({ i, char: a.char, rule, on });
    }
    s = r.state;
  }
  return out;
}

/**
 * C2 결합이 읽는 플래그: `when.flags`의 true 값 + 재료 물건(`when.item`, 문자열 `when.holds`)의 `present.flags` true 값.
 * 변화가 새 물건을 만들고(`<new>.made` 켬 → `present`로 나타남) 그 물건을 재료로 쓰면 `when.item`만 적어도 간선이다.
 */
function combineReads(screen: ScreenData, r: RuleDef): Record<string, boolean> {
  const out: Record<string, boolean> = { ...(r.when?.flags ?? {}) };
  const held = typeof r.when?.holds === 'string' ? r.when.holds : undefined;
  for (const id of [r.when?.item, held]) {
    if (id === undefined || !Object.hasOwn(screen.hotspots, id)) continue;
    for (const [k, v] of Object.entries(screen.hotspots[id]!.present?.flags ?? {})) if (v === true) out[k] = true;
  }
  return out;
}

export function chainSummary(screen: ScreenData, characters?: CharactersData): ChainSummary {
  const fired = firedRules(screen, characters);
  const changeIntoCombine: [number, number, string][] = [];
  for (const c of fired.filter((f) => isKind(f.rule, 'change'))) {
    for (const b of fired.filter((f) => f.i > c.i && isKind(f.rule, 'combine'))) {
      const want = combineReads(screen, b.rule);
      for (const k of c.on) if (want[k] === true) changeIntoCombine.push([c.i, b.i, k]);
    }
  }
  const stateChangers: Partial<Record<CharacterId, number>> = {};
  for (const ch of Object.keys(screen.start.at) as CharacterId[]) {
    if (ch !== PICKER) stateChangers[ch] = fired.filter((f) => f.char === ch && isKind(f.rule, 'change', 'combine')).length;
  }
  return {
    fired,
    uses: new Set(fired.filter((f) => isKind(f.rule, 'combine', 'use')).map((f) => f.rule.id)).size,
    picks: fired.filter((f) => f.rule.do?.pick === true).length,
    changeIntoCombine,
    stateChangers,
    pickIds: [...new Set(screen.rules.filter((r) => r.do?.pick === true).map((r) => r.target))].sort(),
  };
}

/** ADR-1031 C1·C2·C4(b)·C7 실패 목록. 빈 배열 = 통과. */
export function chainErrors(screen: ScreenData, c: ChainSummary): string[] {
  const out: string[] = [];
  if (c.pickIds.length > PICK_MAX) out.push(`C7 들 물건 ${c.pickIds.length}개 > ${PICK_MAX}: ${c.pickIds.join(',')}`);
  if (CHAIN_EXEMPT.includes(screen.id) || CHAIN_TUTORIAL.includes(screen.id)) return out;
  if (c.uses < CHAIN_USE_MIN) out.push(`C1 solution의 결합+쓰기(chain combine·use) ${c.uses}개 < ${CHAIN_USE_MIN}`);
  const changes = c.fired.filter((f) => isKind(f.rule, 'change')).length;
  const combines = c.fired.filter((f) => isKind(f.rule, 'combine')).length;
  if (changes < 1) out.push('C2 solution에 변화(chain change) 0개');
  if (combines < 1) out.push('C2 solution에 결합(chain combine) 0개');
  if (changes >= 1 && combines >= 1 && c.changeIntoCombine.length === 0)
    out.push('C2 변화가 켠 플래그를 그 뒤 결합 규칙이 보지 않음(when.flags true·재료 물건 present true 어디에도 없음, 변화된 물건이 결합 재료가 아님)');
  for (const [ch, n] of Object.entries(c.stateChangers)) {
    if (n === 0) out.push(`C4(b) ${ch}가 solution에서 물건 상태를 바꾸는 고리(change·combine) 0개`);
  }
  return out;
}

// --- 사슬 모양 경고(ADR-1031 2절 C6·C4(a), 3절 노드 수, #1361. 실패 아님) ---

/** C6 일반 화면 정답 길 클릭 범위(ADR-1031 2절). */
export const CLICKS_GENERAL: readonly [number, number] = [8, 12];
/** 튜토리얼 화면 정답 길 클릭 범위(ADR-0018 M6, ADR-1031이 그대로 둠). */
export const CLICKS_TUTORIAL: readonly [number, number] = [2, 4];
/** C6 의존 깊이 하한(상태가 바뀌는 고리만). */
export const DEPTH_MIN = 5;
/** C6 한 층 폭 하한. */
export const WIDTH_MIN = 2;
/** C4(a) 쭉이 클릭 비율 상한 = 분자/분모(60%). 소수 비교를 피하려고 정수로 둔다. */
export const PICKER_SHARE_MAX: readonly [number, number] = [3, 5];
/** ADR-1031 3절: 노드 수가 `maxStates`(100,000)의 절반을 넘으면 설계를 줄일지 본다. */
export const NODE_WARN = 50_000;

export interface ChainShape {
  /** C6 클릭 = `solution`에서 `free` 자리로 가는 `move`를 뺀 수. */
  clicks: number;
  /** C4(a) 분자: 그 클릭 중 `char`가 쭉이인 수. */
  pickerClicks: number;
  /** C6 의존 깊이 = 아래 `depths`의 최댓값. */
  depth: number;
  /** C6 한 층 폭 = 같은 깊이에 있는 "상태가 바뀌는 고리" 수의 최댓값. */
  width: number;
  /** `solution` 행동별 깊이. 리플레이가 멈춘 곳 뒤는 없다. */
  depths: number[];
}

/**
 * i번 행동의 규칙이 읽는 플래그: `when.flags`의 true 값(ADR-1031 C6) + 대상과 재료 물건(`when.item`, 문자열 `when.holds`)의
 * `present.flags` true 값. `present`는 ADR-1031 뒤에 생긴 필드라(결정 3652cc6f) ADR 문장에 없다. 안 넣으면 "j번이 떨어뜨린 열쇠를
 * i번이 집음"처럼 물건이 나타나서 생기는 의존이 빠진다(빨래방 v3 `coin_pick`·`key_pick`은 `when`이 비어 있다). C2 `combineReads`와 같은 셈이다.
 */
function shapeReads(screen: ScreenData, r: RuleDef): Set<string> {
  const out = new Set(Object.entries(r.when?.flags ?? {}).filter(([, v]) => v === true).map(([k]) => k));
  const held = typeof r.when?.holds === 'string' ? r.when.holds : undefined;
  for (const id of [r.target, r.when?.item, held]) {
    if (id === undefined || !Object.hasOwn(screen.hotspots, id)) continue;
    for (const [k, v] of Object.entries(screen.hotspots[id]!.present?.flags ?? {})) if (v === true) out.add(k);
  }
  return out;
}

/** 퍼즐 상태가 바뀌었나(게이지 제외). */
const changed = (a: PuzzleState, b: PuzzleState): boolean =>
  JSON.stringify([a.at, a.flags, a.items, a.hands ?? null]) !== JSON.stringify([b.at, b.flags, b.items, b.hands ?? null]);

/**
 * C6 셈(ADR-1031 2절 C6 칸). `solution`을 리플레이하며 i번 행동이 j번이 켠 플래그(`shapeReads`)·j번이 집거나 받은 물건(`when.item`,
 * 문자열 `when.holds`)·j번이 사람을 놓은 자리(`when.at`)를 보면 j→i 간선. 깊이 = 앞 간선 깊이의 최댓값 + (상태가 바뀌는 고리면 1).
 * 집기·내려놓기·걷기·규칙 없는 행동은 +0으로 통과한다. `false` 조건은 간선이 아니다(ADR 그대로). 막히면 거기서 멈춘다.
 */
export function chainShape(screen: ScreenData, characters?: CharactersData): ChainShape {
  const byId = new Map(screen.rules.map((r) => [r.id, r]));
  const solution = screen.solution ?? [];
  const lastOn = new Map<string, number>();
  const lastGot = new Map<string, number>();
  const lastPlaced = new Map<string, number>();
  const depths: number[] = [];
  const weighted: boolean[] = [];
  let s = initialState(screen);
  for (const [i, a] of solution.entries()) {
    let r;
    try {
      r = step(screen, s, a, characters);
    } catch {
      break;
    }
    if (r.source === 'invalid' || r.source === 'blocked') break;
    const rule = r.source === 'rule' && r.ruleId !== undefined ? byId.get(r.ruleId) : undefined;
    const deps: number[] = [];
    if (rule) {
      for (const k of shapeReads(screen, rule)) if (lastOn.has(k)) deps.push(lastOn.get(k)!);
      const held = typeof rule.when?.holds === 'string' ? rule.when.holds : undefined;
      for (const id of [rule.when?.item, held]) if (id !== undefined && lastGot.has(id)) deps.push(lastGot.get(id)!);
      for (const spot of rule.when?.at ?? []) if (lastPlaced.has(spot)) deps.push(lastPlaced.get(spot)!);
    }
    const w = rule !== undefined && rule.do?.pick !== true && rule.do?.put !== true && changed(s, r.state);
    depths.push(Math.max(0, ...deps.map((j) => depths[j]!)) + (w ? 1 : 0));
    weighted.push(w);
    for (const [k, v] of Object.entries(r.state.flags)) if (v === true && s.flags[k] !== true) lastOn.set(k, i);
    if (r.state.hands !== undefined && r.state.hands !== s.hands) lastGot.set(r.state.hands, i);
    for (const it of r.state.items) if (!s.items.includes(it)) lastGot.set(it, i);
    for (const [ch, at] of Object.entries(r.state.at)) if (s.at[ch as CharacterId] !== at) lastPlaced.set(at, i);
    s = r.state;
  }
  const layers = new Map<number, number>();
  depths.forEach((d, i) => {
    if (weighted[i]) layers.set(d, (layers.get(d) ?? 0) + 1);
  });
  const clickActs = solution.filter((a) => !(a.verb === 'move' && screen.spots[a.target]?.free === true));
  return {
    clicks: clickActs.length,
    pickerClicks: clickActs.filter((a) => a.char === PICKER).length,
    depth: Math.max(0, ...depths),
    width: Math.max(0, ...layers.values()),
    depths,
  };
}

/**
 * C6·C4(a)·M6·노드 수 경고(CI 실패 아님, ADR-1031 2절 판정 칸). 노드 수는 모든 화면, 튜토리얼 M6 클릭은 `CHAIN_EXEMPT`여도 본다
 * (ADR-1590 3절), C6·C4(a)는 튜토리얼·`CHAIN_EXEMPT` 밖만 본다.
 */
export function chainWarnings(screen: ScreenData, s: ChainShape, nodes: number): string[] {
  const out: string[] = [];
  if (nodes > NODE_WARN) out.push(`노드 ${nodes} > ${NODE_WARN}(maxStates 절반): 설계를 줄일지 Theo와 본다(ADR-1031 3절)`);
  if (CHAIN_TUTORIAL.includes(screen.id)) {
    const [lo, hi] = CLICKS_TUTORIAL;
    if (s.clicks < lo || s.clicks > hi) out.push(`M6 클릭 ${s.clicks}: 튜토리얼 ${lo}~${hi} 밖`);
    return out;
  }
  if (CHAIN_EXEMPT.includes(screen.id)) return out;
  const [lo, hi] = CLICKS_GENERAL;
  if (s.clicks < lo || s.clicks > hi) out.push(`C6 클릭 ${s.clicks}: 일반 화면 ${lo}~${hi} 밖`);
  if (s.depth < DEPTH_MIN) out.push(`C6 의존 깊이 ${s.depth} < ${DEPTH_MIN}`);
  if (s.width < WIDTH_MIN) out.push(`C6 한 층 폭 ${s.width} < ${WIDTH_MIN}`);
  const [n, d] = PICKER_SHARE_MAX;
  if (s.clicks > 0 && s.pickerClicks * d > s.clicks * n)
    out.push(`C4(a) 쭉이 ${s.pickerClicks}/${s.clicks} = ${Math.round((100 * s.pickerClicks) / s.clicks)}% > ${Math.round((100 * n) / d)}%`);
  return out;
}

// --- M5 능력 비율 경고(ADR-0018 1절 M5, 결정 ab081f61. 실패 아님) ---

const ABILITIES: readonly AbilityVerb[] = ['stretch', 'stomp', 'squeak'];
/** M5 한 능력 상한 = 분자/분모(절반). 소수 비교를 피하려고 정수로 둔다. 경계(딱 절반)는 통과다. */
export const ABILITY_SHARE_MAX: readonly [number, number] = [1, 2];

export interface AbilityShare {
  /** 능력별 `solution` 행동 수. */
  uses: Record<AbilityVerb, number>;
  /** 분모 = 능력 동사 수. `move`·`item`·`look`·`hand`는 안 센다(ADR-0018 M5). */
  total: number;
}

/**
 * M5 셈: 커밋된 `solution`의 동사를 그대로 센다. BFS 최단 경로가 아니라 `solution`이다(ADR-0018 1절, 규칙 순서에 안 흔들리게).
 * 리플레이하지 않는다. `solution`이 막히면 `solutionProblems`가 이미 실패로 잡는다.
 */
export function abilityShare(screen: ScreenData): AbilityShare {
  const uses = { stretch: 0, stomp: 0, squeak: 0 } as Record<AbilityVerb, number>;
  for (const a of screen.solution ?? []) if ((ABILITIES as readonly string[]).includes(a.verb)) uses[a.verb as AbilityVerb]++;
  return { uses, total: ABILITIES.reduce((n, v) => n + uses[v], 0) };
}

/** M5 경고: 한 능력이 능력 동사의 절반을 넘으면. 모든 화면(튜토리얼·`CHAIN_EXEMPT` 포함)에 건다. ADR-0018에 예외가 없다. */
export function abilityWarnings(a: AbilityShare): string[] {
  const [n, d] = ABILITY_SHARE_MAX;
  return ABILITIES.filter((v) => a.uses[v] * d > a.total * n).map(
    (v) => `M5 ${v} ${a.uses[v]}/${a.total} = ${Math.round((100 * a.uses[v]) / a.total)}% > ${Math.round((100 * n) / d)}%`,
  );
}

export function formatAbilities(a: AbilityShare): string {
  const top = Math.max(...ABILITIES.map((v) => a.uses[v]));
  const pct = a.total > 0 ? Math.round((100 * top) / a.total) : 0;
  return `  M5 능력 동사 ${ABILITIES.map((v) => `${v} ${a.uses[v]}`).join(' · ')} / ${a.total}, 최대 ${pct}%`;
}

export function formatShape(screen: ScreenData, s: ChainShape): string {
  const pct = s.clicks > 0 ? Math.round((100 * s.pickerClicks) / s.clicks) : 0;
  const exempt = CHAIN_TUTORIAL.includes(screen.id)
    ? ' (튜토리얼: M6 클릭만 경고)'
    : CHAIN_EXEMPT.includes(screen.id) ? ' (CHAIN_EXEMPT: 경고 안 냄)' : '';
  return `  모양 C6 클릭 ${s.clicks} 깊이 ${s.depth} 폭 ${s.width}, C4(a) 쭉이 ${s.pickerClicks}/${s.clicks} = ${pct}%${exempt}`;
}

export function formatChain(screen: ScreenData, c: ChainSummary): string {
  const who = Object.entries(c.stateChangers).map(([k, v]) => `${k}=${v}`).join(' ');
  const exempt = CHAIN_EXEMPT.includes(screen.id) ? ' (CHAIN_EXEMPT: C7만 검사)' : '';
  return `  사슬 C1 결합+쓰기 ${c.uses} 집기 ${c.picks}, C2 변화→결합 ${c.changeIntoCombine.length}, C4(b) ${who}, C7 들 물건 ${c.pickIds.length}${exempt}`;
}

// --- 변형 가림 검사(#1031, #1072 Kai·Ben "검사로 못 잡음") ---

/**
 * 핫스팟 `variants`는 첫 일치 하나만 쓴다(`step` `approachFor`, UI `hotspotBox`·`hotspotNameId`). 그래서 넓은 줄이 앞에 오면
 * 뒤 줄은 데이터에만 있고 화면에는 안 나온다(빨래방 v2: `towel.down` 줄이 `towel.wet` 줄보다 앞이면 젖은 수건 라벨이 안 바뀜).
 * `flagSets` = BFS가 닿은 상태의 퍼즐 플래그. 핫스팟이 없는(`present` 꺼짐) 상태는 안 센다.
 * 오류 두 가지: 닿는 상태에서 맞기는 하는데 늘 앞 줄에 가림 / 닿는 상태 중 맞는 곳이 아예 없음.
 */
export function variantErrors(screen: ScreenData, flagSets: Iterable<Readonly<Record<string, boolean>>>): string[] {
  const rows = Object.entries(screen.hotspots).filter(([, h]) => h.variants && h.variants.length > 0);
  if (rows.length === 0) return [];
  const sets = [...flagSets];
  const out: string[] = [];
  for (const [id, h] of rows) {
    const variants = h.variants!;
    const matches = (i: number, f: Readonly<Record<string, boolean>>): boolean =>
      Object.entries(variants[i]!.when.flags).every(([k, v]) => f[k] === v);
    const chosen = new Set<number>();
    // 뒤 줄 i가 맞은 상태에서 대신 이긴 앞 줄(처음 본 것 하나만 적는다).
    const shadowedBy = new Map<number, number>();
    for (const f of sets) {
      if (!hotspotPresent(screen, f, id)) continue;
      let first = -1;
      variants.forEach((_, i) => {
        if (!matches(i, f)) return;
        if (first < 0) {
          first = i;
          chosen.add(i);
        } else if (!shadowedBy.has(i)) shadowedBy.set(i, first);
      });
    }
    variants.forEach((_, i) => {
      if (chosen.has(i)) return;
      const by = shadowedBy.get(i);
      out.push(
        by === undefined
          ? `hotspots.${id}.variants[${i}]: 닿는 상태 중 맞는 곳 없음`
          : `hotspots.${id}.variants[${i}]: 맞는 상태마다 앞 줄 variants[${by}]가 먼저 맞음(첫 일치). 좁은 줄을 앞으로`,
      );
    });
  }
  return out;
}

export function checkScreen(screen: ScreenData, characters?: CharactersData, maxStates?: number): ScreenReport {
  const host = screenHost(screen, characters);
  // 닿은 상태의 플래그 모음(변형 가림 검사용). 같은 플래그 조합은 한 번만 둔다.
  const flagSeen = new Map<string, Readonly<Record<string, boolean>>>();
  const seeFlags = (f: Readonly<Record<string, boolean>>): void => {
    const k = JSON.stringify(f);
    if (!flagSeen.has(k)) flagSeen.set(k, f);
  };
  seeFlags(host.initial.flags);
  const full = explore(
    { ...host, step: (s, a) => { const r = host.step(s, a); seeFlags(r.state.flags); return r; } },
    maxStates === undefined ? {} : { maxStates },
  );
  const req = requiredAbilitiesBoth(host, ['stretch', 'stomp', 'squeak'], maxStates);
  const chain = chainSummary(screen, characters);
  const shape = chainShape(screen, characters);
  const abilities = abilityShare(screen);
  return {
    explore: full,
    damageWarnings: damageWarnings(full),
    solutionWarnings: [solutionLengthWarning(screen, full)].filter((w): w is string => w !== null),
    requiredAbilities: req.primary,
    requiredAbilitiesFull: req.full,
    solutionProblems: replaySolution(screen, characters),
    chain,
    chainErrors: chainErrors(screen, chain),
    shape,
    chainWarnings: chainWarnings(screen, shape, full.stateCount),
    abilities,
    abilityWarnings: abilityWarnings(abilities),
    variantErrors: full.truncated ? [] : variantErrors(screen, flagSeen.values()),
  };
}

/** One-screen human report for CI logs. Shortest is over the damage-free graph, or the full graph when it cannot clear damage-free. */
export function formatReport(screen: ScreenData, r: ScreenReport): string {
  const e = r.explore;
  const lines = [
    `[${screen.id}] 노드 ${e.stateCount}(게이지 제외 ${e.foldedCount})${e.truncated ? ' 잘림' : ''}, 최단(${e.safeClearReachable ? '피해 없는 그래프' : '전체 그래프'}) ${(e.safeClearReachable ? e.safeShortestLength : e.shortestLength) ?? '없음'}`,
    `  막다른 상태 ${e.deadEndsKnown ? e.deadEnds.length : '판정 불가'}, 예외 ${e.failures.length}, R1 고유 반응 ${uniqueReactions(screen)}`,
    `  필수 능력 ${Object.entries(r.requiredAbilities).map(([k, v]) => `${k}=${v === null ? '?' : v ? 'Y' : 'N'}`).join(' ')}`,
  ];
  if (JSON.stringify(r.requiredAbilities) !== JSON.stringify(r.requiredAbilitiesFull))
    lines.push(`  필수 능력(전체 그래프) ${Object.entries(r.requiredAbilitiesFull).map(([k, v]) => `${k}=${v === null ? '?' : v ? 'Y' : 'N'}`).join(' ')}`);
  for (const d of e.deadEnds) lines.push(`  막다른: 게이지 ${d.gauges.join(',')} 경로 ${fmtPath(d.path)}`);
  for (const f of e.failures.slice(0, 3)) lines.push(`  예외: ${f.message}`);
  for (const w of r.damageWarnings) lines.push(`  경고: ${w}`);
  for (const w of r.solutionWarnings) lines.push(`  경고(solution): ${w}`);
  for (const p of r.solutionProblems) lines.push(`  solution: ${p}`);
  lines.push(formatChain(screen, r.chain));
  for (const p of r.chainErrors) lines.push(`  사슬: ${p}`);
  lines.push(formatShape(screen, r.shape));
  for (const w of r.chainWarnings) lines.push(`  경고(사슬 모양): ${w}`);
  lines.push(formatAbilities(r.abilities));
  for (const w of r.abilityWarnings) lines.push(`  경고(능력 비율): ${w}`);
  for (const p of r.variantErrors) lines.push(`  변형: ${p}`);
  return lines.join('\n');
}

/** Failures (CI-breaking) for a screen report. Empty = pass. Warnings are the report text only. */
export function reportErrors(r: ScreenReport): string[] {
  const e = r.explore;
  const out: string[] = [];
  if (e.failures.length) out.push(`step 예외 ${e.failures.length}건`);
  if (e.truncated) out.push('상태 수 한도 초과(S3 판정 불가)');
  if (!e.clearReachable) out.push('클리어에 닿지 않음');
  if (e.deadEndsKnown && e.deadEnds.length) out.push(`막다른 상태 ${e.deadEnds.length}개`);
  out.push(...r.solutionProblems);
  out.push(...r.chainErrors);
  out.push(...r.variantErrors);
  return out;
}
