---
schema: 1
id: f72b0302-b1bc-43cc-a7cb-360434d4eb1b
title: 행동 뒤 비켜 서기(못 찾으면 96px 안 반까지만 덮는 곳)와 자리 비켜 주기(makeRoom)는 놓인 물건을 폭의 반 넘게 덮지 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: step-off
scope: [src/core/scene.ts, tests/content/placed-visible.test.ts]
related: [a2ad6f01-f1cc-4f22-80c3-7cfe8a95eb30, fda406f4-5ccb-4b79-a5be-9b2f707dc593, 490c1064-25d8-47e2-9a36-448c6a4a07f7, 609befad-d76c-446a-9d23-9e5a540cfedb]
revisit_when: Mia 묶음에서 놓인 물건이 캐릭터 뒤에 숨었다는 보고가 다시 나오거나, 비켜 서기·비켜 주기가 "괜히 멀리 간다"로 읽힐 때(쭉이 × 까치 때 ズッシー 최대 94px)
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1289
  - pr: zaffrex/goblin-crew#1286
  - pr: zaffrex/goblin-crew#1293
---
## 결정
- `scene.ts` `stepOffPoint`: 높은·낮은 대상 둘 다, 지금 규칙으로 비킬 곳을 못 찾으면(예전에 `null`이던 자리) 한 번 더 본다.
  - 조건: 설 곳 몸 상자가 지금 놓인 물건(`placedNow`) 하나라도 가로로 그 폭의 반 넘게 덮는다. 아니면 예전처럼 안 비킨다.
  - 설 곳: 동료 몸과 안 겹치고 놓인 물건은 다 반까지만 덮는 가장 가까운 x, 같으면 온 쪽, `STEP_OFF_LOW_MAX`(96px) 안. y 그대로. 없으면 안 비킨다. 높은 대상도 이 단계는 "온 쪽 끝까지 먼저"(#862)가 아니라 가까운 곳 먼저다.
- `scene.ts` `makeRoom`: 비켜 설 곳도 놓인 물건을 폭의 반 넘게 덮지 않는다(걷는·돌아선 방향 몸 둘 다). 순서 몸·대상·물건 → 몸·대상 → 몸·물건 → 몸만, 다 없으면 그대로.
- 놓인 물건이 없는 판은 결과가 그대로다. `approachPoint`·`standAside`·퍼즐 상태는 그대로다.
- 검사: `tests/content/placed-visible.test.ts` 세 번째 줄(빨래방 9,444회, 세 사람 누가 덮든 50% 미만이면 실패, 따로 세는 칸 없음).
- 팀 기록은 `docs/decisions/2026-12-04-step-off-placed-items-half.md`, 설계 `ui-interaction.md` 5-1-1절 개정 2026-12-04가 우선이다.

## 이유
빨래방 바닥은 낮은 핫스팟이 촘촘해서 건조기 3·자판기·틈 옆에서 비킬 빈 곳이 96px 안에 없었고, 몸이 놓인 물건 위에 그대로 섰다(main 9,444회 중 50% 미만 185회, 0px 41회). `stepOffPoint`만 고치면 2회가 남았는데, 쭉이 × 까치 때 `makeRoom`이 ズッシー를 바닥 열쇠 위(x 208)로 비켜 세운 경우였다(PR #1293 Luna 리뷰). 둘 다 고치면 0회, 최소 51%. 바닥 걷기(#1283)와 같은 반 기준이라 규칙이 하나로 읽힌다.

## 검토했지만 택하지 않은 안
- `approachPoint`가 처음부터 놓인 물건을 피함: 행동 자리는 장대 `reachPoint`·대상 가장자리로 정해져 있어 옮기면 장대·발이 대상에서 빗나간다.
- 다 비킨 곳 조건에서 장난감 핫스팟을 뺌: 놓인 물건과 상관없는 경우까지 비켜 서기가 바뀐다.