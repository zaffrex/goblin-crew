// frames.ts 리포트의 "설계 show 줄" 칸(#1440 PM 안 ⓐ: 웃음 자리 사진마다 설계 show 줄을 옆에 두고 하나씩 맞대기).
// 12/8 말풍선 끈 사진 셈은 빨래방 `ピシッ`·`カシャン`이 안 그려진 걸 못 잡았다(#1460). 무엇이 있어야 하는지 대조할 줄이 없어서였다.
// 그래서 사례마다 코어 `step`으로 `pre` + `action`을 다시 돌려, 실제로 맞은 반응(규칙·폴백)이 낸 그림 줄(anim·fx)만 뽑는다.
// `say`는 뺀다: 말풍선 끈 사진에는 안 보이는 게 맞고, 글은 report.md "말풍선" 칸에 따로 남는다.
// 사람이 모음 PNG에서 줄마다 "보였나"를 체크한다. 자동 판정은 없다(그려졌나는 #1462 `noanchor`·#1467 검사가 따로 본다).
import { initialState, step } from '../../src/core/puzzle/step.ts';
import type { CharactersData, PuzzleEvent, ScreenData } from '../../src/core/puzzle/types.ts';
import type { FrameCase } from './cases/types.ts';

export interface CaseShowLines {
  /** 맞은 반응: 규칙 ID(`rule:<id>`), 폴백·걷기는 `step` source 그대로. 행동 없는 사례는 `onEnter`. */
  source: string;
  /**
   * 그림 줄. `anim <대상>.<이름>` / `fx <효과>@<대상>`, 같은 틱 시작이면 뒤에 ` +with`.
   * 그 줄에 `flinch`가 있으면 바로 뒤에 사람마다 `flinch <사람>`(놀람 뒤 얼굴이 처음 보이는 때, 줄 시작 약 0.45초 뒤, #1440).
   */
  lines: string[];
}

function linesOf(e: PuzzleEvent): string[] {
  if (e.type !== 'anim' && e.type !== 'fx') return [];
  const head = e.type === 'anim' ? `anim ${e.target}.${e.name}` : `fx ${e.effect}@${e.target}`;
  return [`${head}${e.with ? ' +with' : ''}`, ...(e.flinch ?? []).map((id) => `flinch ${id}`)];
}

/**
 * 사례의 마지막 행동이 낼 그림 줄. `pre`는 앞 상태만 만든다(그 줄은 안 셈).
 * 행동 없는 사례(진입·대기)는 화면 `onEnter`의 anim·fx 줄이다. 대기(`idle`)도 같은 줄이 나오니 사람이 사례 뜻으로 거른다.
 */
export function caseShowLines(screen: ScreenData, characters: CharactersData, c: FrameCase): CaseShowLines {
  if (!c.action) {
    const lines = (screen.onEnter ?? []).flatMap((item) => {
      if ('anim' in item) return linesOf({ type: 'anim', target: item.anim[0], name: item.anim[1], ...(item.with ? { with: true as const } : {}) });
      if ('fx' in item) return linesOf({ type: 'fx', effect: item.fx[0], target: item.fx[1], ...(item.with ? { with: true as const } : {}) });
      return [];
    });
    return { source: 'onEnter', lines };
  }
  let s = initialState(screen);
  for (const a of c.pre ?? []) s = step(screen, s, a, characters).state;
  const r = step(screen, s, c.action, characters);
  const source = r.source === 'rule' ? `rule:${r.ruleId}` : r.source;
  return { source, lines: r.events.flatMap(linesOf) };
}

/** 브라우저에서 잰 그림 줄 하나(`__gcPlaying` 훅을 rAF마다 본 것). 시각은 페이지 `performance.now()` ms. */
export interface PlaySpan {
  line: string;
  /** 그 줄이 아직 안 보이던 마지막 rAF 시각. 기록기가 게임 틱보다 먼저 돌아서 실제 시작은 `(from, start]` 사이다. */
  from: number;
  /** 그 줄을 처음 본 rAF 시각. */
  start: number;
  /** 그 줄이 안 보이게 된 첫 rAF 시각. 찍기가 끝날 때까지 돌고 있었으면 null. */
  end: number | null;
}

