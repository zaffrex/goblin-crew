// L1 묶음 머지 리허설(#1243): 드래프트 PR 여러 개를 정한 순서대로 squash 머지했을 때를 임시 worktree에서 흉내 낸다.
// 진마씨 답 뒤 "충돌 0, tsc 0, lint 0, 테스트 통과"를 손으로 다시 맞추지 않고 한 줄로 본다.
//
//   node scripts/playtest/bundle-rehearse.ts [--base main] [--no-check] <pr> [<pr> ...]
//
// PR마다 `merge-base(PR base 브랜치, PR head)..PR head` diff를 앞 결과 위에 `git apply --3way`로 얹고 커밋한다.
// squash 한 번과 같은 모양이다. base가 앞 PR 브랜치인 쌓인 PR(#1393 → #1378)은 자기 몫 diff만 얹으므로,
// 앞 PR squash 뒤 `rebase --onto`를 한 것과 같다. 앞 PR이 목록에 없거나 뒤에 있으면 시작 전에 멈춘다.
// 다 얹히면 typecheck·lint·test·build를 돌린다(`--no-check`면 건너뜀). 마지막 커밋은 `refs/rehearse/last`에 남겨
// `bundle-diff.ts main refs/rehearse/last`로 바로 번들을 비교할 수 있다. 이 ref는 실행 시작 때 지우므로,
// 충돌로 멈춘 실행 뒤에는 남아 있지 않다(옛 묶음을 비교하는 일 방지).
// 종료 코드: 0 = 다 얹힘 + 검사 통과, 1 = 충돌 또는 검사 실패, 2 = 도구 오류(gh·git 실패, 순서 오류).

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

export interface PrMeta {
  number: number;
  title: string;
  headRefName: string;
  baseRefName: string;
  headRefOid: string;
  state: string;
}

export interface Args {
  base: string;
  check: boolean;
  prs: number[];
}

export interface Step {
  pr: PrMeta;
  /** diff 시작점을 잡을 브랜치(`origin/<baseRefName>`). */
  baseRef: string;
  /** 쌓인 PR이면 먼저 얹히는 앞 PR 번호. */
  stackedOn: number | null;
}

export function parseArgs(argv: readonly string[]): Args {
  const out: Args = { base: 'main', check: true, prs: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === '--base') {
      const v = argv[++i];
      if (!v) throw new Error('--base 뒤에 브랜치 이름이 없다');
      out.base = v;
    } else if (a === '--no-check') out.check = false;
    else if (/^#?\d+$/.test(a)) out.prs.push(Number(a.replace('#', '')));
    else throw new Error(`모르는 인자: ${a}`);
  }
  if (out.prs.length === 0) throw new Error('PR 번호가 없다');
  if (new Set(out.prs).size !== out.prs.length) throw new Error('같은 PR이 두 번 있다');
  return out;
}

/** 순서를 검사하고 PR마다 diff 시작 브랜치를 정한다. 열린 PR만 받는다. */
export function planSteps(prs: readonly PrMeta[], base: string): Step[] {
  const seenHead = new Map<string, number>();
  const allHeads = new Map(prs.map((p) => [p.headRefName, p.number]));
  return prs.map((pr) => {
    if (pr.state !== 'OPEN') throw new Error(`#${pr.number}은 ${pr.state}다(열린 PR만 리허설한다)`);
    let stackedOn: number | null = null;
    if (pr.baseRefName !== base) {
      const before = seenHead.get(pr.baseRefName);
      if (before === undefined) {
        const later = allHeads.get(pr.baseRefName);
        throw new Error(
          later !== undefined
            ? `#${pr.number}의 base(${pr.baseRefName})는 #${later} 브랜치다. #${later}를 앞에 둔다`
            : `#${pr.number}의 base(${pr.baseRefName})가 ${base}도 아니고 목록의 앞 PR 브랜치도 아니다`,
        );
      }
      stackedOn = before;
    }
    seenHead.set(pr.headRefName, pr.number);
    return { pr, baseRef: `origin/${pr.baseRefName}`, stackedOn };
  });
}

export type StepResult =
  | { kind: 'applied'; number: number; files: number; sha: string }
  | { kind: 'conflict'; number: number; files: string[]; message: string }
  | { kind: 'skipped'; number: number };

export interface CheckResult {
  name: string;
  ok: boolean;
  /** 출력 끝 몇 줄(실패 원인이나 통과 수). */
  tail: string;
}

export interface BundleSize {
  js: number;
  jsGzip: number;
}

