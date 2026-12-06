// 세이브 ID 매니페스트 검사(#1388, ADR-0018 I2 · ADR-0065 8절 판정 표 "I2 세이브 ID" 실패).
// 세이브 v1(`src/core/save/schema.ts`)이 담는 ID를 main 머지 뒤 지우거나 이름을 바꾸면,
// `startFromSave`가 그 세이브를 버린다(결정 13d50386). 이어 하기·깬 판 맵이 조용히 사라진다.
//
// - 대상: 세이브가 실제로 담는 ID만. 화면(`progress.solvedScreens`·`checkpoint.screenId`)과 캐릭터(`checkpoint.activeCharacter`).
//   아이템·플래그·서는 자리는 안 본다. ADR-1031 3절(기록 0d995a4a)로 화면 안 상태는 저장하지 않고 `carriedItems`는 늘 `[]`이다.
// - 매니페스트 `content/ids.json`의 ID가 콘텐츠에서 없어지면 실패. 일부러 뺀 ID는 `retired`에 이유(마이그레이션 별칭 PR 등)와 같이 옮긴다.
// - 콘텐츠에 새 ID가 생겼는데 매니페스트에 없으면 실패. 개명이 매니페스트 diff로 보이게 하려는 것이다(ADR-0065 8절).
// 화면 폴더를 `node:fs`로 읽는다(결정 8501c1d2).
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../../src/core/characters';

interface IdManifest {
  screens: string[];
  characters: string[];
  retired: Record<string, string>;
}

const MANIFEST = JSON.parse(readFileSync('content/ids.json', 'utf8')) as IdManifest;

const CURRENT = {
  screens: readdirSync('content/screens')
    .filter((f) => f.endsWith('.json') && f !== 'order.json')
    .map((f) => f.replace(/\.json$/, '')),
  characters: CHARACTERS.map((c) => c.id),
};

describe.each(['screens', 'characters'] as const)('세이브 ID 매니페스트: %s', (kind) => {
  const have = new Set(CURRENT[kind]);
  const listed = MANIFEST[kind];

  it('매니페스트 ID는 지우거나 이름을 바꾸지 않는다(일부러 뺀 건 retired로)', () => {
    const gone = listed.filter((id) => !have.has(id) && !(id in MANIFEST.retired));
    expect(
      gone,
      `세이브에 든 ${kind} ID가 콘텐츠에서 사라졌다: ${gone.join(', ')}. 이름을 되돌리거나, ` +
        'SaveStore 마이그레이션 별칭을 같은 PR에 넣고 content/ids.json retired에 이유와 함께 옮긴다(ADR-0018 I2). ' +
        '단, order.json에 한 번도 안 들어간 초안 화면이면 매니페스트에서 빼기만 한다' +
        '(?screen=·?playtest=1&order= 판은 세이브를 안 써서 그 ID를 담은 세이브가 없다, src/main.ts saveStore).',
    ).toEqual([]);
  });

  it('새 ID는 매니페스트에 적는다', () => {
    const known = new Set(listed);
    const fresh = CURRENT[kind].filter((id) => !known.has(id));
    expect(fresh, `content/ids.json "${kind}"에 넣을 ID: ${JSON.stringify(fresh)}`).toEqual([]);
  });

  it('매니페스트는 정렬·중복 없음', () => {
    expect(listed).toEqual([...new Set(listed)].sort());
  });
});

describe('세이브 ID 매니페스트: retired', () => {
  it('retired ID는 콘텐츠에 다시 없고, 이유가 비어 있지 않다', () => {
    const all = new Set([...CURRENT.screens, ...CURRENT.characters]);
    for (const [id, why] of Object.entries(MANIFEST.retired)) {
      expect(all.has(id), `${id}가 콘텐츠에 다시 있다. retired에서 빼고 screens/characters로 되돌린다`).toBe(false);
      expect(why.trim(), `${id}: 이유가 비었다`).not.toBe('');
    }
  });
});
