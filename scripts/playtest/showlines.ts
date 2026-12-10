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
  /** 그림 줄. `anim <대상>.<이름>` / `fx <효과>@<대상>`, 같은 틱 시작이면 뒤에 ` +with`. */
  lines: string[];
}

function lineOf(e: PuzzleEvent): string | null {
  if (e.type === 'anim') return `anim ${e.target}.${e.name}${e.with ? ' +with' : ''}`;
  if (e.type === 'fx') return `fx ${e.effect}@${e.target}${e.with ? ' +with' : ''}`;
  return null;
}

/**
 * 사례의 마지막 행동이 낼 그림 줄. `pre`는 앞 상태만 만든다(그 줄은 안 셈).
 * 행동 없는 사례(진입·대기)는 화면 `onEnter`의 anim·fx 줄이다. 대기(`idle`)도 같은 줄이 나오니 사람이 사례 뜻으로 거른다.
 */
export function caseShowLines(screen: ScreenData, characters: CharactersData, c: FrameCase): CaseShowLines {
  if (!c.action) {
    const lines = (screen.onEnter ?? []).flatMap((item) => {
      if ('anim' in item) return [lineOf({ type: 'anim', target: item.anim[0], name: item.anim[1], ...(item.with ? { with: true as const } : {}) })!];
      if ('fx' in item) return [lineOf({ type: 'fx', effect: item.fx[0], target: item.fx[1], ...(item.with ? { with: true as const } : {}) })!];
      return [];
    });
    return { source: 'onEnter', lines };
  }
  let s = initialState(screen);
  for (const a of c.pre ?? []) s = step(screen, s, a, characters).state;
  const r = step(screen, s, c.action, characters);
  const source = r.source === 'rule' ? `rule:${r.ruleId}` : r.source;
  return { source, lines: r.events.map(lineOf).filter((l): l is string => l !== null) };
}

/** 브라우저에서 잰 그림 줄 하나(`__gcPlaying` 훅을 rAF마다 본 것). 시각은 페이지 `performance.now()` ms. */
export interface PlaySpan {
  line: string;
  start: number;
  /** 끝난 시각. 찍기가 끝날 때까지 돌고 있었으면 null. */
  end: number | null;
}

/** 찍은 사진 하나와 찍기 직전 페이지 시각. */
export interface ShotAt {
  file: string;
  at: number;
}

/**
 * 설계 줄이 처음 보인 사진(#1440, Luna 12/10 "show 줄이 시작하는 장은 빠짐없이 연다").
 * - `{ file }`: 그 줄이 시작한 뒤 처음 찍은 사진. 확대해서 열 장이다.
 * - `{ gap }`: 다음 사진 전에 끝나 버린 줄(사진 사이로 지나감). `ms`는 그 줄이 돈 시간. 뒤 사진(`gap[1]`)에는 끝 모습만 있다.
 *   1틱 줄(예: 빨래방 `gap.lean_fall`, 결정 82501dad)은 원래 끝 모습만 보면 된다. 도는 칸이 중요한 긴 줄이면 `--every`를 줄인다.
 * - `'after'`: 찍기가 끝난 뒤 시작. `'none'`: 브라우저에서 그 줄이 안 돎.
 * 같은 글의 줄이 여럿이면 순서대로 짝짓는다. 설계 줄의 ` +with`는 떼고 맞댄다.
 */
export type LineShot = { file: string } | { gap: [string | null, string]; ms: number } | 'after' | 'none';

export function lineShots(lines: string[], plays: PlaySpan[], shots: ShotAt[]): LineShot[] {
  const used = new Set<number>();
  return lines.map((raw) => {
    const line = raw.replace(/ \+with$/, '');
    const i = plays.findIndex((p, k) => !used.has(k) && p.line === line);
    if (i < 0) return 'none';
    used.add(i);
    const p = plays[i]!;
    const k = shots.findIndex((sh) => sh.at >= p.start);
    if (k < 0) return 'after';
    if (p.end !== null && p.end <= shots[k]!.at) return { gap: [shots[k - 1]?.file ?? null, shots[k]!.file], ms: Math.round(p.end - p.start) };
    return { file: shots[k]!.file };
  });
}

function shotNote(h: LineShot): string {
  if (h === 'none') return ' (브라우저에서 안 돎)';
  if (h === 'after') return ' (찍기 끝난 뒤)';
  if ('file' in h) return ` ▶${h.file.replace(/\.png$/, '')}`;
  const [a, b] = h.gap.map((f) => (f ?? 'before').replace(/\.png$/, '')) as [string, string];
  return ` ⚠${b} 끝 모습만(${h.ms}ms 줄이 ${a}~${b} 사이로 지나감)`;
}

/**
 * report.md 표 한 칸. 줄마다 빈 체크(☐)를 달아 사진을 보며 ☑로 바꾸게 한다. `|`는 표가 깨지지 않게 없앤다.
 * `shots`가 있으면 줄마다 처음 보인 사진(▶f07)이나 사진 사이로 지나감(⚠)을 단다. 훅이 없는 옛 빌드면 안 단다.
 */
export function showLinesCell(r: CaseShowLines, shots?: LineShot[]): string {
  const body = r.lines.length ? r.lines.map((l, i) => `☐ \`${l}\`${shots ? shotNote(shots[i]!) : ''}`).join('<br>') : '(그림 줄 없음)';
  return `${r.source.replace(/\|/g, '/')}<br>${body}`;
}

/** 모음에 ▶를 달 사진: 줄이 시작한 뒤 처음 사진, 사이로 지나간 줄은 그 뒤 사진(끝 모습). 확대해서 열 사진이다. */
export function startShots(shots: LineShot[]): Set<string> {
  const out = new Set<string>();
  for (const h of shots) {
    if (typeof h !== 'object') continue;
    if ('file' in h) out.add(h.file);
    else out.add(h.gap[1]);
  }
  return out;
}
