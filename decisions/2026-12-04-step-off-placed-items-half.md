---
schema: 1
id: f72b0302-b1bc-43cc-a7cb-360434d4eb1b
title: 행동 뒤 비켜 서기가 비킬 곳을 못 찾으면, 놓인 물건을 반 넘게 덮을 때만 반까지만 덮는 가장 가까운 곳(96px 안)으로 비킨다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: step-off
scope: [src/core/scene.ts, tests/content/placed-visible.test.ts]
related: [a2ad6f01-f1cc-4f22-80c3-7cfe8a95eb30, fda406f4-5ccb-4b79-a5be-9b2f707dc593, 490c1064-25d8-47e2-9a36-448c6a4a07f7]
revisit_when: Mia 묶음에서 놓인 물건이 캐릭터 뒤에 숨었다는 보고가 다시 나오거나(특히 장대 자세처럼 그림이 몸 상자보다 넓은 경우), 비켜 서기가 "누른 데서 멀리 간다"로 읽힐 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1289
  - pr: zaffrex/goblin-crew#1286
---
## 결정
- `scene.ts` `stepOffPoint`: 높은·낮은 대상 둘 다, 지금 규칙으로 비킬 곳을 못 찾으면(예전에 `null`이던 자리) 한 번 더 본다.
  - 조건: 설 곳 몸 상자가 지금 놓인 물건(`placedNow`) 하나라도 가로로 그 폭의 반 넘게 덮는다. 아니면 예전처럼 안 비킨다.
  - 설 곳: 동료 몸과 안 겹치고 놓인 물건은 다 반까지만 덮는 가장 가까운 x, 같으면 온 쪽, `STEP_OFF_LOW_MAX`(96px) 안. y 그대로. 없으면 안 비킨다.
- 놓인 물건이 없는 판은 결과가 그대로다. `approachPoint`·`makeRoom`·`standAside`·퍼즐 상태는 그대로다.
- 검사: `tests/content/placed-visible.test.ts` 세 번째 줄(빨래방 9,444회, 50% 미만이면 실패, 몸 상자는 반 이하인데 그림이 넓은 경우는 따로 셈).
- 팀 기록은 `docs/decisions/2026-12-04-step-off-placed-items-half.md`, 설계 `ui-interaction.md` 5-1-1절 개정 2026-12-04가 우선이다.

## 이유
빨래방 바닥은 낮은 핫스팟이 촘촘해서 건조기 3·자판기·틈 옆에서 비킬 빈 곳이 96px 안에 없었고, 몸이 놓인 물건 위에 그대로 섰다(main 9,444회 중 50% 미만 185회, 0px 41회 → 고친 뒤 2회, 0회). 바닥 걷기(#1283)와 같은 반 기준이라 규칙이 하나로 읽힌다.

## 검토했지만 택하지 않은 안
- `approachPoint`가 처음부터 놓인 물건을 피함: 행동 자리는 장대 `reachPoint`·대상 가장자리로 정해져 있어 옮기면 장대·발이 대상에서 빗나간다.
- 다 비킨 곳 조건에서 장난감 핫스팟을 뺌: 놓인 물건과 상관없는 경우까지 비켜 서기가 바뀐다.