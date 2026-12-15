// 퍼즐 데이터 모델 타입 (ADR-0065). 화면 JSON(content/screens/*.json)이 이 모양이다.
// 모든 값은 JSON 직렬화 가능해야 한다(ADR-0004 결정 2).

import type { CharacterId } from '../characters';

export type { CharacterId };

export type Verb = 'move' | 'look' | 'hand' | 'stretch' | 'stomp' | 'squeak' | 'item';
export type AbilityVerb = 'stretch' | 'stomp' | 'squeak';
export const VERBS: readonly Verb[] = ['move', 'look', 'hand', 'stretch', 'stomp', 'squeak', 'item'];
/**
 * 원거리 동사(`ui-interaction.md` 5-1절, #219): 대상 앞까지 걷지 않고 대상 쪽으로 돌아서기만 한다.
 * 핫스팟 변형 `walkUp`이 상태별로 이 중 일부를 걷게 한다(#1158). 엔진(`approachPoint`)과 검사(`validate`)가 같은 목록을 읽는다.
 */
export const TURN_VERBS: readonly Verb[] = ['squeak', 'look'];
/**
 * 바닥에서 대상 앞까지 걸어가는 동사(설계 5-1절). `move`는 `step`이 `walk`를 내서 뺀다.
 * 엔진(`approachPoint`)과 검사(`validate`의 변형 `standX` 키)가 같은 목록을 읽는다.
 */
export const APPROACH_VERBS: readonly Verb[] = ['stretch', 'stomp', 'hand', 'item'];

/** 내부 좌표 사각형 [x, y, w, h]. */
export type Box = [number, number, number, number];

/**
 * 같이 시작(ADR-0065 5절 `with`): `true`는 바로 앞 줄과 같은 틱. `{ frame: n }`은 바로 앞 **캐릭터 연출**의 n번 칸(0부터)이
 * 시작되는 틱(2026-12-12 개정, #802 T6 부스러기 떨어짐). 둘 다 UI 연출이라 상태·BFS·세이브는 안 읽는다.
 */
export type WithStart = true | { frame: number };

/** 연출 한 줄(ADR-0065 5절 `show`). 상태를 바꾸지 않는다. */
export type ShowItem =
  | { anim: [target: string, name: string]; with?: WithStart; startle?: CharacterId[]; flinch?: CharacterId[] }
  | { say: [speaker: string, text: string | string[]] }
  | { fx: [effect: string, target: string]; with?: WithStart; startle?: CharacterId[]; flinch?: CharacterId[] };

/**
 * 놀람 뒤 얼굴(#1440 안건 5, Luna 표 12/10): show 줄 `flinch`에 적은 사람이 곁 놀람 착지 칸부터 대기열이 빌 때까지 붙드는 칸.
 * 새 그림 0칸, 기존 칸 재사용(푸피는 12/10 Luna 사진 뒤 0 → 1번). 즈시는 없음(`flinch`에 못 적는다). 엔진(`scene.ts`)과 검사(`validate`)가 같은 표를 읽는다.
 */
export const FLINCH_FACE: Partial<Record<CharacterId, { name: string; frame: number }>> = {
  jjuk: { name: 'common.zap', frame: 2 },
  ppik: { name: 'common.shiver', frame: 1 },
};

/**
 * 효과 위치 표시(ADR-0065 5절, #206). 규칙 `show` 안 이 자리에서 그 규칙 `do`의 이벤트(`item`·`place`·`gauge`)를 낸다.
 * 규칙 `show`에서만 쓴다. 그래서 `ShowItem`이 아니라 `RuleShowItem`에만 있다.
 */
export interface DoHere {
  do: 'here';
}

/** 규칙 `show` 한 줄. 연출 + 효과 위치 표시(한 번까지). */
export type RuleShowItem = ShowItem | DoHere;

export function isDoHere(item: RuleShowItem): item is DoHere {
  return 'do' in item;
}

/**
 * 핫스팟이 이 플래그에서 화면에 있나(`HotspotDef.present`). 핫스팟이 아닌 대상(서는 자리·캐릭터)은 늘 있다.
 * 코어(`step`)는 퍼즐 플래그, 그림은 보이는 플래그(`shownFlags`)를 넘긴다. 선언 안 된 플래그는 검사(`validate`)가 막는다.
 */
