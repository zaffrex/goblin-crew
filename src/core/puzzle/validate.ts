// 퍼즐 콘텐츠 검사 (ADR-0065 1절·8절 판정표 첫 줄). 의존성 없이 직접 검사한다.
// 입력은 JSON.parse 결과(unknown)다. 타입이 맞는다고 가정하지 않고 모양부터 본다.
// 실패(error)는 콘텐츠 테스트를 깨고, 경고(warning)는 출력만 한다(ADR-0018 실패/경고 구분).
// 상태 그래프가 필요한 검사(정답 도달, S3, 필수 능력, 정원 초과 경로)는 bfs.ts(#67) 몫이다.

import { CHARACTERS } from '../characters';
import { WALK_AREA, walkAreaOf } from '../config';
import {
  APPROACH_VERBS,
  CHAIN_KINDS,
  FLINCH_FACE,
  FLOOR,
  HELD_FALLBACK,
  HELD_TARGET_FALLBACK,
  PICKER,
  STAY,
  TURN_VERBS,
  VERBS,
  type AbilityVerb,
  type Action,
  type CharacterId,
  type CharactersData,
  type Condition,
  type Effect,
  type HotspotDef,
  type HotspotVariant,
  type RuleDef,
  type ScreenData,
  type SpotDef,
  type Verb,
} from './types';

export type IssueLevel = 'error' | 'warning';

export interface ValidationIssue {
  level: IssueLevel;
  /** 기계가 읽는 종류. 테스트와 집계용. */
  code: string;
  /** JSON 경로. 예: `rules[3].when.at[0]` */
  path: string;
  message: string;
}

export interface ValidationResult {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

/** ADR-0065 2절 데이터 ID 문법. 64자 이하. */
export const ID_RE = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/;
export const ID_MAX = 64;

/** ADR-0007 결정 6: 클릭 대상 최소 크기. */
export const MIN_BOX = 24;
/** ADR-0004: 내부 해상도. */
export const SCREEN_W = 480;
export const SCREEN_H = 270;
/** 말풍선 한계: 한 줄 14자, 2줄 (ADR-0065 8절, ADR-0007). */
export const LINE_MAX = 14;
export const LINES_MAX = 2;
/** HUD 영역 [x, y, w, h] (docs/design/ui-interaction.md 6절). 핫스팟·서는 자리를 두지 않는다. 경고. */
export const HUD_BOX: readonly [number, number, number, number] = [300, 4, 176, 72];
/**
 * 목표 줄 자리 [x, y, w, h] (docs/design/ui-interaction.md 6-2-2절, #349). 화면 2부터 핫스팟·서는 자리를 두지 않는다. 경고.
 * 코어가 UI 모듈을 import하지 않게 `core/hud.ts` `GOAL_ZONE`과 따로 두고, `hud.test.ts`가 `GOAL_ZONE ⊆ GOAL_BOX`를 확인한다.
 */
export const GOAL_BOX: readonly [number, number, number, number] = [4, 4, 114, 34];

type Rect = readonly [number, number, number, number];
/** 두 상자가 겹치나(맞닿기만 하면 아니다). */
const rectsOverlap = (a: Rect, b: Rect): boolean => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
/** 점이 상자 안인가(왼쪽·위 끝 포함, 오른쪽·아래 끝 제외). */
const rectHas = (r: Rect, x: number, y: number): boolean => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];

const CHAR_IDS: readonly CharacterId[] = CHARACTERS.map((c) => c.id);
const ABILITIES: readonly AbilityVerb[] = CHARACTERS.map((c) => c.ability);

/**
 * 타입 T가 가진 필드 목록(`note` 빼고). 객체 리터럴로 받아서 types.ts에 필드를 더하거나 지우거나
 * 이름을 바꾸면 여기서 typecheck가 실패한다(빠진 키 = 필수 속성 누락, 남는 키 = 초과 속성).
 */
const fieldsOf = <T>(keys: { [K in Exclude<keyof T, 'note'>]: true }): readonly string[] => Object.keys(keys);

const SCREEN_KEYS = fieldsOf<ScreenData>({
  id: true,
  spots: true,
  hotspots: true,
  flags: true,
  start: true,
  exitFlag: true,
  onEnter: true,
  rules: true,
  fallbacks: true,
  solution: true,
  walkArea: true,
});
const WALK_AREA_KEYS = fieldsOf<NonNullable<ScreenData['walkArea']>>({ left: true, top: true, right: true, bottom: true });
const START_KEYS = fieldsOf<ScreenData['start']>({ at: true, items: true });
const SPOT_KEYS = fieldsOf<SpotDef>({
  x: true,
  y: true,
  free: true,
  capacity: true,
  box: true,
  hold: true,
  releaseTo: true,
  releasePoint: true,
  releaseShow: true,
  takenShow: true,
  board: true,
  approach: true,
  hintAbility: true,
});
const HOTSPOT_KEYS = fieldsOf<HotspotDef>({ box: true, approach: true, variants: true, present: true, hintAbility: true, reachPoint: true, stepOffCover: true });
const VARIANT_KEYS = fieldsOf<HotspotVariant>({ when: true, box: true, approach: true, name: true, hint: true, walkUp: true, walkUpX: true, walkUpBeak: true, standX: true, noPutX: true });
const RULE_KEYS = fieldsOf<RuleDef>({ id: true, target: true, verb: true, when: true, do: true, show: true, chain: true, putHint: true });
const COND_KEYS = fieldsOf<Condition>({ who: true, at: true, flags: true, has: true, lacks: true, item: true, occupied: true, holds: true });
const EFFECT_KEYS = fieldsOf<Effect>({ set: true, pick: true, put: true, give: true, take: true, move: true, gauge: true });
const ACTION_KEYS = fieldsOf<Action>({ char: true, verb: true, target: true, item: true });
const CHARACTERS_KEYS = fieldsOf<CharactersData>({ fallbacks: true, hints: true });

/**
 * 경로에 키를 붙인다. ID 키는 점을 품을 수 있어서(`magpie.down`) 점이 있으면 대괄호로 쓴다:
 * `do.set["magpie.down"]`. 점 없는 키는 그대로 `spots.floor`.
 */
export const keyPath = (path: string, k: string): string => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? `${path}.${k}` : `${path}[${JSON.stringify(k)}]`);

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

class Checker {
  readonly errors: ValidationIssue[] = [];
  readonly warnings: ValidationIssue[] = [];

  err(path: string, code: string, message: string): void {
    this.errors.push({ level: 'error', code, path, message });
  }

  warn(path: string, code: string, message: string): void {
    this.warnings.push({ level: 'warning', code, path, message });
  }

  /** 객체인지, 모르는 키가 없는지(`note`는 어디서나 허용). 오타(`aproach`)를 잡는다. */
  obj(v: unknown, path: string, keys: readonly string[]): v is Obj {
    if (!isObj(v)) {
      this.err(path, 'schema', '객체여야 한다');
      return false;
    }
    for (const k of Object.keys(v)) {
      if (k !== 'note' && !keys.includes(k)) {
        this.err(keyPath(path, k), 'unknown-key', `모르는 필드: ${k} (쓸 수 있는 필드: ${[...keys, 'note'].join(', ')})`);
      }
    }
    if ('note' in v && typeof v.note !== 'string') this.err(`${path}.note`, 'schema', 'note는 문자열');
    return true;
  }

  id(v: unknown, path: string): v is string {
    if (typeof v !== 'string' || !ID_RE.test(v) || v.length > ID_MAX) {
      this.err(path, 'id', `ID 문법 위반(I1): ${JSON.stringify(v)}`);
      return false;
    }
    return true;
  }

  /** 키가 ID인 맵. 키 문법을 검사하고 [키, 값, 경로] 목록을 돌려준다. 경로는 `keyPath` 규칙을 따른다. */
  idMap(v: unknown, path: string): [string, unknown, string][] {
    if (!isObj(v)) {
      this.err(path, 'schema', '객체여야 한다');
      return [];
    }
    const out: [string, unknown, string][] = [];
    for (const [k, x] of Object.entries(v)) {
      const p = keyPath(path, k);
      if (this.id(k, p)) out.push([k, x, p]);
    }
    return out;
  }

  arr(v: unknown, path: string): unknown[] {
    if (!Array.isArray(v)) {
      this.err(path, 'schema', '배열이어야 한다');
      return [];
    }
    return v;
  }

