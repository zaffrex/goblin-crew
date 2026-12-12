---
schema: 1
id: 887be873-8060-48a2-ae20-1fe2b42661c1
title: 비켜 설 곳이 없을 때 "반까지만 덮는 곳" 단계는 놓인 물건에 더해 방금 바닥에 내려온 대상(made)도 반 넘게 안 덮는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: step-off
scope: [src/core/scene.ts, src/core/sceneStepOffDropped.test.ts]
related: [f72b0302-b1bc-43cc-a7cb-360434d4eb1b, fda406f4-5ccb-4b79-a5be-9b2f707dc593, 490c1064-25d8-47e2-9a36-448c6a4a07f7]
revisit_when: 돌아선 몸(#865)이 동료와 시작 배치(1px)보다 크게 겹치는 판이 나오거나, 내려온 대상 옆에서 비켜 서기가 "괜히 멀리 간다"로 읽힐 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
  - issue: zaffrex/goblin-crew#802
---
## 결정
- `scene.ts` `stepOffPoint`의 마지막 단계 `halfOff`(결정 f72b0302: 다 비킨 곳이 96px 안에 없으면 놓인 물건을 반까지만 덮는 가장 가까운 곳)가 보는 상자에 이번 행동이 만든 낮은 그림 `made`(바닥으로 내려온 대상 상자 + `heldLowBoxes`, 결정 fda406f4)를 더한다. 96px 안, 같으면 온 쪽, 동료 몸과 안 겹침은 그대로다.
- 내려온 대상이 없는 판은 결과가 그대로다.
- 팀 기록: `docs/decisions/2026-12-13-step-off-half-covers-dropped-target.md`, 설계 `ui-interaction.md` 5-1-1절 개정 2026-12-13.

## 이유
공원 v2 1번 다른 길(ズッシー × 등받이 봉지 쿵)을 시작 자리에서 하면 ノビー·분수(사슬 대상)·プピ에 막혀 비킬 곳이 없고, 떨어진 봉지 바로 위 x 394에 그대로 섰다. 그 뒤 プピ로 봉지를 누르면 ズッシー 전환이라 T4를 못 했다(#1499 cases T4). 고친 뒤 시작 자리 x 372로 돌아가 봉지를 7/24px만 덮고, 봉지 탭은 삑이다. 놓인 물건과 같은 반 기준이라 규칙이 하나로 읽힌다.

## 검토했지만 택하지 않은 안
- 화면 데이터로 설 곳을 옮김: `walkUpX`는 원거리 동사 전용이고 쿵은 봉지 바로 아래가 맞는 그림이다.
- 알려진 예외로 둠: 정답 길의 다른 길에서 다음 클릭이 막힌다.