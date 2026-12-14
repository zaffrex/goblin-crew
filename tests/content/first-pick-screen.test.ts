import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { firedRules } from '../../src/core/puzzle/check';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';

// ADR-1590 C10(c) 첫 집기 화면. 배포 순서(`order.json`)를 앞에서부터 보며 `solution` 리플레이에서 `do.pick` 규칙이
// 처음 맞은 행동이 "첫 집기"다. 그 자리는 설계 문서 C10 표(그림 단서 ≥1, (a)·(b)는 사람 판정)를 가진 곳이라 테스트로 고정한다.
// 순서를 바꾸거나 앞 판·같은 판 앞쪽에 `pick`을 넣어 자리가 달라지면 여기서 실패한다. 그 PR이 새 자리 설계 문서에
// C10 표를 쓰고 아래 `FIRST_PICK`을 고친다. `chainSummary().picks`는 개수라 몇 번째 행동인지 몰라서 `firedRules`를 쓴다.
// 배포 순서 전체를 도는 검사라 tests/content에 둔다(결정 8501c1d2).
const dir = (rel: string): string => fileURLToPath(new URL(rel, import.meta.url));
const load = <T>(rel: string): T => JSON.parse(readFileSync(dir(rel), 'utf8')) as T;

const ORDER = load<string[]>('../../content/screens/order.json');
const characters = load<CharactersData>('../../content/characters.json');
const screens = ORDER.map((id) => load<ScreenData>(`../../content/screens/${id}.json`));

/** 0부터 센 `solution` 순번(`i`). 지금은 화면 2 4번째 행동(ノビー × 부스러기). */
const FIRST_PICK = { screen: 'park_fountain', i: 3, rule: 'crumbs_pick' } as const;

type Pick = { screen: string; i: number; rule: string };

/** 그 화면 `solution`에서 `do.pick` 규칙이 처음 맞은 행동. 없으면 null. */
function firstPickIn(screen: ScreenData): Pick | null {
  const f = firedRules(screen, characters).find((r) => r.rule.do?.pick === true);
  return f ? { screen: screen.id, i: f.i, rule: f.rule.id } : null;
}

describe('첫 집기 화면 (ADR-1590 C10(c))', () => {
  it('배포 순서에서 처음 집는 자리가 고정값과 같다', () => {
    const first = screens.map(firstPickIn).find((p) => p !== null) ?? null;
    expect(first, '첫 집기 자리가 바뀌었으면 새 자리 설계 문서에 C10 표를 쓰고 FIRST_PICK을 고친다').toEqual(FIRST_PICK);
  });

  // 앞 판에 집기가 생기면 위 줄도 실패하지만, 어느 판 때문인지 화면별로 바로 보이게 한다.
  it.each(screens.slice(0, ORDER.indexOf(FIRST_PICK.screen)).map((s) => [s.id, s] as const))(
    '%s: 첫 집기 화면 앞 판에는 solution 집기가 없다',
    (_id, screen) => {
      expect(firstPickIn(screen)).toBeNull();
    },
  );

  it('고정한 화면이 배포 순서에 있다', () => {
    expect(ORDER).toContain(FIRST_PICK.screen);
  });
});