  bool(v: unknown, path: string): void {
    if (typeof v !== 'boolean') this.err(path, 'schema', '불리언이어야 한다');
  }

  box(v: unknown, path: string): void {
    if (!Array.isArray(v) || v.length !== 4 || !v.every(isNum)) {
      this.err(path, 'schema', 'box는 [x, y, w, h] 숫자 4개');
      return;
    }
    const [x, y, w, h] = v as [number, number, number, number];
    if (w < MIN_BOX || h < MIN_BOX) this.err(path, 'box-small', `box가 ${MIN_BOX}×${MIN_BOX}보다 작다(ADR-0007 결정 6): ${w}×${h}`);
    if (x < 0 || y < 0 || x + w > SCREEN_W || y + h > SCREEN_H) {
      this.err(path, 'box-offscreen', `box가 화면(${SCREEN_W}×${SCREEN_H}) 밖으로 나간다`);
    }
    if (rectsOverlap([x, y, w, h], HUD_BOX)) this.warn(path, 'hud-overlap', 'HUD 영역과 겹친다(ui-interaction.md 6절)');
    if (rectsOverlap([x, y, w, h], GOAL_BOX)) this.warn(path, 'goal-overlap', '목표 줄 자리와 겹친다(ui-interaction.md 6-2-2절)');
  }
}

export interface ValidateContext {
  /** `content/text/ko.json`. */
  texts: Record<string, string>;
}

/** 텍스트 하나의 말풍선 한계(14자 × 2줄). 글자 수는 코드 포인트로 센다. */
export function textFits(text: string): boolean {
  const lines = text.split('\n');
  return lines.length <= LINES_MAX && lines.every((l) => [...l].length <= LINE_MAX);
}

/** `content/text/*.json` 자체 검사: 키 문법, 값은 문자열. 길이는 실제로 쓰는 곳(화면·힌트)에서 본다. */
export function validateTexts(raw: unknown): ValidationResult {
  const c = new Checker();
  for (const [, v, p] of c.idMap(raw, 'texts')) {
    if (typeof v !== 'string') c.err(p, 'schema', '문자열이어야 한다');
  }
  return { errors: c.errors, warnings: c.warnings };
}

function checkTextRef(c: Checker, ctx: ValidateContext, v: unknown, path: string): void {
  if (typeof v !== 'string') {
    c.err(path, 'schema', `텍스트 ID(content/text의 키, 문자열)여야 한다: ${JSON.stringify(v)}`);
    return;
  }
  if (!c.id(v, path)) return;
  const t = ctx.texts[v];
  if (t === undefined) c.err(path, 'ref-text', `없는 텍스트 ID: ${v}`);
  else if (!textFits(t)) c.err(path, 'text-long', `말풍선 한계(${LINE_MAX}자×${LINES_MAX}줄) 초과: ${v}`);
}

/**
 * `content/characters.json` 검사: 힌트 대사는 화자 = 캐릭터, 키 = 능력, 값 = 텍스트 ID.
 * 힌트 ②(ADR-0018 F3)는 지금 캐릭터 자기 능력이면 띄우지 않으니, 캐릭터마다 **남의 능력 전부**의
 * 힌트가 있어야 한다(없으면 힌트가 조용히 안 뜬다). 자기 능력 키는 쓰이지 않아 경고(ADR-0065 116행).
 */
export function validateCharacters(raw: unknown, ctx: ValidateContext): ValidationResult {
  const c = new Checker();
  if (c.obj(raw, 'characters', CHARACTERS_KEYS)) {
    for (const field of ['fallbacks', 'hints'] as const) {
      if (raw[field] === undefined) continue;
      for (const [who, m, p] of c.idMap(raw[field], field)) {
        if (!(CHAR_IDS as readonly string[]).includes(who)) c.err(p, 'ref-char', `없는 캐릭터: ${who}`);
        const keys: readonly string[] = field === 'hints' ? ABILITIES : who === PICKER ? [...VERBS, HELD_FALLBACK] : [...VERBS, HELD_TARGET_FALLBACK];
        for (const [k, v, kp] of c.idMap(m, p)) {
          if (!keys.includes(k)) c.err(kp, 'schema', `여기에 올 수 없는 동사: ${k}`);
          if (field === 'hints') checkTextRef(c, ctx, v, kp);
          else if (c.obj(v, kp, ['show'])) {
            // 공통 실패 리액션: 행동한 캐릭터가 화자라 `self`·캐릭터만. 자리 정보가 없으니 `@자리`는 못 쓴다.
            showList(c, ctx, v.show, `${kp}.show`, { spots: new Set(), targets: new Set(), hotspots: new Set(), self: true });
          }
        }
      }
    }
    const hints = isObj(raw.hints) ? raw.hints : {};
    for (const ch of CHARACTERS) {
      const m = isObj(hints[ch.id]) ? (hints[ch.id] as Obj) : {};
      for (const ab of ABILITIES) {
        const p = `hints.${ch.id}.${ab}`;
        if (ab === ch.ability) {
          if (m[ab] !== undefined) c.warn(p, 'hint-own-ability', `자기 능력 힌트는 띄우지 않는다(ADR-0065 4절 hintAbility): ${ab}`);
        } else if (m[ab] === undefined) {
          c.err(p, 'hint-missing', `${ch.id}의 ${ab} 힌트 대사가 없다. 이 대상에서 힌트 ②가 안 뜬다(ADR-0018 F3)`);
        }
      }
    }
  }
  return { errors: c.errors, warnings: c.warnings };
}

interface ShowScope {
  spots: ReadonlySet<string>;
  /** `anim`·`fx` 대상으로 쓸 수 있는 핫스팟·서는 자리 ID. */
  targets: ReadonlySet<string>;
  /** `say` 화자로 쓸 수 있는 핫스팟 ID(관리인·손님처럼 사람이 아닌 화자, #380). 서는 자리 ID는 화자가 아니다. */
  hotspots: ReadonlySet<string>;
  /** `self`를 쓸 수 있나(행동한 캐릭터가 있는 연출). `onEnter`는 없다. */
  self: boolean;
}

/**
 * 화자·대상: 캐릭터 ID, `self`, `@자리`. `anim`·`fx`는 핫스팟·서는 자리도 된다.
 * `say` 화자는 핫스팟까지만 된다(ADR-0065 5절 2026-11-19 개정, #380). 말풍선은 핫스팟 상자에 붙는다(`main.ts` `speakerBox`).
 */
function checkActorRef(c: Checker, v: unknown, path: string, scope: ShowScope, allowTargets: boolean): void {
  if (typeof v !== 'string') {
    c.err(path, 'schema', '문자열이어야 한다');
    return;
  }
  if (v === 'self') {
    if (!scope.self) c.err(path, 'ref-self', '여기서는 행동한 캐릭터가 없어 self를 쓸 수 없다');
    return;
  }
  if (v.startsWith('@')) {
    if (!scope.spots.has(v.slice(1))) c.err(path, 'ref-spot', `없는 자리: ${v}`);
    return;
  }
  if ((CHAR_IDS as readonly string[]).includes(v)) return;
  if (allowTargets && scope.targets.has(v)) return;
  if (!allowTargets && scope.hotspots.has(v)) return;
  c.err(path, 'ref-actor', `없는 ${allowTargets ? '대상' : '화자'}: ${v}`);
}

/**
 * 효과 위치 표시 `{ "do": "here" }`(ADR-0065 5절, #206)를 쓸 수 있는 연출인지. 규칙 `show`만 넘긴다.
 * `effect`는 그 규칙의 `do`(검사 전 원본)다.
 */
interface DoHereScope {
  effect: unknown;
}

/** 이벤트를 내는 효과 키. `set`은 이벤트가 없어서 표시를 옮겨도 아무것도 안 바뀐다. */
const EVENT_EFFECT_KEYS = ['give', 'take', 'move', 'gauge'] as const satisfies readonly (keyof Effect)[];

