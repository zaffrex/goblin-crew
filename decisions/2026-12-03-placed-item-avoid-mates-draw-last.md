---
schema: 1
id: 9b21b80c-504a-4b1a-a1f2-8160e0ad76d8
title: 내려놓은 물건 점은 몸 앞 → 등 뒤 중 동료 몸과 APPROACH_GAP 넘게 떨어진 곳(없으면 동료 옆 가장 가까운 빈 곳)으로 하고, 그림은 물건 뒤층 맨 끝에 그린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: held-item-draw
scope: [src/core/scene.ts, src/core/sceneArt.ts, src/main.ts, src/core/interact.ts]
supersedes: a8c9d0d4-4ac0-4c92-9f04-4ebb2490ed96
related: [aedaf395-529e-4733-a10d-193abc1ac60a, 2fe7d080-f6b6-4336-a8a4-08b51926246f]
revisit_when: 놓인 물건이 낮은 퍼즐 대상(열쇠 등) 그림을 덮어 단서가 안 읽힌다는 보고가 나오거나, 동료 옆 후보가 쭉이에서 50px 넘게 떨어져 "어디 놓였나" 보고가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1259
  - issue: zaffrex/goblin-crew#1181
  - issue: zaffrex/goblin-crew#1243
---
## 당시 상황과 제약
빨래방 v3 Mia 회차에서 내려놓은 물건이 두 번 0px가 됐다. 묶음 2-1 r11: 100엔이 쭉이(ノビー) 몸 앞 = プピ가 선 자리에 놓여 몸 뒤에 숨음. 묶음 2-1 다시 #22: 셔터 앞에서 왼쪽을 보고 내려놓은 옷걸이 상자(x 100~148)가 셔터 그림(24~152) 안이고, 시트 순서가 `hanger` → `shutter`라 셔터가 덮음. 셔터 앞은 열쇠 틈 옆이라 R3를 하는 사람 대부분이 여기서 내려놓는다(Luna #1181 2절).

## 결정
- 결정 a8c9d0d4의 나머지(`SceneState.placed`, `placedBox`, `placedShifts`, 대기열이 빌 때만 지우기)는 그대로다.
- `putPoint`(`scene.ts`): 후보는 예전처럼 몸 앞 → 등 뒤(걷기 영역 안). 여기에 **서 있는 동료 몸(걷는 중이면 목표 자리, `standAside`와 같은 규칙)을 양옆 `APPROACH_GAP` 넓힌 상자와 안 겹침** 조건을 더한다. 둘 다 막히면 동료 상자 양옆에 붙는 x 중 걷기 영역 안·안 겹치는 것 가운데 발 x에 가장 가까운 것(같으면 왼쪽). 그것도 없으면 예전 규칙(앞 → 등 뒤 → 발 x).
- 그림: `liftPlaced`(`sceneArt.ts`)가 놓인 물건의 `back` 칸을 `back` 맨 끝으로 옮긴다. 효과 자리·다른 칸 순서, `front`·`overlays`·캐릭터 순서는 그대로다(사람·앞판보다 위로는 안 올림). `main.ts`가 `sceneDraws` 바로 뒤에 부른다.

## 이유
- 물건 사슬 판에서 내려놓은 걸 못 찾으면 사슬이 끊긴다(r11 뒤 남은 최단 8클릭, 2-1 다시는 R3에서 멈춤).
- 셔터·세탁기는 바닥 위에 선 그림이라 그 앞 바닥에 놓인 물건이 위에 오는 게 맞는 모양이다. 새 칸 0(Luna 추천 ⓐ).
- 배포본에 Mia 동작 37개를 다시 넣으면 옷걸이 0px, 고친 빌드는 셔터 앞에 세모가 보인다.

## 검토했지만 택하지 않은 안
- 동료 몸 피하기만(#1259 처음 안 A): 셔터 뒤 경우를 못 고친다.
- `putPoint`에서 뒤에 그리는 물건 상자도 피하기(Luna ⓑ): 셔터 앞 걷기 영역 x 16~152가 다 셔터라 50px 넘게 밀려난다.
- 동료가 비켜 서기(#1259 안 B, `makeRoom` 재사용): 움직임이 하나 늘고 내려놓기는 원래 걷지 않는 행동이다.
- 놓인 물건을 캐릭터 위로 그리기: 쭉이가 물건을 밟고 선 모양이 된다.