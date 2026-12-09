import { describe, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CHARACTERS } from "../../src/core/characters";
import type { Action, CharactersData, RuleShowItem, ScreenData } from "../../src/core/puzzle/types";
import { createScene, sceneLayout, sceneTap, sceneTick, type SceneData } from "../../src/core/scene";
import { parseSceneArt } from "../../src/core/sceneArt";
import { parseSpriteMeta } from "../../src/core/sprite";
import { parsePropFxMeta } from "../../src/core/propFx";
import { planAction, type Input } from "../../scripts/playtest/plan";
import { stillBusy } from "../../src/core/testkit";

const ROOT = join(import.meta.dirname, "..", "..");
const load = <T>(...p: string[]): T => JSON.parse(readFileSync(join(ROOT, ...p), "utf8")) as T;
const characters = load<CharactersData>("content", "characters.json");
const texts: Record<string, string> = Object.fromEntries(
  Object.entries(load<Record<string, unknown>>("content", "text", "ja.json")).filter((e): e is [string, string] => typeof e[1] === "string"),
);
const sprites = Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load("public", "sprites", `${c.id}-base.json`))]));
const propFx = parsePropFxMeta(load("public", "ui", "prop-fx.json"));

function run(show: RuleShowItem[], input: Input) {
  const screen = structuredClone(load<ScreenData>("content", "screens", "park_fountain.json"));
  for (const r of screen.rules) if (r.verb === "stomp" && r.target === "jacket") r.show = show;
  const d: SceneData = { screen, characters, art: parseSceneArt(load("public", "scenes", `${screen.id}-objects.json`)), sprites, texts, propFx };
  const s = createScene(d);
  while (stillBusy(s)) sceneTick(d, s);
  const a: Action = { char: "mukjik", verb: "stomp", target: "jacket" };
  const plan = planAction(d.screen, sceneLayout(d, s), a, input, {});
  let ticks = 0;
  const first: Record<string, number> = {};
  for (const t of plan.taps) {
    sceneTap(d, s, t.at, input === "touch" ? 8 : 0, input === "touch");
    ticks = 0;
    while (stillBusy(s)) {
      sceneTick(d, s);
      ticks++;
      const live = [s.current, ...s.overlays].filter(Boolean).map((p) => p!.ev);
      for (const ev of live) {
        const k = ev.type === "anim" ? `${ev.target}.${ev.name}` : ev.type === "fx" ? `fx:${ev.effect}` : ev.type;
        if (!(k in first)) first[k] = ticks;
      }
    }
  }
  return { ticks, first };
}

describe("proto with + cue", () => {
  it("measures star line orders", () => {
    // bag.pop 대신 jacket.slide, pan_text 대신 stomp_text, pigeons_hop 대신 pigeons_turn(같은 48틱)
    const head: RuleShowItem[] = [{ anim: ["mukjik", "common.stomp"] }, { anim: ["jacket", "slide"] }];
    const pan: RuleShowItem = { fx: ["stomp_text", "mukjik"] };
    const swat: RuleShowItem = { anim: ["keeper", "swat_quick"] };
    const cd: RuleShowItem[] = [{ anim: ["alarm_clock", "spring"] }, { anim: ["duck", "flap"], with: true }];
    const v = {
      plain: [...head, pan, swat],
      theo: [...head, pan, swat, { anim: ["floor", "pigeons_turn"], with: true }, { anim: ["alarm_clock", "spring"], with: true }, { anim: ["duck", "flap"], with: true }],
      lunaR: [...head, pan, { anim: ["floor", "pigeons_turn"], with: true }, swat, ...cd],
      cueR: [head[0], head[1], { anim: ["floor", "pigeons_turn"], with: true }, pan, swat, ...cd],
      cueAll: [head[0], head[1], { fx: ["stomp_text", "mukjik"], with: true }, { anim: ["floor", "pigeons_turn"], with: true }, swat, ...cd],
      cuePanPlain: [head[0], head[1], { fx: ["stomp_text", "mukjik"], with: true }, swat],
    } as Record<string, RuleShowItem[]>;
    for (const input of ["mouse", "touch"] as Input[]) {
      const base = run(head.concat([pan]), input).ticks;
      for (const [k, show] of Object.entries(v)) {
        const r = run(show, input);
        console.log(input, k, "total", r.ticks, "add", r.ticks - base, JSON.stringify(r.first));
      }
    }
  });
});
