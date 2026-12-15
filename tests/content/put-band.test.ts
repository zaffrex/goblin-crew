// 내려놓기 금지 띠(변형 `noPutX`, #1584 스테이지 4 흠뻑 수건 T5, 결정 19ef3403)를 엔진이 모든 자리에서 지키는지 본다.
// 띠를 단 화면마다(배포 순서 밖 화면 포함, 스테이지 4는 12/24까지 `order.json` 밖이다)
//   쭉이가 그 물건을 든 채 닿는 퍼즐 상태 전부(BFS) × 걷기 영역 x 4px 간격 × 오른쪽/왼쪽
// 으로 엔진 `runAction` 내려놓기를 돌리고, 놓은 뒤 상태에 띠가 걸리면 놓인 점 x가 띠 밖인지 본다.
// 동료 자리는 그 상태까지 엔진으로 걸어간 끝 자리다. 쭉이가 동료 몸(+`APPROACH_GAP`)과 겹치는 x는 비켜 서기로 못 서니 뺀다.
// 발 x가 띠 밖이면 놓인 점도 띠의 같은 쪽이어야 한다(건조대 밑을 건너가지 않게, PR #1670 Kai).
// `rooftop_scarf`는 `noPutX` 숫자와 따로, 짜는 점(흠뻑 상자 x + 20)이 스카프 건조대 상자 + `ARC_REACH` 띠 밖인지도 본다(띠 숫자가 틀려도 잡히게).
// 전체 화면 JSON을 읽으니 `tests/content`에서 `node:fs`로 읽는다(결정 8501c1d2).

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  characterDef,
  characterHitBox,
  CHARACTERS,
  type CharacterId,
} from "../../src/core/characters";
import { ARC_REACH } from "../../art/scenes/rooftop_scarf.splash.mjs";
import { walkAreaOf } from "../../src/core/config";
import { hotspotBox, hotspotNoPutX, placedBox } from "../../src/core/interact";
import { stateKey } from "../../src/core/puzzle/bfs";
import { screenHost } from "../../src/core/puzzle/check";
import type {
  Action,
  CharactersData,
  PuzzleState,
  ScreenData,
} from "../../src/core/puzzle/types";
import {
  createScene,
  isBusy,
  runAction,
  sceneTick,
  type SceneData,
  type SceneState,
} from "../../src/core/scene";
import { parseSceneArt } from "../../src/core/sceneArt";
import { parseSpriteMeta, type SpriteMeta } from "../../src/core/sprite";

const ROOT = join(import.meta.dirname, "..", "..");
const load = <T>(...p: string[]): T =>
  JSON.parse(readFileSync(join(ROOT, ...p), "utf8")) as T;
const characters = load<CharactersData>("content", "characters.json");
const sprites = Object.fromEntries(
  CHARACTERS.map((c) => [
    c.id,
    parseSpriteMeta(load("public", "sprites", `${c.id}-base.json`)),
  ]),
) as Record<CharacterId, SpriteMeta>;

/** 걷기 영역 x 간격(px). PR #1667 리뷰 때 잰 간격과 같다. */
const STEP_X = 4;
/** 동료 몸과 쭉이 몸 사이 틈(`scene.ts` `APPROACH_GAP`). */
const GAP = 2;
/** 발 x에서 이만큼 넘게 옮기면 따로 센다(Kai: 96px 넘으면 띠 폭을 다시 본다, `PUT_SHIFT_MAX`와 같은 값). */
const FAR = 96;
/** 스카프 상자에서 띠까지 여유(px, 결정 19ef3403). */
const SPLASH_MARGIN = 4;

/**
 * `rooftop_scarf` 짜는 점 띠를 그림·데이터에서 따로 만든다(결정 19ef3403): [스카프 건조대 상자 왼 − 오 갈래 − 4, 상자 오른 + 왼 갈래 + 4].
 * 다른 화면은 없다.
 */
function wringBand(id: string, screen: ScreenData): readonly [number, number] | null {
  if (id !== "rooftop_scarf") return null;
  const rack = screen.hotspots.scarf?.variants?.find(
    (v) => v.when.flags?.["scarf.on_rack"] === true,
  )?.box;
  expect(rack, "scarf 건조대 변형 상자").toBeDefined();
  const [x, , w] = rack!;
  return [
    x - ARC_REACH.right - SPLASH_MARGIN,
    x + w - 1 + ARC_REACH.left + SPLASH_MARGIN,
  ];
}

