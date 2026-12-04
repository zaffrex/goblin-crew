---
schema: 1
id: 1f7b3354-4613-48f9-bf1d-c80795669e7a
title: 내려놓은 물건은 배포 순서 화면의 모든 든 상태 × 걷기 영역 8px × 좌우에서 1px 이상 보여야 하고, 동료 옆 후보는 쭉이 자기 몸도 피한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: placed-item
scope: [src/core/scene.ts, tests/content/placed-visible.test.ts, src/core/placed.test.ts]
related: [9b21b80c-504a-4b1a-a1f2-8160e0ad76d8, 8501c1d2-d107-43ec-a147-39f715b1923e, 66fc03e1-31cd-4a85-87bf-ecd49f6a8500]
revisit_when: Mia나 진마씨 플레이에서 BFS 최단 길 동료 자리가 아닌 조합으로 놓인 물건이 0px(또는 거의 다 가려짐)로 나오면, 동료 자리 조합을 넓히거나 1px 기준을 비율 문턱으로 올린다. 검사가 30초를 넘게 느려져도 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1281
  - pr: zaffrex/goblin-crew#1282
  - issue: zaffrex/goblin-crew#1259
  - issue: zaffrex/goblin-crew#1265
---
## 결정
- `tests/content/placed-visible.test.ts`가 배포 순서(`order.json`) 화면마다 쭉이가 물건을 든 채 닿는 클리어 전 퍼즐 상태 전부(BFS, 같은 든 물건·플래그는 하나) × 걷기 영역 x 8px 간격 × 오른쪽/왼쪽으로 엔진 `runAction` 내려놓기를 돌린다.
- 동료 자리는 그 상태까지 BFS 최단 행동을 엔진으로 재생해 걸어간 끝 자리다. 쭉이가 동료 몸(+`APPROACH_GAP`)과 겹치는 x는 비켜 서기 때문에 못 서니 뺀다.
- 놓인 물건 칸의 불투명 픽셀 중 위에 그리는 것(사람 그림 칸, `back`에서 그 물건보다 뒤 칸, `front`, 앞판)에 안 덮인 수가 **0이면 실패**한다. 머리 위 칸과 놓인 물건끼리 덮기는 세지 않는다.
- `scene.ts` `putPoint`의 "동료 옆 가장 가까운 빈 곳" 후보는 동료뿐 아니라 **쭉이 자기 몸(틈 `APPROACH_GAP` 포함)과도 안 겹쳐야** 한다. 결정 9b21b80c의 나머지(앞 → 등 뒤, 그림 뒤층 맨 끝)는 그대로다.

## 이유
- #1259는 정답 밖 `おろす`에서 생긴 0px 버그였고, `checkScreen`·정답 replay는 정답 길 놓는 자리만 지나서 못 잡았다. 걷기 영역 전체를 훑어야 잡힌다.
- 이 검사로 main에서 빨래방 100엔 0/23px 8자리를 찾았다. 앞뒤가 둘 다 동료로 막히면 가장 가까운 동료 옆이 쭉이 발밑이라 쭉이 그림이 다 덮었다(#1281).
- 검사에서 `liftPlaced`를 빼면 셔터 뒤 옷걸이 0/255px도 잡는다. 0px 원인 세 가지를 한 검사가 지킨다.

## 당시 상황과 제약
- 빨래방 v3 묶음 3 claim 전, 진마씨 A/B/C 답 대기 중. 튜토리얼·공원은 들 물건이 없어 건너뛴다.
- 결정 8501c1d2대로 전체 화면 검사라 `tests/content` + `node:fs`, PNG 알파는 `tests/art/png.ts`.
- 고친 뒤 빨래방 1024회 놓기, 가장 덜 보인 경우도 100%. 검사 시간 약 0.3초.

## 검토했지만 택하지 않은 안
- 동료를 시작 자리 하나로만 두기(회고 #3 #1265에 낸 첫 안): 시작 자리에선 앞뒤가 동시에 막히는 경우가 안 생겨 이번 버그를 못 잡는다. 그 상태까지 걸어간 끝 자리로 바꿨다.
- 문턱을 보이는 비율(예: 25%)로 두기: 지금 최소가 100%라 근거 있는 숫자가 없다. 0px만 막고 비율은 재는 값으로 콘솔에 남긴다.
- 동료 옆 후보에 쭉이 몸 양옆 후보를 더하기: 그건 이미 앞·등 뒤 후보라 같은 자리다. 피하는 조건만 더했다.