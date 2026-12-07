// 두 커밋의 배포 번들이 같은지 본다(#1243, 판 머지 멈춤 기록 2026-12-07 "번들에 들어가는 파일 전부").
// 진마씨께 "Mia가 잰 판 그대로"라고 말하기 전에, 파일 목록(`git diff --stat`)이 아니라 실제 빌드 결과로 확인한다.
// 의존성·설정(`package.json`·락 파일·`vite.config.ts`)만 바뀌어도 번들이 바뀌므로 파일 목록으로는 놓친다(Sam, #1403 리뷰).
//
//   node scripts/playtest/bundle-diff.ts <base> [head=HEAD]
//
// 두 커밋을 임시 worktree에 꺼내 같은 조건(`BASE_PATH`·`VITE_BUILD_SHA` 없음)으로 `vite build` 한 뒤
// 산출물을 파일별로 비교한다. 소스맵(`.map`)은 게임 동작과 상관없어 뺀다.
// 종료 코드: 0 = 바이트까지 같음, 1 = 다름, 2 = 빌드 실패 등.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';

export interface BuiltFile {
  /** dist 기준 경로(`/` 구분). */
  path: string;
  bytes: number;
  sha256: string;
  /** 글 파일(`.js`·`.css`·`.html`)은 `normalizeRefs`를 거친 내용의 해시. 그 밖은 `sha256`과 같다. */
  refSha256: string;
}

export type FileChange =
  | { kind: 'same'; name: string; bytes: number }
  /** 다른 파일의 해시 이름(`index-Cn_kLWFz.js`)만 다름. 그 파일 쪽에 진짜 차이가 있다. */
  | { kind: 'refs'; name: string; base: BuiltFile; head: BuiltFile }
  | { kind: 'changed'; name: string; base: BuiltFile; head: BuiltFile }
  | { kind: 'added'; name: string; head: BuiltFile }
  | { kind: 'removed'; name: string; base: BuiltFile };

/** Vite가 `assets/`에 붙이는 내용 해시(`index-Cn_kLWFz.js`)를 `*`로 바꾼다. `public/`에서 그대로 복사된 파일은 건드리지 않는다. */
export function normalizeName(path: string): string {
  if (!path.startsWith('assets/')) return path;
  return path.replace(/-[A-Za-z0-9_-]{8}(?=\.[A-Za-z0-9]+$)/, '-*');
}

const HASHED_REF = /([\w.]+)-[A-Za-z0-9_-]{8}(\.(?:js|css|map|png|json|svg|woff2?)\b)/g;
const TEXT_EXT = /\.(?:js|css|html)$/;

/** 글 속 해시 붙은 파일 이름(`assets/index-Cn_kLWFz.js`, `sourceMappingURL`)의 해시를 `*`로 바꾼다. */
export function normalizeRefs(text: string): string {
  return text.replace(HASHED_REF, '$1-*$2');
}

/** 산출 파일 하나의 비교용 값. */
export function builtFile(path: string, buf: Buffer): BuiltFile {
  const sha = (b: Buffer | string) => createHash('sha256').update(b).digest('hex');
  const sha256 = sha(buf);
  return { path, bytes: buf.length, sha256, refSha256: TEXT_EXT.test(path) ? sha(normalizeRefs(buf.toString('utf8'))) : sha256 };
}

/** 이름(해시 뺀 것)으로 짝을 지어 같음/다름/새로/빠짐을 낸다. 이름순. */
export function compareFiles(base: readonly BuiltFile[], head: readonly BuiltFile[]): FileChange[] {
  const byName = (files: readonly BuiltFile[]) => {
    const m = new Map<string, BuiltFile>();
    for (const f of files) {
      const name = normalizeName(f.path);
      if (m.has(name)) throw new Error(`해시를 뺀 이름이 겹친다: ${name} (${m.get(name)!.path}, ${f.path})`);
      m.set(name, f);
    }
    return m;
  };
  const a = byName(base);
  const b = byName(head);
  const names = [...new Set([...a.keys(), ...b.keys()])].sort();
  return names.map((name): FileChange => {
    const x = a.get(name);
    const y = b.get(name);
    if (x && y) {
      if (x.sha256 === y.sha256) return { kind: 'same', name, bytes: y.bytes };
      return x.refSha256 === y.refSha256 ? { kind: 'refs', name, base: x, head: y } : { kind: 'changed', name, base: x, head: y };
    }
    if (y) return { kind: 'added', name, head: y };
    return { kind: 'removed', name, base: x! };
  });
}

