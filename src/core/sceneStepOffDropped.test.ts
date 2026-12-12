// 높은 대상이 행동으로 바닥에 내려왔는데 다 비킨 곳이 96px 안에 없을 때, 내려온 대상을 반까지만 덮는 곳으로 비킨다(#802).
// 공원 v2 1번 다른 길(ズッシー × 등받이 봉지 쿵, `bag_shake`): 시작 자리처럼 ノビー·プピ가 양옆에 붙어 있으면 비킬 곳이 없어
// 떨어진 봉지(382,182 24×24) 위 x 394에 그대로 서서, 프피로 봉지를 누르면 ズッシー로 전환됐다(`scripts/playtest/cases` T4).
import { describe, expect, it } from "vitest";
import charactersJson from "../../content/characters.json";
import screenJson from "../../content/screens/park_fountain.json";
import artJson from "../../public/scenes/park_fountain-objects.json";
import jjukJson from "../../public/sprites/jjuk-base.json";
import mukjikJson from "../../public/sprites/mukjik-base.json";
import ppikJson from "../../public/sprites/ppik-base.json";
import { characterDef, characterHitBox } from "./characters";
import { hotspotBox, resolveTap, type UiState } from "./interact";
import { parseSceneArt } from "./sceneArt";
import { parseSpriteMeta } from "./sprite";
import type { CharactersData, ScreenData } from "./puzzle/types";
import {
  charFacing,
  createScene,
  runAction,
  sceneTick,
  tapContext,
  type SceneData,
  type SceneState,
} from "./scene";
import { stillBusy } from "./testkit";

const sprites = {
  jjuk: parseSpriteMeta(jjukJson),
  mukjik: parseSpriteMeta(mukjikJson),
  ppik: parseSpriteMeta(ppikJson),
};
const data: SceneData = {
  screen: screenJson as unknown as ScreenData,
  characters: charactersJson as CharactersData,
  art: parseSceneArt(artJson),
  sprites,
};

function settle(s: SceneState): void {
  while (stillBusy(s)) sceneTick(data, s);
}

/** 시작 자리에서 ズッシー로 등받이 봉지를 쿵 한 판. */
function shaken(): SceneState {
  const s = createScene(data);
  settle(s);
  runAction(data, s, { char: "mukjik", verb: "stomp", target: "bag" }, null);
  settle(s);
  expect(s.puzzle.flags["bag.down"]).toBe(true);
  return s;
}

describe("높은 대상이 바닥에 내려오고 비킬 곳이 없으면 반까지만 덮는 곳으로 (#802)", () => {
  it("ズッシー는 떨어진 봉지를 폭의 반 넘게 덮지 않고, 동료와 안 겹친다", () => {
    const s = shaken();
    const w = s.walkers.mukjik;
    const body = characterHitBox(
      characterDef("mukjik"),
      w.x,
      w.y,
      charFacing(data, s, "mukjik"),
    );
    const bag = hotspotBox(data.screen, s.puzzle, "bag")!;
    const cover = Math.max(
      0,
      Math.min(body.left + body.width, bag.left + bag.width) -
        Math.max(body.left, bag.left),
    );
    expect(cover * 2).toBeLessThanOrEqual(bag.width);
    // 동료와는 시작 배치만큼만 붙는다: 시작 자리 ズッシー(372, 오른쪽 봄)도 ノビー 몸과 1px 겹친다. 비킬 곳은 걷는 방향 몸으로 찾고,
    // 도착하면 봉지 쪽으로 돌아서서(#865) 상자가 5px 옮겨지기 때문이다.
    for (const id of ["jjuk", "ppik"] as const) {
      const o = s.walkers[id];
      const mate = characterHitBox(
        characterDef(id),
        o.x,
        o.y,
        charFacing(data, s, id),
      );
      const overlap =
        Math.min(body.left + body.width, mate.left + mate.width) -
        Math.max(body.left, mate.left);
      expect(overlap, id).toBeLessThanOrEqual(1);
    }
    // 96px 안(`STEP_OFF_LOW_MAX`). 지금 판은 시작 자리 x 372로 돌아간다.
    expect(Math.abs(w.x - 394)).toBeLessThanOrEqual(96);
  });

  it("그 뒤 プピ로 봉지 가운데를 누르면 ズッシー 전환이 아니라 봉지에 삑이다", () => {
    const s = shaken();
    const bag = hotspotBox(data.screen, s.puzzle, "bag")!;
    const r = resolveTap(
      tapContext(data, s),
      { active: "ppik", selected: null } as UiState,
      { x: bag.left + bag.width / 2, y: bag.top + bag.height / 2 },
      0,
    );
    expect(r.kind).toBe("act");
    expect(r.kind === "act" && r.action).toMatchObject({
      char: "ppik",
      verb: "squeak",
      target: "bag",
    });
  });
});
