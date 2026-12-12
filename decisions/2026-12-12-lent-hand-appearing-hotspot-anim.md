---
schema: 1
id: a34e5f39-ab54-41a6-8968-ce89d8e38304
title: 든 물건을 take하는 item 행동은 이 행동이 나타나게 한 핫스팟의 물건 anim이 도는 동안에도 손 물건을 안 그린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: held-item-drawing
scope: [src/core/scene.ts, content/screens/*.json, tests/art/park-fountain-crumbs-drop.test.ts]
related: [b3b552df-9a5d-4b87-9b05-e8d80353ab32, 3652cc6f-8376-42f6-bd64-2f68c20f4d7d, d86e6c85-476d-414c-a555-b682ce570ede]
revisit_when: take 규칙이 나타나게 한 핫스팟의 anim이 든 물건과 상관없는 그림인데 손 물건이 사라져 보일 때, 또는 take 없이 손에 남는 물건이 다른 자리로 옮겨 가는 그림이 생길 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#802
  - pr: zaffrex/goblin-crew#1499
  - pr: zaffrex/goblin-crew#1515
---
## 결정
- 결정 b3b552df(든 물건을 대상에 쓰는 item 행동은 대상 물건 anim이 도는 동안 손 물건을 안 그린다)는 그대로 이어받는다.
- 더하는 것: 맞은 규칙이 그 물건을 `take`해 빈손이 되면, 이 행동으로 `present`가 꺼짐 → 켜짐이 된 핫스팟의 물건 anim도 `lent` 대상에 넣는다(`scene.ts` `lendHand`). 든 물건이 그 자리로 옮겨 가는 그림이라서다.
- 첫 적용: 공원 분수 v2 T6 `crumbs_drop_rim`(대상 재킷, 부스러기는 `crumbs_rim.drop`으로 테두리에 떨어짐). `crumbs_rim.drop`은 `hold: true`라 끝난 뒤 3번 칸 남은 150ms도 손에서 뺀다.
- 검사: `tests/art/park-fountain-crumbs-drop.test.ts`가 T6 매 틱 부스러기 1개를 본다.

## 이유
T6에서 `reach_wobble` 3번 칸은 `tip`이 없어 손 부스러기가 서 있기 갈고리 점(213,180)에 그려진다(결정 d86e6c85). 떨어짐 anim이 같은 틱에 시작하면 부스러기가 둘(틱 176~202, 27틱)이었다. 대상만 보는 b3b552df로는 대상(재킷)이 아닌 테두리를 못 잡는다.

## 당시 상황과 제약
#1499 드래프트에서 Luna가 T6 순간이동을 짚었다(2026-12-12). 떨어짐 시점은 #1515 `with: { frame }`이 맡고, 이 결정은 손 그림만 맡는다. 다른 화면의 take 규칙(빨래방 `gap_hook` 등)은 나타나는 핫스팟의 anim이 없어 결과가 같다(`lent-hand`·`laundromat-timing` 통과).

## 검토했지만 택하지 않은 안
- take 규칙이면 행동의 물건 anim 전부: 빨래방 `gap_hook`의 까치 anim처럼 든 물건과 상관없는 그림에서도 손을 비울 수 있다.
- `reach_wobble` 3번 칸에 `carry: null`: 그 칸은 공용이라 화면 1·빨래방 실패 반응에서도 손 물건이 사라진다.