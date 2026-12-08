import { describe, expect, it } from 'vitest';
import { formatReport, parseArgs, passSummary, planSteps, tailLines, type PrMeta } from './bundle-rehearse';

const pr = (number: number, head: string, base = 'main', state = 'OPEN'): PrMeta => ({
  number,
  title: `t${number}`,
  headRefName: head,
  baseRefName: base,
  headRefOid: `${number}`.padEnd(40, '0'),
  state,
});

describe('bundle-rehearse 인자 (#1243)', () => {
  it('PR 번호(# 붙어도 됨)·--base·--no-check를 읽는다', () => {
    expect(parseArgs(['1402', '#1399', '--no-check', '--base', 'dev'])).toEqual({ base: 'dev', check: false, prs: [1402, 1399] });
    expect(parseArgs(['1378'])).toEqual({ base: 'main', check: true, prs: [1378] });
  });

  it('PR 없음·중복·모르는 인자는 멈춘다', () => {
    expect(() => parseArgs([])).toThrow('PR 번호가 없다');
    expect(() => parseArgs(['1', '1'])).toThrow('두 번');
    expect(() => parseArgs(['--fast', '1'])).toThrow('모르는 인자');
    expect(() => parseArgs(['1', '--base'])).toThrow('--base');
  });
});

describe('planSteps', () => {
  it('base가 main이면 그대로, 앞 PR 브랜치면 쌓인 PR로 자기 몫만 얹는다', () => {
    const steps = planSteps([pr(1378, 'fe/put-notice'), pr(1393, 'de/put-outline', 'fe/put-notice'), pr(1376, 'pz/lines')], 'main');
    expect(steps.map((s) => [s.pr.number, s.baseRef, s.stackedOn])).toEqual([
      [1378, 'origin/main', null],
      [1393, 'origin/fe/put-notice', 1378],
      [1376, 'origin/main', null],
    ]);
  });

  it('쌓인 PR이 앞 PR보다 먼저 오면 어느 PR을 앞에 둘지 말하고 멈춘다', () => {
    expect(() => planSteps([pr(1393, 'de/put-outline', 'fe/put-notice'), pr(1378, 'fe/put-notice')], 'main')).toThrow('#1378를 앞에 둔다');
  });

  it('base가 목록 밖 브랜치이거나 닫힌 PR이면 멈춘다', () => {
    expect(() => planSteps([pr(1, 'a', 'someone/else')], 'main')).toThrow('목록의 앞 PR 브랜치도 아니다');
    expect(() => planSteps([pr(2, 'b', 'main', 'MERGED')], 'main')).toThrow('열린 PR만');
  });
});

describe('formatReport', () => {
  const steps = planSteps([pr(1378, 'fe/put-notice'), pr(1393, 'de/put-outline', 'fe/put-notice')], 'main');

  it('다 얹히고 검사 통과면 크기·마지막 커밋·bundle-diff 줄을 적는다', () => {
    const text = formatReport(
      'a'.repeat(40),
      steps,
      [
        { kind: 'applied', number: 1378, files: 5, sha: 'b'.repeat(40) },
        { kind: 'applied', number: 1393, files: 4, sha: 'c'.repeat(40) },
      ],
      [{ name: 'test', ok: true, tail: 'Tests  1869 passed (1870)' }],
      { js: 242_770, jsGzip: 70_120 },
      'c'.repeat(40),
    );
    expect(text).toContain('squash 순서 #1378 → #1393');
    expect(text).toContain('얹힘  #1393  파일 4개  ccccccc (#1378 위에 쌓임, 자기 몫만)');
    expect(text).toContain('번들 JS 242.77 kB (gzip 70.12 kB)');
    expect(text).toContain('bundle-diff.ts aaaaaaa refs/rehearse/last');
    expect(text.trimEnd().endsWith('결과: 다 얹힘 + 검사 통과')).toBe(true);
  });

  it('충돌이면 충돌 파일과 뒤 PR "안 함"을 적고 검사는 건너뛴다', () => {
    const text = formatReport(
      'a'.repeat(40),
      steps,
      [
        { kind: 'conflict', number: 1378, files: ['src/core/hud.ts'], message: 'error: patch failed' },
        { kind: 'skipped', number: 1393 },
      ],
      null,
      null,
      null,
    );
    expect(text).toContain('충돌  #1378');
    expect(text).toContain('        src/core/hud.ts');
    expect(text).toContain('안 함 #1393');
    expect(text).not.toContain('→ refs/rehearse/last');
    expect(text).not.toContain('bundle-diff.ts');
    expect(text).toContain('refs/rehearse/last 없음');
    expect(text.trimEnd().endsWith('결과: 충돌 — 위 PR을 리베이스한 뒤 다시 돌린다')).toBe(true);
  });

  it('검사 실패는 따로 적는다', () => {
    const text = formatReport('a'.repeat(40), steps.slice(0, 1), [{ kind: 'applied', number: 1378, files: 1, sha: 'b'.repeat(40) }], [{ name: 'lint', ok: false, tail: 'x' }], null, 'b'.repeat(40));
    expect(text).toContain('실패  lint');
    expect(text.trimEnd().endsWith('결과: 다 얹혔지만 검사 실패')).toBe(true);
  });
});

describe('tailLines', () => {
  it('빈 줄과 ANSI 색을 빼고 끝 n줄', () => {
    expect(tailLines('a\n\n\x1b[32mb\x1b[39m\nc\n\n', 2)).toBe('b\nc');
  });
});

describe('passSummary', () => {
  it('vitest 출력이면 Test Files·Tests 줄만', () => {
    const out = ' Test Files  151 passed (151)\n      Tests  1878 passed | 1 skipped (1879)\n   Duration  27.46s\n    Isolate  150 workers';
    expect(passSummary(out)).toBe('Test Files  151 passed (151)\nTests  1878 passed | 1 skipped (1879)');
  });

  it('수 줄이 없으면 끝 3줄', () => {
    expect(passSummary('a\nb\nc\nd')).toBe('b\nc\nd');
  });
});
