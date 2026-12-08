import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { TICK_MS } from "../../src/core/config";
import { CHARACTERS } from "../../src/core/characters";
import { stateKey } from "../../src/core/puzzle/bfs";
import { screenHost } from "../../src/core/puzzle/check";
import { step } from "../../src/core/puzzle/step";
import {
  isDoHere,
  type Action,
  type CharactersData,
  type PuzzleState,
  type RuleDef,
  type RuleShowItem,
  type ScreenData,
} from "../../src/core/puzzle/types";
import {
  createScene,
  isBusy,
  sceneLayout,
  sceneTap,
  sceneTick,
  type SceneData,
  type SceneState,
} from "../../src/core/scene";
import { parseSceneArt } from "../../src/core/sceneArt";
import { parseSpriteMeta } from "../../src/core/sprite";
import { parsePropFxMeta } from "../../src/core/propFx";
import { planAction, type Input } from "../../scripts/playtest/plan";
import { stillBusy } from "../../src/core/testkit";

const ROOT = join(import.meta.dirname, "..", "..");
const load = <T>(...p: string[]): T =>
  JSON.parse(readFileSync(join(ROOT, ...p), "utf8")) as T;

/** ADR-0761 H5: 1.5초. */
const H5_TICKS = Math.round(1500 / TICK_MS);
const characters = load<CharactersData>("content", "characters.json");
const texts: Record<string, string> = Object.fromEntries(
  Object.entries(
    load<Record<string, unknown>>("content", "text", "ja.json"),
  ).filter((e): e is [string, string] => typeof e[1] === "string"),
);
const sprites = Object.fromEntries(
  CHARACTERS.map((c) => [
    c.id,
    parseSpriteMeta(load("public", "sprites", `${c.id}-base.json`)),
  ]),
);
const propFx = parsePropFxMeta(load("public", "ui", "prop-fx.json"));

function dataOf(screen: ScreenData): SceneData {
  return {
    screen,
    characters,
    art: parseSceneArt(load("public", "scenes", `${screen.id}-objects.json`)),
    sprites,
    texts,
    propFx,
  };
}
function run(show: RuleShowItem[], input: Input): number {
  const screen = structuredClone(
    load<ScreenData>("content", "screens", "park_fountain.json"),
  );
  const rule = screen.rules.find((r) => r.id === "keeper_snooze")!;
  rule.show = show;
  const d = dataOf(screen);
  const s = createScene(d);
  while (stillBusy(s)) sceneTick(d, s);
  const a: Action = { char: "ppik", verb: "squeak", target: "keeper" };
  const plan = planAction(d.screen, sceneLayout(d, s), a, input, {});
  let ticks = 0;
  for (const t of plan.taps) {
    sceneTap(d, s, t.at, input === "touch" ? 8 : 0, input === "touch");
    ticks = 0;
    while (isBusy(s)) {
      sceneTick(d, s);
      ticks++;
      if (ticks > 20000) throw new Error("x");
    }
  }
  return ticks;
}
describe("proto with", () => {
  it("measures", () => {
    const base: RuleShowItem[] = [
      { anim: ["ppik", "common.squeeze_chicken"] },
      { fx: ["squeak_text", "ppik"] },
    ];
    const tak: RuleShowItem[] = [{ anim: ["keeper", "swat_quick"] }];
    const three: RuleShowItem[] = [
      { anim: ["floor", "pigeons_turn"] },
      { anim: ["alarm_clock", "spring"] },
      { anim: ["duck", "flap"] },
    ];
    const threeWith: RuleShowItem[] = [
      { anim: ["floor", "pigeons_turn"] },
      { anim: ["alarm_clock", "spring"], with: true },
      { anim: ["duck", "flap"], with: true },
    ];
    const allWith: RuleShowItem[] = [
      { anim: ["keeper", "swat_quick"] },
      { anim: ["floor", "pigeons_turn"], with: true },
      { anim: ["alarm_clock", "spring"], with: true },
      { anim: ["duck", "flap"], with: true },
    ];
    for (const input of ["mouse", "touch"] as Input[]) {
      const b = run(base, input);
      const seq = run([...base, ...tak, ...three], input) - b;
      const w = run([...base, ...tak, ...threeWith], input) - b;
      const aw = run([...base, ...allWith], input) - b;
      console.log(input, { base: b, seq, takThenWith: w, allFourWith: aw });
    }
  });
});
