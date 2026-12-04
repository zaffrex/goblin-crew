import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

const at = (iso: string) => String(Math.floor(new Date(iso).getTime() / 1000));
const run = (iso: string, file: string, extra: Record<string, string> = {}, stdin?: string) =>
  spawnSync('bash', ['scripts/beaket-pre-write.sh'], {
    env: { ...process.env, CLAUDE_PROJECT_DIR: process.cwd(), PROMPT_NOW_EPOCH: at(iso), ...extra },
    input:
      stdin ??
      JSON.stringify({ session_id: `s-${Math.random().toString(36).slice(2)}`, cwd: process.cwd(), tool_name: 'Write', tool_input: { file_path: file } }),
    encoding: 'utf8',
  });
const NEW = 'docs/design/screens/laundromat-brand-new-file.md';
const AFTER = '2026-12-07T00:00:00+09:00';

describe('pre-write decision hook (#1292)', () => {
  it('prints nothing before 12/7 00:00 KST', () => {
    const r = run('2026-12-06T23:59:00+09:00', NEW);
    expect(r.status).toBe(0);
    expect(r.stdout).toBe('');
  });
  it('shows decisions as PreToolUse context for a new file in a covered path', () => {
    const r = run(AFTER, NEW);
    expect(r.status).toBe(0);
    const out = JSON.parse(r.stdout);
    expect(out.hookSpecificOutput.hookEventName).toBe('PreToolUse');
    expect(out.hookSpecificOutput.additionalContext).toContain('recorded decisions govern');
  });
  it('does nothing for qa, existing files, and bad input', () => {
    expect(run(AFTER, NEW, { AGENT_ROLE: 'qa' }).stdout).toBe('');
    expect(run(AFTER, 'docs/team/status.md').stdout).toBe('');
    const bad = run(AFTER, NEW, {}, 'not json');
    expect(bad.status).toBe(0);
    expect(bad.stdout).toBe('');
  });
});
