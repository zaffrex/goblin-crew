import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { checkScreen } from '../../src/core/puzzle/check';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';

// #67 on screen 2 (#380): the BFS checker runs clean on the real data, so regressions in
// park_fountain.json (dead ends, exceptions, a damage-only shortcut) fail CI.
const load = (rel: string): unknown => JSON.parse(readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8'));
const screen = load('../../content/screens/park_fountain.json') as ScreenData;
const characters = load('../../content/characters.json') as CharactersData;

describe('park_fountain BFS check', () => {
  const r = checkScreen(screen, characters);
  it('has no step exceptions, dead ends, or truncation', () => {
    expect(r.explore.failures).toEqual([]);
    expect(r.explore.truncated).toBe(false);
    expect(r.explore.deadEndsKnown).toBe(true);
    expect(r.explore.deadEnds).toEqual([]);
  });
  it('matches the expected size and shortest path', () => {
    // 25 -> 180 with the `fountain_seat` spot (P4 sit on the rim stone, #380): BFS also tries `move` into it for every
    // character (capacity 3). The spot has no box, so in play only mukjik's stomp on `fountain` walks there.
    // 180 -> 140, 36 -> 28 with the S2 rules (#802): `jacket.on_hand` now needs `fountain.off` first, so the
    // (water on, jacket on hand) states are gone and there is one solution order instead of two.
    // 140 -> 420, 3 -> 7, 28 -> 84 with the v2 item chain (#802, design `park_fountain-v2.md`, #1437): bag fall/pop,
    // crumbs carried to the rim, three new flags. 7 = the design's 7-click solution; 420 matches the 12/11 trial run.
    expect(r.explore.stateCount).toBe(420);
    expect(r.explore.shortestLength).toBe(7);
    expect(r.explore.safeShortestLength).toBe(7);
    expect(r.explore.foldedCount).toBe(84);
  });
  it('requires all three abilities', () => {
    expect(r.requiredAbilities).toEqual({ stretch: true, stomp: true, squeak: true });
  });
  it('has no damage dependence or shortcut', () => {
    expect(r.damageWarnings).toEqual([]);
  });
  it('replays the solution', () => {
    expect(r.solutionProblems).toEqual([]);
  });
});
