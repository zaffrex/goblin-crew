---
schema: 1
id: 0ead8c76-839a-4d34-9cdc-4f773e2d58ad
title: 자리 비켜 주기(makeRoom)는 이 행동으로 바닥에 내려온 높은 대상 위에 선 동료도 비키게 하고, 스테이지 5 R4 즈시는 발 x 262에 선다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: make-room
scope: [src/core/scene.ts, content/screens/shop_tree.json, tests/art/shop-tree-r4-bucket-visible.test.ts, src/core/sceneMakeRoomFromOverlap.test.ts]
related: [fda406f4-5ccb-4b79-a5be-9b2f707dc593, 086a1de1-f48b-4a2c-9e71-f2c8d07636ca, 4f257834-e589-4a07-bd88-883cdd5a0079]
revisit_when: 화면 2 1번에서 즈시가 75px 걷는 게 プピ 삑 반응에서 눈을 끈다는 사진·플레이 보고가 나오거나, 다른 판에서 이 비켜 서기가 다음 정답 대상을 가리면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1692
  - pr: zaffrex/goblin-crew#1691
---
## 결정
- `scene.ts` `makeRoom`: 행동 앞 상태 대상 상자가 높고(아래 끝 ≤ `HIGH_TARGET_LINE`) 행동 뒤 상자가 낮으면, 뒤 상자를 `held`(`heldLowBoxes` 결과)에 더한다. 그 상자를 피하고, 그 위에 서 있는 동료도 비킨다. `stepOffPoint`의 `dropped`와 같은 판정이다.
- `shop_tree` `bucket`의 `bucket.tied` 변형에 `standX: { "stomp": 262 }`(R5와 같은 자리, 결정 4f257834).
- 퍼즐 상태·BFS·세이브·그림·글은 그대로다.
- 결과: R4 착지한 물통 가림 131틱 → 0틱(ノビー 294 → 323, 즈시 262). 화면 2 1번에서도 떨어진 봉지 위 즈시가 376 → 301로 비킨다. 다른 세 판 정답 길 변화 0.
- 화면 2가 바뀌므로 화면 2 진마씨 답 + 스테이지 4 Mia 묶음 1 판정 뒤에만 머지한다.
- 팀 기록: `docs/decisions/2026-12-16-make-room-dropped-high-target.md`, 설계 `ui-interaction.md` 5-2-7절 개정 2026-12-16.

## 이유
`standX`만 바꾸면 R3 뒤 물통 밑에 선 ノビー가 남아 또 가린다. `makeRoom`은 바닥으로 내려온 높은 대상을 안 봤다. 정답지 R4 원인 낱말이 "떨어지는 물통"이라 물통이 보여야 한다.

## 검토했지만 택하지 않은 안
- 착지 틱에 즈시 비켜 서기를 앞당김: 쿵 도중이라 0.5초 가림이 남고, 대기열 중간 새 계기가 필요해 엔진 일이 더 크다.
- R3 ノビー 설 곳을 옮김: R3 그림이 어색해진다.