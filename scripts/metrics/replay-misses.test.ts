import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hookOrder, matches, parseCheck, table, type Result } from './replay-misses.ts';

describe('replay-misses (#1357)', () => {
  it('check_paths 출력에서 본 목록 → 설계 목록 순서로 id를 읽는다', () => {
    const text = 'a.md:\n\n제목 하나\n  id: 11111111-1111-1111-1111-111111111111\n  accepted\n\nBeaket: a.md designs x\n- 설계 제목 (abcdef12)\n- 또 (deadbeef)';
    expect(parseCheck(text).map((r) => r.id)).toEqual(['11111111-1111-1111-1111-111111111111', 'abcdef12', 'deadbeef']);
  });
  it('id 앞자리 또는 제목 정규식으로 기대와 맞춘다', () => {
    const rec = { id: 'a58e9802-3c23-41f5', title: 'ADR-1031 입력 표' };
    expect(matches({ id: 'a58e9802' }, rec)).toBe(true);
    expect(matches({ titleRe: 'ADR-0004' }, rec)).toBe(false);
  });
  it('점수는 원래 4건과 새로 더한 건을 나눠 센다', () => {
    const r = (key: string, origin: string, a: boolean): Result => ({ key, origin, ref: 'x', items: [{ label: 'l', inRef: true, shown: a }], a, h: a, hr: '1', b: '3', c: '-' });
    expect(table([r('K1', 'original', true), r('N1', 'added', false)])).toContain('원래 4건 1/1, 새로 더한 건 0/1');
  });
  it('훅 출력 순서: 8자와 전체 id를 같은 기록으로 세고 중복은 건너뛴다', () => {
    const t = 'x id: aaaaaaaa-1111-1111-1111-111111111111\n y (bbbbbbbb)\n z (aaaaaaaa) id: cccccccc-1111-1111-1111-111111111111';
    expect(hookOrder(t).map((i) => i.slice(0, 8))).toEqual(['aaaaaaaa', 'bbbbbbbb', 'cccccccc']);
  });
  it('사례 파일은 모든 사례에 files와 expect가 있다', () => {
    const { cases } = JSON.parse(readFileSync(new URL('./replay-cases.json', import.meta.url), 'utf8'));
    for (const c of cases) {
      expect(c.files.length).toBeGreaterThan(0);
      expect(c.expect.length).toBeGreaterThan(0);
      expect(['original', 'added']).toContain(c.origin);
    }
  });
});