/** `noPutX`를 단 핫스팟이 있는 화면 ID. */
const SCREENS = readdirSync(join(ROOT, "content", "screens"))
  .filter((f) => f.endsWith(".json") && f !== "order.json")
  .map((f) => f.slice(0, -5))
  .filter((id) => {
    const screen = load<ScreenData>("content", "screens", `${id}.json`);
    return Object.values(screen.hotspots).some((h) =>
      h.variants?.some((v) => v.noPutX !== undefined),
    );
  });

function dataOf(id: string): SceneData {
  const screen = load<ScreenData>("content", "screens", `${id}.json`);
  const sheet = join(ROOT, "public", "scenes", `${id}-objects.json`);
  const art = existsSync(sheet)
    ? parseSceneArt(load("public", "scenes", `${id}-objects.json`))
    : undefined;
  return { screen, characters, art, sprites };
}

const walking = (s: SceneState): boolean =>
  s.stepOffIdle !== null ||
  CHARACTERS.some((c) => s.walkers[c.id].target !== null);
const drain = (d: SceneData, s: SceneState): void => {
  for (let k = 0; (isBusy(s) || walking(s)) && k < 20_000; k++) sceneTick(d, s);
  expect(isBusy(s)).toBe(false);
  expect(walking(s)).toBe(false);
};

/** 쭉이가 `noPutX` 핫스팟 물건을 든 채 닿는 클리어 전 상태마다 처음부터 가는 행동 목록(BFS 최단). 같은 (든 물건, 플래그)는 하나만. */
function holdingPaths(screen: ScreenData): { hands: string; path: Action[] }[] {
  const banned = new Set(
    Object.entries(screen.hotspots)
      .filter(([, h]) => h.variants?.some((v) => v.noPutX !== undefined))
      .map(([k]) => k),
  );
  const host = screenHost(screen, characters);
  const parent = new Map<string, { from: string; a: Action } | null>([
    [stateKey(host.initial), null],
  ]);
  const queue: PuzzleState[] = [host.initial];
  const out: { hands: string; path: Action[] }[] = [];
  const seen = new Set<string>();
  while (queue.length) {
    const s = queue.shift()!;
    const k = stateKey(s);
    if (host.isClear(s)) continue;
    if (s.hands !== undefined && banned.has(s.hands)) {
      const look = `${s.hands}|${JSON.stringify(s.flags)}`;
      if (!seen.has(look)) {
        seen.add(look);
        const path: Action[] = [];
        for (let p = parent.get(k); p; p = parent.get(p.from))
          path.unshift(p.a);
        out.push({ hands: s.hands, path });
      }
    }
    for (const a of host.actions(s)) {
      const r = host.step(s, a);
      if (r.source === "invalid") continue;
      const nk = stateKey(r.state);
      if (parent.has(nk)) continue;
      parent.set(nk, { from: k, a });
      queue.push(r.state);
    }
  }
  return out;
}

const overlaps = (
  a: { left: number; top: number; width: number; height: number },
  b: { left: number; top: number; width: number; height: number },
): boolean =>
  a.left < b.left + b.width &&
  b.left < a.left + a.width &&
  a.top < b.top + b.height &&
  b.top < a.top + a.height;

