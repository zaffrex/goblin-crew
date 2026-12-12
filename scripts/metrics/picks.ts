// Beaket 고르기(`picked` / `pick-failed`) 셈 (#1520, #89). 결정 12/12 "1주는 첫 성공부터" (docs/decisions/2026-12-12-89-week-from-first-pick.md).
// 쓰는 법:
//   node scripts/metrics/picks.ts            표
//   node scripts/metrics/picks.ts --json     JSON
//   node scripts/metrics/picks.ts --since 2026-12-12T04:47:00Z   (기본: #1500 머지 12/12 13:47 KST)
// 모으기(artifact 30일): agent.yml 실행마다 `beaket-events-<role>-<run_id>`를 받아 events.jsonl을 읽는다.
// 팀 실행인지는 run의 `triggering_actor`로 가른다. 팀 정기·이벤트 실행도 전부 `gh workflow run`이라 `event`는 늘 workflow_dispatch다.
// 팀이 깨운 실행은 triggering_actor가 github-actions[bot], 사람이 누른 수동 재현은 사람 계정이다.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** #1500 머지: 2026-12-12 13:47 KST. "고르기 안 돎" 구간의 시작. */
export const FIXED_AT = '2026-12-12T04:47:00Z';
export const TEAM_ACTOR = 'github-actions[bot]';
export const WEEK_MS = 7 * 86_400_000;

export interface RunMeta {
  runId: string;
  role: string;
  actor: string;
}

export interface BeaketEvent {
  at: string;
  event: string;
  reason?: string;
}

export interface RunSummary extends RunMeta {
  picked: number;
  pickFailed: number;
  reasons: Record<string, number>;
  firstPickedAt?: string;
}

/** 줄 단위로 읽는다. 깨진 줄·`at` 없는 줄은 건너뛴다(쓰는 도중 잘린 마지막 줄). */
export function parseEvents(text: string): BeaketEvent[] {
  const out: BeaketEvent[] = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    try {
      const e = JSON.parse(line) as BeaketEvent;
      if (typeof e.at === 'string' && typeof e.event === 'string' && !Number.isNaN(Date.parse(e.at))) out.push(e);
    } catch {
      // skip
    }
  }
  return out;
}

export function isTeamRun(m: Pick<RunMeta, 'actor'>): boolean {
  return m.actor === TEAM_ACTOR;
}

export function summarizeRun(meta: RunMeta, events: readonly BeaketEvent[]): RunSummary {
  const s: RunSummary = { ...meta, picked: 0, pickFailed: 0, reasons: {} };
  for (const e of events) {
    if (e.event === 'picked') {
      s.picked++;
      if (!s.firstPickedAt || Date.parse(e.at) < Date.parse(s.firstPickedAt)) s.firstPickedAt = e.at;
    } else if (e.event === 'pick-failed') {
      s.pickFailed++;
      const r = e.reason ?? 'unknown';
      s.reasons[r] = (s.reasons[r] ?? 0) + 1;
    }
  }
  return s;
}

export interface Span {
  label: string;
  from: string;
  to: string;
  picked: number;
  pickFailed: number;
}

export interface Report {
  runs: RunSummary[];
  first?: { at: string; kst: string; runId: string; role: string };
  spans: Span[];
}

export function kst(iso: string): string {
  return new Date(Date.parse(iso) + 9 * 3_600_000).toISOString().replace('T', ' ').slice(0, 19) + ' KST';
}

/** 입력은 팀 실행의 (메타, 이벤트)만. 수동·QA는 부르는 쪽이 이미 뺐다. 구간은 [from, to) 이벤트 `at` 기준. */
export function buildReport(
  inputs: readonly { meta: RunMeta; events: readonly BeaketEvent[] }[],
  since: string,
  now: string,
): Report {
  const runs = inputs.map((i) => summarizeRun(i.meta, i.events));
  let first: Report['first'];
  for (const r of runs) {
    if (!r.firstPickedAt || Date.parse(r.firstPickedAt) < Date.parse(since)) continue;
    if (!first || Date.parse(r.firstPickedAt) < Date.parse(first.at)) {
      first = { at: r.firstPickedAt, kst: kst(r.firstPickedAt), runId: r.runId, role: r.role };
    }
  }
  const count = (from: string, to: string, label: string): Span => {
    let picked = 0;
    let pickFailed = 0;
    for (const i of inputs) {
      for (const e of i.events) {
        const t = Date.parse(e.at);
        if (t < Date.parse(from) || t >= Date.parse(to)) continue;
        if (e.event === 'picked') picked++;
        else if (e.event === 'pick-failed') pickFailed++;
      }
    }
    return { label, from, to, picked, pickFailed };
  };
  const spans: Span[] = [];
  if (first) {
    spans.push(count(since, first.at, '고르기 안 돎'));
    const end = new Date(Math.min(Date.parse(first.at) + WEEK_MS, Date.parse(now))).toISOString();
    spans.push(count(first.at, end, Date.parse(first.at) + WEEK_MS > Date.parse(now) ? '1주 (진행 중)' : '1주'));
  } else {
    spans.push(count(since, now, '고르기 안 돎 (첫 성공 아직 0)'));
  }
  return { runs, first, spans };
}

