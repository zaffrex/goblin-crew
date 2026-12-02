import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parsePropFxMeta, sourceFx } from '../../src/core/propFx';

// #1157: 부는 쪽 효과(`pin: source`, 바람 `wind`)는 プピ 부리에서 나간다. 엔진은 대상 캐릭터 시트의 `beak` 점에 그리고,
// 앞 줄(`squeak_text`)과 같은 칸 신호에 같이 띄운다(`scene.ts` `fireCue`). 그래서 show에서 쓸 수 있는 자리는
// 대상이 `ppik`이고 바로 앞 줄이 `{ "fx": ["squeak_text", "ppik"] }`인 곳뿐이다. 다른 자리면 부리 점이 없거나 신호가 안 맞아
// 바람이 안 보이거나 엉뚱한 때에 뜬다.
const dir = (rel: string): string => fileURLToPath(new URL(rel, import.meta.url));
const meta = parsePropFxMeta(JSON.parse(readFileSync(dir('../../public/ui/prop-fx.json'), 'utf8')));

type Line = { where: string; prev: unknown; item: [string, string] };

function collect(node: unknown, where: string, out: Line[]): void {
  if (Array.isArray(node)) {
    node.forEach((n, i) => collect(n, `${where}[${i}]`, out));
    return;
  }
  if (node === null || typeof node !== 'object') return;
  for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
    if (k === 'show' && Array.isArray(v)) {
      v.forEach((item, i) => {
        const fx = (item as { fx?: unknown } | null)?.fx;
        if (Array.isArray(fx) && typeof fx[0] === 'string' && sourceFx(meta, fx[0])) out.push({ where: `${where}.show[${i}]`, prev: v[i - 1], item: fx as [string, string] });
      });
    }
    collect(v, `${where}.${k}`, out);
  }
}

const files = [
  ...readdirSync(dir('../../content/screens'))
    .filter((f) => f.endsWith('.json') && f !== 'order.json')
    .map((f) => `content/screens/${f}`),
  'content/characters.json',
];
const lines: Line[] = [];
for (const f of files) collect(JSON.parse(readFileSync(dir(`../../${f}`), 'utf8')), f, lines);

describe('부는 쪽 효과(pin: source) 줄 자리 (#1157)', () => {
  it('시트에 바람(wind)이 부는 쪽 효과로 있다', () => {
    expect(sourceFx(meta, 'wind')).not.toBeNull();
  });

  it('빨래방 v3(#1181)에는 바람 줄이 없다(v2 ⑥ washer_go·T8·수건 세 줄은 판과 함께 빠짐)', () => {
    expect(lines.filter((l) => l.where.startsWith('content/screens/laundromat.json')).length).toBe(0);
  });

  it.each(lines.map((l) => [l.where, l] as const))('%s: 대상 ppik + 바로 앞 줄이 squeak_text ppik', (_w, l) => {
    expect(l.item[1]).toBe('ppik');
    expect(l.prev).toEqual({ fx: ['squeak_text', 'ppik'] });
  });
});
