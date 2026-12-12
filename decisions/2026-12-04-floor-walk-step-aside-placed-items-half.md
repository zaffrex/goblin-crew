---
schema: 1
id: a2ad6f01-f1cc-4f22-80c3-7cfe8a95eb30
title: 바닥 걷기 도착점은 동료 몸과 안 겹치고 놓인 물건은 폭의 반 넘게 안 덮는 가장 가까운 x로 비켜 선다(y는 그대로)
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: floor-walk-stand-point
scope: [src/core/scene.ts, tests/content/placed-visible.test.ts, docs/design/ui-interaction.md]
supersedes: 2fe7d080-f6b6-4336-a8a4-08b51926246f
related: [9b21b80c-504a-4b1a-a1f2-8160e0ad76d8, 1f7b3354-4613-48f9-bf1d-c80795669e7a, 490c1064-25d8-47e2-9a36-448c6a4a07f7, fda406f4-5ccb-4b79-a5be-9b2f707dc593]
revisit_when: 플레이(Mia·진마씨)에서 "누른 데로 안 간다"가 나오거나, 놓인 물건이 몸 뒤로 숨었다는 기록이 다시 나오거나, 물건을 사람 위에 그리는 그림 규칙이 생길 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1283
  - issue: zaffrex/goblin-crew#1265
---
## 결정
- 결정 2fe7d080의 내용(`standAside`가 바닥 걷기·`move floor` 누른 점을 고침, 동료 몸과 겹치면 동료 상자 양옆 `APPROACH_GAP` 후보 중 걷기 영역 안·누구와도 안 겹치는 x 가운데 누른 x에 가장 가까운 것, 같으면 왼쪽, y 그대로)은 그대로 이어받는다.
- 더하는 것: 도착 몸 상자(`characterHitBox`)가 지금 놓인 물건 상자(`s.placed`, `hotspotBox`가 null이 아닌 것 = 화면에 있고 손에 없음)를 **가로로 물건 폭의 반(`floor(width/2)`) 넘게** 덮으면 안 되는 곳으로 본다. 세로로 안 겹치면 안 덮은 것이다.
- 후보에 물건 상자 양쪽에서 몸이 반까지만 덮는 x를 더한다(몸 왼쪽 = 물건 왼쪽 + 반 − 몸 폭 / 물건 오른쪽 − 반).
- 동료·물건을 둘 다 만족하는 후보가 없으면 예전 규칙(동료만 피함) 그대로다.
- 검사: `tests/content/placed-visible.test.ts`에서 놓은 뒤 세 사람이 놓인 x −16~+16(8px)·걷기 영역 위/아래 끝 바닥을 누른 도착점에 서도 놓인 물건 불투명 픽셀 50% 이상, 비킨 거리 96px 이하. 설계 문서 `docs/design/ui-interaction.md` 5-2-5절 개정 2026-12-04.

## 이유
- 사람은 놓인 물건(물건 뒤층 맨 끝)보다 위에 그려져서, 놓은 뒤 옆 바닥을 눌러 걸어오면 물건이 몸 뒤로 숨었다. Luna 재현(#1283, main a649cd4): 빨래방 390회 중 0px 59회(전부 100엔), 50% 미만 221회. 이번 검사로 고치기 전 main은 15,360회 중 8,908회가 50% 미만, 고친 뒤 0회(최소 53%).
- Luna 기준 "반 넘게 가리면 눈이 그 물건을 못 찾는다"(#1283)를 몸 상자 쪽에 그대로 걸었다.

## 당시 상황과 제약
- 회고 #3 액션 A3'(Luna, #1265): 놓는 순간 검사(#1282, 결정 1f7b3354)에 "놓은 뒤 한 걸음" 검사를 더한다.
- 묶음 3 claim 전이라 빌드가 바뀐다. 정답 길 재생(`solve.ts`)은 바닥 걷기를 안 써서 정답 길은 그대로다.

## 검토했지만 택하지 않은 안
- 물건 상자와 아예 안 겹치게(`APPROACH_GAP` 포함): 화면 끝 x 448 100엔 옆을 누른 プピ가 쭉이 너머 x 334로 122~159px 돌아갔다. 반 기준은 최대 81px(동료만 피하던 때 같은 검사 66px), 중앙값 13px.
- 놓인 물건을 사람 위에 그리기: 발이 동전을 밟고 있어도 동전이 발 위에 떠서 거짓말 그림이 되고 새 칸도 든다(Luna #1283).