export function renderTable(rep: Report): string {
  const lines = ['| run_id | 역할 | picked | pick-failed | reason |', '|---|---|---|---|---|'];
  for (const r of rep.runs) {
    if (!r.picked && !r.pickFailed) continue;
    const why = Object.entries(r.reasons).map(([k, v]) => `${k}×${v}`).join(', ') || '-';
    lines.push(`| ${r.runId} | ${r.role} | ${r.picked} | ${r.pickFailed} | ${why} |`);
  }
  const idle = rep.runs.filter((r) => !r.picked && !r.pickFailed).length;
  lines.push('', `고르기 이벤트가 없는 실행 ${idle}개 (전체 ${rep.runs.length}개)`);
  lines.push('', rep.first
    ? `첫 성공: ${rep.first.at} (${rep.first.kst}), run ${rep.first.runId}, ${rep.first.role}`
    : '첫 성공: 아직 0');
  lines.push('', '| 구간 | 시작 | 끝 | picked | pick-failed | 실패율 |', '|---|---|---|---|---|---|');
  for (const s of rep.spans) {
    const n = s.picked + s.pickFailed;
    lines.push(`| ${s.label} | ${kst(s.from)} | ${kst(s.to)} | ${s.picked} | ${s.pickFailed} | ${n ? `${((s.pickFailed / n) * 100).toFixed(0)}%` : '-'} |`);
  }
  return lines.join('\n');
}

interface ApiRun {
  id: number;
  created_at: string;
  display_title: string;
  triggering_actor?: { login?: string };
}

/** run-name은 "<role> · <mode>"다. qa는 artifact가 없어 여기서도 뺀다. */
export function roleOf(title: string): string {
  return title.split(' · ')[0] ?? 'unknown';
}

/** created 필터를 쓰면 GitHub는 1000개까지만 주고 오류 없이 멈춘다(#1525). 그래서 하루 창으로 나눠 받는다. */
export const WINDOW_MS = 86_400_000;
export const RUNS_API_CAP = 1000;

/** [since, now)을 `step` 길이 창으로 나눈다. 창은 [from, to) 반열림이라 겹침·빠짐이 없다. 초 단위로 내린다(API 해상도). */
export function splitWindows(since: string, now: string, step = WINDOW_MS): { from: string; to: string }[] {
  const a = Math.floor(Date.parse(since) / 1000) * 1000;
  const b = Math.ceil(Date.parse(now) / 1000) * 1000;
  const out: { from: string; to: string }[] = [];
  for (let t = a; t < b; t += step) {
    out.push({ from: new Date(t).toISOString().replace('.000Z', 'Z'), to: new Date(Math.min(t + step, b)).toISOString().replace('.000Z', 'Z') });
  }
  return out;
}

/** API의 `created=A..B`는 양끝 포함이라 [from, to)의 끝은 1초 뺀다. */
export function createdRange(w: { from: string; to: string }): string {
  return `${w.from}..${new Date(Date.parse(w.to) - 1000).toISOString().replace('.000Z', 'Z')}`;
}

/** 받은 수가 total_count와 다르거나 창이 1000을 넘으면 throw. 조용히 잘리는 것보다 낫다. */
export function assertComplete(range: string, total: number, got: number): void {
  if (total > RUNS_API_CAP) throw new Error(`runs ${range}: total_count ${total} > ${RUNS_API_CAP}, 창을 더 잘게 나눠야 한다`);
  if (got !== total) throw new Error(`runs ${range}: total_count ${total} != 받은 ${got}`);
}

function fetchRuns(since: string, now: string): ApiRun[] {
  const all: ApiRun[] = [];
  const seen = new Set<number>();
  for (const w of splitWindows(since, now)) {
    const range = createdRange(w);
    const url = `repos/{owner}/{repo}/actions/workflows/agent.yml/runs?per_page=100&created=${range}`;
    const total = Number(execFileSync('gh', ['api', url, '-q', '.total_count'], { encoding: 'utf8' }).trim());
    const out = execFileSync('gh', [
      'api', '--paginate', url,
      '-q', '.workflow_runs[] | {id, created_at, display_title, triggering_actor: {login: .triggering_actor.login}}',
    ], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    const runs = out.split('\n').filter(Boolean).map((l) => JSON.parse(l) as ApiRun);
    assertComplete(range, total, runs.length);
    for (const r of runs) if (!seen.has(r.id)) { seen.add(r.id); all.push(r); }
  }
  return all;
}

function fetchInputs(since: string, now: string) {
  const runs = fetchRuns(since, now);
  const dir = mkdtempSync(join(tmpdir(), 'picks-'));
  const inputs: { meta: RunMeta; events: BeaketEvent[] }[] = [];
  try {
    for (const r of runs) {
      const meta: RunMeta = { runId: String(r.id), role: roleOf(r.display_title), actor: r.triggering_actor?.login ?? '' };
      if (meta.role === 'qa' || !isTeamRun(meta)) continue;
      const d = join(dir, meta.runId);
      try {
        execFileSync('gh', ['run', 'download', meta.runId, '-p', 'beaket-events-*', '-D', d], { stdio: 'ignore' });
      } catch {
        continue; // artifact 없음·만료·BEAKET 꺼짐
      }
      const files = existsSync(d) ? readdirSync(d, { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && f.name === 'events.jsonl') : [];
      const events = files.flatMap((f) => parseEvents(readFileSync(join(f.parentPath, f.name), 'utf8')));
      inputs.push({ meta, events });
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return inputs;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const si = args.indexOf('--since');
  const since = si >= 0 ? (args[si + 1] ?? FIXED_AT) : FIXED_AT;
  const now = new Date().toISOString();
  const rep = buildReport(fetchInputs(since, now), since, now);
  console.log(args.includes('--json') ? JSON.stringify(rep, null, 2) : renderTable(rep));
}