function showList(c: Checker, ctx: ValidateContext, raw: unknown, path: string, scope: ShowScope, doHere?: DoHereScope): void {
  if (raw === undefined) return;
  let marked: string | undefined;
  // `with` 묶음(#1440): 앞 줄 종류와 지금 묶음에 든 물건.
  let prevKind: string | undefined;
  // `with: { frame }`(2026-12-12 개정): 바로 앞 줄이 캐릭터 연출인가.
  let prevCharAnim = false;
  let bundle = new Set<string>();
  c.arr(raw, path).forEach((item, i) => {
    const p = `${path}[${i}]`;
    const kinds = isObj(item) ? Object.keys(item).filter((k) => k !== 'note' && k !== 'with' && k !== 'startle' && k !== 'flinch') : [];
    if (!isObj(item) || kinds.length !== 1) {
      c.err(p, 'schema', '연출 한 줄은 anim·say·fx 중 하나만 가진 객체');
      prevKind = undefined;
      return;
    }
    const [kind] = kinds;
    const v = item[kind as string];
    const before = prevKind;
    const beforeCharAnim = prevCharAnim;
    prevKind = kind;
    prevCharAnim = kind === 'anim' && Array.isArray(v) && typeof v[0] === 'string' && isCharTarget(v[0]);
    if (item.startle !== undefined) checkStartle(c, item.startle, `${p}.startle`, kind!, v);
    if (item.flinch !== undefined) checkFlinch(c, item.flinch, `${p}.flinch`, item.startle);
    if (item.with !== undefined) {
      checkWith(c, item.with, `${p}.with`, kind!, v, before, beforeCharAnim, bundle);
    } else if (Array.isArray(v)) {
      const obj = kind === 'anim' ? v[0] : kind === 'fx' ? v[1] : undefined;
      bundle = new Set(typeof obj === 'string' ? [obj] : []);
    } else {
      bundle = new Set();
    }
    if (kind === 'do') {
      if (!doHere) c.err(`${p}.do`, 'do-here', '효과 위치 표시 { "do": "here" }는 규칙(rules[].show)에서만 쓸 수 있다');
      else if (v !== 'here') c.err(`${p}.do`, 'schema', '효과 위치 표시 값은 "here"만');
      else if (marked !== undefined) c.err(p, 'do-here', `효과 위치 표시는 한 번만(먼저 ${marked})`);
      else if (doHere.effect === undefined) c.err(p, 'do-here', '이 규칙에는 do가 없어 옮길 효과 이벤트가 없다');
      else if (isObj(doHere.effect) && !EVENT_EFFECT_KEYS.some((k) => (doHere.effect as Obj)[k] !== undefined)) {
        c.warn(p, 'do-here-noop', 'do에 이벤트를 내는 효과(give·take·move·gauge)가 없어 표시가 아무것도 바꾸지 않는다');
      }
      marked ??= p;
      return;
    }
    if (!Array.isArray(v) || v.length !== 2) {
      c.err(`${p}.${kind}`, 'schema', '[대상, 값] 2개 배열');
      return;
    }
    if (kind === 'say') {
      checkActorRef(c, v[0], `${p}.say[0]`, scope, false);
      const texts: unknown[] = Array.isArray(v[1]) ? v[1] : [v[1]];
      if (texts.length === 0) c.err(`${p}.say[1]`, 'schema', '텍스트 배열이 비었다');
      texts.forEach((t, j) => checkTextRef(c, ctx, t, Array.isArray(v[1]) ? `${p}.say[1][${j}]` : `${p}.say[1]`));
    } else if (kind === 'anim') {
      checkActorRef(c, v[0], `${p}.anim[0]`, scope, true);
      c.id(v[1], `${p}.anim[1]`);
    } else if (kind === 'fx') {
      c.id(v[0], `${p}.fx[0]`);
      checkActorRef(c, v[1], `${p}.fx[1]`, scope, true);
    } else {
      c.err(`${p}.${kind}`, 'unknown-key', `모르는 연출: ${kind}`);
    }
  });
}

/**
 * 곁 놀람 `startle`(#1440 안건 5): 큰 웃음 물건 anim·fx 줄이 시작하는 틱에 제자리에서 뜰 사람.
 * 값은 캐릭터 ID 배열(1개 이상, 겹침 금지), 물건 anim·물건 대상 fx 줄에만(캐릭터 연출·캐릭터 대상 fx·`self`·`@자리`·`say` 금지).
 * fx 줄은 소리 글자에 놀라게 할 때 쓴다(#1440 Luna 12/9: 선제 길은 `lean_fall`과 `カシャン` 사이 12틱).
 */
function checkStartle(c: Checker, v: unknown, path: string, kind: string, line: unknown): void {
  if (kind !== 'anim' && kind !== 'fx') {
    c.err(path, 'show-startle', `startle은 anim·fx 줄에만(이 줄: ${kind})`);
    return;
  }
  if (!Array.isArray(v) || v.length === 0) {
    c.err(path, 'schema', 'startle은 캐릭터 ID 1개 이상 배열');
    return;
  }
  const seen = new Set<string>();
  v.forEach((id, i) => {
    if (typeof id !== 'string' || !(CHAR_IDS as readonly string[]).includes(id)) c.err(`${path}[${i}]`, 'show-startle', `startle은 캐릭터 ID만: ${String(id)}`);
    else if (seen.has(id)) c.err(`${path}[${i}]`, 'show-startle', `startle에 같은 사람이 두 번: ${id}`);
    else seen.add(id);
  });
  const obj: unknown = Array.isArray(line) ? line[kind === 'fx' ? 1 : 0] : undefined;
  if (typeof obj === 'string' && (obj === 'self' || obj.startsWith('@') || (CHAR_IDS as readonly string[]).includes(obj))) {
    c.err(path, 'show-startle', `startle은 물건 줄에만(캐릭터 줄: ${obj})`);
  }
}

/**
 * 놀람 뒤 얼굴 `flinch`(#1440 안건 5): 같은 줄 `startle`에 적은 사람 중 당한·겁먹은 얼굴로 대기열이 빌 때까지 서 있을 사람.
 * 줄마다 적는다(선제 길처럼 이긴 쪽에는 안 단다). 값은 캐릭터 ID 배열(1개 이상, 겹침 금지), 같은 줄 `startle` 안, `FLINCH_FACE`에 칸이 있는 사람만.
 * `startle`만 있고 `flinch`가 없는 줄은 막지 않는다(빨래방 `gap_hook_keep`처럼 일부러 뺀 줄과 못 가른다).
 */
function checkFlinch(c: Checker, v: unknown, path: string, startle: unknown): void {
  if (!Array.isArray(v) || v.length === 0) {
    c.err(path, 'schema', 'flinch는 캐릭터 ID 1개 이상 배열');
    return;
  }
  const jumps = Array.isArray(startle) ? (startle as unknown[]) : [];
  const seen = new Set<string>();
  v.forEach((id, i) => {
    const q = `${path}[${i}]`;
    if (typeof id !== 'string' || !(CHAR_IDS as readonly string[]).includes(id)) c.err(q, 'show-flinch', `flinch는 캐릭터 ID만: ${String(id)}`);
    else if (seen.has(id)) c.err(q, 'show-flinch', `flinch에 같은 사람이 두 번: ${id}`);
    else if (!jumps.includes(id)) c.err(q, 'show-flinch', `flinch는 같은 줄 startle에 있는 사람만: ${id}`);
    else if (!FLINCH_FACE[id as CharacterId]) c.err(q, 'show-flinch', `놀람 뒤 얼굴 칸이 없는 사람: ${id}`);
    if (typeof id === 'string') seen.add(id);
  });
}

/** 캐릭터 대상(캐릭터 ID·`self`·`@자리`). `with` 줄은 이 대상에 못 단다. */
function isCharTarget(t: string): boolean {
  return t === 'self' || t.startsWith('@') || (CHAR_IDS as readonly string[]).includes(t);
}

/**
 * 연출 줄 `with`(#1440): 앞 줄과 같이 시작하는 물건 줄.
 * 값은 `true` 또는 `{ "frame": n }`. 물건 anim·물건 대상 fx 줄에만(캐릭터·`self`·`@자리` 금지), 앞 줄이 anim·fx일 때만(첫 줄·`say`·`do` 뒤 금지), 한 묶음에 같은 물건 두 번 금지.
 * `{ "frame": n }`은 n이 1 이상 정수이고, 바로 앞 줄이 캐릭터 연출일 때만(그 연출 n번 칸이 시작되는 틱에 뜬다). 칸 수 안인지는 시트를 읽는 `tests/art/show-with-frame.test.ts`가 본다.
 * 규칙은 ADR-0065 5절 "같이 시작 `with`"(2026-12-09 개정, `frame`은 2026-12-12 개정).
 */
