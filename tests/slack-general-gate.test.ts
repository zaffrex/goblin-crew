import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// #goblin-general 새 글 문(docs/decisions/2026-12-12-general-reduce-no-ceo-answer.md):
// 팀 새 글은 KST 주 3개, 앞 새 글 48시간 뒤, 같은 역할 연달아 금지. 12/13·12/15 같은 시간대 실행이 몇 초~4분 사이로 새 글을 겹쳐 올렸다.
const script = fileURLToPath(new URL('../scripts/slack.sh', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'slack-gate-'));
const H = 3600;
// 2026-12-15(화) 12:00 KST
const TUE_NOON = Date.UTC(2026, 11, 15, 3, 0, 0) / 1000;
const CEO = 'UCEO';

type Msg = { ts: string; user?: string; subtype?: string; thread_ts?: string };
const at = (sec: number, user: string, extra: Partial<Msg> = {}): Msg => ({ ts: `${sec}.000100`, user, ...extra });

function postGeneral(messages: Msg[], now: number, me = 'UME', thread?: string) {
  const file = join(dir, `h${Math.random().toString(36).slice(2)}.json`);
  writeFileSync(file, JSON.stringify({ messages: [...messages].reverse() }));
  const args = [script, '--as', 'pm', 'post', 'general', 'hello'];
  if (thread) args.push('--thread', thread);
  return spawnSync('bash', args, {
    env: {
      PATH: process.env.PATH ?? '',
      SLACK_BOT_TOKEN: 'dummy',
      SLACK_DRY_RUN: '1',
      SLACK_TEST_GENERAL_HISTORY: file,
      SLACK_TEST_NOW: String(now),
      SLACK_TEST_ME: me,
      SLACK_TEST_CEO_ID: CEO,
    },
    encoding: 'utf8',
  });
}

describe('scripts/slack.sh post general (new-post gate)', () => {
  it('blocks a new post 13 seconds after another role (12/15 case)', () => {
    const r = postGeneral([at(TUE_NOON - 72 * H, 'ULUNA'), at(TUE_NOON, 'UPM')], TUE_NOON + 13, 'UTHEO');
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('48시간');
  });

  it('allows a new post 48 hours after the last one', () => {
    const r = postGeneral([at(TUE_NOON - 49 * H, 'UOTHER')], TUE_NOON);
    expect(r.status, r.stderr).toBe(0);
  });

  it('counts the KST week from Monday 00:00 and caps it at 3', () => {
    // 일 23:00 KST 글은 지난 주, 월·화·수 글 3개는 이번 주. 토 12:00 KST에는 48시간이 지났어도 막힌다.
    const sunLate = Date.UTC(2026, 11, 13, 14, 0, 0) / 1000;
    const mon = Date.UTC(2026, 11, 14, 0, 0, 0) / 1000;
    const sat = Date.UTC(2026, 11, 19, 3, 0, 0) / 1000;
    const week = [at(mon, 'UA'), at(mon + 24 * H, 'UB'), at(mon + 48 * H, 'UC')];
    const r = postGeneral([at(sunLate, 'UZ'), ...week], sat, 'UD');
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('3개');
    // 지난 주 글은 안 센다: 이번 주 2개면 통과
    expect(postGeneral([at(sunLate, 'UZ'), ...week.slice(0, 2)], sat, 'UD').status).toBe(0);
  });

  it('blocks the same role posting twice in a row', () => {
    const r = postGeneral([at(TUE_NOON - 60 * H, 'UME')], TUE_NOON, 'UME');
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('연달아');
  });

  it('ignores CEO posts, thread replies and join messages', () => {
    const msgs = [
      at(TUE_NOON - 60 * H, 'UOTHER'),
      at(TUE_NOON - H, CEO),
      at(TUE_NOON - H + 5, 'UX', { thread_ts: `${TUE_NOON - 60 * H}.000100` }),
      at(TUE_NOON - H + 9, 'UY', { subtype: 'channel_join' }),
    ];
    const r = postGeneral(msgs, TUE_NOON);
    expect(r.status, r.stderr).toBe(0);
  });

  it('never gates thread replies', () => {
    const r = postGeneral([at(TUE_NOON - 60, 'UOTHER')], TUE_NOON, 'UME', `${TUE_NOON - 60}.000100`);
    expect(r.status, r.stderr).toBe(0);
  });
});
