import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { CASES_BY_SCREEN } from './cases/index';
import { caseShowLines, showLinesCell } from './showlines';

const load = (p: string): unknown => JSON.parse(readFileSync(p, 'utf8'));
const characters = load('content/characters.json') as CharactersData;
const screenOf = (id: string) => load(`content/screens/${id}.json`) as ScreenData;
const caseOf = (screen: string, id: string) => CASES_BY_SCREEN[screen]!.find((c) => c.id === id)!;

describe('frames.ts 설계 show 줄 (#1440 ⓐ 맞대기)', () => {
  it('빨래방 도둑질 길: #1460에서 빠졌던 ピシッ·カシャン fx 줄이 목록에 있다', () => {
    const r = caseShowLines(screenOf('laundromat'), characters, caseOf('laundromat', 'aha-6-hook'));
    expect(r.source).toBe('rule:gap_hook');
    expect(r.lines).toContain('fx snap_text@gap');
    expect(r.lines).toContain('fx clatter_text@gap');
    expect(r.lines).toContain('anim gap.lean_fall');
    // say 줄은 말풍선 끈 사진에서 안 보이는 게 맞아서 뺀다.
    expect(r.lines.every((l) => l.startsWith('anim ') || l.startsWith('fx '))).toBe(true);
  });

  it('빨래방 선제 길은 다른 규칙(gap_hook_keep)이고 열쇠 떨어짐 줄이 있다', () => {
    const r = caseShowLines(screenOf('laundromat'), characters, caseOf('laundromat', 'aha-hook-keep'));
    expect(r.source).toBe('rule:gap_hook_keep');
    expect(r.lines).toContain('anim gap.key_fall');
  });

  it('폴백 사례는 source가 폴백이고, 행동 없는 사례는 onEnter 줄이다', () => {
    expect(caseShowLines(screenOf('magpie_nest'), characters, caseOf('magpie_nest', 'jjuk-stretch-magpie')).source).toBe('hotspotFallback');
    expect(caseShowLines(screenOf('laundromat'), characters, caseOf('laundromat', 'enter')).source).toBe('onEnter');
  });

  it('모든 화면 사례에서 invalid가 없다(pre·action이 코어에서도 맞는 행동)', () => {
    for (const [id, cases] of Object.entries(CASES_BY_SCREEN)) {
      const screen = screenOf(id);
      for (const c of cases) expect(caseShowLines(screen, characters, c).source, `${id} ${c.id}`).not.toBe('invalid');
    }
  });

  it('표 칸은 줄마다 빈 체크를 달고 | 를 안 쓴다', () => {
    const cell = showLinesCell({ source: 'rule:a', lines: ['anim x.y', 'fx z@x +with'] });
    expect(cell).toBe('rule:a<br>☐ `anim x.y`<br>☐ `fx z@x +with`');
    expect(showLinesCell({ source: 'move', lines: [] })).toBe('move<br>(그림 줄 없음)');
  });
});