export function hotspotPresent(screen: Pick<ScreenData, 'hotspots'>, flags: Readonly<Record<string, boolean>>, id: string): boolean {
  const want = Object.hasOwn(screen.hotspots, id) ? screen.hotspots[id]!.present?.flags : undefined;
  if (!want) return true;
  for (const [k, v] of Object.entries(want)) if (flags[k] !== v) return false;
  return true;
}

/** 동사별 맵(`default` 키 가능). 값은 서는 자리 ID 또는 `stay`. */
export type ApproachByVerb = Partial<Record<Verb | 'default', string>>;

/**
 * `approach`: 서는 자리 ID 하나, 또는 동사별 맵(`default` 키 가능). `stay`는 걷지 않음.
 * 맵에는 선택으로 `from`(행동하는 사람이 **지금 선 자리**별 예외, #688)을 둔다. 값은 자리 ID·`stay` 또는 동사별 맵이다.
 * 지금 선 자리가 `from`에 있으면 그 값을 먼저 보고(동사 → `default`), 거기 없는 동사는 바깥 맵으로 내려간다.
 * 예: 시소 끝에 선 사람이 둥지에 `stretch`를 쓰면 그 자리에서 뻗는다 `{ "default": "floor", "from": { "seesaw_left": { "stretch": "stay" } } }`.
 */
export type Approach = string | (ApproachByVerb & { from?: Record<string, string | ApproachByVerb> });

export interface SpotDef {
  x: number;
  y: number;
  /** 자유 바닥(정원 없음). 화면마다 `floor` 하나는 꼭 `free: true`. */
  free?: boolean;
  /** 정원. 기본 1. `free`면 무시. */
  capacity?: number;
  /** 있으면 클릭 대상. */
  box?: Box;
  /** 유지 상태(ADR-0018 S2). `move`로 갈 수 없고 규칙 효과로만 들어간다. */
  hold?: boolean;
  /** `hold` 자리에서 손을 놓으면 갈 자리(`free` 자리). */
  releaseTo?: string;
  /**
   * `hold` 자리에서 `releaseTo`로 내려올 때 설 발 위치(엔진 전용, 코어 규칙은 안 쓴다). 없으면 "지금 x 바로 아래".
   * 화면 1은 바구니 안 (160, 235)(형식 기록 6절 2번). 손 놓기·이 자리에서의 `move`·`via`로 이 자리를 지나는 `move`에 쓴다.
   */
  releasePoint?: [number, number];
  /** 손 놓기 연출. 캐릭터 ID 키가 있으면 그것, 없으면 `default`. */
  releaseShow?: Partial<Record<CharacterId | 'default', ShowItem[]>>;
  /** 정원이 차서 못 갈 때 연출. */
  takenShow?: ShowItem[];
  /**
   * 바닥보다 높은 자리(시소 끝)에 오르내릴 때 디딜 바닥 점(엔진 전용, 코어 규칙과 BFS는 안 쓴다, #397).
   * 이 자리로 걷는 `walk`는 이 점까지 바닥을 걸은 뒤 깡충 올라서고, 이 자리에서 떠나는 `walk`는 먼저 이 점으로 뛰어내린다.
   * 예외: `board` 자리끼리(시소 끝 ↔ 끝)는 판 위로 걷는다(깡충 없음). 정원이 차서 못 가면(`takenShow`) 이 점까지만 걸어가 멈춘다.
   * `free`·`hold` 자리에는 둘 수 없다. 화면 1 시소 끝은 판 앞 바닥(`magpie_nest.md` 1-5-2절).
   */
  board?: [number, number];
  /** 이 자리를 대상으로 다른 동사를 쓸 때 걸어갈 자리. 기본 `floor`. */
  approach?: Approach;
  /** 힌트 ②에서 가리킬 능력(핫스팟과 같음). 서는 자리도 클릭 대상이라 둘 수 있다(PR #99 리뷰). */
  hintAbility?: AbilityVerb;
  note?: string;
}

