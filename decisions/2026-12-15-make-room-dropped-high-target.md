---
schema: 1
id: 0ead8c76-839a-4d34-9cdc-4f773e2d58ad
title: 자리 비켜 주기(makeRoom)는 이 행동으로 바닥에 내려온 높은 대상 그림을 절반 넘게 가리는 동료도 비키게 하고, 스테이지 5 R4 즈시는 발 x 262에 선다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: make-room
scope: [src/core/scene.ts, content/screens/shop_tree.json, tests/art/shop-tree-r4-bucket-visible.test.ts, tests/art/park-fountain-r1-make-room-half.test.ts]
related: [fda406f4-5ccb-4b79-a5be-9b2f707dc593, 086a1de1-f48b-4a2c-9e71-f2c8d07636ca, 4f257834-e589-4a07-bd88-883cdd5a0079, bcd76265-6586-4733-b75c-29082fd9c964]
revisit_when: 바닥으로 내려온 대상을 절반 이하로 가린 동료가 안 비켜서 그 그림이 안 읽힌다는 사진·플레이 보고가 나오거나, 다른 판에서 이 비켜 서기가 다음 정답 대상을 가리거나, landed(#1744, 조금이라도 겹치면 비킴)와 기준 차이로 헷갈리는 장면이 나오면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1692
  - pr: zaffrex/goblin-crew#1691
---
## 결정
- `scene.ts` `makeRoom`: 행동 앞 상태 대상 상자가 높고(아래 끝 ≤ `HIGH_TARGET_LINE`) 행동 뒤 상자가 낮으면, 그 대상의 지금 그림(`restingBox`, 시트 없으면 뒤 상자)을 몸 상자가 **절반 넘게**(넓이 비율 > `HIDE_MAX` 0.5) 가리는 동료도 비킨다. 설 곳은 원래대로 뒤 상자를 피한다. `stepOffPoint`의 `dropped`와 같은 판정이다.
- `shop_tree` `bucket`의 `bucket.tied` 변형에 `standX: { "stomp": 262 }`(R5와 같은 자리, 결정 4f257834).
- 퍼즐 상태·BFS·세이브·그림·글은 그대로다.
- 결과: R4 ノビー(294)는 착지한 물통 그림을 100% 가려 323으로 비킨다. 물통 가림 131틱 → 0틱. 화면 2 1번 즈시(376)는 떨어진 봉지 그림을 41.7% 가려 안 비킨다(화면 2 변화 0). 문턱 근처: 즈시 377 = 50% 안 비킴, 378 = 58% 비킴(`tests/art/park-fountain-r1-make-room-half.test.ts`). 다른 네 판 정답 길 변화 0.
- 팀 기록: `docs/decisions/2026-12-16-make-room-dropped-high-target.md`, 설계 `ui-interaction.md` 5-2-7절 개정 2026-12-16(12/17 문턱 추가).

## 이유
`standX`만 바꾸면 R3 뒤 물통 밑에 선 ノビー가 남아 또 가린다. `makeRoom`은 바닥으로 내려온 높은 대상을 안 봤다. 정답지 R4 원인 낱말이 "떨어지는 물통"이라 물통이 보여야 한다. 문턱 없이 "조금이라도 겹치면"으로 하면 화면 2 1번에서 즈시가 75px 걸어, 바람·떨어지는 봉지보다 눈을 끌었다(Luna 12/16 사진). 절반은 `clearOf`와 같은 숫자다.

## 검토했지만 택하지 않은 안
- 문턱 없이 몸이 겹치면 비킴: 화면 2 1번 즈시 376 → 301. 화면 2가 진마씨가 본 판과 달라지고 걸음이 눈을 끈다.
- 반응이 끝난 뒤로 비키기를 미룸: R4는 반응 도중(회전 1.9초)에 가려서 효과가 없다(Luna).
- 착지 틱에 즈시 비켜 서기를 앞당김: 쿵 도중이라 0.5초 가림이 남고, 대기열 중간 새 계기가 필요해 엔진 일이 더 크다.
- R3 ノビー 설 곳을 옮김: R3 그림이 어색해진다.