/**
 * 압축된 짧은 이름(3글자 이하)을 `_`로 바꾼다. 코드 한 곳이 바뀌면 뒤 이름이 한 칸씩 밀리는데(`Wi`→`Gi`), 그 밀림을 지운다.
 * 속성 이름(`a.at`, `a?.on`)은 그대로 두고, 펼침(`...fa`) 뒤 이름은 가린다.
 */
export function maskShortIdents(fragment: string): string {
  return fragment.replace(/(?<![\w$])(?<![^.]\.)[A-Za-z_$][\w$]{0,2}(?![\w$])/g, '_');
}

export interface FragmentDiff {
  /** `;`로 자른 조각 중 한쪽에만 있는 수(이름 밀림 포함). */
  raw: { onlyBase: number; onlyHead: number };
  /** 짧은 이름을 가린 뒤 한쪽에만 있는 수. 실제로 달라진 곳에 가깝다. */
  masked: { onlyBase: number; onlyHead: number };
  /** 가린 뒤 head에만 있는 조각(원문, 앞에서부터). */
  headSamples: string[];
}

function multisetOnly(a: readonly string[], b: readonly string[]): { onlyA: string[]; onlyB: string[] } {
  const count = new Map<string, number>();
  for (const s of a) count.set(s, (count.get(s) ?? 0) + 1);
  const onlyB: string[] = [];
  for (const s of b) {
    const n = count.get(s) ?? 0;
    if (n > 0) count.set(s, n - 1);
    else onlyB.push(s);
  }
  const onlyA: string[] = [];
  for (const [s, n] of count) for (let i = 0; i < n; i++) onlyA.push(s);
  return { onlyA, onlyB };
}

/** 압축 JS 두 개를 `;` 조각으로 비교한다. 순서는 안 보고 조각 개수만 맞춘다. */
export function fragmentDiff(baseJs: string, headJs: string, samples = 10): FragmentDiff {
  const a = normalizeRefs(baseJs).split(';');
  const b = normalizeRefs(headJs).split(';');
  const raw = multisetOnly(a, b);
  const masked = multisetOnly(a.map(maskShortIdents), b.map(maskShortIdents));
  const want = new Set(masked.onlyB);
  const headSamples = b.filter((s) => want.has(maskShortIdents(s))).slice(0, samples);
  return {
    raw: { onlyBase: raw.onlyA.length, onlyHead: raw.onlyB.length },
    masked: { onlyBase: masked.onlyA.length, onlyHead: masked.onlyB.length },
    headSamples,
  };
}

/** 번들에 들어가는 입력 파일(테스트 제외). `git diff --stat`에 쓴다. */
export const BUNDLE_INPUTS = [
  'src',
  'content',
  'art',
  'public',
  'index.html',
  'package.json',
  'package-lock.json',
  'vite.config.ts',
  'tsconfig.json',
  ':(exclude,glob)**/*.test.ts',
];

function git(args: string[], cwd?: string): string {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function listFiles(dir: string): BuiltFile[] {
  const out: BuiltFile[] = [];
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (!name.endsWith('.map')) {
        out.push(builtFile(relative(dir, p).split(sep).join('/'), readFileSync(p)));
      }
    }
  };
  walk(dir);
  return out;
}

