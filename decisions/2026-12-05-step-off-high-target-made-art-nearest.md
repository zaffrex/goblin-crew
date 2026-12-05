---
schema: 1
id: b084e358-c2b7-4b60-b625-737ef08d1f21
title: 높은 대상 행동이 바닥에 낮은 그림(hold 물건 anim 마지막 칸)을 만들면 비켜 서기는 온 쪽 끝까지가 아니라 가까운 곳 96px 안에서 찾는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: floor-walk-positioning
scope: [src/core/scene.ts, docs/design/ui-interaction.md, tests/art/step-off-low.test.ts]
related: [fda406f4-5ccb-4b79-a5be-9b2f707dc593, f72b0302-b1bc-43cc-a7cb-360434d4eb1b]
revisit_when: 높은 대상 행동 뒤 비켜 설 곳이 96px 안에 없어 몸이 낮은 퍼즐 대상을 덮은 채 남는 장면이 Mia 회차에서 나오면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1323
---
## 결정
- `scene.ts` `stepOffPoint`: 높은 대상 행동이 바닥에 낮은 그림을 만들었으면(대상 자신이 내려옴 `dropped` **또는** 이번 행동의 `hold` 물건 anim 마지막 칸 `heldLowBoxes`가 하나 이상) "온 쪽 끝까지 먼저"(#862) 대신 낮은 대상과 같은 갈래(가장 가까운 x, 같으면 온 쪽, `STEP_OFF_LOW_MAX` 96px 안)로 찾는다. 없으면 기존 `halfOff`, 그것도 없으면 안 비킨다.
- 낮은 그림을 안 만든 높은 대상 행동은 그대로 "온 쪽 끝까지 먼저"다.
- 팀 기록: `docs/decisions/2026-12-05-step-off-high-target-made-art-nearest.md`, 설계 `docs/design/ui-interaction.md` 5-1-1절 개정 2026-12-05.

## 이유
- Mia 묶음 6-1 #5(실행 7): ズッシー × 세로 덕트(높은 대상) 쿵으로 옷걸이가 떨어진 뒤, 몸이 `dryer_3` 앞이라 비켜 서기가 걸렸고, 온 쪽(왼쪽) 끝까지 찾아 동료 둘·떨어진 옷걸이 너머 1번 세탁기 앞까지 186px(x 367 → 181)를 걸었다. 자판기에서 왔으면 236px. Mia는 "덕트 옆이 아니라 스위치 밑에 서서 ドスン"으로 읽었다.
- 결정 fda406f4가 대상이 내려온 R2에 낮은 대상 갈래를 쓴 이유(130px 넘게 걸으면 "자리를 뜬다", #1093 ⓔ)가 이 경우에도 그대로 맞는다. 떨어진 것이 대상이냐 다른 물건이냐의 차이뿐이다.
- 고친 뒤: 처음 판 x 416(49px), 100엔 뒤 x 367(안 비킴). 전체 테스트 1766 → 1768 통과, 다른 화면 결과 변화 0.

## 검토했지만 택하지 않은 안
- 높은 대상 비켜 서기 전체에 96px 상한: 튜토리얼·공원 결과까지 바뀐다. 이번 증상은 낮은 그림을 만든 행동에서만 나왔다.
- `dryer_3`를 피할 목록에서 빼기: 장난감이지만 K1 사슬 대상이라 다른 캐릭터 탭이 전환으로 먹히는 문제(#1093)가 돌아온다.