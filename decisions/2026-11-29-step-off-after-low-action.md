---
schema: 1
id: cafff8b5-39b6-4500-a6eb-dd2068bff753
title: "행동 뒤 비켜 서기를 낮은 대상에도 건다: 이웃 낮은 핫스팟을 덮으면 가장 가까운 x(96px 안)로, 대사가 없으면 대기열이 빌 때"
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: floor-walk-positioning
scope: [src/core/scene.ts, docs/design/ui-interaction.md]
supersedes: 56576de5-4721-4a10-8828-cb63356d0e1f
related: [609befad-d76c-446a-9d23-9e5a540cfedb, 0bd90d69-dc2c-40e4-b6c7-d7aa702272a9]
revisit_when: 빨래방 묶음 3에서 동료가 클릭 먹음이 회차당 3클릭 넘게 남거나 캐릭터가 혼자 걸어가는 게 어색하다는 보고가 나올 때, 또는 세탁기 2~4번 핫스팟을 다시 넣을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
---
## 결정
`scene.ts` `stepOffPoint`(`ui-interaction.md` 5-1-1절 개정 2026-11-30):
- 높은 대상: 이전 결정 그대로(낮은 퍼즐 대상(`hintAbility`)만 피함, 온 쪽 끝까지 먼저, 대사 시작 때).
- 낮은 대상(새): 설 곳 몸 상자가 이번 대상을 뺀 모든 낮은 핫스팟(장난감·든 물건 대상 포함) 또는 낮은 퍼즐 자리와 겹치면 비킨다. 설 곳은 그 상자들 + 이번 대상(행동 뒤 상자)과 `APPROACH_GAP` 넘게 떨어지고 동료와 안 겹치는 가장 가까운 x(같으면 온 쪽), `STEP_OFF_LOW_MAX` = 96px 안. 없으면 안 비킨다.
- 그 캐릭터 대사가 없는 행동은 대기열이 빌 때(`SceneState.stepOffIdle` → `startIdleStepOff`) 엔진 걷기로 비킨다. 이전 결정의 "대사 없는 행동은 안 비킨다"를 바꾼다.
- 판에서 내려온 행동(`walk` 이벤트로 시작)은 안 비킨다(그대로).
- 퍼즐 상태·BFS·세이브·`approachPoint`는 그대로.
- 팀 기록은 `docs/decisions/2026-11-30-step-off-after-low-action.md`가 우선이다.

## 이유
Mia 2-3 #39-41: 쭉이가 동전을 왼쪽에서 집으면 설 곳 x 369가 건조기 상자 35%를 덮어 ズッシー × 건조기 탭이 ノビー 전환으로 먹혔다. 집기는 대사가 없고 동전은 낮은 대상이라 이전 규칙이 못 막았다. 넓힌 뒤 세 화면 시작 배치에서 새로 비키는 행동 6개가 모두 실제로 이웃을 먹던 경우였다(튜토리얼 오른쪽 시소 끝 56%·가운데 전환 → 0%).

## 당시 상황과 제약
빨래방 바닥은 핫스팟이 촘촘해서 온 쪽만 끝까지 보면 120px씩 걸었다. 그래서 낮은 대상은 가장 가까운 x와 96px 상한을 둔다(쭉이 × 동전 76~83px는 비킴, ズッシー × 자판기 쿵 133px는 안 비킴).

## 검토했지만 택하지 않은 안
- 동료 몸 아래 핫스팟 먼저(입력 규칙): #736 그린 몸 전환 결정과 반대.
- 설 곳을 화면 JSON에 손으로: C3 다시 짜기로 자리가 또 바뀌고 화면마다 다시 재야 함.