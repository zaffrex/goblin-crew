---
schema: 1
id: 3dcc4e61-25f0-429f-9897-096273f7457d
title: 든 물건 배지는 take로 대상 그림 속에 나간(lent) 물건을 나간 틱부터 빼고, 손에 돌아오는 lent는 그대로 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: held-item-badge
scope: [src/core/scene.ts, src/core/heldBadge.ts, src/main.ts, tests/art/lent-hand.test.ts]
related: [b3b552df-9a5d-4b87-9b05-e8d80353ab32, d86e6c85-476d-414c-a555-b682ce570ede]
revisit_when: lent 동안 배지에 다른 표시를 원하는 그림 쪽 요청이 나오거나, take하지 않는데 손에 안 돌아오는 새 행동 모양이 생기거나, Mia 회차에서 "배지가 갑자기 꺼졌다"가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
  - issue: zaffrex/goblin-crew#802
---
## 결정
- `scene.ts` `badgeItem(data, s)`: `carried()`와 같되, `at: null`이고 `lentOut`이며 `s.puzzle.hands !== item`(규칙이 take해 손에 안 돌아옴)이면 null. `main.ts`가 `watchHands`에 이 값을 넘긴다.
- 손에 돌아오는 lent(얼린 빨래방 v2 `gap_dry`)는 내내 배지에 남는다. 집기·내려놓기·lent 없는 take, 집기/내려놓기 알림(`settledHands`)은 그대로다.
- 검사: `tests/art/lent-hand.test.ts` 마지막 줄(얼린 v2 `gap_drag`).
- 팀 기록: `docs/decisions/2026-12-13-held-badge-off-when-lent-taken.md`.

## 이유
배지는 "지금 손에 있는 것"을 알리는 칸이다. 화면 2 v2 T6 `crumbs_drop_rim`에서 부스러기가 테두리로 떨어진 뒤 약 0.4초 동안 화면에 하나, 배지에 하나가 보였다(PR #1499 Luna 사진).

## 검토했지만 택하지 않은 안
- 그대로 둠: 눈이 잘 안 가지만 "물건이 둘" 틈이 남는다.
- 배지를 `puzzle.hands`로 바로 끔: 집기·내려놓기 배지 때까지 같이 바뀐다.