// 놓친 결정 재생 테스트 (#1357, #89 M2-다 판정 지표).
// 과거에 결정을 놓쳤던 PR의 파일을 "새 세션에서 차례로 Read" 했다고 치고, 그 시점 ref의 decisions/로 훅을 돌려
// 떠야 할 결정이 에이전트에게 보였는지를 기계로 센다. 플러그인(.github/beaket/)은 고치지 않고 지금 것을 그대로 쓴다.
//   A 자동 노출: PostToolUse 훅(`beaket.mjs hook post-tool-use`) 출력에 떠야 할 결정이 있다. 점수 = A 통과 수.
//   B 찾아보기: check_paths(MCP)가 파일별 목록 앞 10개 안인지, 몇 번째인지(설계 대상 목록 포함). 참고 칸.
//   C 검사로 막힘: 원래 PR diff를 지금 CI가 실패시키는가. 자동 판정 안 한다(--c-note로 사람이 적은 걸 싣거나 칸만 남긴다).
// 쓰는 법:
//   node scripts/metrics/replay-misses.ts <ref|before> [--cases file.json] [--json] [--input path|diff] [--tool read|edit]
//   --tool edit 는 diff를 Edit old_string/new_string(새 파일은 Write content)으로 나눠 보낸다. --input 을 안 주면 diff 입력이다.
//   --input 은 사례의 input 필드를 덮어쓴다(옛 path 기준 점수와 diff 기준 점수를 나란히 남길 때).
//   --as-of case 는 사례마다 🔁 시각(reviewedAt, 없으면 reviewedCommit 시각) 뒤에 생긴 기록을 임시 저장소에서 지운다(#1501).
//     결정이 생긴 시각 = 기록 파일이 ref 이력에 처음 들어온 커밋 시각. 제목이 ADR-NNNN으로 시작하면 docs/adr/NNNN-*.md 시각.
//   ref   = git 어느 ref든(origin/main, 브랜치, 커밋). `before` = 사례마다 그 PR 머지 직전 main("당시").
// 결정 상태는 그 ref의 트리를 빈 임시 저장소에 풀어서 읽는다(origin이 없어서 지금의 origin/main 결정이 섞이지 않는다).
// 알려진 차이: 실제 실행은 checkout + origin/main 결정을 합친다. 재생은 ref 하나만 본다.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export interface Expect { id?: string; titleRe?: string }
export interface Case {
  key: string;
  origin: 'original' | 'added';
  pr?: number;
  mergeCommit?: string;
  /** 🔁 받은 그 순간의 PR 머리(전체 SHA). diff 입력은 이 커밋 기준이다(놓친 순간의 글). 없으면 mergeCommit squash diff로 떨어진다 */
  reviewedCommit?: string;
  note?: string;
  files: string[];
  /** 재생 입력 방식(#1407). path=파일 경로만 Read(옛 방식, 기본), diff=그 PR이 그 파일에 만든 diff도 훅 payload에 싣는다 */
  input?: InputMode;
  expect: Expect[];
  /** 기대가 여럿일 때 잡기 셈(#89 진마씨 Ⓑ 12/8). all=다 떠야 잡음(기본), any=하나만 떠도 잡음(K3: 정답 둘 중 하나) */
  match?: 'all' | 'any';
  /** 사람이 적는 C 칸(검사로 막힘). 예: "H5 검사 #1298" */
  blockedByCheck?: string;
  /** 🔁 받은 시각(ISO). 있으면 reviewedCommit을 못 받아도 `--as-of case`가 돈다(#1501) */
  reviewedAt?: string;
}

export type InputMode = 'path' | 'diff';
export const TOP = 10;
/** 고침 훅의 글자 예산을 아직 모른다(가정값). 넘으면 출력에 '잘림 가능'으로만 적는다. 고침 머지 뒤 실제 값으로 바꾼다. */
export const DIFF_BUDGET = 8000;
export const HOOK_TOP = 3;

