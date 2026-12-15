// 내려놓기 금지 띠(변형 `noPutX`, #1584 스테이지 4 흠뻑 수건 T5, 결정 19ef3403)를 엔진이 모든 자리에서 지키는지 본다.
// 띠를 단 화면마다(배포 순서 밖 화면 포함, 스테이지 4는 12/24까지 `order.json` 밖이다)
//   쭉이가 그 물건을 든 채 닿는 퍼즐 상태 전부(BFS) × 걷기 영역 x 4px 간격 × 오른쪽/왼쪽
// 으로 엔진 `runAction` 내려놓기를 돌리고, 놓은 뒤 상태에 띠가 걸리면 놓인 점 x가 띠 밖인지 본다.
// 동료 자리는 그 상태까지 엔진으로 걸어간 끝 자리다. 쭉이가 동료 몸(+`APPROACH_GAP`)과 겹치는 x는 비켜 서기로 못 서니 뺀다.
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
import { walkAreaOf } from "../../src/core/config";
import { hotspotNoPutX } from "../../src/core/interact";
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

  it.each(SCREENS)(
    "%s: 든 상태 × 걷기 영역 x × 방향마다 놓인 점이 띠 밖",
    (id) => {
      const d = dataOf(id);
      const area = walkAreaOf(d.screen);
      const inBand: string[] = [];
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
            maxShift = Math.max(maxShift, Math.abs(at!.x - x));
            if (at!.x >= ban[0] && at!.x <= ban[1])
              inBand.push(
                `${hands} 쭉이 x ${x} ${facing === 1 ? "→" : "←"} → 놓인 x ${at!.x}, 띠 ${ban[0]}~${ban[1]} (앞 행동 ${path.length}개)`,
              );
          }
        }
      }
      expect(banned).toBeGreaterThan(0);
      // 재는 값: 띠가 걸린 놓기 수와 발 x에서 놓인 x까지 가장 먼 거리(Kai: 96px 넘으면 띠 폭을 다시 본다).
      console.info(
        `[put-band] ${id}: 놓기 ${tried}회 · 띠 걸림 ${banned}회 · 띠 안 ${inBand.length}회 · 최대 옮김 ${maxShift}px`,
      );
      expect(inBand).toEqual([]);
    },
    60_000,
  );
});
