---
schema: 1
id: b3b552df-9a5d-4b87-9b05-e8d80353ab32
title: 든 물건을 대상에 쓰는 item 행동은 손에 남든 규칙이 take하든, 대상 물건 anim이 도는 동안 손 물건을 안 그린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: held-item-drawing
scope: [src/core/scene.ts, tests/art/lent-hand.test.ts]
related: [d86e6c85-476d-414c-a555-b682ce570ede, 042fb914-74fd-4b79-8f2d-40dc15f5ddcc, 5e880786-5cee-4ad8-9b0e-834daabd8298]
revisit_when: "든 물건을 쓰는 행동인데 대상 물건 anim이 그 물건을 그리지 않는 줄이 생기면(예: take 규칙 show에 그 물건을 안 그리는 세탁기 anim 추가) 시트 메타(hidesHeld)로 바꾼다."
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1089
  - issue: zaffrex/goblin-crew#1092
  - pr: zaffrex/goblin-crew#1091
---
## 결정
- `scene.ts` `lendHand`: `item` 행동이고 물건 ≠ 대상이며 행동 앞 손 = 그 물건이고, 뒤 손도 그 물건이거나 **맞은 규칙의 `do.take`에 그 물건이 있어 빈손**이면, 그 행동 이벤트 범위와 대상 물건 키를 `SceneState.lent`에 적는다. 대상 물건 anim 이벤트가 없으면 안 적는다.
- `carried`는 그 범위에서 대상 물건 anim이 재생·겹침·붙듦(`hold`) 중이면 `{ item, at: null }`(들고 있되 안 그림)을 준다.
- 든 물건 `take`는 이벤트를 안 내므로(결정 042fb914) 규칙 `do.take`로 판정한다.
- 결과: 빨래방 클리어 `gap_drag`는 drawn → hidden 39틱(650ms) → none. `towel_in`·`coin_stick`은 세탁기 물건 anim이 없어 대상 아님.

## 이유
#1091이 클리어에 `take: ["towel"]`을 넣어 "손에 남는 행동"만 보던 조건에서 빠졌고, `towel_cover` 칸 신호부터 `common.stretch` 끝까지 650ms 수건 두 장이 남았다(#1092, PR #1089 Luna 리뷰). 조건만 넓히면 새 칸 0, 데이터 0줄, d86e6c85(손 그림은 쭉이 첫 연출 끝에 바뀜)를 안 건드리고 클리어 길이도 그대로다.

## 검토했지만 택하지 않은 안
- #1092 안 (a): 쭉이 첫 연출에 칸 신호가 있으면 `handsShown`을 첫 신호 칸에서 바꾼다. d86e6c85를 고쳐야 하고 `towel_in`·`coin_stick`까지 시점이 바뀌어 영향이 넓다.
- #1092 안 (b): 틈 쪽으로 장대를 눕힌 새 자세 2칸. 그림 비용이 든다.
- `item/take` 이벤트로 판정: 든 물건 take는 이벤트가 없어서 동작하지 않는다.