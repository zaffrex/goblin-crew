import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { stateKey } from "../../src/core/puzzle/bfs";
import { clickActions, screenHost } from "../../src/core/puzzle/check";
import { step } from "../../src/core/puzzle/step";
import {
  hotspotPresent,
  type CharacterId,
  type CharactersData,
  type PuzzleState,
  type ScreenData,
} from "../../src/core/puzzle/types";

// #802 PR #838 리뷰 제안: 대상만 다르고 반응은 글자 그대로 같아야 하는 규칙 짝.
// 한쪽만 고치면 같은 행동(예: 재킷 밑 흙길 쿵 / 비둘기 쿵)이 다른 반응을 내므로 여기서 막는다.
// 짝을 일부러 갈라야 하면 이 목록에서 빼고 PR에 이유를 적는다.

type Rule = {
  id: string;
  target: string;
  verb: string;
  when?: unknown;
  do?: unknown;
  show?: unknown;
};

/**
 * [화면, 원본 규칙 id, 거울 규칙 id, 조건만 더 좁혀도 되는가]
 * `narrowerWhen`이면 거울의 `when`은 원본 `when`을 다 담고 조건을 더 붙일 수 있다.
 * 나머지(동사·`do`·`show`)는 글자 그대로 같아야 한다.
 */
const MIRRORS: [
  screen: string,
  source: string,
  mirror: string,
  narrowerWhen?: true,
][] = [
  ["park_fountain", "jacket_ground_stomp", "pigeons_stomp_wet"],
  ["park_fountain", "pigeons_perch", "pigeons_stomp_perch"],
  // K1(설계 laundromat-v3 10-2, 결정 a1bb218d): 건조기 쿵도 R2. 연출·대사는 `hanger_shake`와 같고
  // 조건에 `magpie.awake: true`만 더 붙는다. `hanger_shake`에만 칸을 더하면 K1이 몰래 갈라진다(#1254 Kai 리뷰).
  ["laundromat", "hanger_shake", "hanger_shake_dryer", true],
  // #1584 F2(#1747): 탱크 몸 핫스팟은 대야가 위에 있을 때만 있는 대야의 거울. 대야 쪽 연출·대사를
  // 고치면 탱크 몸이 몰래 갈라진다. `tank_squeak`만 `basin.down: false`를 더 붙인다.
  ["rooftop_scarf", "basin_drop_fill", "tank_drop_fill"],
  ["rooftop_scarf", "basin_drop", "tank_drop"],
  ["rooftop_scarf", "basin_reach", "tank_reach"],
  ["rooftop_scarf", "basin_squeak", "tank_squeak", true],
  // F7(#1745): 든 수건 × 탱크 위 대야. 대야 쪽 대사만 고치면 탱크 몸이 공용 `hands_full`과 갈라진다.
  ["rooftop_scarf", "towel_basin_up", "towel_tank_up"],
];

const rulesOf = (screen: string): Rule[] =>
  (
    JSON.parse(
      readFileSync(
        new URL(`../../content/screens/${screen}.json`, import.meta.url),
        "utf8",
      ),
    ) as { rules: Rule[] }
  ).rules;

/** 대상·id·메모를 뺀, 플레이어가 보는 반응 전부. */
const behaviour = (r: Rule) => ({
  verb: r.verb,
  when: r.when ?? null,
  do: r.do ?? null,
  show: r.show ?? null,
});

describe("rule mirrors: same reaction, different target", () => {
  for (const [screen, source, mirror, narrowerWhen] of MIRRORS) {
    it(`${screen}: ${mirror} mirrors ${source}`, () => {
      const rules = rulesOf(screen);
      const a = rules.find((r) => r.id === source);
      const b = rules.find((r) => r.id === mirror);
      expect(a, `${source} missing`).toBeDefined();
      expect(b, `${mirror} missing`).toBeDefined();
      expect(b!.target).not.toBe(a!.target);
      if (narrowerWhen) {
        expect(
          b!.when,
          `${mirror} must keep every ${source} condition`,
        ).toMatchObject(a!.when ?? {});
        expect({ ...behaviour(b!), when: null }).toEqual({
          ...behaviour(a!),
          when: null,
        });
      } else {
        expect(behaviour(b!)).toEqual(behaviour(a!));
      }
    });
  }
});

// #1584 F2 + F7(#1745): 규칙 짝만 고정하면, 원본 핫스팟에 **새 규칙**이 생길 때 거울 쪽이 빠진 걸 못 잡는다.
// (F7 `towel_basin_up`이 대야에만 붙으면 같은 라벨 `タンクの上のたらい`인 탱크 몸은 공용 `hands_full`로 떨어진다.)
// 그래서 "별명 핫스팟"은 규칙 목록이 아니라 결과로 본다: 별명이 있는 닿는 상태마다, 원본 대상 누르기와
// 별명 대상 누르기가 같은 상태·같은 이벤트를 내야 한다. 규칙 id만 다를 수 있다.
// [화면, 원본 핫스팟, 별명 핫스팟]
const ALIASES: [screen: string, source: string, alias: string][] = [
  ["rooftop_scarf", "basin", "tank"],
];

const characters = JSON.parse(
  readFileSync(new URL("../../content/characters.json", import.meta.url), "utf8"),
) as CharactersData;

const screenOf = (screen: string): ScreenData =>
  JSON.parse(
    readFileSync(
      new URL(`../../content/screens/${screen}.json`, import.meta.url),
      "utf8",
    ),
  ) as ScreenData;

/** 클리어 전 닿는 퍼즐 상태 전부(`screen-text.test.ts` `reachable`과 같은 BFS). */
function reachable(screen: ScreenData): PuzzleState[] {
  const host = screenHost(screen, characters);
  const seen = new Set([stateKey(host.initial)]);
  const queue = [host.initial];
  for (let i = 0; i < queue.length; i++) {
    const s = queue[i]!;
    if (host.isClear(s)) continue;
    for (const a of host.actions(s)) {
      const next = host.step(s, a).state;
      const k = stateKey(next);
      if (!seen.has(k)) {
        seen.add(k);
        queue.push(next);
      }
    }
  }
  return queue;
}

describe("hotspot aliases: tapping the alias does what tapping the source does", () => {
  for (const [id, source, alias] of ALIASES) {
    it(`${id}: ${alias} acts as ${source} wherever ${alias} is present`, () => {
      const screen = screenOf(id);
      const host = screenHost(screen, characters);
      const chars = Object.keys(screen.start.at) as CharacterId[];
      const diffs: string[] = [];
      let compared = 0;
      for (const s of reachable(screen)) {
        if (host.isClear(s) || !hotspotPresent(screen, s.flags, alias)) continue;
        for (const a of clickActions(screen, s, chars, [source])) {
          if (a.verb === "move") continue;
          const want = step(screen, s, a, characters);
          const got = step(screen, s, { ...a, target: alias }, characters);
          compared++;
          const same =
            stateKey(got.state) === stateKey(want.state) &&
            JSON.stringify(got.events) === JSON.stringify(want.events) &&
            got.source === want.source;
          if (!same && diffs.length < 10) {
            const what = a.verb === "item" ? `${a.char} item ${a.item}` : `${a.char} ${a.verb}`;
            diffs.push(`${what} @ ${stateKey(s)}: ${source} → ${want.ruleId ?? want.source}, ${alias} → ${got.ruleId ?? got.source}`);
          }
        }
      }
      expect(compared, `${alias} never present`).toBeGreaterThan(0);
      expect(diffs).toEqual([]);
    });
  }
});
