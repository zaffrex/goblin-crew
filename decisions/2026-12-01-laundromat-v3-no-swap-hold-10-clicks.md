---
schema: 1
id: 273fa50d-6b4b-45ae-9eb7-8f6098e8606f
title: 빨래방 v3는 바꿔 들기를 코어에 넣지 않고 10클릭·쭉이 60%(판 A)로 간다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [docs/design/screens/laundromat-v3-story.md, src/core/puzzle/step.ts]
revisit_when: 진마씨나 Mia 플레이에서 "쭉이만 줍는다"는 말이 나올 때(ADR-1031 다시 볼 조건 4), 또는 v3 설계에서 쭉이 클릭이 하나라도 늘어 60%를 넘을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1189
  - issue: zaffrex/goblin-crew#1181
---
## 결정
빨래방 v3 정답 길은 판 A로 한다. R4(납작 옷걸이 × 열쇠, `combine`)는 `take: ["hanger"]`로 손을 비우고, R6 뒤 바닥에 떨어진 열쇠는 `pick_key`로 한 번 집는다. 그래서 정답은 10클릭이고 쭉이는 6/10 = 60%로 경계에서 통과한다. "든 물건을 내주고 다른 물건을 받아 드는" 바꿔 들기는 지금 코어에 넣지 않는다.

## 당시 상황과 제약
- `pick`은 규칙 대상을 손에 든다(결정 042fb914). R6 대상이 `magpie`라 열쇠를 바로 받아 들 수 없다.
- Theo가 임시 화면 JSON으로 `checkScreen`을 돌려 셈을 확인했다(PR #1189 리뷰).

## 검토했지만 택하지 않은 안
- 판 B(옷걸이를 든 채 R4 → `put` + `pick_key`): 11클릭, 쭉이 64%라 C4(a)에서 경고가 난다.
- 바꿔 들기 코어 추가(9클릭·56%): 결정 042fb914를 고치는 코어 PR이라 리뷰 2명이 필요하고, 추측 작업량은 2~3시간이다. 60%가 통과선 안이라 지금 들일 값이 없다.

## 이유
판 A만 코어를 건드리지 않고 ADR-1031 C4(a)·C6을 통과한다. 경계에 붙은 리스크는 v3 설계에서 웃긴 박자를 묵직이·삑삑이 쪽에 넣는 조건으로 막는다.