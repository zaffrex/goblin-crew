import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkScreen } from '../../src/core/puzzle/check';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';

// #67 on stage 3 v2 (#1031): design laundromat-v2.md 4·5절 BFS expectations, so a data change that adds a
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
    // v2 16절 C3 B (#1093): 16 puzzle states (flags × hands; the towel falls with the magpie, so the
    // "magpie gone, towel still on the duct" states are gone and the soaked state is new) × gauge 5..1 = 80. One free spot, no hold.
    // Shortest = the 10-click solution (16-3 C6 8~12); no damage needed, so the safe path is also 10.
    expect(r.explore.stateCount).toBe(80);
    expect(r.explore.shortestLength).toBe(10);
    expect(r.explore.safeShortestLength).toBe(10);
  });
  it('needs all three abilities (design 4-1 C4(b))', () => {
    expect(r.requiredAbilities).toEqual({ stretch: true, stomp: true, squeak: true });
  });
  it('has no damage dependence or shortcut', () => {
    expect(r.damageWarnings).toEqual([]);
  });
  it('replays the solution', () => {
    expect(r.solutionProblems).toEqual([]);
  });
});