/** 찍은 사진 하나와 찍기 직전 페이지 시각. */
export interface ShotAt {
  file: string;
  at: number;
}

/**
 * 화면은 찍기 직전(`at`)보다 이만큼(ms) 뒤까지의 게임 틱을 담는다(#1477 Luna ①). 빨래방 `aha-6-hook`에서 잼(12/11):
 * `at`+11ms 틱에 시작한 `カシャン`은 그 사진에 있고, `at`+61ms 틱에 시작한 까치 `snatch`는 없다. 찍은 뒤 시각(`at`+86~95ms)은
 * PNG를 만들어 넘기는 시간까지 들어서 창으로 쓰면 거의 모든 줄이 두 장이 된다(8 → 17장). 그래서 3프레임(50ms)으로 둔다.
 */
export const CAPTURE_MS = 50;

/** 이 길이(ms) 이하로 돈 줄은 시트에서 원래 1칸인 줄로 본다(rAF 2프레임 ≈ 33ms). ⚠를 안 단다(#1477 Luna ②). */
export const ONE_CELL_MS = 34;

/**
 * 설계 줄이 처음 보인 사진(#1440, Luna 12/10 "show 줄이 시작하는 장은 빠짐없이 연다").
 * - `{ files }`: 그 줄이 보일 수 있는 첫 사진. 줄 시작이 그 사진의 `(at, at + CAPTURE_MS]` 안이면 잡혔는지 몰라서 다음 사진까지
 *   두 장을 단다(둘 중 하나에 처음 보인다). 확대해서 열 장이다. `ms`는 그 줄이 돈 시간(찍기 끝까지 돌았으면 null).
 * - `{ gap }`: 어느 사진에도 안 걸리고 사진 사이로 지나간 줄. 뒤 사진(`gap[1]`)에는 끝 모습만(anim) 있거나 아무것도 없다(fx).
 * - `'after'`: 찍기가 끝난 뒤 시작. `'none'`: 브라우저에서 그 줄이 안 돎.
 *   두 장인데 두 장 다에서 빠질 수 있는 줄은 `gone`을 단다(#1477 Luna 재리뷰 "35~60ms 줄이 두 장 다에서 빠질 수 있다").
 *   두 장이 같은 지연 c(`(0, CAPTURE_MS]`)로 잡힌다고 보면, 앞 장엔 `c < start - sh.at`면 없고 뒤 장엔 `c >= end - next.at`면
 *   없다. 그런 c가 있으면 `gone`이다. `end <= next.at`이면 뒤 장엔 확실히 없어서 `'sure'`, 그 밖은 `'maybe'`(#1478 Luna).
 *   줄 길이가 사진 간격 이상이면 그런 c가 없어서 안 단다. 실제 시작은 `(from, start]` 안이라 늦은 쪽 `start`로 잰다.
 * 같은 글의 줄이 여럿이면 순서대로 짝짓는다. 설계 줄의 ` +with`는 떼고 맞댄다.
 */
export type LineShot =
  | { files: [string] | [string, string]; ms: number | null; gone?: 'sure' | 'maybe' }
  | { gap: [string | null, string]; ms: number }
  | 'after'
  | 'none';

