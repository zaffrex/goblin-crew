---
schema: 1
id: a08cb002-ade4-407a-bbff-0201b3dedfb1
title: 정답 길 대상 상자는 행동 직전 판에서 가운데 픽셀과 90% 이상이 정답 행동으로 눌려야 하고, tests/content에서 정답 길만 잰다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-13
owner: "@zaffrex"
topic: hit-box
scope: [tests/content/solution-target-clickable.test.ts, content/screens/*.json]
related: [9ef2b3f2-f406-42f6-8847-1360be747b93, 8501c1d2-d107-43ec-a147-39f715b1923e, 8378859a-7319-498c-919a-5f22c5a3b2be]
revisit_when: Mia나 진마씨 보고에 정답 밖 길에서 "누르니 사람이 골라졌다"가 나오면 BFS 전체로 넓힌다. 새 화면이 90% 기준에 걸리는데 그림상 문제가 없으면 기준값을 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1538
  - pr: zaffrex/goblin-crew#1539
---
## 결정
- `tests/content/solution-target-clickable.test.ts`가 배포 순서 화면(시트 있는 화면)마다 정답 길(`solution`)을 엔진 `runAction` + 틱으로 재생한다. 각 행동 직전, 대기열·걷기·비켜 서기가 끝난 판에서 대상 상자 픽셀을 전부 `resolveTap`으로 눌러 본다(마우스 slop 0, 터치 slop 8).
- 통과: 상자 가운데 픽셀은 반드시 그 정답 행동이고, 상자 픽셀의 `MIN_SHARE` = 90% 이상이 그 정답 행동이다. 진 픽셀은 무엇으로 갔는지(`switch:<캐릭터>` 등) 실패 메시지에 적는다.
- 정답 길만 잰다. 정답 밖 길(BFS 전체)은 재지 않는다.

## 이유
- 화면 2 v2 #1499 T6 사진에서 Luna가 "ノビー가 분수 테두리 띠를 덮어 누르면 사람이 골라질 수 있다"고 짚었다. 바닥 동료는 그림 칸으로 판정해서(결정 9ef2b3f2 예외) 걸어간 몸이 대상을 덮으면 그 자리가 전환이 된다. `solve.ts --deploy`·`playthrough`는 상자 가운데 한 점만 눌러서 이걸 못 본다.
- 12/13 main 실측 최소는 화면 2 #6 `crumbs_rim` 95.3%(ノビー 머리가 상자 아래 2줄, 빵 그림 밖), #5 `fountain` 96.9%다. 90%는 24×24 상자에서 머리 끝·발끝이 스치는 정도(58px)까지 허용하는 값이다.

## 검토했지만 택하지 않은 안
- BFS로 닿는 모든 상태 × 모든 행동: 상태 수만큼 느려지고, 정답 밖 길에서 덮이는 건 지금 문제 보고가 없다.
- 대상 그림 픽셀만 보기(시트 칸 마스크): 정확하지만 핫스팟 ↔ 시트 물건 매핑이 필요하다. 상자 비율 + 가운데 픽셀로 먼저 둔다.
- 100% 요구: 지금 화면 2가 실패하는데 진 곳이 그림 밖이라 고칠 이유가 없다.