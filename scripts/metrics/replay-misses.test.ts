import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { birthOf, count, isShallow, laterThan, diffRange, diffSummary, diffToChange, hookOrder, hookPayload, prDiff, matches, parseCheck, table, type Case, type Result } from './replay-misses.ts';

describe('replay-misses (#1357)', () => {
  const D = ['diff --git a/a.md b/a.md', '--- a/a.md', '+++ b/a.md', '@@ -1,3 +1,3 @@', ' 앞', '-옛 줄', '+새 줄', ' 뒤', '@@ -9,2 +9,3 @@', ' 둘째', '+더한 줄', '\\ No newline at end of file', ''].join('\n');
  it('payload: 기본은 Read(기준선 그대로), --tool edit는 diff를 Edit old_string/new_string으로 나눠 싣는다(#89 12/9)', () => {
    const r = JSON.parse(hookPayload('/d', 's', 'a.md', 'DIFF'));
    expect([r.tool_name, r.tool_input.file_path, r.tool_input.diff]).toEqual(['Read', '/d/a.md', 'DIFF']);
    const e = JSON.parse(hookPayload('/d', 's', 'a.md', D, 'edit'));
    expect(e.tool_name).toBe('Edit');
    expect(e.tool_input).toEqual({ file_path: '/d/a.md', old_string: '앞\n옛 줄\n뒤\n\n둘째', new_string: '앞\n새 줄\n뒤\n\n둘째\n더한 줄', replace_all: false });
    expect(JSON.stringify(e)).not.toContain('@@');
  });
  it('diffToChange: 새 파일은 Write content, 빈 diff는 빈 Edit(고르기 안 부름)', () => {
    const w = diffToChange(['diff --git a/n.md b/n.md', 'new file mode 100644', '--- /dev/null', '+++ b/n.md', '@@ -0,0 +1,2 @@', '+하나', '+둘', ''].join('\n'));
    expect(w).toEqual({ tool: 'Write', content: '하나\n둘' });
    expect(diffToChange('')).toEqual({ tool: 'Edit', old_string: '', new_string: '' });
    const p = JSON.parse(hookPayload('/d', 's', 'n.md', '--- /dev/null\n+++ b/n.md\n@@ -0,0 +1 @@\n+x\n', 'edit'));
    expect([p.tool_name, p.tool_input.content, p.tool_input.new_string]).toEqual(['Write', 'x', undefined]);
  });
  it('삭제 줄이 "---"로 시작해도 머리줄로 안 본다', () => {
    const c = diffToChange(['--- a/a.md', '+++ b/a.md', '@@ -1 +1 @@', '---- 표 구분', '+| 표 |', ''].join('\n'));
    expect(c).toEqual({ tool: 'Edit', old_string: '--- 표 구분', new_string: '| 표 |' });
  });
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
    const r = (key: string, origin: string, a: boolean): Result => ({ key, origin, ref: 'x', input: 'path', inputNote: '-', items: [{ label: 'l', inRef: true, shown: a }], a, h: a, hr: '1', b: '3', c: '-' });
    expect(table([r('K1', 'original', true), r('N1', 'added', false)])).toContain('원래 4건 1/1, 새로 더한 건 0/1');
  });
  it('훅 출력 순서: 8자와 전체 id를 같은 기록으로 세고 중복은 건너뛴다', () => {
    const t = 'x id: aaaaaaaa-1111-1111-1111-111111111111\n y (bbbbbbbb)\n z (aaaaaaaa) id: cccccccc-1111-1111-1111-111111111111';
    expect(hookOrder(t).map((i) => i.slice(0, 8))).toEqual(['aaaaaaaa', 'bbbbbbbb', 'cccccccc']);
  });
  it('잡기는 기본이 기대 전부, match=any면 하나(#89 진마씨 Ⓑ 12/8)', () => {
    const ok = (n: number) => n <= 3;
    expect(count({}, [1, 5], ok)).toBe(false);
    expect(count({ match: 'all' }, [1, 2], ok)).toBe(true);
    expect(count({ match: 'any' }, [1, 5], ok)).toBe(true);
    expect(count({ match: 'any' }, [4, 5], ok)).toBe(false);
  });
  it('원래 4건은 놓침마다 한 줄이고, 기대가 여럿인 원래 사례는 K3 하나이며 match=any다', () => {
    const { cases } = JSON.parse(readFileSync(new URL('./replay-cases.json', import.meta.url), 'utf8')) as { cases: Case[] };
    const orig = cases.filter((c) => c.origin === 'original');
    expect(orig.map((c) => c.key)).toEqual(['K1', 'K2', 'K3', 'K4']);
    expect(orig.filter((c) => c.expect.length > 1).map((c) => [c.key, c.match])).toEqual([['K3', 'any']]);
  });
  it('사례 파일은 모든 사례에 files와 expect가 있다', () => {
    const { cases } = JSON.parse(readFileSync(new URL('./replay-cases.json', import.meta.url), 'utf8'));
    for (const c of cases) {
      expect(c.files.length).toBeGreaterThan(0);
      expect(c.expect.length).toBeGreaterThan(0);
      expect(['original', 'added']).toContain(c.origin);
    }
  });
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  const shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim() === 'true';
  const cases = JSON.parse(readFileSync(new URL('./replay-cases.json', import.meta.url), 'utf8')).cases;
  const by = (k: string) => cases.find((c: { key: string }) => c.key === k);
  const story = 'docs/design/screens/laundromat-v3-story.md';
  // 얕은 클론이면 머지 커밋이 없다. 전체 클론이어도 🔁 커밋을 못 받으면(오프라인 등) squash로 떨어져
  // 아래 비교가 뜻이 없다. 둘 다 조용히 통과하지 않고 건너뛴 걸로 보이게 한다(#1412 Ben).
  // 범위 계산 자체는 아래 임시 저장소 테스트가 CI에서도 본다. 얕은 클론에선 fetch를 부르지 않게 먼저 거른다.
  const reviewedReady = !shallow && ['K2', 'K3', 'K4'].every((k) => diffRange(root, by(k))?.source === 'reviewed');
  it.skipIf(!reviewedReady)('diff 입력은 🔁 받은 커밋 기준: K2는 squash와 다르고 K3·K4는 같다(#1407)', () => {
    const d = (k: string) => prDiff(root, by(k), story);
    const squash = (k: string) => prDiff(root, { ...by(k), reviewedCommit: undefined }, story);
    expect(d('K2')).not.toBe('');
    // K2는 🔁 뒤 리뷰 반영 커밋 3개가 더 있어 머지 때 글과 다르다
    expect(d('K2')).not.toBe(squash('K2'));
    // K3는 🔁 직후 머지, K4는 머지 뒤 🔁라 squash와 같다
    expect(d('K3')).toBe(squash('K3'));
    expect(d('K4')).toBe(squash('K4'));
    expect(d('K2')).not.toBe(d('K3'));
    expect(d('K3')).not.toBe(d('K4'));
    expect(diffSummary([d('K2')], 'reviewed')).toContain('🔁커밋');
  });
  it('reviewedCommit을 못 받으면 squash로 떨어진다', () => {
    const fake = { ...by('K4'), reviewedCommit: '0'.repeat(40), pr: undefined };
    const r = diffRange(root, fake);
    if (shallow) expect(r).toBeUndefined();
    else expect(r?.source).toBe('merge');
  });
  it('빈 diff는 표시한다', () => {
    expect(diffSummary([''], 'none')).toContain('범위 없음');
    expect(diffSummary([''], 'none')).toContain('빈 diff');
  });

  it('잘림 가능은 합계가 아니라 파일 하나의 최대로 판정한다', () => {
    const small = 'x'.repeat(5000);
    expect(diffSummary([small, small])).not.toContain('잘림 가능');
    expect(diffSummary([small, 'y'.repeat(9000)])).toContain('잘림 가능');
  });

  it('diffRange·prDiff: 🔁 커밋 갈래, squash 폴백, 빈 값 경계(임시 저장소, 얕은 클론·오프라인에서도 돈다)', () => {
    const dir = mkdtempSync(join(tmpdir(), 'replay-test-'));
    const git = (...args: string[]) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
    const commit = (msg: string) => {
      git('add', '-A');
      git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', msg);
      return git('rev-parse', 'HEAD');
    };
    try {
      git('init', '-q', '-b', 'main');
      writeFileSync(join(dir, 'a.md'), 'one\n');
      writeFileSync(join(dir, 'b.md'), 'keep\n');
      const base = commit('base');
      // PR 브랜치: 🔁 받은 커밋(two) 뒤에 리뷰 반영 커밋(three)이 더 붙는다
      git('checkout', '-q', '-b', 'pr');
      writeFileSync(join(dir, 'a.md'), 'one\ntwo\n');
      const reviewed = commit('reviewed');
      writeFileSync(join(dir, 'a.md'), 'one\ntwo\nthree\n');
      commit('after review');
      // main은 그 사이 b.md가 바뀌고, PR은 squash로 들어온다
      git('checkout', '-q', 'main');
      writeFileSync(join(dir, 'b.md'), 'moved\n');
      commit('main moves');
      writeFileSync(join(dir, 'a.md'), 'one\ntwo\nthree\n');
      const merge = commit('squash');
      const c = (o: Partial<Case>): Case => ({ key: 'T', origin: 'added', files: ['a.md'], expect: [{ id: 'x' }], ...o });

      // 🔁 커밋 갈래: 갈래점(base)..reviewed. 리뷰 반영 줄(three)과 main의 b.md 변화는 안 들어간다
      expect(diffRange(dir, c({ mergeCommit: merge, reviewedCommit: reviewed }))).toEqual({ from: base, to: reviewed, source: 'reviewed' });
      const r = prDiff(dir, c({ mergeCommit: merge, reviewedCommit: reviewed }), 'a.md');
      expect(r).toContain('+two');
      expect(r).not.toContain('+three');
      expect(prDiff(dir, c({ mergeCommit: merge, reviewedCommit: reviewed }), 'b.md')).toBe('');

      // 🔁 커밋을 못 받으면(pr 없음) squash로 떨어진다: mergeCommit^..mergeCommit
      const lost = c({ mergeCommit: merge, reviewedCommit: '0'.repeat(40) });
      expect(diffRange(dir, lost)?.source).toBe('merge');
      const s = prDiff(dir, lost, 'a.md');
      expect(s).toContain('+two');
      expect(s).toContain('+three');
      expect(prDiff(dir, c({ mergeCommit: merge }), 'a.md')).toBe(s);

      // 빈 값: mergeCommit 없음, 부모 없는 커밋, 범위 안에서 안 바뀐 파일
      expect(diffRange(dir, c({ reviewedCommit: reviewed }))).toBeUndefined();
      expect(prDiff(dir, c({}), 'a.md')).toBe('');
      expect(prDiff(dir, c({ mergeCommit: base }), 'a.md')).toBe('');
      // 부모 없는 커밋은 'merge'가 아니라 범위 없음(표 출처 칸 '범위 없음', #1414). 🔁 갈래도 같은 곳으로 떨어진다
      expect(diffRange(dir, c({ mergeCommit: base }))).toBeUndefined();
      expect(diffRange(dir, c({ mergeCommit: base, reviewedCommit: reviewed }))).toBeUndefined();
      expect(prDiff(dir, c({ mergeCommit: merge }), 'b.md')).toBe('');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('as-of: 🔁 시각 뒤에 생긴 기록만 빠지고, ADR 옮겨 적기는 ADR 파일 시각으로 센다(#1501)', () => {
    const recs = [
      { path: 'decisions/old.md', id: 'a', title: '옛 기록' },
      { path: 'decisions/new.md', id: 'b', title: '뒤에 생김' },
      { path: 'decisions/copy.md', id: 'c', title: 'ADR-0761: 옮겨 적은 기록' },
      { path: 'decisions/unknown.md', id: 'd', title: '이력에 없음' },
    ];
    const added = new Map([
      ['decisions/old.md', 100],
      ['decisions/new.md', 300],
      ['decisions/copy.md', 900], // 옮겨 적은 날(사례 뒤)
      ['docs/adr/0761-gag-beats.md', 50], // ADR 원본은 사례 앞
    ]);
    expect(birthOf(recs[2], added)).toBe(50);
    expect(laterThan(recs, added, 200)).toEqual(['decisions/new.md']);
    expect(laterThan(recs, added, 40)).toEqual(['decisions/old.md', 'decisions/new.md', 'decisions/copy.md']);
  });

  it('isShallow: .git/shallow가 있으면 true라 --as-of case가 안 자른다(#1507)', () => {
    const dir = mkdtempSync(join(tmpdir(), 'replay-shallow-'));
    const git = (...args: string[]) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
    try {
      git('init', '-q', '-b', 'main');
      writeFileSync(join(dir, 'a.md'), 'one\n');
      git('add', '-A');
      git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'base');
      expect(isShallow(dir)).toBe(false);
      writeFileSync(join(dir, '.git', 'shallow'), `${git('rev-parse', 'HEAD')}\n`);
      expect(isShallow(dir)).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
