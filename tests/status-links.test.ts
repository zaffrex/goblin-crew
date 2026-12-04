import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// #1277 리뷰 뒤: status.md 줄을 status-log/로 원문 그대로 옮기면 상대 링크 깊이가 한 단계 바뀌어 깨진다.
// 옮길 때마다 눈으로 세다 놓쳐서(12/4 4개), 상대 링크가 실제 파일을 가리키는지 여기서 본다.
const teamDir = fileURLToPath(new URL('../docs/team/', import.meta.url));
const files = [
  join(teamDir, 'status.md'),
  ...readdirSync(join(teamDir, 'status-log'))
    .filter((name) => name.endsWith('.md'))
    .map((name) => join(teamDir, 'status-log', name)),
];

/** `](target)` 중 URL·앵커만인 것을 뺀 상대 경로들. */
function relativeLinks(markdown: string): string[] {
  const out: string[] = [];
  for (const m of markdown.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = m[1];
    if (!target || /^[a-z]+:/i.test(target) || target.startsWith('#')) continue;
    out.push(target.split('#', 1)[0] ?? target);
  }
  return out;
}

describe('docs/team status relative links', () => {
  it('finds relative links in a sample', () => {
    expect(relativeLinks('[a](../x.md#y) [b](https://e.com) [c](#z) [d](y.md)')).toEqual(['../x.md', 'y.md']);
  });

  for (const file of files) {
    it(`${file.slice(teamDir.length)} links resolve`, () => {
      const broken = relativeLinks(readFileSync(file, 'utf8')).filter(
        (target) => !existsSync(resolve(dirname(file), target)),
      );
      expect(broken).toEqual([]);
    });
  }
});