export function formatReport(
  baseSha: string,
  steps: readonly Step[],
  results: readonly StepResult[],
  checks: readonly CheckResult[] | null,
  size: BundleSize | null,
  lastSha: string | null,
): string {
  const lines: string[] = [];
  const short = (s: string) => s.slice(0, 7);
  lines.push(`bundle-rehearse: base ${short(baseSha)}, squash 순서 ${steps.map((s) => `#${s.pr.number}`).join(' → ')}`);
  lines.push('');
  for (const r of results) {
    const step = steps.find((s) => s.pr.number === r.number)!;
    const stack = step.stackedOn !== null ? ` (#${step.stackedOn} 위에 쌓임, 자기 몫만)` : '';
    if (r.kind === 'applied') lines.push(`  얹힘  #${r.number}  파일 ${r.files}개  ${short(r.sha)}${stack}  ${step.pr.title}`);
    else if (r.kind === 'conflict') {
      lines.push(`  충돌  #${r.number}${stack}  ${step.pr.title}`);
      for (const f of r.files) lines.push(`        ${f}`);
      if (r.files.length === 0 && r.message) lines.push(`        ${r.message.split('\n')[0]}`);
    } else lines.push(`  안 함 #${r.number}  (앞에서 멈춤)`);
  }
  lines.push('');
  if (checks === null) lines.push('검사: 건너뜀(--no-check 또는 충돌)');
  else {
    for (const c of checks) {
      lines.push(`  ${c.ok ? '통과' : '실패'}  ${c.name}`);
      for (const t of c.tail.split('\n').filter((l) => l.trim() !== '')) lines.push(`        ${t}`);
    }
  }
  if (size) lines.push(`번들 JS ${(size.js / 1000).toFixed(2)} kB (gzip ${(size.jsGzip / 1000).toFixed(2)} kB)`);
  if (lastSha) lines.push(`마지막 커밋 ${short(lastSha)} → refs/rehearse/last (번들 비교: node scripts/playtest/bundle-diff.ts ${short(baseSha)} refs/rehearse/last)`);
  else lines.push('refs/rehearse/last 없음: 시작할 때 지웠고 다 얹히지 않아 새로 안 만듦(옛 묶음과 비교하지 않게)');
  lines.push('');
  const allApplied = results.every((r) => r.kind === 'applied');
  const checksOk = checks === null ? null : checks.every((c) => c.ok);
  lines.push(
    !allApplied ? '결과: 충돌 — 위 PR을 리베이스한 뒤 다시 돌린다' : checksOk === false ? '결과: 다 얹혔지만 검사 실패' : checksOk === null ? '결과: 다 얹힘(검사 안 함)' : '결과: 다 얹힘 + 검사 통과',
  );
  return lines.join('\n');
}

/** 통과한 검사 한 줄 요약: vitest 수 줄(`Test Files`·`Tests`)이 있으면 그것, 없으면 끝 3줄. */
export function passSummary(text: string): string {
  const counts = tailLines(text, 1000)
    .split('\n')
    .filter((l) => /^\s*(Test Files|Tests)\s/.test(l));
  return counts.length > 0 ? counts.map((l) => l.trim()).join('\n') : tailLines(text, 3);
}

/** 출력 끝에서 빈 줄을 빼고 n줄. ANSI 색은 지운다. */
export function tailLines(text: string, n: number): string {
  // eslint-disable-next-line no-control-regex
  const clean = text.replace(/\x1b\[[0-9;]*m/g, '');
  return clean
    .split('\n')
    .filter((l) => l.trim() !== '')
    .slice(-n)
    .join('\n');
}

function git(args: string[], cwd: string, input?: string): string {
  return execFileSync('git', args, { cwd, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 }).trim();
}

function prMeta(n: number, root: string): PrMeta {
  const json = execFileSync('gh', ['pr', 'view', String(n), '--json', 'number,title,headRefName,baseRefName,headRefOid,state'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  return JSON.parse(json) as PrMeta;
}

function applyStep(step: Step, tree: string): StepResult {
  const n = step.pr.number;
  const from = git(['merge-base', step.baseRef, step.pr.headRefOid], tree);
  const patch = execFileSync('git', ['diff', '--binary', from, step.pr.headRefOid], { cwd: tree, maxBuffer: 256 * 1024 * 1024 });
  const r = spawnSync('git', ['apply', '--3way', '--index', '--whitespace=nowarn'], { cwd: tree, input: patch, encoding: 'utf8' });
  if (r.status !== 0) {
    const files = git(['diff', '--name-only', '--diff-filter=U'], tree).split('\n').filter(Boolean);
    return { kind: 'conflict', number: n, files, message: (r.stderr || '').trim() };
  }
  const files = git(['diff', '--cached', '--name-only'], tree).split('\n').filter(Boolean).length;
  git(['-c', 'user.name=rehearse', '-c', 'user.email=rehearse@localhost', 'commit', '--quiet', '--no-verify', '--allow-empty', '-m', `rehearse #${n}: ${step.pr.title}`], tree);
  return { kind: 'applied', number: n, files, sha: git(['rev-parse', 'HEAD'], tree) };
}

function runCheck(name: string, cmd: string, args: string[], cwd: string, env?: NodeJS.ProcessEnv): CheckResult {
  const r = spawnSync(cmd, args, { cwd, env: env ?? process.env, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const out = `${r.stdout ?? ''}\n${r.stderr ?? ''}`;
  return { name, ok: r.status === 0, tail: r.status === 0 ? passSummary(out) : tailLines(out, 15) };
}

function jsSize(dist: string): BundleSize {
  let js = 0;
  let jsGzip = 0;
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith('.js')) {
        const buf = readFileSync(p);
        js += buf.length;
        jsGzip += gzipSync(buf).length;
      }
    }
  };
  walk(dist);
  return { js, jsGzip };
}

function main(argv: string[]): number {
  let args: Args;
  try {
    args = parseArgs(argv);
  } catch (e) {
    process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n쓰는 법: node scripts/playtest/bundle-rehearse.ts [--base main] [--no-check] <pr> [<pr> ...]\n`);
    return 2;
  }
  const root = git(['rev-parse', '--show-toplevel'], process.cwd());
  // 앞 실행의 ref가 남아 있으면 이번 실행이 멈췄을 때 bundle-diff가 옛 묶음을 비교한다. 시작할 때 지운다.
  git(['update-ref', '-d', 'refs/rehearse/last'], root);
  const metas = args.prs.map((n) => prMeta(n, root));
  const steps = planSteps(metas, args.base);
  const branches = [...new Set([args.base, ...metas.map((m) => m.baseRefName), ...metas.map((m) => m.headRefName)])];
  git(['fetch', '--quiet', 'origin', ...branches.map((b) => `+refs/heads/${b}:refs/remotes/origin/${b}`)], root);
  for (const m of metas) git(['cat-file', '-e', `${m.headRefOid}^{commit}`], root);
  const baseSha = git(['rev-parse', `origin/${args.base}`], root);

  const work = mkdtempSync(join(tmpdir(), 'bundle-rehearse-'));
  const tree = join(work, 'tree');
  try {
    git(['worktree', 'add', '--detach', '--quiet', tree, baseSha], root);
    const results: StepResult[] = [];
    let stopped = false;
    for (const s of steps) {
      if (stopped) {
        results.push({ kind: 'skipped', number: s.pr.number });
        continue;
      }
      const r = applyStep(s, tree);
      results.push(r);
      if (r.kind !== 'applied') stopped = true;
    }
    const lastSha = stopped ? null : git(['rev-parse', 'HEAD'], tree);
    if (lastSha) git(['update-ref', 'refs/rehearse/last', lastSha], root);

    let checks: CheckResult[] | null = null;
    let size: BundleSize | null = null;
    if (!stopped && args.check) {
      const sameLock = git(['hash-object', 'package-lock.json'], tree) === git(['hash-object', 'package-lock.json'], root);
      if (sameLock && existsSync(join(root, 'node_modules'))) symlinkSync(join(root, 'node_modules'), join(tree, 'node_modules'), 'dir');
      else {
        process.stderr.write('락 파일이 지금 체크아웃과 달라(또는 node_modules 없음) npm ci를 돌린다\n');
        execFileSync('npm', ['ci', '--silent'], { cwd: tree, stdio: ['ignore', 'ignore', 'inherit'] });
      }
      const bin = (pkg: string, file: string) => join(tree, 'node_modules', pkg, file);
      const dist = join(work, 'dist');
      const env = { ...process.env };
      delete env.BASE_PATH;
      delete env.VITE_BUILD_SHA;
      const build = runCheck('build', process.execPath, [bin('vite', 'bin/vite.js'), 'build', '--outDir', dist, '--emptyOutDir', '--logLevel', 'error'], tree, env);
      checks = [
        runCheck('typecheck', 'npm', ['run', '--silent', 'typecheck'], tree),
        runCheck('lint', 'npm', ['run', '--silent', 'lint'], tree),
        runCheck('test', process.execPath, [bin('vitest', 'vitest.mjs'), 'run'], tree),
        build,
      ];
      if (build.ok) size = jsSize(dist);
    }
    process.stdout.write(`${formatReport(baseSha, steps, results, checks, size, lastSha)}\n`);
    return !stopped && (checks === null || checks.every((c) => c.ok)) ? 0 : 1;
  } finally {
    if (existsSync(tree)) git(['worktree', 'remove', '--force', tree], root);
    rmSync(work, { recursive: true, force: true });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`);
    process.exitCode = 2;
  }
}
