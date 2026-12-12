// show 줄 `with: { frame: n }`(ADR-0065 5절 2026-12-12 개정, #802)의 n이 앞 캐릭터 연출의 칸 수 안인가.
// `validate.ts`는 시트를 못 읽어서(코어는 public/ 시트를 안 봄) 값 모양과 자리만 본다. 칸 수는 빌드된 캐릭터 시트로 여기서 본다.
// 칸 수 밖이면 엔진은 칸 0으로 보고(= `with: true`) 조용히 일찍 띄운다. 그래서 데이터 실수를 여기서 막는다.
// 앞 줄 대상이 `self`·`@자리`면 누가 할지 데이터만으로는 몰라서, 그 자세가 있는 캐릭터 시트 전부에서 칸 수 안이어야 한다.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTERS } from '../../src/core/characters';
import { parseSpriteMeta } from '../../src/core/sprite';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const sheets = Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))]));

type Line = { anim?: [string, string]; with?: unknown };

/** JSON 안 모든 배열 중 연출 줄 배열(앞 줄 anim + 뒤 줄 with 객체)을 찾아 (경로, 앞 줄, 칸) 목록으로. */
function frameLines(node: unknown, path: string, out: { path: string; who: string; name: string; frame: number }[]): void {
  if (Array.isArray(node)) {
    node.forEach((item, i) => {
      const prev = node[i - 1] as Line | undefined;
      const w = (item as Line | null)?.with;
      if (prev?.anim && w && typeof w === 'object' && typeof (w as { frame?: unknown }).frame === 'number') {
        out.push({ path: `${path}[${i}]`, who: prev.anim[0], name: prev.anim[1], frame: (w as { frame: number }).frame });
      }
      frameLines(item, `${path}[${i}]`, out);
    });
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) frameLines(v, `${path}.${k}`, out);
  }
}

const files = [
  ...readdirSync(join(ROOT, 'content', 'screens'))
    .filter((f) => f.endsWith('.json') && f !== 'order.json')
    .map((f) => ['content', 'screens', f]),
  ['content', 'characters.json'],
];

describe('show 줄 with: { frame }은 앞 캐릭터 연출의 칸 수 안이다 (ADR-0065 5절)', () => {
  it.each(files.map((p) => [p.at(-1)!, p] as const))('%s', (_name, p) => {
    const lines: { path: string; who: string; name: string; frame: number }[] = [];
    frameLines(load(...p), '', lines);
    const bad: string[] = [];
    for (const l of lines) {
      const ids = sheets[l.who] ? [l.who] : Object.keys(sheets).filter((id) => sheets[id]!.anims[l.name]);
      if (ids.length === 0) bad.push(`${l.path}: ${l.who} ${l.name} 자세가 어느 시트에도 없다`);
      for (const id of ids) {
        const a = sheets[id]!.anims[l.name];
        const n = a && 'ms' in a ? a.frames.length : 0;
        if (l.frame >= n) bad.push(`${l.path}: ${id} ${l.name} 칸 ${n}개인데 frame ${l.frame}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
