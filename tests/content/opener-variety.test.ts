import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// `docs/design/ja-text.md` 3절 두 줄(결정 190e5686·668b7fab):
// - ズッシー 첫머리를 한 화면에서 `…踏んだら、` 한 말로 몰지 않는다.
// - プピ 첫 감탄사를 한 화면에서 `ひゃっ` 하나로 몰지 않는다.
// "몰았다" = 그 화면에서 그 캐릭터가 말하는 줄(서로 다른 글 키) 중 절반 넘게가 그 첫머리로 시작.
// 첫 적용 때 센 값: 스테이지 5 ズッシー 7/11, プピ 7/8(고치기 전). 고친 뒤 3/11, 2/8.
const dir = (rel: string): string => fileURLToPath(new URL(rel, import.meta.url));
const texts = JSON.parse(readFileSync(dir('../../content/text/ja.json'), 'utf8')) as Record<string, string>;

// プピ 분모에서 `プピッ` 첫머리 줄(능력 소리 자체)은 뺀다. 감탄사를 고를 자리가 아니라서다.
type Rule = { char: string; label: string; starts: (line: string) => boolean; skip?: (line: string) => boolean };
const RULES: Rule[] = [
  { char: 'mukjik', label: '…踏んだら、', starts: (t) => t.startsWith('…踏んだら、') },
  { char: 'ppik', label: 'ひゃっ', starts: (t) => t.startsWith('ひゃっ'), skip: (t) => t.startsWith('プピッ') },
];
const CHARS = ['jjuk', 'mukjik', 'ppik'];

/**
 * 아직 고치기 전인 화면/캐릭터. 고친 PR이 이 줄도 지운다(지우지 않으면 아래 "아직 몰림" 검사가 실패).
 * - rooftop_scarf: 스테이지 4 Mia 묶음 1(#1673) 비교 표본이라 판정 뒤 Kai #1728이 고친다(결정 190e5686).
 */
const PENDING: Record<string, string> = {
  'rooftop_scarf/mukjik': '#1728 (Mia 묶음 1 판정 뒤)',
  'rooftop_scarf/ppik': '#1728 (Mia 묶음 1 판정 뒤)',
};

/** say 줄 → (화자, 글 키). `self`는 규칙 `char`로 풀고, 모르면 화자 변형 키(`<키>.<캐릭터>`)로 나눈다. */
function collect(node: unknown, ctxChar: string | undefined, out: Map<string, Set<string>>): void {
  if (Array.isArray(node)) {
    for (const n of node) collect(n, ctxChar, out);
    return;
  }
  if (node === null || typeof node !== 'object') return;
  const o = node as Record<string, unknown>;
  const here = typeof o['char'] === 'string' ? (o['char'] as string) : ctxChar;
  const say = o['say'];
  if (Array.isArray(say)) {
    const raw = say[1];
    const keys = typeof raw === 'string' ? [raw] : Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
    const who = say[0] === 'self' ? here : (say[0] as string);
    for (const key of keys) {
      if (who !== undefined && CHARS.includes(who)) {
        const own = `${key}.${who}`;
        add(out, who, own in texts ? own : key);
      } else if (say[0] === 'self') {
        for (const c of CHARS) if (`${key}.${c}` in texts) add(out, c, `${key}.${c}`);
      }
    }
  }
  for (const v of Object.values(o)) collect(v, here, out);
}

function add(out: Map<string, Set<string>>, who: string, key: string): void {
  if (!out.has(who)) out.set(who, new Set());
  out.get(who)!.add(key);
}

const screens = readdirSync(dir('../../content/screens'))
  .filter((f) => f.endsWith('.json') && f !== 'order.json')
  .map((f) => f.replace(/\.json$/, ''));

type Tally = { screen: string; rule: Rule; hit: string[]; total: number };
const tallies: Tally[] = screens.flatMap((screen) => {
  const lines = new Map<string, Set<string>>();
  collect(JSON.parse(readFileSync(dir(`../../content/screens/${screen}.json`), 'utf8')), undefined, lines);
  return RULES.map((rule) => {
    const keys = [...(lines.get(rule.char) ?? [])].filter((k) => !rule.skip?.(texts[k] ?? ''));
    return { screen, rule, total: keys.length, hit: keys.filter((k) => rule.starts(texts[k] ?? '')) };
  });
});
const name = (t: Tally): string => `${t.screen}/${t.rule.char}`;
const crowded = (t: Tally): boolean => t.hit.length * 2 > t.total;

describe('한 화면에서 첫머리를 한 말로 몰지 않는다 (ja-text 3절)', () => {
  it('화자별 줄을 찾는다 (검사가 비어 통과하지 않게)', () => {
    for (const rule of RULES) {
      const found = tallies.filter((t) => t.rule === rule);
      expect(found.reduce((n, t) => n + t.total, 0)).toBeGreaterThan(20);
      expect(found.reduce((n, t) => n + t.hit.length, 0)).toBeGreaterThan(0);
    }
  });

  it.each(tallies.filter((t) => !(name(t) in PENDING)).map((t) => [name(t), t] as const))(
    '%s: 같은 첫머리가 절반 이하',
    (_, t) => {
      expect(crowded(t), `${t.rule.label} ${t.hit.length}/${t.total}: ${t.hit.join(', ')}`).toBe(false);
    },
  );

  it.each(Object.entries(PENDING))('%s: 아직 몰림 (고쳤으면 PENDING 줄을 지운다, %s)', (key) => {
    const t = tallies.find((x) => name(x) === key);
    expect(t, `${key}가 없다`).toBeDefined();
    expect(crowded(t!)).toBe(true);
  });
});