export function lineShots(lines: string[], plays: PlaySpan[], shots: ShotAt[]): LineShot[] {
  const used = new Set<number>();
  return lines.map((raw) => {
    const line = raw.replace(/ \+with$/, '');
    const i = plays.findIndex((p, k) => !used.has(k) && p.line === line);
    if (i < 0) return 'none';
    used.add(i);
    const p = plays[i]!;
    const end = p.end ?? Infinity;
    const ms = p.end === null ? null : Math.round(p.end - p.start);
    // 보일 수 있는 첫 사진: 잡히는 틱(at~at+CAPTURE_MS)과 줄이 돈 때(from~end)가 겹친다.
    const j = shots.findIndex((sh) => sh.at + CAPTURE_MS >= p.from);
    if (j < 0) return 'after';
    const sh = shots[j]!;
    if (sh.at < end) {
      const next = shots[j + 1];
      // 찍기 직전 틱까지 이미 시작했으면 그 사진에 있다. 아니면 이 사진과 다음 사진 중 하나에 처음 보인다.
      if (p.from <= sh.at || !next) return { files: [sh.file], ms };
      const files: [string, string] = [sh.file, next.file];
      // 두 장 다 빠지는 c: end - next.at <= c < start - sh.at, 0 < c <= CAPTURE_MS.
      const lo = end - next.at;
      if (lo <= 0) return { files, ms, gone: 'sure' };
      if (lo < p.start - sh.at && lo <= CAPTURE_MS) return { files, ms, gone: 'maybe' };
      return { files, ms };
    }
    return { gap: [shots[j - 1]?.file ?? null, shots[j]!.file], ms: ms! };
  });
}

const short = (f: string) => f.replace(/\.png$/, '');

function shotNote(line: string, h: LineShot): string {
  if (h === 'none') return ' (브라우저에서 안 돎)';
  if (h === 'after') return ' (찍기 끝난 뒤)';
  const fx = line.startsWith('fx ');
  if ('files' in h) {
    const [a, b] = h.files.map(short);
    const one = h.ms !== null && h.ms <= ONE_CELL_MS ? ` (1칸 줄${fx ? '' : ', 끝 모습'})` : '';
    // 두 장 다 빠질 수 있는 줄: 앞 장에 없으면 사이로 지나간 것이다. 1칸 줄은 원래 그래서 ⚠를 안 단다.
    const what = fx ? (h.gone === 'sure' ? '없음' : '없을 수 있음') : h.gone === 'sure' ? '끝 모습만' : '끝 모습만일 수 있음';
    const gone = h.gone && !one ? ` ⚠${b}엔 ${what}(${h.ms}ms 줄, ${a}에 없으면 사이로 지나감)` : '';
    return ` ▶${[a, b].filter(Boolean).join('/')}${one}${gone}`;
  }
  const [a, b] = h.gap.map((f) => short(f ?? 'before')) as [string, string];
  // 원래 1칸인 줄은 사이로 지나가는 게 정상이라 ⚠를 안 단다. ⚠는 그보다 긴데 빠진 줄에만.
  if (h.ms <= ONE_CELL_MS) return ` ▶${b} (1칸 줄, ${fx ? '지나간 뒤' : '끝 모습'})`;
  return fx ? ` ⚠${b} 지나간 뒤(${h.ms}ms 줄이 ${a}~${b} 사이로 지나가 사진에 안 남음)` : ` ⚠${b} 끝 모습만(${h.ms}ms 줄이 ${a}~${b} 사이로 지나감)`;
}

/**
 * report.md 표 한 칸. 줄마다 빈 체크(☐)를 달아 사진을 보며 ☑로 바꾸게 한다. `|`는 표가 깨지지 않게 없앤다.
 * `shots`가 있으면 줄마다 처음 보인 사진(▶f07, 잡혔는지 모르면 ▶f07/f08)이나 사진 사이로 지나감(⚠)을 단다. 훅이 없는 옛 빌드면 안 단다.
 */
export function showLinesCell(r: CaseShowLines, shots?: LineShot[]): string {
  const body = r.lines.length ? r.lines.map((l, i) => `☐ \`${l}\`${shots ? shotNote(l, shots[i]!) : ''}`).join('<br>') : '(그림 줄 없음)';
  return `${r.source.replace(/\|/g, '/')}<br>${body}`;
}

/** 모음에 ▶를 달 사진: 줄이 처음 보일 수 있는 사진(한두 장), 사이로 지나간 줄은 그 뒤 사진. 확대해서 열 사진이다. */
export function startShots(shots: LineShot[]): Set<string> {
  const out = new Set<string>();
  for (const h of shots) {
    if (typeof h !== 'object') continue;
    if ('files' in h) for (const f of h.files) out.add(f);
    else out.add(h.gap[1]);
  }
  return out;
}
