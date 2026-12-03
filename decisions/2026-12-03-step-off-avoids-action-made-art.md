---
schema: 1
id: fda406f4-5ccb-4b79-a5be-9b2f707dc593
title: 비켜 서기·자리 비켜 주기는 방금 행동이 만든 낮은 그림(바닥으로 내려온 대상, hold 물건 anim 마지막 칸)도 피한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: floor-walk-positioning
scope: [src/core/scene.ts, docs/design/ui-interaction.md]
related: [609befad-d76c-446a-9d23-9e5a540cfedb, 490c1064-25d8-47e2-9a36-448c6a4a07f7]
revisit_when: Mia 회차에서 "셔터를 눌렀는데 ノビー로 바뀜"이 나오거나, hold anim이 화면 반 이상을 붙드는 화면이 생겨 비킬 곳이 없어질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - url: https://github.com/zaffrex/goblin-crew/blob/main/docs/decisions/2026-12-03-step-off-avoids-action-made-art.md
---
## 결정
`stepOffPoint`는 높은 대상이 행동 뒤 바닥으로 내려오면 그 뒤 상자를 피하고 가까운 곳(96px 안)으로 비키며, 이번 행동의 `hold` 물건 anim 마지막 칸 상자(`heldLowBoxes`)도 조건·피할 목록에 넣는다. `makeRoom`도 같은 상자를 피하고 그 상자 위에 서 있는 동료를 비킨다. 내용은 `docs/decisions/2026-12-03-step-off-avoids-action-made-art.md`와 `docs/design/ui-interaction.md` 5-1-1·5-2-7절 개정 2026-12-03을 따른다.

## 이유
See `docs/decisions/2026-12-03-step-off-avoids-action-made-art.md`.