function checkWith(c: Checker, w: unknown, path: string, kind: string, v: unknown, before: string | undefined, beforeCharAnim: boolean, bundle: Set<string>): void {
  const frame = isObj(w) ? w.frame : undefined;
  if (w !== true && !(isObj(w) && Object.keys(w).length === 1 && typeof frame === 'number' && Number.isInteger(frame) && frame >= 1)) {
    c.err(path, 'schema', 'with 값은 true 또는 { "frame": 1 이상 정수 }만');
    return;
  }
  if (kind !== 'anim' && kind !== 'fx') {
    c.err(path, 'show-with', `with는 anim·fx 줄에만(이 줄: ${kind})`);
    return;
  }
  if (before !== 'anim' && before !== 'fx') {
    c.err(path, 'show-with', before === undefined ? 'with는 첫 줄에 못 쓴다(같이 시작할 앞 줄이 없다)' : `with는 anim·fx 줄 뒤에만(앞 줄: ${before})`);
    return;
  }
  if (w !== true && !beforeCharAnim) {
    c.err(path, 'show-with', 'with { frame }은 캐릭터 연출 바로 뒤에만(그 연출의 칸을 센다)');
    return;
  }
  if (!Array.isArray(v)) return;
  const obj: unknown = kind === 'anim' ? v[0] : v[1];
  if (typeof obj !== 'string') return;
  if (isCharTarget(obj)) {
    c.err(path, 'show-with', `with는 물건 줄에만(캐릭터 연출은 차례로 돈다): ${obj}`);
    return;
  }
  if (bundle.has(obj)) c.err(path, 'show-with', `한 with 묶음에 같은 물건이 두 번: ${obj}`);
  bundle.add(obj);
}

/**
 * 화면 하나 검사. `ScreenData`로 써도 되는지(엔진·BFS가 예외 없이 돌 수 있는지)를 본다.
 * errors가 비어 있을 때만 `as ScreenData`로 쓴다.
 */