/** 커밋 하나를 임시 worktree에서 빌드하고 dist 경로를 돌려준다. 락 파일이 지금 것과 같으면 node_modules를 빌려 쓴다. */
function buildAt(root: string, sha: string, work: string): string {
  const tree = join(work, `tree-${sha.slice(0, 7)}`);
  const dist = join(work, `dist-${sha.slice(0, 7)}`);
  git(['worktree', 'add', '--detach', '--quiet', tree, sha], root);
  const sameLock = git(['rev-parse', `${sha}:package-lock.json`], root) === git(['hash-object', 'package-lock.json'], root);
  if (sameLock && existsSync(join(root, 'node_modules'))) symlinkSync(join(root, 'node_modules'), join(tree, 'node_modules'), 'dir');
  else {
    process.stderr.write(`${sha.slice(0, 7)}: 락 파일이 지금과 달라 npm ci를 돌린다\n`);
    execFileSync('npm', ['ci', '--silent'], { cwd: tree, stdio: ['ignore', 'ignore', 'inherit'] });
  }
  const env = { ...process.env };
  delete env.BASE_PATH;
  delete env.VITE_BUILD_SHA;
  execFileSync(process.execPath, [join(tree, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dist, '--emptyOutDir', '--logLevel', 'error'], {
    cwd: tree,
    env,
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  return dist;
}

export function formatReport(baseSha: string, headSha: string, stat: string, changes: readonly FileChange[], js: ReadonlyMap<string, FragmentDiff>): string {
  const lines: string[] = [];
  const short = (s: string) => s.slice(0, 7);
  lines.push(`bundle-diff ${short(baseSha)} → ${short(headSha)} (BASE_PATH·VITE_BUILD_SHA 없음, .map 뺌)`);
  lines.push('');
  lines.push('번들 입력 파일 변경(테스트 제외):');
  lines.push(stat === '' ? '  (없음)' : stat.split('\n').map((l) => `  ${l}`).join('\n'));
  lines.push('');
  const diff = changes.filter((c) => c.kind !== 'same' && c.kind !== 'refs');
  const refs = changes.filter((c) => c.kind === 'refs');
  const same = changes.length - diff.length - refs.length;
  lines.push(`산출 파일 ${changes.length}개: 같음 ${same}, 해시 이름만 다름 ${refs.length}, 다름 ${diff.length}`);
  for (const c of refs) lines.push(`  이름만 ${c.name}`);
  for (const c of diff) {
    if (c.kind === 'changed') {
      const d = c.head.bytes - c.base.bytes;
      lines.push(`  다름  ${c.name}  ${c.base.bytes.toLocaleString('en-US')} B → ${c.head.bytes.toLocaleString('en-US')} B (${d >= 0 ? '+' : ''}${d} B)  ${c.base.path} → ${c.head.path}`);
      const f = js.get(c.name);
      if (f) {
        lines.push(`        ; 조각 한쪽에만: base ${f.raw.onlyBase} / head ${f.raw.onlyHead} (이름 밀림 포함)`);
        lines.push(`        짧은 이름 가린 뒤: base ${f.masked.onlyBase} / head ${f.masked.onlyHead} ← 실제로 달라진 조각에 가깝다`);
        for (const s of f.headSamples) lines.push(`        + ${s.length > 160 ? `${s.slice(0, 160)}…` : s}`);
      }
    } else if (c.kind === 'added') lines.push(`  새로  ${c.name}  ${c.head.bytes.toLocaleString('en-US')} B`);
    else if (c.kind === 'removed') lines.push(`  빠짐  ${c.name}  ${c.base.bytes.toLocaleString('en-US')} B`);
  }
  lines.push('');
  lines.push(diff.length === 0 ? '결과: 바이트까지 같음' : '결과: 번들이 다름 — 위 조각을 읽고 게임 동작이 바뀌는지 판단한다(이 도구는 판단하지 않는다)');
  return lines.join('\n');
}

function main(argv: string[]): number {
  const [baseRef, headRef = 'HEAD'] = argv;
  if (!baseRef || baseRef.startsWith('-')) {
    process.stderr.write('쓰는 법: node scripts/playtest/bundle-diff.ts <base> [head=HEAD]\n');
    return 2;
  }
  const root = git(['rev-parse', '--show-toplevel']);
  const baseSha = git(['rev-parse', '--verify', `${baseRef}^{commit}`], root);
  const headSha = git(['rev-parse', '--verify', `${headRef}^{commit}`], root);
  if (baseSha === headSha) {
    process.stdout.write(`bundle-diff: ${baseSha.slice(0, 7)} 같은 커밋이라 빌드하지 않음\n`);
    return 0;
  }
  const work = mkdtempSync(join(tmpdir(), 'bundle-diff-'));
  try {
    const baseDist = buildAt(root, baseSha, work);
    const headDist = buildAt(root, headSha, work);
    const changes = compareFiles(listFiles(baseDist), listFiles(headDist));
    const js = new Map<string, FragmentDiff>();
    for (const c of changes) {
      if (c.kind === 'changed' && c.name.endsWith('.js')) {
        js.set(c.name, fragmentDiff(readFileSync(join(baseDist, c.base.path), 'utf8'), readFileSync(join(headDist, c.head.path), 'utf8')));
      }
    }
    const stat = execFileSync('git', ['diff', '--stat', baseSha, headSha, '--', ...BUNDLE_INPUTS], { cwd: root, encoding: 'utf8' }).trimEnd();
    process.stdout.write(`${formatReport(baseSha, headSha, stat, changes, js)}\n`);
    return changes.every((c) => c.kind === 'same' || c.kind === 'refs') ? 0 : 1;
  } finally {
    for (const sha of [baseSha, headSha]) {
      const tree = join(work, `tree-${sha.slice(0, 7)}`);
      if (existsSync(tree)) git(['worktree', 'remove', '--force', tree], root);
    }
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
