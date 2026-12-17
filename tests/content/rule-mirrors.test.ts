import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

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