export function validateScreen(raw: unknown, ctx: ValidateContext): ValidationResult {
  const c = new Checker();
  const done = (): ValidationResult => ({ errors: c.errors, warnings: c.warnings });
  if (!c.obj(raw, 'screen', SCREEN_KEYS)) return done();
  for (const k of ['id', 'spots', 'hotspots', 'flags', 'start', 'exitFlag', 'rules']) {
    if (raw[k] === undefined) c.err(k, 'schema', `필수 필드 없음: ${k}`);
  }
  c.id(raw.id, 'id');

  // --- 선언: 서는 자리, 핫스팟, 플래그 ---
  const spotEntries = c.idMap(raw.spots, 'spots');
  const hotspotEntries = c.idMap(raw.hotspots, 'hotspots');
  const spots = new Map(spotEntries.flatMap(([k, v]): [string, Obj][] => (isObj(v) ? [[k, v]] : [])));
  const spotIds = new Set(spotEntries.map(([k]) => k));
  const targetIds = new Set([...spotIds, ...hotspotEntries.map(([k]) => k)]);
  const flagIds = new Set<string>();
  for (const [k, v, p] of c.idMap(raw.flags, 'flags')) {
    c.bool(v, p);
    flagIds.add(k);
  }
  for (const [k, , p] of hotspotEntries) {
    if (spotIds.has(k)) c.err(p, 'dup-id', `핫스팟과 서는 자리 ID가 같다(같은 이름공간): ${k}`);
  }
  if (spotIds.has(STAY)) c.err(`spots.${STAY}`, 'reserved', `\`${STAY}\`는 예약어라 자리 ID로 못 쓴다`);
  // 화자·대상 이름은 캐릭터 ID·`self`를 먼저 찾는다(`checkActorRef`, `step` `resolveWho`). 같은 ID면 조용히 캐릭터에게 간다(#438).
  for (const [k, , p] of [...spotEntries, ...hotspotEntries]) {
    if (k === 'self' || (CHAR_IDS as readonly string[]).includes(k)) c.err(p, 'reserved', `\`${k}\`는 캐릭터 ID·self라 자리·핫스팟 ID로 못 쓴다`);
  }

  const isHold = (id: string): boolean => spots.get(id)?.hold === true;
  const isFree = (id: string): boolean => spots.get(id)?.free === true;
  const hotspotIds = new Set(hotspotEntries.map(([k]) => k));
  const scope = (self: boolean): ShowScope => ({ spots: spotIds, targets: targetIds, hotspots: hotspotIds, self });

  const spotRef = (v: unknown, path: string): v is string => {
    if (typeof v !== 'string' || !spotIds.has(v)) {
      c.err(path, 'ref-spot', `없는 자리: ${JSON.stringify(v)}`);
      return false;
    }
    return true;
  };
  const flagRef = (v: string, path: string): void => {
    if (!flagIds.has(v)) c.err(path, 'ref-flag', `선언 안 된 플래그: ${v}`);
  };
  const flagMap = (v: unknown, path: string): void => {
    for (const [k, x, p] of c.idMap(v, path)) {
      flagRef(k, p);
      c.bool(x, p);
    }
  };
  const charRef = (v: unknown, path: string, allowSelf: boolean): void => {
    if (allowSelf && v === 'self') return;
    if (!(CHAR_IDS as readonly unknown[]).includes(v)) c.err(path, 'ref-char', `없는 캐릭터: ${JSON.stringify(v)}`);
  };
  /** 쓰인 hintAbility [경로, 능력, 대상]. 규칙을 다 읽은 뒤 그 능력이 그 대상으로 이어지는지 본다. */
  const hintUses: [string, string, string][] = [];
  const ability = (v: unknown, path: string, target: string): void => {
    if (!(ABILITIES as readonly unknown[]).includes(v)) c.err(path, 'hint-ability', `hintAbility는 능력 동사(${ABILITIES.join('/')})`);
    else hintUses.push([path, v as string, target]);
  };
  /** 점 [x, y]가 화면 안인지(오류), HUD·목표 줄 자리와 겹치는지(경고). 서는 자리 x, y와 releasePoint·board에 쓴다. */
  const point = (x: number, y: number, path: string): boolean => {
    if (x < 0 || y < 0 || x > SCREEN_W || y > SCREEN_H) {
      c.err(path, 'point-offscreen', `좌표 (${x}, ${y})가 화면(${SCREEN_W}×${SCREEN_H}) 밖이다`);
      return false;
    }
    if (rectHas(HUD_BOX, x, y)) c.warn(path, 'hud-overlap', 'HUD 영역 안이다(ui-interaction.md 6절)');
    if (rectHas(GOAL_BOX, x, y)) c.warn(path, 'goal-overlap', '목표 줄 자리 안이다(ui-interaction.md 6-2-2절)');
    return true;
  };
  // --- 걷기 영역(#938): 적은 키는 정수, 공통 `WALK_AREA` 안으로 줄이기만, left < right·top < bottom. 틀리면 공통 값으로 본다. ---
  let area: { left: number; top: number; right: number; bottom: number } = WALK_AREA;
  if (raw.walkArea !== undefined && c.obj(raw.walkArea, 'walkArea', WALK_AREA_KEYS)) {
    const wa = raw.walkArea as Obj;
    let ok = true;
    for (const k of WALK_AREA_KEYS) {
      const v = wa[k];
      if (v === undefined) continue;
      const min = k === 'left' || k === 'right' ? WALK_AREA.left : WALK_AREA.top;
      const max = k === 'left' || k === 'right' ? WALK_AREA.right : WALK_AREA.bottom;
      if (!isInt(v) || v < min || v > max) {
        c.err(`walkArea.${k}`, 'walk-area', `walkArea.${k}는 공통 걷기 영역 안 정수(${min}~${max})`);
        ok = false;
      }
    }
    const merged = walkAreaOf({ walkArea: wa as NonNullable<ScreenData['walkArea']> });
    if (ok && (merged.left >= merged.right || merged.top >= merged.bottom)) {
      c.err('walkArea', 'walk-area', `walkArea가 비었다(x ${merged.left}~${merged.right}, y ${merged.top}~${merged.bottom})`);
      ok = false;
    }
    if (ok) area = merged;
  }
  const inArea = (x: number, y: number): boolean => x >= area.left && x <= area.right && y >= area.top && y <= area.bottom;
  const areaText = (): string => `x ${area.left}~${area.right}, y ${area.top}~${area.bottom}`;
  /** 바닥에 설 점 [x, y](releasePoint, board): 모양, 화면 안, 걷기 영역 안. 영역 밖이면 `areaCode` 오류. */
  const floorPoint = (v: unknown, path: string, key: string, areaCode: string): void => {
    if (!(Array.isArray(v) && v.length === 2 && v.every(isNum))) return c.err(path, 'schema', `${key}는 [x, y]`);
    const [x, y] = v as [number, number];
    if (point(x, y, path) && !inArea(x, y)) c.err(path, areaCode, `${key} (${x}, ${y})가 걷기 영역 밖이다(${areaText()})`);
  };
  /** 걸어갈 자리: 있는 자리거나 `stay`. `hold` 자리는 걸어서 못 가니(`goTo` invalid) `step`이 예외를 던진다. */
  const approachDest = (v: unknown, path: string): void => {
    if (v === STAY) return;
    if (spotRef(v, path) && isHold(v)) c.err(path, 'approach-hold', `approach가 hold 자리를 가리킨다(걸어서 못 감): ${v}`);
  };
  /** `allowFrom`: 바깥 맵만 `from`(지금 선 자리별 예외, #688)을 가질 수 있다. `from` 안은 자리 ID·`stay` 또는 동사별 맵. */
  const approach = (v: unknown, path: string, allowFrom = true): void => {
    if (v === undefined) return;
    if (typeof v === 'string') return approachDest(v, path);
    if (!isObj(v)) return c.err(path, 'schema', 'approach는 자리 ID 또는 동사별 맵');
    for (const [k, x] of Object.entries(v)) {
      const kp = keyPath(path, k);
      if (k === 'from' && allowFrom) {
        if (!isObj(x)) {
          c.err(kp, 'schema', 'approach.from은 {지금 선 자리: 자리 ID·stay 또는 동사별 맵}');
          continue;
        }
        for (const [at, y] of Object.entries(x)) {
          const ap = keyPath(kp, at);
          if (!spotRef(at, ap)) continue;
          // `hold` 자리에서 하는 행동은 손 놓기가 먼저라(5절 1단계) approach까지 안 온다.
          if (isHold(at)) c.warn(ap, 'approach-unused', `hold 자리(${at})에 선 사람의 행동은 approach를 쓰지 않는다(ADR-0065 5절 1단계)`);
          approach(y, ap, false);
        }
        continue;
      }
      if (k !== 'default' && !(VERBS as readonly string[]).includes(k)) {
        c.err(kp, 'approach-verb', `approach 맵의 키는 동사나 default${allowFrom ? '·from' : ''}: ${k}`);
        continue;
      }
      if (k === 'move' || k === 'look') c.warn(kp, 'approach-unused', `${k}는 approach를 쓰지 않는다(ADR-0065 5절 2단계)`);
      approachDest(x, kp);
    }
  };

  /**
   * 핫스팟 변형 `walkUp`(#1158): 이 상태에서 걸어갈 원거리 동사 목록. 원거리 동사(`TURN_VERBS`)만, 퍼즐 대상(`hintAbility`)에만.
   * 빈 배열·같은 동사 두 번은 뜻 없는 줄이라 오류다(`laundromat-v2.md` 16-13-5).
   */
  const walkUp = (v: unknown, path: string, puzzleTarget: boolean): void => {
    if (!Array.isArray(v)) return c.err(path, 'schema', 'walkUp은 원거리 동사 목록');
    if (v.length === 0) c.err(path, 'schema', 'walkUp이 비었다(걸을 동사가 없으면 줄을 지운다)');
    if (!puzzleTarget) c.err(path, 'schema', 'walkUp은 hintAbility 있는 핫스팟(퍼즐 대상)에만');
    const seen = new Set<unknown>();
    v.forEach((verb, i) => {
      const vp = `${path}[${i}]`;
      if (!(TURN_VERBS as readonly unknown[]).includes(verb)) c.err(vp, 'schema', `walkUp은 원거리 동사(${TURN_VERBS.join('/')})만: ${JSON.stringify(verb)}`);
      else if (seen.has(verb)) c.err(vp, 'schema', `walkUp에 같은 동사가 두 번: ${String(verb)}`);
      seen.add(verb);
    });
  };

  // --- 서는 자리 ---
  const floor = spots.get(FLOOR);
  if (!floor) c.err(`spots.${FLOOR}`, 'floor', `\`${FLOOR}\` 자리가 없다(화면마다 하나, free: true)`);
  else if (floor.free !== true) c.err(`spots.${FLOOR}.free`, 'floor', `\`${FLOOR}\`는 free: true여야 한다`);
  for (const [sid, s, p] of spotEntries) {
    if (!c.obj(s, p, SPOT_KEYS)) continue;
    if (!isNum(s.x) || !isNum(s.y)) c.err(p, 'schema', 'x, y는 숫자');
    else if (point(s.x, s.y, p) && s.box === undefined && s.hold !== true && !inArea(s.x, s.y)) {
      // 상자 없는 걷기 자리(`floor`·`fountain_seat`)는 발 점이다. 엔진은 처음 배치·`walkTo`에서 영역 안으로 조용히 옮기니(scene.ts
      // `clampToArea`) 영역 밖이면 그림에서 정한 자리와 실제로 서는 자리가 달라진다(#944). 상자 있는 자리(물건 위)와 hold는 영역과 무관하다.
      c.err(p, 'spot-area', `상자 없는 자리 (${s.x}, ${s.y})가 걷기 영역 밖이다(${areaText()})`);
    }
    if (s.free !== undefined) c.bool(s.free, `${p}.free`);
    if (s.hold !== undefined) c.bool(s.hold, `${p}.hold`);
    if (s.capacity !== undefined && (!isInt(s.capacity) || s.capacity < 1)) c.err(`${p}.capacity`, 'schema', 'capacity는 1 이상 정수');
    if (s.box !== undefined) c.box(s.box, `${p}.box`);
    if (s.hold === true) {
      if (s.free === true) c.err(p, 'hold-free', 'hold 자리는 free일 수 없다');
      if (s.releaseTo === undefined) c.err(`${p}.releaseTo`, 'hold-release', 'hold 자리는 releaseTo가 필수');
      else if (spotRef(s.releaseTo, `${p}.releaseTo`) && !isFree(s.releaseTo)) {
        c.err(`${p}.releaseTo`, 'hold-release', `releaseTo는 free: true 자리여야 한다: ${s.releaseTo}`);
      }
      // 손 놓으면 releaseTo(free 자리 = 바닥)에 그 점으로 떨어지고, 거기서 다시 걷는다. 바닥 영역 밖이면
      // 다음 걷기 첫 틱에 영역 안으로 튄다(scene.ts clampToArea).
      if (s.releasePoint !== undefined) floorPoint(s.releasePoint, `${p}.releasePoint`, 'releasePoint', 'release-point-area');
    } else {
      for (const k of ['releaseTo', 'releasePoint', 'releaseShow']) if (s[k] !== undefined) c.err(`${p}.${k}`, 'schema', `${k}는 hold 자리에만`);
    }
    // 오르내릴 바닥 점(#397): 걸어서 가는 높은 자리에만 뜻이 있다. 바닥(free)은 이미 바닥이고, hold는 걸어서 못 간다.
    if (s.board !== undefined) {
      if (s.free === true || s.hold === true) c.err(`${p}.board`, 'schema', 'board는 free·hold가 아닌 자리에만');
      else floorPoint(s.board, `${p}.board`, 'board', 'board-area');
    }
    if (s.releaseShow !== undefined) {
      for (const [k, list, kp] of c.idMap(s.releaseShow, `${p}.releaseShow`)) {
        if (k !== 'default') charRef(k, kp, false);
        showList(c, ctx, list, kp, scope(true));
      }
    }
    showList(c, ctx, s.takenShow, `${p}.takenShow`, scope(true));
    approach(s.approach, `${p}.approach`);
    if (s.hintAbility !== undefined) ability(s.hintAbility, `${p}.hintAbility`, sid);
  }

  // --- 핫스팟 ---
  // 있음 조건(ADR-1031): 핫스팟 ID → 플래그. 아래 `take-leaves-item` 검사가 쓴다.
  const presentOf = new Map<string, Obj>();
  // 내려놓기 금지 띠(`noPutX`)를 단 핫스팟. 들 물건인지는 규칙을 읽은 뒤 본다.
  const noPutSpots: { id: string; path: string }[] = [];
  for (const [hid, h, p] of hotspotEntries) {
    if (!c.obj(h, p, HOTSPOT_KEYS)) continue;
    if (h.present !== undefined && c.obj(h.present, `${p}.present`, ['flags'])) {
      if (isObj(h.present.flags) && Object.keys(h.present.flags).length > 0) {
        flagMap(h.present.flags, `${p}.present.flags`);
        presentOf.set(hid, h.present.flags);
      } else c.err(`${p}.present.flags`, 'schema', 'present.flags는 플래그 하나 이상');
    }
    c.box(h.box, `${p}.box`);
    approach(h.approach, `${p}.approach`);
    if (h.hintAbility !== undefined) ability(h.hintAbility, `${p}.hintAbility`, hid);
    if (h.reachPoint !== undefined && !(Array.isArray(h.reachPoint) && h.reachPoint.length === 2 && h.reachPoint.every(isNum))) {
      c.err(`${p}.reachPoint`, 'schema', 'reachPoint는 [x, y]');
    }
    if (h.stepOffCover !== undefined && !(isNum(h.stepOffCover) && h.stepOffCover > 0 && h.stepOffCover < 1)) {
      c.err(`${p}.stepOffCover`, 'schema', 'stepOffCover는 0 초과 1 미만 숫자(덮어도 되는 폭 비율)');
    }
    if (h.variants !== undefined) {
      c.arr(h.variants, `${p}.variants`).forEach((v, i) => {
        const vp = `${p}.variants[${i}]`;
        if (!c.obj(v, vp, VARIANT_KEYS)) return;
        if (c.obj(v.when, `${vp}.when`, ['flags'])) flagMap(v.when.flags, `${vp}.when.flags`);
        if (v.box !== undefined) c.box(v.box, `${vp}.box`);
        approach(v.approach, `${vp}.approach`);
        // 상태별 라벨 이름(#1031): 글이 없으면 라벨에 키가 그대로 뜬다.
        if (v.name !== undefined && c.id(v.name, `${vp}.name`) && typeof raw.id === 'string' && ctx.texts[`${raw.id}.name.${v.name}`] === undefined) {
          c.err(`${vp}.name`, 'ref-text', `없는 이름 글: ${raw.id}.name.${v.name}`);
        }
        // 힌트 ② 끄기(#1116): 끌 수만 있고, 끌 힌트(`hintAbility`)가 있는 핫스팟에만 둔다.
        if (v.hint !== undefined && v.hint !== false) c.err(`${vp}.hint`, 'schema', 'hint는 false만(이 상태에서 힌트 ② 끄기)');
        else if (v.hint === false && h.hintAbility === undefined) c.err(`${vp}.hint`, 'schema', '끌 힌트가 없다: 핫스팟에 hintAbility가 없음');
        if (v.walkUp !== undefined) walkUp(v.walkUp, `${vp}.walkUp`, h.hintAbility !== undefined);
        // 걸어갈 발 x(#802): 걸을 동사가 있는 줄에만. 엔진은 걷기 영역 안으로 조용히 자르니 밖이면 적은 자리와 서는 자리가 달라진다.
        if (v.walkUpX !== undefined) {
          if (!isInt(v.walkUpX)) c.err(`${vp}.walkUpX`, 'schema', 'walkUpX는 정수(발 x)');
          else if (v.walkUp === undefined) c.err(`${vp}.walkUpX`, 'schema', 'walkUpX는 walkUp이 있는 변형에만');
          else if (v.walkUpX < area.left || v.walkUpX > area.right) c.err(`${vp}.walkUpX`, 'spot-area', `walkUpX ${v.walkUpX}가 걷기 영역 밖이다(${areaText()})`);
        }
        // 부리 맞추기(#802 T8): 삑으로 걸을 때만 뜻이 있고, 고정 x와 같이 쓰면 어느 쪽이 이기는지 데이터로 안 보인다.
        if (v.walkUpBeak !== undefined) {
          if (v.walkUpBeak !== true) c.err(`${vp}.walkUpBeak`, 'schema', 'walkUpBeak는 true만');
          else if (!Array.isArray(v.walkUp) || !v.walkUp.includes('squeak')) c.err(`${vp}.walkUpBeak`, 'schema', 'walkUpBeak는 walkUp에 squeak이 있는 변형에만');
          else if (v.walkUpX !== undefined) c.err(`${vp}.walkUpBeak`, 'schema', 'walkUpBeak와 walkUpX는 같이 쓰지 않는다');
        }
        // 내려놓기 금지 띠(#1584): 정수 둘, 왼 ≤ 오. 들 물건인지는 규칙을 다 읽은 뒤 본다(`pickIds`).
        if (v.noPutX !== undefined) {
          const n = v.noPutX as unknown;
          if (!(Array.isArray(n) && n.length === 2 && isInt(n[0]) && isInt(n[1]) && n[0] <= n[1])) c.err(`${vp}.noPutX`, 'schema', 'noPutX는 [왼, 오] 정수 둘(왼 ≤ 오, 놓인 점 x)');
          else noPutSpots.push({ id: hid, path: `${vp}.noPutX` });
        }
        // 원래 걷는 동사의 발 x(#802 #1499): walkUpX와 같은 이유로 걷기 영역 밖이면 오류.
        if (v.standX !== undefined) {
          if (!isObj(v.standX) || Object.keys(v.standX).length === 0) c.err(`${vp}.standX`, 'schema', 'standX는 비지 않은 { 동사: 발 x } 맵');
          else {
            for (const [verb, x] of Object.entries(v.standX)) {
              const sp = `${vp}.standX.${verb}`;
              if (!(APPROACH_VERBS as readonly string[]).includes(verb)) c.err(sp, 'schema', `standX 키는 걷는 동사(${APPROACH_VERBS.join('/')})만: ${verb}`);
              else if (!isInt(x)) c.err(sp, 'schema', 'standX 값은 정수(발 x)');
              else if (x < area.left || x > area.right) c.err(sp, 'spot-area', `standX ${x}가 걷기 영역 밖이다(${areaText()})`);
            }
          }
        }
      });
    }
  }

  // --- 아이템: 선언 목록이 없으니 start.items + 규칙 give가 "있는 아이템"이다 ---
  // 쭉이가 들 수 있는 물건(ADR-1031) = `pick` 규칙의 대상 핫스팟. 같은 ID로 `item`·`take`·`holds`에서 부른다.
  const itemIds = new Set<string>();
  const pickIds = new Set<string>();
  const ruleList = c.arr(raw.rules, 'rules');
  const collectItems = (v: unknown, path: string): void => {
    c.arr(v, path).forEach((x, i) => {
      if (c.id(x, `${path}[${i}]`)) itemIds.add(x);
    });
  };
  ruleList.forEach((r, i) => {
    if (isObj(r) && isObj(r.do) && r.do.give !== undefined) collectItems(r.do.give, `rules[${i}].do.give`);
  });
  ruleList.forEach((r) => {
    if (isObj(r) && isObj(r.do) && r.do.pick === true && typeof r.target === 'string' && hotspotIds.has(r.target)) pickIds.add(r.target);
  });
  // 파티 아이템과 들 물건이 같은 ID면 `take`·`item`이 어느 쪽인지 모호하다(손과 items를 섞지 않는다, ADR-1031 3절).
  for (const id of pickIds) if (itemIds.has(id)) c.err('rules', 'hands-item-overlap', `들 물건과 파티 아이템이 같은 ID: ${id}`);
  for (const id of pickIds) itemIds.add(id);
  for (const n of noPutSpots) if (!pickIds.has(n.id)) c.err(n.path, 'schema', `noPutX는 들 물건(pick 규칙 있음)에만: ${n.id}`);
  // `stepOffCover`는 비켜 서기가 피하는 낮은 퍼즐 대상(`hintAbility` 또는 `chain`·`pick` 규칙 대상, `scene.ts` `lowPuzzleTargets`)에만 효과가 있다.
  // 그 밖 핫스팟에 달면 아무 일도 없다. UI 전용이라 오류가 아니라 경고(#1533, Ben #1499).
  const chainIds = new Set<string>();
  ruleList.forEach((r) => {
    if (isObj(r) && typeof r.target === 'string' && (r.chain !== undefined || (isObj(r.do) && r.do.pick === true))) chainIds.add(r.target);
  });
  for (const [hid, h, p] of hotspotEntries) {
    if (!isObj(h) || h.stepOffCover === undefined || h.hintAbility !== undefined || chainIds.has(hid)) continue;
    c.warn(`${p}.stepOffCover`, 'step-off-cover-unused', `${hid}는 hintAbility도 chain·pick 규칙도 없어 비켜 서기가 원래 안 피한다. stepOffCover가 아무것도 안 바꾼다`);
  }
  const itemRef = (v: unknown, path: string): void => {
    if (!c.id(v, path)) return;
    if (!itemIds.has(v)) c.err(path, 'ref-item', `어디서도 얻을 수 없는 아이템: ${v}`);
  };

  // --- 시작 상태, 출구 ---
  if (c.obj(raw.start, 'start', START_KEYS)) {
    const start = raw.start;
    if (start.items !== undefined) collectItems(start.items, 'start.items');
    else c.err('start.items', 'schema', '필수 필드 없음: items');
    if (c.obj(start.at, 'start.at', CHAR_IDS)) {
      const count = new Map<string, number>();
      for (const ch of CHAR_IDS) {
        const v = start.at[ch];
        if (v === undefined) {
          c.err(`start.at.${ch}`, 'schema', `시작 자리 없음: ${ch}`);
          continue;
        }
        if (!spotRef(v, `start.at.${ch}`)) continue;
        if (isHold(v)) c.err(`start.at.${ch}`, 'start-hold', 'hold 자리에서 시작할 수 없다');
        count.set(v, (count.get(v) ?? 0) + 1);
      }
      for (const [id, n] of count) {
        const s = spots.get(id);
        const cap = s?.free === true ? Infinity : isInt(s?.capacity) ? s.capacity : 1;
        if (n > cap) c.err(`start.at`, 'capacity', `시작 상태가 정원을 넘는다: ${id} ${n}/${cap}`);
      }
    }
  }
  if (typeof raw.exitFlag === 'string') {
    flagRef(raw.exitFlag, 'exitFlag');
    if (isObj(raw.flags) && raw.flags[raw.exitFlag] === true) c.err('exitFlag', 'exit-initial', 'exitFlag가 처음부터 true라 클리어가 안 난다');
  } else c.err('exitFlag', 'schema', 'exitFlag는 플래그 ID');
  showList(c, ctx, raw.onEnter, 'onEnter', scope(false));

  // --- 집기·내려놓기 모양(ADR-1031 1·4절) ---
  // UI가 만드는 행동과 맞춘다: 집기 = 빈손 쭉이가 능력으로 물건 핫스팟 누르기, 내려놓기 = 든 물건을 그 물건에 쓰기.
  const pickerAbility = CHARACTERS.find((ch) => ch.id === PICKER)?.ability;
  const handsEffect = (r: Obj, d: Obj, p: string): void => {
    for (const k of ['pick', 'put'] as const) {
      if (d[k] === undefined) continue;
      if (d[k] !== true) c.err(`${p}.do.${k}`, 'schema', `${k}는 true만`);
      if (typeof r.target !== 'string' || !hotspotIds.has(r.target)) c.err(`${p}.target`, `${k}-target`, `${k} 규칙의 대상은 물건 핫스팟이어야 한다`);
      if (r.chain !== undefined) c.err(`${p}.chain`, 'chain-hands', `${k} 규칙에는 chain을 달지 않는다(운반은 고리가 아니다)`);
      const who = isObj(r.when) ? r.when.who : undefined;
      if (Array.isArray(who) && !who.includes(PICKER)) c.err(`${p}.when.who`, `${k}-who`, `${k}는 ${PICKER}만 한다`);
    }
    if (d.pick !== undefined && d.put !== undefined) c.err(`${p}.do`, 'schema', 'pick과 put은 한 규칙에 같이 둘 수 없다');
    if (d.pick !== undefined && r.verb !== pickerAbility) c.err(`${p}.verb`, 'pick-verb', `pick 규칙의 동사는 ${String(pickerAbility)}`);
    if (d.put !== undefined) {
      if (r.verb !== 'item') c.err(`${p}.verb`, 'put-verb', 'put 규칙의 동사는 item');
      else if (isObj(r.when) && r.when.item !== undefined && r.when.item !== r.target) c.err(`${p}.when.item`, 'put-verb', 'put 규칙의 when.item은 대상과 같아야 한다');
      if (typeof r.target === 'string' && hotspotIds.has(r.target) && !pickIds.has(r.target)) c.err(`${p}.target`, 'put-target', `pick 규칙이 없는 물건은 내려놓을 수 없다: ${r.target}`);
    }
  };

  // 들 물건을 재료로 쓰기(`take`, ADR-1031 3절). 엔진은 손만 비우니 핫스팟은 데이터가 지워야 한다(#1043 Kai·Luna).
  const takeHeld = (r: Obj, d: Obj, item: string, path: string): void => {
    const w = isObj(r.when) ? r.when : undefined;
    // 든 것을 요구하지 않으면 바닥의 물건에는 아무 일도 안 일어난다(조용한 헛규칙).
    if (w?.item !== item && w?.holds !== item) {
      c.err(path, 'take-not-held', `들 물건 ${item}을 take하는데 when.item·when.holds로 그 물건을 든 것을 요구하지 않는다`);
    }
    // 손에서 사라진 물건이 제자리에 다시 생기지 않게, 같은 규칙의 set이 그 물건의 present를 끈다.
    const want = presentOf.get(item);
    const set = isObj(d.set) ? d.set : {};
    const off = want !== undefined && Object.entries(want).some(([k, v]) => k in set && set[k] !== v);
    if (!off) c.err(path, 'take-leaves-item', `들 물건 ${item}을 take하는데 같은 규칙 set이 ${item}의 present를 끄지 않는다(제자리에 다시 생긴다)`);
  };

  // 든 물건 배지 깜빡임 표시(결정 4c6e0105, #1196). 내려놓으라는 신호라 "든 물건이 안 맞은" 반응에만 단다.
  const putHintRule = (r: Obj, p: string): void => {
    const hp = `${p}.putHint`;
    if (r.putHint !== true) return c.err(hp, 'schema', 'putHint는 true만');
    const item = isObj(r.when) ? r.when.item : undefined;
    if (r.verb !== 'item' || item === undefined) return c.err(hp, 'schema', 'putHint는 verb item + when.item 규칙에만(든 물건이 안 맞은 반응)');
    if (typeof item !== 'string' || !pickIds.has(item)) return c.err(hp, 'schema', `putHint는 들 물건(pick 규칙 있음)을 쓰는 규칙에만: ${String(item)}`);
    const d = isObj(r.do) ? r.do : {};
    if (d.pick !== undefined || d.put !== undefined) return c.err(hp, 'schema', 'pick·put 규칙에는 putHint를 달지 않는다');
    if (Array.isArray(d.take) && d.take.includes(item)) return c.err(hp, 'schema', `든 물건 ${item}을 take하는 규칙에는 putHint를 달지 않는다(손이 빈다)`);
    const says = Array.isArray(r.show) && r.show.some((x) => isObj(x) && 'say' in x);
    if (!says) c.err(hp, 'schema', 'putHint 규칙은 show에 say 줄이 있어야 한다(깜빡임은 첫 말풍선 틱에 시작)');
  };

  // --- 규칙 ---
  const ruleIds = new Set<string>();
  ruleList.forEach((r, i) => {
    const p = `rules[${i}]`;
    if (!c.obj(r, p, RULE_KEYS)) return;
    if (c.id(r.id, `${p}.id`)) {
      if (ruleIds.has(r.id)) c.err(`${p}.id`, 'dup-id', `규칙 ID 중복: ${r.id}`);
      ruleIds.add(r.id);
    }
    const verbOk = (VERBS as readonly unknown[]).includes(r.verb);
    if (!verbOk) c.err(`${p}.verb`, 'schema', `모르는 동사: ${JSON.stringify(r.verb)}`);
    if (typeof r.target !== 'string' || !targetIds.has(r.target)) c.err(`${p}.target`, 'ref-target', `없는 대상: ${JSON.stringify(r.target)}`);
    else if (r.verb === 'move' && !spotIds.has(r.target)) c.err(`${p}.target`, 'move-target', 'move 규칙의 대상은 서는 자리여야 한다');
    else if (r.verb === 'move' && isHold(r.target)) {
      // UI는 hold 자리 탭을 move로 만들지 않는다(기본 탭 = 능력, #115). BFS는 이 간선을 봐서 "BFS로는 풀리는데 UI로는 못 푸는" 화면이 된다.
      c.err(`${p}.target`, 'move-hold', `hold 자리에는 move 규칙을 둘 수 없다(UI가 만들지 않는 행동): ${r.target}`);
    }

    if (r.when !== undefined && c.obj(r.when, `${p}.when`, COND_KEYS)) {
      const w = r.when;
      const wp = `${p}.when`;
      if (w.who !== undefined) c.arr(w.who, `${wp}.who`).forEach((x, j) => charRef(x, `${wp}.who[${j}]`, false));
      if (w.at !== undefined) c.arr(w.at, `${wp}.at`).forEach((x, j) => spotRef(x, `${wp}.at[${j}]`));
      if (w.flags !== undefined) flagMap(w.flags, `${wp}.flags`);
      for (const k of ['has', 'lacks'] as const) {
        if (w[k] !== undefined) c.arr(w[k], `${wp}.${k}`).forEach((x, j) => itemRef(x, `${wp}.${k}[${j}]`));
      }
      if (w.item !== undefined) {
        itemRef(w.item, `${wp}.item`);
        if (r.verb !== 'item') c.err(`${wp}.item`, 'schema', 'when.item은 verb가 item인 규칙에만');
      }
      if (w.occupied !== undefined) {
        for (const [k, x, kp] of c.idMap(w.occupied, `${wp}.occupied`)) {
          spotRef(k, kp);
          c.bool(x, kp);
        }
      }
      if (w.holds !== undefined && typeof w.holds !== 'boolean') {
        if (c.id(w.holds, `${wp}.holds`) && !pickIds.has(w.holds)) c.err(`${wp}.holds`, 'ref-item', `들 수 없는 물건(pick 규칙 없음): ${w.holds}`);
      }
    }

    if (r.chain !== undefined && !(CHAIN_KINDS as readonly unknown[]).includes(r.chain)) {
      c.err(`${p}.chain`, 'schema', `chain은 ${CHAIN_KINDS.join('·')} 중 하나`);
    }
    if (r.putHint !== undefined) putHintRule(r, p);

    if (r.do !== undefined && c.obj(r.do, `${p}.do`, EFFECT_KEYS)) {
      const d = r.do;
      const dp = `${p}.do`;
      if (d.set !== undefined) flagMap(d.set, `${dp}.set`);
      handsEffect(r, d, p);
      if (d.take !== undefined) {
        c.arr(d.take, `${dp}.take`).forEach((x, j) => {
          itemRef(x, `${dp}.take[${j}]`);
          if (typeof x === 'string' && pickIds.has(x)) takeHeld(r, d, x, `${dp}.take[${j}]`);
        });
      }
      if (d.gauge !== undefined && !isInt(d.gauge)) c.err(`${dp}.gauge`, 'schema', 'gauge는 정수');
      if (d.move !== undefined) {
        c.arr(d.move, `${dp}.move`).forEach((m, j) => {
          const mp = `${dp}.move[${j}]`;
          if (!isObj(m)) return c.err(mp, 'schema', '{who, to} 또는 {from, to}');
          const keys = Object.keys(m).filter((k) => k !== 'note' && k !== 'via').sort().join(',');
          if (keys !== 'to,who' && keys !== 'from,to') return c.err(mp, 'schema', '{who, to} 또는 {from, to} (+via)');
          if ('who' in m) charRef(m.who, `${mp}.who`, true);
          else spotRef(m.from, `${mp}.from`);
          spotRef(m.to, `${mp}.to`);
          // via: 그 hold 자리의 releasePoint로 떨어진다. 손 놓기와 같은 곳(releaseTo)으로 가는 move에만 뜻이 있다.
          if (m.via !== undefined && spotRef(m.via, `${mp}.via`)) {
            const v = spots.get(m.via as string);
            if (v?.hold !== true || v.releasePoint === undefined) c.err(`${mp}.via`, 'move-via', `via는 releasePoint가 있는 hold 자리여야 한다: ${m.via}`);
            else if (v.releaseTo !== m.to) c.err(`${mp}.via`, 'move-via', `via 자리의 releaseTo(${v.releaseTo})와 to(${m.to})가 다르다`);
          }
        });
      }
    }
    showList(c, ctx, r.show, `${p}.show`, scope(true), { effect: r.do });
  });

  // --- 대상 T의 hintAbility A가 T로 이어지는지 (#229) ---
  // 통과: ① verb A, target T인 규칙이 있다 ② verb A 규칙의 do.move가 누군가를 T로 보낸다(to 또는 via).
  // 화면 1 `hook`의 hintAbility는 stomp고, stomp 규칙(seesaw_launch)이 시소에서 hook으로 보낸다(②).
  // "A가 세운 플래그가 T 규칙의 조건"(③)은 넣지 않는다. 대부분 통과해서 다시 느슨해진다. 화면 2에서 실제로 필요하면 더한다.
  const hintReach = new Map<unknown, Set<unknown>>();
  for (const r of ruleList) {
    if (!isObj(r)) continue;
    const reach = hintReach.get(r.verb) ?? new Set<unknown>();
    hintReach.set(r.verb, reach);
    reach.add(r.target);
    if (isObj(r.do) && Array.isArray(r.do.move)) {
      for (const m of r.do.move) {
        if (!isObj(m)) continue;
        reach.add(m.to);
        if (m.via !== undefined) reach.add(m.via);
      }
    }
  }
  for (const [path, ab, target] of hintUses) {
    if (!hintReach.get(ab)?.has(target)) {
      c.warn(path, 'hint-ability-unused', `${ab} 규칙 중 ${target}를 대상으로 하거나 ${target}로 보내는 것이 없다. 힌트가 헛다리를 짚게 한다`);
    }
  }

  // --- 폴백 ①: 상태를 바꾸지 않는다. gauge만 예외 ---
  if (raw.fallbacks !== undefined) {
    for (const [t, m, p] of c.idMap(raw.fallbacks, 'fallbacks')) {
      if (!targetIds.has(t)) c.err(p, 'ref-target', `없는 대상: ${t}`);
      for (const [verb, fb, fp] of c.idMap(m, p)) {
        if (!(VERBS as readonly string[]).includes(verb)) c.err(fp, 'schema', `모르는 동사: ${verb}`);
        // 들 물건이 있는 화면에서 `item` 폴백 ①은 쭉이가 든 물건까지 받아서 폴백 ② `item_held`와 배지 깜빡임을 가린다(#1356, 빨래방 7-3).
        if (verb === 'item' && pickIds.size > 0) {
          c.err(fp, 'held-fallback-item', `들 물건(pick 규칙)이 있는 화면에는 item 폴백 ①을 두지 않는다: ${t}. 든 물건은 폴백 ② item_held가 받는다`);
        }
        if (!c.obj(fb, fp, ['do', 'show'])) continue;
        if (fb.do !== undefined && c.obj(fb.do, `${fp}.do`, ['gauge']) && fb.do.gauge !== undefined && !isInt(fb.do.gauge)) {
          c.err(`${fp}.do.gauge`, 'schema', 'gauge는 정수');
        }
        showList(c, ctx, fb.show, `${fp}.show`, scope(true));
      }
    }
  }

  // --- solution: 모양과 참조만. 실제 재생은 tests/playthrough ---
  if (raw.solution !== undefined) {
    c.arr(raw.solution, 'solution').forEach((a, i) => {
      const p = `solution[${i}]`;
      if (!c.obj(a, p, ACTION_KEYS)) return;
      charRef(a.char, `${p}.char`, false);
      if (!(VERBS as readonly unknown[]).includes(a.verb)) c.err(`${p}.verb`, 'schema', `모르는 동사: ${JSON.stringify(a.verb)}`);
      if (typeof a.target !== 'string' || !targetIds.has(a.target)) c.err(`${p}.target`, 'ref-target', `없는 대상: ${JSON.stringify(a.target)}`);
      if (a.verb === 'item') itemRef(a.item, `${p}.item`);
      else if (a.item !== undefined) c.err(`${p}.item`, 'schema', 'item은 verb가 item일 때만');
      const def = CHARACTERS.find((ch) => ch.id === a.char);
      if (def && (ABILITIES as readonly unknown[]).includes(a.verb) && def.ability !== (a.verb as Verb)) {
        c.err(`${p}.verb`, 'ability', `${a.char}의 능력이 아니다: ${String(a.verb)}`);
      }
    });
  }

  return done();
}
