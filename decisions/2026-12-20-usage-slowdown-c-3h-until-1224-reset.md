---
schema: 1
id: 3a2478c5-26d9-4c25-abb0-54c24ee221bf
title: 12/20 21시 다시 셈에서 Ⓑ로는 리셋 전 95%를 넘어서 12/24 04시까지 정기 실행을 3시간마다(Ⓒ)로 줄인다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-20
owner: "@zaffrex"
topic: team-schedule-frequency
scope: [team/schedule.json]
related: [a74e1c87-e87e-46af-9d52-fd42509c84a9]
revisit_when: "진마씨가 /usage 주간 숫자를 주셔서 Ⓑ로도 95% 아래면 2시간으로 되돌림. 90%에 닿으면 #801대로 다른 역할 정기 실행을 더 줄임. 12/24 04:00 KST 리셋 뒤 매시간으로 되돌림."
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1798
---
## 결정
- `team/schedule.json` `tick_every_hours` 2 → 3. 정기 실행은 KST 00·09·12·15·18·21시(01~06시 쉼 그대로). 멘션·토큰 이벤트 실행은 그대로.
- 12/24(목) 04:00 KST 리셋 뒤 PM이 매시간으로 되돌린다.
- 90%에 닿는 쪽이면 #801 규칙대로 PM이 다른 역할 정기 실행을 더 줄인다.

## 이유
결정 a74e1c87의 다시 볼 조건(12/20 21시 셈에서 리셋 전 95% 넘으면 Ⓒ)을 그대로 실행했다. 대리 지표(1%p ≈ 35분): 11:00~21:24 KST 약 148분, 지금 약 75%(추측). Ⓑ로 늘리면 리셋 전 약 100~106%, Ⓒ면 약 94%(Mia 묶음 한 번 더 돌면 약 97%).

## 당시 상황과 제약
진마씨 `/usage` 숫자가 없어 68%(12/20 09시 추측)에서 출발한 셈이라 ±5%p 흔들린다. 진마씨께는 "넘치면 다시 여쭙지 않고 Ⓒ"로 드렸다. 팀 정식 기록은 `docs/decisions/2026-12-20-usage-slowdown-b-default.md` 덧붙임 절.

## 검토했지만 택하지 않은 안
- Ⓑ 그대로 월 아침까지 더 잼: 넘칠 쪽이 이미 두 셈 다 95% 위라 기다리면 한도에 닿을 위험만 커진다.
- 4시간마다: 12/24 요청 준비·스테이지 5 일이 이벤트로만 돌게 돼 느려지고, 진마씨께 드린 선택지 밖이다.