export interface HotspotVariant {
  when: { flags: Record<string, boolean> };
  box?: Box;
  approach?: Approach;
  /**
   * 이 상태의 라벨 이름 ID(#1031, `laundromat-v2.md` 8절 `かわいたタオル` → `ぬれたタオル`). 글은 `<screen>.name.<name>`.
   * 없으면 핫스팟 ID 이름. 퍼즐 판정은 안 읽는다(UI 라벨만). `box`와 같은 첫 일치 변형에서 읽는다.
   */
  name?: string;
  /**
   * `false`면 이 상태에서는 힌트 ②를 띄우지도 세지도 않는다(#1116: 빨래방 빈 통 × `squeak` = `washer_hum`인데
   * 「これはプピの担当ちゃう？」가 떴다). 핫스팟 `hintAbility`는 그대로 둔다: "장난감이 아닌 퍼즐 대상" 표시로도 쓰여서
   * (말풍선 가림, 비켜 서기, `cover.ts`) 상태마다 빼면 그쪽까지 바뀐다. 퍼즐 판정은 안 읽는다. `box`와 같은 첫 일치 변형에서 읽는다.
   */
  hint?: false;
  /**
   * 이 상태에서 대상 앞까지 걸어갈 원거리 동사(#1158, `laundromat-v2.md` 16-13-5). 목록의 동사는 `stretch`·`hand`처럼
   * 대상 옆 자리로 걸어가서 행동한다. 목록 밖 원거리 동사는 그대로 돌아서기만 한다(빨래방 `washer` 낀 동전: `["squeak"]`, `look`은 안 걸음).
   * `TURN_VERBS` 안의 동사만, `hintAbility` 있는 핫스팟만, 빈 배열·같은 동사 두 번은 검사 오류. 퍼즐 판정(`step`·BFS)과 세이브는
   * 안 읽는다(UI 연출만). `box`와 같은 첫 일치 변형에서 읽는다.
   */
  walkUp?: Verb[];
  /**
   * `walkUp` 동사로 걸어갈 때 설 발 x(#802, 화면 2 v2 1번 `bag_puff`). 없으면 바닥/높은 대상 규칙 그대로(`approachPoint`).
   * 원거리 동사는 대상이 아니라 부리·효과가 닿는 자리가 중요해서, 높은 대상 가운데 밑(봉지 x 394)이나 가장자리 옆(427)이
   * 아닌 자리가 필요할 때 쓴다. `walkUp`이 있는 같은 변형에만, 정수, 화면 걷기 영역 x 안. 걷기 영역 밖이면 검사 오류.
   * `stretch`·`hand` 같은 원래 걷는 동사와 `reachPoint`(장대 끝 점)는 안 읽는다. 퍼즐 판정·세이브도 안 읽는다(UI 연출만).
   */
  walkUpX?: number;
  /**
   * `walkUp`의 `squeak`으로 걸어갈 때 부리 점이 대상 상자 가운데 x에 오게 선다(#802, 화면 2 T8 바닥 빵 × `squeak`, Luna #1499).
   * 놓인 물건처럼 자리가 바뀌는 대상이라 `walkUpX` 고정 x를 못 쓸 때 쓴다. 부리 거리는 캐릭터 시트 `beak`가 있는 연출의 첫 칸 신호 칸
   * (`spriteBeakReach`)에서 잰다. 시트가 없으면 바닥/높은 대상 규칙 그대로. `true`만, `walkUp`에 `squeak`이 있는 같은 변형에만,
   * `walkUpX`와 같이 쓰지 않는다. 퍼즐 판정·세이브는 안 읽는다(UI 연출만).
   */
  walkUpBeak?: true;
  /**
   * 원래 걷는 동사(`APPROACH_VERBS`)가 이 상태에서 설 발 x, 동사별(#802, 화면 2 v2 테두리 빵 × `stomp` 발 x 219, Luna #1499).
   * 높은 대상 가운데 밑·바닥 대상 가장자리 옆 규칙으로 서면 그림이 다른 대상을 가릴 때 쓴다. `walkUpX`의 원래 걷는 동사 판이다.
   * 볼 방향(대상 가운데 쪽)·높은 대상 내려서기(y)·걷기 영역 자르기는 그대로다. `reachPoint`보다 먼저다.
   * 키는 `APPROACH_VERBS`만, 값은 정수·화면 걷기 영역 x 안. 퍼즐 판정·세이브는 안 읽는다(UI 연출만). `box`와 같은 첫 일치 변형에서 읽는다.
   */
  standX?: Partial<Record<Verb, number>>;
  /**
   * 쭉이가 이 상태로 내려놓을 때 놓인 점 x(놓인 상자 아래 가운데)가 들어가면 안 되는 닫힌 범위 `[왼, 오]`(#1584, 스테이지 4
   * 흠뻑 수건 T5: 건조대 스카프 바로 밑에서 짜면 물이 스카프를 지나는데 안 젖는다, 결정 19ef3403 갈래 다). `putPoint`가 모든 단계에서
   * 이 범위 밖을 고른다. 놓은 뒤 상태로 본다(`put` 규칙이 바꾼 플래그 반영). 들 물건(`pick` 대상)에만, 정수 둘·왼 ≤ 오.
   * 퍼즐 판정(`step`·BFS)·세이브는 안 읽는다(UI 연출만). `box`와 같은 첫 일치 변형에서 읽는다.
   */
  noPutX?: [number, number];
}

