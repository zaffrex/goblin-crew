import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const MARK = '2026-12-07 00:00 KST부터';
const at = (iso: string) => String(Math.floor(new Date(iso).getTime() / 1000));
const run = (iso: string, args: string[]) =>
  execFileSync('bash', ['scripts/build-prompt.sh', ...args], {
    env: { ...process.env, PROMPT_NOW_EPOCH: at(iso) },
    encoding: 'utf8',
  });

describe('build-prompt decision lookup line (#1291)', () => {
  it('is absent before 12/7 00:00 KST', () => {
    expect(run('2026-12-06T23:59:00+09:00', ['pm', 'tick'])).not.toContain(MARK);
  });
  it('appears from 12/7 00:00 KST for tick and event', () => {
    expect(run('2026-12-07T00:00:00+09:00', ['pm', 'tick'])).toContain(MARK);
    expect(run('2026-12-07T00:00:00+09:00', ['frontend', 'event', 'x'])).toContain(MARK);
  });
  it('never appears for qa', () => {
    expect(run('2026-12-08T00:00:00+09:00', ['qa', 'tick'])).not.toContain(MARK);
  });
});
