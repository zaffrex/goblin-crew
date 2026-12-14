// 배포 순서 검사(ADR-1635 결정 1번, #1574·#1575 Ben). `content/screens/order.json`은 스테이지 번호 순서 목록의 앞부분이어야 한다.
// 새 판은 끝에만 붙고(중간 삽입은 frozen-saves.test.ts), 5가 먼저 준비돼도 4를 건너뛰고 넣을 수 없다.
// 스테이지를 더할 때: STAGE_SEQUENCE 끝에 한 줄 더한다(번호 순). 이 목록만 고치고 order.json을 안 고쳐도 통과한다(요청 전 판).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const STAGE_SEQUENCE = [
  "magpie_nest", // 1
  "park_fountain", // 2
  "laundromat", // 3
  "rooftop_scarf", // 4
  "shop_tree", // 5
  "fish_alley", // 6 (연말엔 안 넣음)
];

const ORDER = JSON.parse(
  readFileSync("content/screens/order.json", "utf8"),
) as string[];

describe("배포 순서 order.json", () => {
  it("중복이 없다", () => {
    expect(new Set(ORDER).size).toBe(ORDER.length);
  });

  it("스테이지 번호 순 목록의 앞부분이다(건너뛰기·뒤섞기 금지)", () => {
    expect(
      ORDER,
      "order.json은 STAGE_SEQUENCE의 앞에서부터 이어진 부분이어야 함",
    ).toEqual(STAGE_SEQUENCE.slice(0, ORDER.length));
  });
});
