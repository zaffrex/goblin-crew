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

/** report.md 표 한 칸. 줄마다 빈 체크(☐)를 달아 사진을 보며 ☑로 바꾸게 한다. `|`는 표가 깨지지 않게 없앤다. */
export function showLinesCell(r: CaseShowLines): string {
  const body = r.lines.length ? r.lines.map((l) => `☐ \`${l}\``).join('<br>') : '(그림 줄 없음)';
  return `${r.source.replace(/\|/g, '/')}<br>${body}`;
}
