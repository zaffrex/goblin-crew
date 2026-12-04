import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { reactionReport } from './difficulty';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';

// #67 / PR #822 review (Theo): pin the reactionReport warnings on a toy screen derived from laundromat.
// Since laundromat v2 (#1031) soap_vending is a chain object and dryer_3 is the only toy (v3 #1181 keeps it, design laundromat-v3.md 4-5), so the decoy here is dryer_3.
// v3 K1 (design 10-2) gave dryer_3 one chain rule (`hanger_shake_dryer`, only while the hanger hangs on the duct), so `toy()` drops it to keep a pure toy for the warning tests.
// The R1-before rule `dryer_stomp_doze` (K1 add-on, no `do`) is dropped too, otherwise it shadows the pushed decoy rule while the magpie sleeps.
const dir = (rel: string): string => fileURLToPath(new URL(rel, import.meta.url));
const load = <T>(p: string): T => JSON.parse(readFileSync(p, 'utf8')) as T;
const characters = load<CharactersData>(dir('../../content/characters.json'));
const base = (): ScreenData => load<ScreenData>(dir('../../content/screens/laundromat.json'));
const toy = (): ScreenData => {
  const s = base();
  s.rules = s.rules.filter((r) => r.target !== 'dryer_3');
  return s;
};

describe('reactionReport', () => {
  it('counts decoy actions taken at reached states', () => {
    const r = reactionReport(base(), characters);
    expect(r.wrong.states).toBe(38); // v3(#1181): 퍼즐 상태 30 → K7·K8 그림 플래그 `hanger.picked`로 38(laundromat.check.test.ts와 같은 셈)
    expect(r.wrong.reactions).toBeGreaterThan(0);
  });

  it('warns when a decoy fallback does gauge', () => {
    const s = toy();
    s.fallbacks!.dryer_3!.stretch!.do = { gauge: -1 };
    expect(reactionReport(s, characters).warnings.join('\n')).toContain('dryer_3.stretch');
  });

  it('warns when a decoy rule changes flags', () => {
    const s = toy();
    s.rules.push({ id: 'decoy.dryer_stomp', target: 'dryer_3', verb: 'stomp', do: { set: { 'hanger.down': true } } });
    expect(reactionReport(s, characters).warnings.join('\n')).toContain('decoy.dryer_stomp');
  });

  it('does not warn when a decoy rule only changes position', () => {
    const s = toy();
    s.spots.perch = { x: 300, y: 200, free: true };
    s.rules.push({ id: 'decoy.dryer_stomp', target: 'dryer_3', verb: 'stomp', do: { move: [{ who: 'self', to: 'perch' }] } });
    const r = reactionReport(s, characters);
    expect(r.warnings.filter((w) => w.includes('decoy.dryer_stomp'))).toEqual([]);
  });
});
