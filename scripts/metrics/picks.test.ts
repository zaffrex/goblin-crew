import { describe, expect, it } from 'vitest';
import { assertComplete, buildReport, createdRange, isTeamRun, splitWindows, parseEvents, renderTable, roleOf, summarizeRun } from './picks.ts';

const since = '2026-12-12T04:47:00Z';
const now = '2026-12-20T00:00:00Z';
const meta = (runId: string, role = 'backend', actor = 'github-actions[bot]') => ({ runId, role, actor });
const ev = (at: string, event: string, reason?: string) => ({ at, event, ...(reason ? { reason } : {}) });

describe('parseEvents', () => {
  it('깨진 줄·at 없는 줄은 건너뛴다', () => {
    const t = [JSON.stringify(ev('2026-12-12T05:00:00Z', 'picked')), '{"event":"x"}', '{깨짐', ''].join('\n');
    expect(parseEvents(t)).toHaveLength(1);
  });
});

describe('run 구분', () => {
  it('팀 봇이 깨운 실행만 센다 (event는 늘 workflow_dispatch)', () => {
    expect(isTeamRun(meta('1'))).toBe(true);
    expect(isTeamRun(meta('2', 'backend', 'zaffrex'))).toBe(false);
  });
  it('run-name에서 역할을 뽑는다', () => {
    expect(roleOf('infra · tick')).toBe('infra');
  });
});

describe('summarizeRun', () => {
  it('picked·pick-failed·reason별 수와 첫 picked', () => {
    const s = summarizeRun(meta('1'), [
      ev('2026-12-12T07:00:00Z', 'pick-failed', 'login'),
      ev('2026-12-12T07:01:00Z', 'pick-failed', 'login'),
      ev('2026-12-12T07:02:00Z', 'picked'),
      ev('2026-12-12T06:00:00Z', 'picked'),
      ev('2026-12-12T07:03:00Z', 'shown'),
    ]);
    expect(s).toMatchObject({ picked: 2, pickFailed: 2, reasons: { login: 2 }, firstPickedAt: '2026-12-12T06:00:00Z' });
  });
});

describe('buildReport', () => {
  it('첫 성공 전이면 "아직 0"이고 전체를 안 돎 구간으로 센다', () => {
    const rep = buildReport([{ meta: meta('1'), events: [ev('2026-12-12T07:00:00Z', 'pick-failed', 'login')] }], since, now);
    expect(rep.first).toBeUndefined();
    expect(rep.spans).toEqual([expect.objectContaining({ picked: 0, pickFailed: 1 })]);
    expect(renderTable(rep)).toContain('아직 0');
  });

  it('첫 성공은 실행을 가로질러 가장 이른 at, 구간 합은 안 돎 / 1주로 나뉜다', () => {
    const rep = buildReport([
      { meta: meta('1', 'pm'), events: [ev('2026-12-12T08:00:00Z', 'pick-failed', 'x'), ev('2026-12-13T01:00:00Z', 'picked')] },
      { meta: meta('2', 'frontend'), events: [ev('2026-12-13T00:00:00Z', 'picked'), ev('2026-12-14T00:00:00Z', 'pick-failed', 'x')] },
    ], since, now);
    expect(rep.first).toMatchObject({ at: '2026-12-13T00:00:00Z', runId: '2', role: 'frontend', kst: '2026-12-13 09:00:00 KST' });
    expect(rep.spans[0]).toMatchObject({ label: '고르기 안 돎', picked: 0, pickFailed: 1 });
    expect(rep.spans[1]).toMatchObject({ picked: 2, pickFailed: 1 });
  });

  it('1주 끝 이후 이벤트는 1주에 안 넣고, 지금이 1주 안이면 진행 중', () => {
    const inputs = [{ meta: meta('1'), events: [ev('2026-12-13T00:00:00Z', 'picked'), ev('2026-12-20T00:00:00Z', 'picked')] }];
    expect(buildReport(inputs, since, '2026-12-25T00:00:00Z').spans[1]).toMatchObject({ label: '1주', picked: 1 });
    expect(buildReport(inputs, since, '2026-12-15T00:00:00Z').spans[1].label).toBe('1주 (진행 중)');
  });

  it('since 앞의 picked(로컬 시험 등)는 첫 성공이 아니다', () => {
    const rep = buildReport([{ meta: meta('1'), events: [ev('2026-12-12T03:00:00Z', 'picked')] }], since, now);
    expect(rep.first).toBeUndefined();
  });
});

describe('splitWindows (#1525)', () => {
  it('창이 겹치거나 빠지지 않는다', () => {
    const w = splitWindows('2026-12-12T04:47:00Z', '2026-12-15T10:00:00Z');
    expect(w[0].from).toBe('2026-12-12T04:47:00Z');
    expect(w.at(-1)?.to).toBe('2026-12-15T10:00:00Z');
    for (let i = 1; i < w.length; i++) expect(w[i].from).toBe(w[i - 1].to);
    expect(w).toHaveLength(4);
  });

  it('since === now면 창이 없다. 1초 미만 꼬리는 올림한다', () => {
    expect(splitWindows('2026-12-12T00:00:00Z', '2026-12-12T00:00:00Z')).toEqual([]);
    const w = splitWindows('2026-12-12T00:00:00Z', '2026-12-12T00:00:00.400Z');
    expect(w).toEqual([{ from: '2026-12-12T00:00:00Z', to: '2026-12-12T00:00:01Z' }]);
  });

  it('API 범위는 양끝 포함이라 끝을 1초 뺀다 (이웃 창과 겹치지 않음)', () => {
    const [a, b] = splitWindows('2026-12-12T00:00:00Z', '2026-12-14T00:00:00Z');
    expect(createdRange(a)).toBe('2026-12-12T00:00:00Z..2026-12-12T23:59:59Z');
    expect(createdRange(b)).toBe('2026-12-13T00:00:00Z..2026-12-13T23:59:59Z');
  });
});

describe('assertComplete (#1525)', () => {
  it('total_count와 같으면 통과, 다르면 throw', () => {
    expect(() => assertComplete('r', 106, 106)).not.toThrow();
    expect(() => assertComplete('r', 106, 100)).toThrow(/106/);
  });
  it('창 하나가 1000을 넘으면 throw', () => {
    expect(() => assertComplete('r', 1200, 1000)).toThrow(/1000/);
  });
});