describe("내려놓기 금지 띠 noPutX (#1584)", () => {
  it("띠를 단 화면이 있다 (rooftop_scarf 흠뻑 수건)", () => {
    expect(SCREENS).toContain("rooftop_scarf");
  });

  it.each(SCREENS.filter((id) => id === "rooftop_scarf"))(
    "%s: noPutX 밖 놓인 x는 전부 짜는 점이 스카프 + 갈래 띠 밖 (걷기 영역 x 1px마다)",
    (id) => {
      const d = dataOf(id);
      const area = walkAreaOf(d.screen);
      const band = wringBand(id, d.screen)!;
      const soaked = d.screen.hotspots.towel!.variants!.find(
        (v) => v.noPutX !== undefined,
      )!;
      const [, , w, h] = soaked.box!;
      const ban = soaked.noPutX!;
      const leaks: string[] = [];
      for (let x = area.left; x <= area.right; x++) {
        if (x >= ban[0] && x <= ban[1]) continue;
        // 짜는 점 = 흠뻑 상자 x + 20 (결정 19ef3403). 상자 x = round(놓인 x − 폭/2)(`placedBox`).
        const wx = placedBox({ left: 0, top: 0, width: w, height: h }, { x, y: 0 }).left + 20;
        if (wx >= band[0] && wx <= band[1])
          leaks.push(`놓인 x ${x} → 짜는 점 ${wx}`);
      }
      expect(
        leaks,
        `noPutX ${ban[0]}~${ban[1]}, 짜는 띠 ${band[0]}~${band[1]}`,
      ).toEqual([]);
    },
  );

  it.each(SCREENS)(
    "%s: 든 상태 × 걷기 영역 x × 방향마다 놓인 점이 띠 밖",
    (id) => {
      const d = dataOf(id);
      const area = walkAreaOf(d.screen);
      const inBand: string[] = [];
      const crossed: string[] = [];
      const wringIn: string[] = [];
      const wring = wringBand(id, d.screen);
      let far = 0;
      let tried = 0;
      let banned = 0;
      let maxShift = 0;
      for (const { hands, path } of holdingPaths(d.screen)) {
        const base = createScene(d);
        drain(d, base);
        for (const a of path) {
          runAction(d, base, a, null);
          drain(d, base);
        }
        expect(base.puzzle.hands).toBe(hands);
        for (let x = area.left; x <= area.right; x += STEP_X) {
          for (const facing of [1, -1] as const) {
            const me = characterHitBox(
              characterDef("jjuk"),
              x,
              base.walkers.jjuk.y,
              facing,
            );
            const blocked = CHARACTERS.some((c) => {
              if (c.id === "jjuk") return false;
              const o = base.walkers[c.id];
              const b = characterHitBox(characterDef(c.id), o.x, o.y, o.facing);
              return overlaps(me, {
                left: b.left - GAP,
                top: b.top,
                width: b.width + GAP * 2,
                height: b.height,
              });
            });
            if (blocked) continue;
            const s = structuredClone(base);
            s.walkers.jjuk.x = x;
            s.walkers.jjuk.facing = facing;
            runAction(
              d,
              s,
              { char: "jjuk", verb: "item", target: hands, item: hands },
              null,
            );
            const at = s.placed[hands];
            expect(at, `${hands} 놓인 자리`).toBeDefined();
            tried++;
            const ban = hotspotNoPutX(d.screen, s.puzzle, hands);
            if (!ban) continue;
            banned++;
            const shift = Math.abs(at!.x - x);
            maxShift = Math.max(maxShift, shift);
            if (shift > FAR) far++;
            const what = `${hands} 쭉이 x ${x} ${facing === 1 ? "→" : "←"} → 놓인 x ${at!.x}, 띠 ${ban[0]}~${ban[1]} (앞 행동 ${path.length}개)`;
            if (at!.x >= ban[0] && at!.x <= ban[1]) inBand.push(what);
            if ((x < ban[0] && at!.x > ban[1]) || (x > ban[1] && at!.x < ban[0]))
              crossed.push(what);
            if (wring) {
              const box = hotspotBox(d.screen, s.puzzle, hands)!;
              const wx = placedBox(box, { x: at!.x, y: s.walkers.jjuk.y }).left + 20;
              if (wx >= wring[0] && wx <= wring[1])
                wringIn.push(`${what} → 짜는 점 ${wx}, 짜는 띠 ${wring[0]}~${wring[1]}`);
            }
          }
        }
      }
      expect(banned).toBeGreaterThan(0);
      // 재는 값: 띠가 걸린 놓기 수와 발 x에서 놓인 x까지 가장 먼 거리(Kai: 96px 넘으면 띠 폭을 다시 본다).
      console.info(
        `[put-band] ${id}: 놓기 ${tried}회 · 띠 걸림 ${banned}회 · 띠 안 ${inBand.length}회 · 띠 건넘 ${crossed.length}회 · ${FAR}px 넘게 옮김 ${far}회 · 최대 옮김 ${maxShift}px`,
      );
      expect(inBand).toEqual([]);
      expect(crossed, "발이 띠 밖인데 반대편에 놓임").toEqual([]);
      expect(wringIn, "짜는 점이 스카프 + 갈래 띠 안").toEqual([]);
    },
    60_000,
  );
});
