---
schema: 1
id: ef9f71c5-aeca-4c8e-8e89-037a6db77d4f
title: 자리 비켜 주기(makeRoom)는 가는 길이 행동 대상 그림을 안 지나는 곳(96px 안)을 먼저 찾고, 대상 상자는 행동 앞·뒤 상태 둘 다로 본다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: approach-make-room
scope: [src/core/scene.ts, docs/design/ui-interaction.md, tests/art/park-fountain-bag-pop-cover.test.ts]
related: [609befad-d76c-446a-9d23-9e5a540cfedb, 490c1064-25d8-47e2-9a36-448c6a4a07f7, fda406f4-5ccb-4b79-a5be-9b2f707dc593, f72b0302-b1bc-43cc-a7cb-360434d4eb1b]
revisit_when: 길 갈래 때문에 다른 화면에서 다음 정답 대상을 절반 넘게 가리는 사례가 나오거나, 비켜 서기(stepOffPoint)에서도 걷는 중 대상 그림 가림이 문제로 보일 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
  - issue: zaffrex/goblin-crew#802
---
## 결정
- `scene.ts` `makeRoom`: 이번 행동 대상 상자를 행동 앞 상태와 뒤 상태 둘 다로 읽어 낮은 것을 피할 목록에 넣는다(이 행동으로 `present`가 꺼지는 대상도 피함).
- "보여 줄 그림" = 그 대상 상자 + `heldLowBoxes`. 비켜 서는 동료의 지금 몸에서 설 곳 몸(걷는·돌아선 방향)까지 쓸고 지나는 상자가 이 그림과 안 겹치고 거리 `STEP_OFF_LOW_MAX`(96px) 안인 곳을 먼저 찾는다.
- 순서: 몸·대상·물건·길 → 몸·물건·길 → 예전 네 갈래(몸·대상·물건 → 몸·대상 → 몸·물건 → 몸). 놓인 물건 조건(f72b0302)이 길 조건보다 앞선다.
- 609befad·490c1064·fda406f4·f72b0302는 그대로 두고 갈래를 앞에 더한다. 길 갈래 2번은 이번 행동 대상을 건너는 것보다 다른 낮은 퍼즐 대상을 조금 덮는 쪽을 고른다.
- 팀 기록: `docs/decisions/2026-12-12-make-room-path-avoids-action-target.md`, 설계 `ui-interaction.md` 5-2-7절 개정 2026-12-12.

## 이유
공원 v2 ★ `bag_pop`에서 봉지가 행동 뒤 없어져 피할 목록에서 빠졌고, ノビー가 336 → 462로 봉지 앞을 건너다 쿵 신호 틱(34)에 터지는 칸을 165/168px 가렸다(Luna #1499). 이제 326에 서고 pop 동안 가림 0px.

## 검토했지만 택하지 않은 안
- 데이터 `walkUpX`로 ズッシー 설 곳 고정: `walkUpX`는 원거리 동사 전용이라 형식을 넓혀야 하고 다른 화면은 못 막음.
- 길 조건에 거리 상한 없음: 분수대 왼쪽 x 111까지 225px 걸음.
- 길 조건을 물건 덮는 갈래에도 붙임: 빨래방 `placed-visible` 11건 새 실패.