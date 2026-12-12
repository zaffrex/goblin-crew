import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkScreen } from '../../src/core/puzzle/check';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';

// #67 on stage 3 v3 (#1181): design laundromat-v3.md 3·5절 BFS expectations, so a data change that adds a
// dead end, a damage shortcut, or drops a required ability fails CI.
const load = (rel: string): unknown => JSON.parse(readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8'));
const screen = load('../../content/screens/laundromat.json') as ScreenData;
const characters = load('../../content/characters.json') as CharactersData;

describe('laundromat BFS check', () => {
  const r = checkScreen(screen, characters);
  it('has no step exceptions, dead ends, or truncation', () => {
    expect(r.explore.failures).toEqual([]);
    expect(r.explore.truncated).toBe(false);
    expect(r.explore.deadEndsKnown).toBe(true);
    expect(r.explore.deadEnds).toEqual([]);
  });
  it('matches the expected size and shortest path', () => {
    // v3 (#1181): 30 puzzle states (flags × hands; Theo PR #1228 review counted the same 30) × gauge 5..1 = 150. One free spot, no hold.
    // K7·K8 (#1243): `hanger.picked` (art-only flag: floor hanger drawn without the feather after the first pick) splits 8 of them → 38 × 5 = 190.
    // Shortest = the 10-click solution (design 3절, decision 273fa50d); no damage needed, so the safe path is also 10.
    expect(r.explore.stateCount).toBe(190);
    expect(r.explore.shortestLength).toBe(10);
    expect(r.explore.safeShortestLength).toBe(10);
  });
  it('needs all three abilities (design 3절 C4(b))', () => {
    expect(r.requiredAbilities).toEqual({ stretch: true, stomp: true, squeak: true });
  });
  it('has no damage dependence or shortcut', () => {
    expect(r.damageWarnings).toEqual([]);
  });
  it('matches the design shape with no shape warnings (design 3절 C6·C4(a), #1361)', () => {
    // Design laundromat-v3.md 3절: 10 clicks, depth 6 (R1 → R2 → R3 → R4 → R6 → R7), first layer R1·R5, ノビー 6/10 = 60%.
    // Depth needs the `present` reads: `coin_pick`·`key_pick` have empty `when`; without them depth is 4.
    expect(r.shape).toEqual({ clicks: 10, pickerClicks: 6, depth: 6, width: 2, depths: [1, 1, 2, 3, 2, 4, 1, 5, 5, 6] });
    expect(r.chainWarnings).toEqual([]);
  });
  it('keeps every ability at half or less of the ability verbs (ADR-0018 M5)', () => {
    expect(r.abilities).toEqual({ uses: { stretch: 3, stomp: 3, squeak: 1 }, total: 7 });
    expect(r.abilityWarnings).toEqual([]);
  });
  it('replays the solution', () => {
    expect(r.solutionProblems).toEqual([]);
  });
});