/** 훅 출력 한 파일 블록에서 기록이 나온 순서(중복 제거). 8자 id와 전체 id를 같은 기록으로 센다. */
export function hookOrder(text: string): string[] {
  const seen: string[] = [];
  for (const m of text.matchAll(/id: ([0-9a-f-]{36})|\(([0-9a-f]{8})\)/g)) {
    const id = m[1] ?? m[2];
    if (!seen.some((s) => s.startsWith(id) || id.startsWith(s))) seen.push(id);
  }
  return seen;
}

const repoRoot = () => execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();

/** ref의 트리를 빈 git 저장소(origin 없음)에 푼다. 호출자가 지운다. */
export function checkoutRef(root: string, ref: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'replay-'));
  const tar = execFileSync('git', ['-C', root, 'archive', ref], { maxBuffer: 512 * 1024 ** 2 });
  const r = spawnSync('tar', ['-x', '-C', dir], { input: tar });
  if (r.status !== 0) throw new Error(`tar 풀기 실패: ${ref}`);
  execFileSync('git', ['-C', dir, 'init', '-q']);
  return dir;
}

export function beforeRef(root: string, c: Case): string | undefined {
  if (!c.mergeCommit) return undefined;
  try {
    return execFileSync('git', ['-C', root, 'rev-parse', '--verify', '-q', `${c.mergeCommit}^`], { encoding: 'utf8' }).trim();
  } catch {
    return undefined;
  }
}

/** 기록 한 건이 기대에 맞는지. 훅 출력에는 본문 id 전체와 제목이 나온다. */
export const matches = (e: Expect, rec: { id: string; title: string }) =>
  (e.id !== undefined && rec.id.startsWith(e.id)) || (e.titleRe !== undefined && new RegExp(e.titleRe).test(rec.title));

interface Rec { id: string; title: string }
export interface RecFile extends Rec { path: string }

