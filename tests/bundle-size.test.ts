// #1363 / ADR-0004 9절: 첫 화면 JS(엔트리 + 정적 import 청크, 에셋 제외) gzip 100KB 이하.
// CI는 test 뒤에 build를 돌리므로 여기서 임시 폴더에 직접 빌드한다(워크플로 파일을 안 건드린다).
import { mkdtempSync, readFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import { afterAll, describe, expect, it } from 'vitest';

const BUDGET_BYTES = 100 * 1024;
// #1575: 한도 앞 경고 선. 넘어도 실패는 아니고 CI 로그에 ::warning:: 한 줄만 남긴다(95KB는 지금 바로 울려 잡음이라 98KB).
const WARN_BYTES = 98 * 1024;
const outDir = mkdtempSync(join(tmpdir(), 'bundle-size-'));

afterAll(() => rmSync(outDir, { recursive: true, force: true }));

/** index.html의 modulepreload·script src에서 시작해 정적 import 청크를 따라가며 모은다. */
function firstScreenFiles(): string[] {
  const html = readFileSync(join(outDir, 'index.html'), 'utf8');
  const seen = new Set<string>();
  const queue = [...html.matchAll(/(?:src|href)="[^"]*?(assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  while (queue.length > 0) {
    const f = queue.pop()!;
    if (seen.has(f)) continue;
    seen.add(f);
    const code = readFileSync(join(outDir, f), 'utf8');
    // 정적 import만 따라간다(동적 import(...)는 첫 화면이 아니다). `from` 없는 side-effect import는 못 읽지만 modulepreload 링크가 잡아 준다.
    for (const m of code.matchAll(/(?:^|[;}\s])(?:import|export)[^;'"()]*?from\s*["']\.\/([^"']+\.js)["']/g)) {
      queue.push(`assets/${m[1]}`);
    }
  }
  return [...seen];
}

describe('initial JS gzip budget (ADR-0004 9)', () => {
  it('first-screen JS stays within 100KB gzip', async () => {
    // vitest는 NODE_ENV=test라 그대로 build()하면 import.meta.env.DEV가 true로 박힌다. 배포본과 같게 맞춘다.
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      await build({ logLevel: 'silent', build: { outDir, emptyOutDir: true, sourcemap: false } });
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
    const files = firstScreenFiles();
    expect(files.length).toBeGreaterThan(0);
    const total = files.reduce((n, f) => n + gzipSync(readFileSync(join(outDir, f))).length, 0);
    const all = readdirSync(join(outDir, 'assets')).filter((f) => f.endsWith('.js')).length;
    console.log(`initial JS gzip: ${total}B (${(total / 1024).toFixed(1)}KB) / ${BUDGET_BYTES}B, ${BUDGET_BYTES - total}B left (${files.length} of ${all} js files)`);
    if (total > WARN_BYTES) {
      console.log(`::warning title=initial JS gzip::${total}B > ${WARN_BYTES}B warn line (budget ${BUDGET_BYTES}B, ${BUDGET_BYTES - total}B left)`);
    }
    expect(total).toBeLessThanOrEqual(BUDGET_BYTES);
  }, 120_000);
});