export interface HotspotDef {
  box: Box;
  /** 기본 `floor`. */
  approach?: Approach;
  variants?: HotspotVariant[];
  /**
   * 있음 조건(ADR-1031 3절, #1043 Kai 제안). 없으면 늘 있다. 플래그가 안 맞으면 그 핫스팟은 화면에 없다:
   * 대상 행동은 `invalid`(BFS에서도 빠짐), 클릭 판정·라벨·그림도 빠진다. `variants`와 따로 본다(첫 일치에 묻히지 않게).
   * 재료로 써서 사라지는 들 물건(`take`가 이 플래그를 끈다)과 결합으로 새로 생기는 물건(규칙이 켠다)에 쓴다.
   */
  present?: { flags: Record<string, boolean> };
  hintAbility?: AbilityVerb;
  reachPoint?: [number, number];
  /**
   * 행동 뒤 비켜 서기(`stepOffPoint`, #862)에서 몸이 이 대상 상자 폭의 이 비율까지는 덮어도 된다(0 초과 1 미만, #802 #1499 T6).
   * 없으면 예전처럼 사슬·퍼즐 대상이면 `APPROACH_GAP`까지 비킨다. UI 연출 전용이라 `step`·BFS·세이브는 안 읽는다.
   * 넓은 띠 대상(공원 v2 분수 테두리 192px)이 사슬 대상이 되면 띠를 다 비키느라 136~188px를 되돌아 걸었다.
   */
  stepOffCover?: number;
  note?: string;
}

/** 조건(ADR-0065 5절). 모두 AND. */
export interface Condition {
  who?: CharacterId[];
  at?: string[];
  flags?: Record<string, boolean>;
  has?: string[];
  lacks?: string[];
  item?: string;
  occupied?: Record<string, boolean>;
  /**
   * 쭉이 손(`PuzzleState.hands`) 조건(ADR-1031 1절). 물건 ID = 그 물건을 들고 있다, `true` = 뭔가 들고 있다, `false` = 빈손.
   * "들고 있을 때 다른 행동을 막거나 여는" 경우에만 쓴다. 든 물건으로 누르기는 `verb: "item"` + `item`으로 쓴다.
   */
  holds?: string | boolean;
}

/**
 * `via`: 이 `hold` 자리를 거쳐 떨어진 것으로 본다 → 엔진이 그 자리의 `releasePoint`에 세운다(연출 전용, 상태와 BFS는 같다).
 * 화면 1의 13번(포개짐)에서 시소에서 날아간 사람이 고리에 부딪혀 바구니로 떨어지는 경우다.
 */
export type MoveEffect = ({ who: CharacterId | 'self'; to: string } | { from: string; to: string }) & { via?: string };