/** 이 ref의 decisions/ 에서 경로·id·제목을 읽는다. */
export function recordFiles(dir: string): RecFile[] {
  let out: string;
  try {
    out = execFileSync('git', ['-C', dir, 'ls-files', '--others', '--exclude-standard', '-z', '--', 'decisions/*.md'], { encoding: 'utf8' });
  } catch { return []; }
  return out.split('\0').filter(Boolean).flatMap((p) => {
    const t = readFileSync(join(dir, p), 'utf8');
    const id = /^id:\s*(\S+)/m.exec(t)?.[1];
    const title = /^title:\s*(.+)$/m.exec(t)?.[1];
    return id && title ? [{ path: p, id, title: title.replace(/^['"]|['"]$/g, '') }] : [];
  });
}

/** 이 ref의 decisions/ 에서 id·제목을 읽는다(기대가 ref에 있는지 구분하려고). */
export function recordsIn(dir: string): Rec[] {
  return recordFiles(dir).map(({ id, title }) => ({ id, title }));
}

/**
 * 결정이 생긴 시각(#1501). 기록 파일이 ref 이력에 처음 들어온 커밋 시각(epoch 초).
 * 제목이 `ADR-NNNN`으로 시작하는 기록은 ADR 옮겨 적기라 `docs/adr/NNNN-*.md`가 처음 들어온 시각을 쓴다.
 * 이력에서 못 찾으면 undefined(자르지 않고 남긴다).
 */
export function firstAdded(root: string, ref: string): Map<string, number> {
  const out = new Map<string, number>();
  let text: string;
  try {
    text = execFileSync('git', ['-C', root, 'log', ref, '--diff-filter=A', '--name-only', '--format=@@%ct', '--', 'decisions', 'docs/adr'], { encoding: 'utf8', maxBuffer: 64 * 1024 ** 2, stdio: QUIET });
  } catch { return out; }
  let t = 0;
  for (const l of text.split('\n')) {
    if (l.startsWith('@@')) { t = Number(l.slice(2)); continue; }
    if (!l) continue;
    const prev = out.get(l);
    if (prev === undefined || t < prev) out.set(l, t);
  }
  return out;
}

export function birthOf(r: RecFile, added: Map<string, number>): number | undefined {
  const adr = /^ADR-(\d{4})\b/.exec(r.title)?.[1];
  if (adr) {
    const ts = [...added].filter(([p]) => p.startsWith(`docs/adr/${adr}-`)).map(([, v]) => v);
    if (ts.length) return Math.min(...ts);
  }
  return added.get(r.path);
}

/** 사례 🔁 시각(epoch 초). reviewedAt이 있으면 그것, 없으면 reviewedCommit 커밋 시각. 둘 다 없으면 undefined. */
export function caseTime(root: string, c: Case): number | undefined {
  if (c.reviewedAt) {
    const ms = Date.parse(c.reviewedAt);
    if (!Number.isNaN(ms)) return Math.floor(ms / 1000);
  }
  if (c.reviewedCommit && ensureCommit(root, c.reviewedCommit, c.pr)) {
    try {
      return Number(execFileSync('git', ['-C', root, 'show', '-s', '--format=%ct', c.reviewedCommit], { encoding: 'utf8', stdio: QUIET }).trim());
    } catch { /* 아래로 */ }
  }
  return undefined;
}

/** 사례 🔁 시각 뒤에 생긴 기록의 경로. 생긴 시각을 모르면 남긴다. 기대 결정도 따로 봐주지 않는다. */
export function laterThan(recs: RecFile[], added: Map<string, number>, at: number): string[] {
  return recs.filter((r) => { const b = birthOf(r, added); return b !== undefined && b > at; }).map((r) => r.path);
}

/** 얕은 클론이면 `--diff-filter=A`가 경계 커밋의 모든 파일을 "추가"로 보고해 시각을 믿을 수 없다(#1507). */
export function isShallow(root: string): boolean {
  const r = spawnSync('git', ['-C', root, 'rev-parse', '--is-shallow-repository'], { encoding: 'utf8' });
  return r.status === 0 && r.stdout.trim() === 'true';
}

const hasCommit = (root: string, sha: string) =>
  spawnSync('git', ['-C', root, 'cat-file', '-e', `${sha}^{commit}`]).status === 0;

/** squash 머지 뒤 PR 머리 커밋은 main에 없다. 없으면 `pull/<n>/head`를 받아 둔다(이름 있는 ref라 gc에 안 지워진다). */
export function ensureCommit(root: string, sha: string, pr?: number): boolean {
  if (hasCommit(root, sha)) return true;
  if (pr === undefined) return false;
  spawnSync('git', ['-C', root, 'fetch', '-q', 'origin', `+pull/${pr}/head:refs/replay/pr${pr}`], { timeout: 60000 });
  return hasCommit(root, sha);
}

export type DiffSource = 'reviewed' | 'merge' | 'none';

/** 실패해도 catch로 빈 값을 돌려주는 git 호출은 stderr를 로그에 흘리지 않는다(#1414). */
const QUIET: ['ignore', 'pipe', 'ignore'] = ['ignore', 'pipe', 'ignore'];

/**
 * diff 범위. 놓친 순간은 머지가 아니라 🔁 받은 커밋이다(#1407 PM 🔁): 뒤 커밋이 어긴 줄을 고쳤거나(K1)
 * 리뷰 반영 낱말이 들어가(K2) squash diff와 다르다. reviewedCommit이 있으면 PR 갈래점..reviewedCommit,
 * 못 받으면 squash(mergeCommit^..mergeCommit), 둘 다 없으면 none.
 */
export function diffRange(root: string, c: Case): { from: string; to: string; source: DiffSource } | undefined {
  if (c.reviewedCommit && c.mergeCommit && ensureCommit(root, c.reviewedCommit, c.pr)) {
    try {
      const from = execFileSync('git', ['-C', root, 'merge-base', `${c.mergeCommit}^`, c.reviewedCommit], { encoding: 'utf8', stdio: QUIET }).trim();
      return { from, to: c.reviewedCommit, source: 'reviewed' };
    } catch { /* 아래로 떨어진다 */ }
  }
  // 부모 없는 커밋은 범위가 없다(#1414). hasCommit만 보면 'merge'로 답하고 git diff가 실패한다.
  const parent = beforeRef(root, c);
  if (parent && c.mergeCommit) return { from: parent, to: c.mergeCommit, source: 'merge' };
  return undefined;
}

/** 그 PR이 놓친 순간 파일에 만든 diff(diffRange). 범위가 없거나 파일이 안 바뀌었으면 빈 문자열. */
export function prDiff(root: string, c: Case, file: string): string {
  const r = diffRange(root, c);
  if (!r) return '';
  try {
    return execFileSync('git', ['-C', root, 'diff', r.from, r.to, '--', file], { encoding: 'utf8', maxBuffer: 64 * 1024 ** 2, stdio: QUIET });
  } catch { return ''; }
}

export const digest = (t: string) => createHash('sha256').update(t).digest('hex').slice(0, 8);

/** diff 입력 요약: 파일별 글자 수와 전체 지문. 사례끼리 입력이 다른지 눈으로 본다. */
export function diffSummary(diffs: string[], source?: DiffSource): string {
  const total = diffs.reduce((n, d) => n + d.length, 0);
  const max = Math.max(0, ...diffs.map((d) => d.length));
  // 훅은 파일마다 따로 불리므로 잘림은 합계가 아니라 파일 하나의 최대로 판정한다.
  const from = source === undefined ? '' : ` ${source === 'reviewed' ? '🔁커밋' : source === 'merge' ? 'squash' : '범위 없음'}`;
  return `${digest(diffs.join('\0'))}${from} 합계 ${total}자 최대 ${max}자${max > DIFF_BUDGET ? ' 잘림 가능' : ''}${total === 0 ? ' 빈 diff' : ''}`;
}

/** diff를 주면 payload에 `diff`로 싣는다. 지금 훅은 경로만 읽고 diff는 무시한다(고침 전 기준선). */
export type HookTool = 'read' | 'edit';

/**
 * 고친 내용(#89 진마씨 12/9): unified diff를 실제 도구 입력 모양으로 나눈다.
 * - 새 파일(`--- /dev/null`) → Write `content`(+ 줄)
 * - 그 밖 → Edit `old_string`(앞뒤 줄 + `-` 줄) / `new_string`(앞뒤 줄 + `+` 줄). 덩어리가 여럿이면 빈 줄 하나로 잇는다
 *   (Edit 한 번은 한 덩어리라 근사다. 고르기가 보는 낱말은 같다).
 * - 빈 diff(그 파일이 안 바뀜) → 빈 Edit. 고침 쪽은 빈 고침이면 고르지 않고 지금 순서로 보여 준다.
 */
export type ToolChange = { tool: 'Edit'; old_string: string; new_string: string } | { tool: 'Write'; content: string };

export function diffToChange(diff: string): ToolChange {
  const lines = diff.split('\n');
  const created = lines.some((l) => l === '--- /dev/null');
  const olds: string[][] = [];
  const news: string[][] = [];
  let inHunk = false;
  for (const l of lines) {
    if (l.startsWith('@@')) { inHunk = true; olds.push([]); news.push([]); continue; }
    if (!inHunk) continue;
    if (l.startsWith('diff --git')) { inHunk = false; continue; }
    const o = olds[olds.length - 1];
    const n = news[news.length - 1];
    if (l.startsWith('\\')) continue; // "\ No newline at end of file"
    if (l.startsWith('-')) o.push(l.slice(1));
    else if (l.startsWith('+')) n.push(l.slice(1));
    else if (l.startsWith(' ')) { o.push(l.slice(1)); n.push(l.slice(1)); }
  }
  const join2 = (hs: string[][]) => hs.map((h) => h.join('\n')).join('\n\n');
  if (created) return { tool: 'Write', content: join2(news) };
  return { tool: 'Edit', old_string: join2(olds), new_string: join2(news) };
}

/** 훅 payload. edit는 고침 뒤 재생용(#89): 고르기는 Edit/Write에서만 불리므로 diff를 실제 Edit/Write 입력 모양으로 나눠 싣는다. */
export function hookPayload(dir: string, session: string, file: string, diff?: string, tool: HookTool = 'read'): string {
  const file_path = join(dir, file);
  if (tool === 'edit') {
    const ch = diffToChange(diff ?? '');
    const tool_input = ch.tool === 'Write'
      ? { file_path, content: ch.content }
      : { file_path, old_string: ch.old_string, new_string: ch.new_string, replace_all: false };
    return JSON.stringify({ session_id: session, cwd: dir, tool_name: ch.tool, tool_input });
  }
  return JSON.stringify({ session_id: session, cwd: dir, tool_name: 'Read', tool_input: { file_path, ...(diff !== undefined ? { diff } : {}) } });
}

export function runHook(plugin: string, dir: string, session: string, file: string, diff?: string, tool: HookTool = 'read'): string {
  const input = hookPayload(dir, session, file, diff, tool);
  const r = spawnSync('node', [plugin, 'hook', 'post-tool-use'], { input, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, timeout: 20000 });
  if (!r.stdout.trim()) return '';
  try { return JSON.parse(r.stdout).hookSpecificOutput?.additionalContext ?? ''; } catch { return ''; }
}

/** check_paths 한 파일 → 나온 순서대로 [8자 id 또는 전체 id, 제목]. 본 목록 뒤에 설계 대상 목록. */
export function checkPaths(plugin: string, dir: string, files: string[]): Map<string, Rec[]> {
  const lines = [
    { jsonrpc: '2.0', id: 0, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'replay', version: '1' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    ...files.map((f, i) => ({ jsonrpc: '2.0', id: i + 1, method: 'tools/call', params: { name: 'check_paths', arguments: { paths: [f] } } })),
  ].map((l) => JSON.stringify(l)).join('\n');
  const r = spawnSync('node', [plugin, 'mcp'], { input: `${lines}\n`, encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir }, timeout: 60000 });
  const res = new Map<string, Rec[]>();
  for (const l of r.stdout.split('\n').filter(Boolean)) {
    let m: { id?: number; result?: { content?: { text?: string }[] } };
    try { m = JSON.parse(l); } catch { continue; }
    if (!m.id || !m.result) continue;
    res.set(files[m.id - 1], parseCheck(m.result.content?.[0]?.text ?? ''));
  }
  return res;
}

export function parseCheck(text: string): Rec[] {
  const out: Rec[] = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const own = /^ {2}id: ([0-9a-f-]{36})/.exec(lines[i]);
    if (own) out.push({ id: own[1], title: lines[i - 1] ?? '' });
    const des = /^- (.+) \(([0-9a-f]{8})\)$/.exec(lines[i]);
    if (des) out.push({ id: des[2], title: des[1] });
  }
  return out;
}

export interface Result {
  key: string;
  origin: string;
  ref: string;
  input: InputMode;
  /** diff 입력일 때 지문·글자 수(잘림 가능 표시), path면 '-' */
  inputNote: string;
  /** 기대마다 */
  items: { label: string; inRef: boolean; shown: boolean; rank?: number; hookRank?: number }[];
  /** --as-of case: 사례 🔁 시각 뒤에 생겨서 뺀 기록 수. 안 쓰면 undefined, 시각을 몰라 못 잘랐으면 -1 */
  dropped?: number;
  a: boolean;
  /** 점수(#1359, Ⓑ): 기대(match=any면 하나)가 훅이 그 파일에 처음 띄운 HOOK_TOP개 안 */
  h: boolean;
  hr: string;
  b: string;
  c: string;
}

/** 사례 하나의 잡기(#89 Ⓑ): 놓침마다 따로 세고, match=any인 사례만 기대 중 하나로 잡는다 */
export function count<T>(c: Pick<Case, 'match'>, items: T[], ok: (i: T) => boolean): boolean {
  return c.match === 'any' ? items.some(ok) : items.every(ok);
}

export function runCase(root: string, plugin: string, c: Case, ref: string, tool: HookTool = 'read', asOf = false): Result {
  const dir = checkoutRef(root, ref);
  try {
    let dropped: number | undefined;
    if (asOf) {
      const at = isShallow(root) ? undefined : caseTime(root, c);
      if (at === undefined) dropped = -1;
      else {
        const gone = laterThan(recordFiles(dir), firstAdded(root, ref), at);
        for (const p of gone) rmSync(join(dir, p), { force: true });
        dropped = gone.length;
      }
    }
    const records = recordsIn(dir);
    const session = `replay-${c.key}-${process.pid}`;
    const input: InputMode = c.input ?? 'path';
    const source: DiffSource = input === 'diff' ? diffRange(root, c)?.source ?? 'none' : 'none';
    const diffs = input === 'diff' ? c.files.map((f) => prDiff(root, c, f)) : [];
    const blocks = c.files.map((f, i) => runHook(plugin, dir, session, f, input === 'diff' ? diffs[i] : undefined, tool));
    const shownText = blocks.join('\n\n');
    const orders = blocks.map(hookOrder);
    const shownIds = new Set([...shownText.matchAll(/id: ([0-9a-f-]{36})/g)].map((m) => m[1]));
    const shown8 = new Set([...shownText.matchAll(/\(([0-9a-f]{8})\)/g)].map((m) => m[1]));
    const listed = checkPaths(plugin, dir, c.files);
    const items = c.expect.map((e) => {
      const hit = records.filter((r) => matches(e, r));
      const shown = hit.some((r) => shownIds.has(r.id) || shown8.has(r.id.slice(0, 8)));
      let rank: number | undefined;
      for (const recs of listed.values()) {
        recs.forEach((r, i) => {
          if (hit.some((h) => h.id === r.id || h.id.startsWith(r.id)) && (rank === undefined || i + 1 < rank)) rank = i + 1;
        });
      }
      let hookRank: number | undefined;
      for (const o of orders) {
        const i = o.findIndex((id) => hit.some((h) => h.id.startsWith(id) || id.startsWith(h.id)));
        if (i >= 0 && (hookRank === undefined || i + 1 < hookRank)) hookRank = i + 1;
      }
      return { label: e.id ?? e.titleRe ?? '?', inRef: hit.length > 0, shown, rank, hookRank };
    });
    const ranks = items.map((i) => (i.rank === undefined ? '밖' : `${i.rank}${i.rank <= TOP ? '' : '(10밖)'}`));
    return {
      key: c.key,
      origin: c.origin,
      ref: ref.slice(0, 9),
      input,
      inputNote: input === 'diff' ? diffSummary(diffs, source) : '-',
      dropped,
      items,
      a: count(c, items, (i) => i.shown),
      h: count(c, items, (i) => i.hookRank !== undefined && i.hookRank <= HOOK_TOP),
      hr: items.map((i) => (i.hookRank === undefined ? '밖' : `${i.hookRank}${i.hookRank <= HOOK_TOP ? '' : '(묻힘)'}`)).join(' / '),
      b: ranks.join(' / '),
      c: c.blockedByCheck ?? '-',
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function table(rs: Result[]): string {
  const asOf = rs.some((r) => r.dropped !== undefined);
  const rows = rs.map((r) => {
    const miss = r.items.filter((i) => !i.inRef).map((i) => i.label);
    const note = miss.length ? ` (${r.dropped === undefined ? '그 시점 기록 없음' : '기록 없음(당시)'}: ${miss.join(', ')})` : '';
    const cut = r.dropped === undefined ? '' : r.dropped < 0 ? ' 당시 시각 모름(안 자름)' : ` 뺀 기록 ${r.dropped}`;
    return `| ${r.key} | ${r.origin} | ${r.ref}${cut} | ${r.input} ${r.inputNote} | ${r.a ? '통과' : '실패'}${note} | ${r.hr} | ${r.b} | ${r.c} |`;
  });
  const pass = rs.filter((r) => r.a);
  const orig = rs.filter((r) => r.origin === 'original');
  return [
    ...(asOf ? ['당시 기준(as-of case): 사례마다 🔁 시각 뒤에 생긴 기록을 뺐다. ADR 옮겨 적기는 ADR 파일 시각으로 센다.', ''] : []),
    '| 사례 | 구분 | ref | 입력(방식 지문 글자수) | A 자동 노출 | 훅 순위(≤3 점수) | B 찾아보기 순위(설계 목록 포함) | C 검사로 막힘 |',
    '|---|---|---|---|---|---|---|---|',
    ...rows,
    '',
    `점수(훅 순위 ≤${HOOK_TOP}): 전체 ${rs.filter((r) => r.h).length}/${rs.length}, 원래 4건 ${orig.filter((r) => r.h).length}/${orig.length}, 새로 더한 건 ${rs.filter((r) => r.origin === 'added' && r.h).length}/${rs.filter((r) => r.origin === 'added').length}`,
    `참고(A 출력에 있음): 전체 ${pass.length}/${rs.length}, 원래 4건 ${orig.filter((r) => r.a).length}/${orig.length}, 새로 더한 건 ${rs.filter((r) => r.origin === 'added' && r.a).length}/${rs.filter((r) => r.origin === 'added').length}`,
  ].join('\n');
}

export function main(argv: string[]): number {
  const args = argv.filter((a) => !a.startsWith('--'));
  const ii = argv.indexOf('--input');
  const force = ii >= 0 ? (argv[ii + 1] as InputMode) : undefined;
  if (ii >= 0 && force === undefined) { console.error('--input 은 path 또는 diff'); return 2; }
  if (force !== undefined && force !== 'path' && force !== 'diff') { console.error('--input 은 path 또는 diff'); return 2; }
  const ci = argv.indexOf('--cases');
  const casesFile = ci >= 0 ? argv[ci + 1] : join(import.meta.dirname, 'replay-cases.json');
  const ai = argv.indexOf('--as-of');
  const asOfArg = ai >= 0 ? argv[ai + 1] : undefined;
  if (ai >= 0 && asOfArg !== 'case') { console.error('--as-of 는 case'); return 2; }
  const ti = argv.indexOf('--tool');
  const tool = (ti >= 0 ? argv[ti + 1] : 'read') as HookTool;
  if (tool !== 'read' && tool !== 'edit') { console.error('--tool 은 read 또는 edit'); return 2; }
  // 고친 내용을 보내야 고르기가 빈 입력이 안 된다(진마씨 12/9): --tool edit는 --input을 안 주면 diff다. read 기준선은 그대로 사례의 input.
  const input = force ?? (tool === 'edit' ? 'diff' : undefined);
  const ref = args.find((a) => a !== casesFile && a !== force && a !== (ti >= 0 ? argv[ti + 1] : undefined) && a !== asOfArg);
  if (!ref) { console.error('쓰는 법: replay-misses.ts <ref|before> [--cases file.json] [--json] [--input path|diff] [--tool read|edit] [--as-of case]'); return 2; }
  const root = repoRoot();
  const plugin = resolve(root, '.github/beaket/plugin/beaket.mjs');
  const { cases } = JSON.parse(readFileSync(casesFile, 'utf8')) as { cases: Case[] };
  const results: Result[] = [];
  for (const c of cases) {
    const r = ref === 'before' ? beforeRef(root, c) : ref;
    if (!r) { console.error(`${c.key}: 머지 직전 ref를 못 찾음(mergeCommit 없음/이력에 없음)`); return 1; }
    results.push(runCase(root, plugin, input ? { ...c, input } : c, r, tool, ai >= 0));
  }
  console.log(argv.includes('--json') ? JSON.stringify(results, null, 2) : table(results));
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