/** 효과(ADR-0065 5절). set → pick/put → give/take → move → gauge 순서로 적용한다. */
export interface Effect {
  set?: Record<string, boolean>;
  /**
   * 집기(ADR-1031 1절): 규칙 대상(핫스팟 ID = 물건 ID)을 쭉이 손에 든다. 쭉이가 빈손일 때만 규칙이 맞는다.
   * 동사는 쭉이 능력(`stretch`)이어야 한다(검사 `pick-verb`).
   */
  pick?: true;
  /**
   * 내려놓기(ADR-1031 4절): 든 물건(= 규칙 대상)을 손에서 놓는다. 놓은 뒤 상태는 "안 든 물건"이라 제자리와 같다.
   * 놓는 위치는 퍼즐 상태가 아니다(엔진이 쭉이 선 x에 그린다). 쭉이가 그 물건을 들고 `free` 자리에 서 있을 때만 규칙이 맞는다.
   * 행동 모양은 `{ char: "jjuk", verb: "item", item: X, target: X }`(UI: 든 채로 쭉이 얼굴 누르기). 걷지 않는다.
   */
  put?: true;
  give?: string[];
  /** 파티 아이템에서 뺀다. 든 물건이면 손에서 없앤다(재료로 써서 사라짐, ADR-1031 3절). */
  take?: string[];
  move?: MoveEffect[];
  gauge?: number;
}

export interface RuleDef {
  id: string;
  target: string;
  verb: Verb;
  when?: Condition;
  do?: Effect;
  /** `{ "do": "here" }`가 있으면 효과 이벤트를 그 자리에, 없으면 맨 뒤에 낸다. */
  show?: RuleShowItem[];
  /**
   * 고리 종류(ADR-1031 1절 표). 사람이 단다. 검사는 종류를 추론하지 않고 태그가 모양에 맞는지만 본다.
   * 집기(`pick`)·내려놓기(`put`) 규칙에는 달지 않는다.
   */
  chain?: ChainKind;
  /**
   * 든 물건 배지 깜빡임을 켠다(결정 4c6e0105, #1196). "든 물건이 여기엔 안 맞다 → 내려놓기 쪽"을 가리키는 규칙에 사람이 단다.
   * UI 연출만 읽는다. `step`·BFS·세이브는 안 읽는다. 폴백 ② `item_held`는 표시 없이 엔진이 켠다.
   * `verb: 'item'` + `when.item`(들 물건) 규칙에만, `show`에 `say`가 있어야 한다(깜빡임은 첫 말풍선 틱에 시작).
   */
  putHint?: true;
  note?: string;
}

export type ChainKind = 'change' | 'combine' | 'use';
export const CHAIN_KINDS: readonly ChainKind[] = ['change', 'combine', 'use'];

/** 폴백 ①. 상태를 바꾸지 않는다. 예외로 게이지만 허용(다치는 실패). */
export interface HotspotFallbackDef {
  do?: { gauge?: number };
  show?: ShowItem[];
  note?: string;
}

export interface Action {
  char: CharacterId;
  verb: Verb;
  target: string;
  /** `verb === 'item'`일 때만. */
  item?: string;
}

export interface ScreenData {
  id: string;
  spots: Record<string, SpotDef>;
  hotspots: Record<string, HotspotDef>;
  /** 선언 + 초깃값. 불리언만. */
  flags: Record<string, boolean>;
  start: { at: Record<CharacterId, string>; items: string[] };
  exitFlag: string;
  onEnter?: ShowItem[];
  rules: RuleDef[];
  fallbacks?: Record<string, Partial<Record<Verb, HotspotFallbackDef>>>;
  solution?: Action[];
  /**
   * 이 화면 걷기 영역(#938). 적은 키만 공통 `WALK_AREA`(`core/config.ts`)를 덮는다. 공통 영역 안으로 줄이기만 한다.
   * 그림 바닥이 공통 위 끝(y 200)보다 낮은 화면(빨래방 바닥 y 236~, 셔터 아래 끝 244)에서 벽 띠에 서지 않게 한다.
   */
  walkArea?: { left?: number; top?: number; right?: number; bottom?: number };
  note?: string;
}

/**
 * 폴백 ② 키(#1196): 쭉이(`PICKER`)가 **손에 든 물건**을 다른 대상에 썼는데 규칙·폴백 ①이 없을 때.
 * 없으면 `item` 키로 돌아간다. 파티 아이템(`items`)은 늘 `item`이다.
 */
export const HELD_FALLBACK = 'item_held';
/**
 * 폴백 ② 키(#1181 v3 묶음 2-1 다시 #21): 쭉이 아닌 캐릭터가 **쭉이가 든 물건**에 자기 능력을 썼을 때.
 * 든 물건은 화면 대상이 아니라 규칙·폴백 ①을 안 보고 바로 이 키로 반응한다(상태·게이지 변화 0). 없으면 그 능력 키.
 * 입력(`interact.ts` 배지 자리)은 이 키가 있는 캐릭터만 이 행동을 낸다. 쭉이에게는 못 둔다(검사 `schema`).
 */
export const HELD_TARGET_FALLBACK = 'on_held';
export type CharacterFallbackKey = Verb | typeof HELD_FALLBACK | typeof HELD_TARGET_FALLBACK;

/** `content/characters.json`. 폴백 ②(캐릭터 공통 실패 리액션)와 힌트 대사. */
export interface CharactersData {
  fallbacks?: Partial<Record<CharacterId, Partial<Record<CharacterFallbackKey, { show: ShowItem[] }>>>>;
  hints?: Partial<Record<CharacterId, Partial<Record<AbilityVerb, string>>>>;
}

/** 퍼즐 상태의 전부(ADR-0065 4절). UI 상태(조작 캐릭터, 좌표, 카운터)는 넣지 않는다. */
export interface PuzzleState {
  screen: string;
  at: Record<CharacterId, string>;
  /** 선언된 플래그 전부. 키 순서는 선언 순서. */
  flags: Record<string, boolean>;
  /** 파티 공용, 정렬. */
  items: string[];
  /** 보송 게이지 0..5 (ADR-0018 G1). 행동 사이에는 항상 1..5. */
  gauge: number;
  /**
   * 쭉이(`PICKER`) 손 1칸(ADR-1031). 든 물건 ID, 없으면 빈손. 파티 `items`와 섞지 않는다.
   * 세이브하지 않는다(화면 입구에서 다시 시작, ADR-1031 3절). 기절해도 그대로다(아이템과 같음).
   */
  hands?: string;
}

/** 엔진이 순서대로 재생할 연출. 엔진은 이것으로만 반응한다. */
export type PuzzleEvent =
  | { type: 'walk'; char: CharacterId; from: string; to: string }
  | { type: 'release'; char: CharacterId; from: string; to: string }
  /** 규칙 효과 `move`로 자리가 바뀜(시소 발사 등). 걷기가 아니라 순간 배치다. */
  | { type: 'place'; char: CharacterId; from: string; to: string; via?: string }
  | { type: 'anim'; target: string; name: string; with?: WithStart; startle?: CharacterId[]; flinch?: CharacterId[] }
  | { type: 'say'; speaker: string; text: string | string[] }
  | { type: 'fx'; effect: string; target: string; with?: WithStart; startle?: CharacterId[]; flinch?: CharacterId[] }
  | { type: 'gauge'; delta: number; value: number }
  | { type: 'item'; op: 'give' | 'take'; item: string }
  | { type: 'faint'; to: Record<CharacterId, string> }
  | { type: 'clear' };

export type StepSource =
  | 'rule'
  | 'move'
  | 'hotspotFallback'
  | 'characterFallback'
  | 'release'
  | 'blocked'
  | 'invalid';

export interface StepResult {
  /** 새 객체. 입력 state는 바꾸지 않는다. */
  state: PuzzleState;
  events: PuzzleEvent[];
  source: StepSource;
  /** `source === 'rule'`일 때. */
  ruleId?: string;
}

export const GAUGE_MAX = 5;
/** 물건을 집고 드는 사람(진마씨 11/28 "줍기는 한 명만", ADR-1031 1절). 능력 동사는 `stretch`. */
export const PICKER: CharacterId = 'jjuk';
export const FLOOR = 'floor';
export const STAY = 'stay';
