---
schema: 1
id: a74e1c87-e87e-46af-9d52-fd42509c84a9
title: 12/24 04:00 리셋까지 정기 실행을 KST 01~06시 쉼 + 2시간마다(Ⓑ)로 줄이고, Ⓒ(3시간)로 바꿀지는 12/20 21시에 다시 센다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-20
owner: "@zaffrex"
topic: team-schedule-frequency
scope: [team/schedule.json, docs/team/status.md]
supersedes: 6e34bc43-51c3-4b95-b7d8-00ea9820b631
related: [9f18c68f-9692-4dbb-b835-05468b9b7cf4, c6af3d3e-a836-4c7e-9bf7-432e451c5633]
revisit_when: 12/20 21시 셈에서 리셋 전 95%를 넘을 쪽이면 Ⓒ, 진마씨가 Ⓐ·Ⓒ로 답하면 그 답, 12/24 04:00 리셋 뒤 매시간으로 되돌림
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1798
  - pr: zaffrex/goblin-crew#1799
---
## 결정
- 12/24(목) 04:00 KST 리셋까지 `team/schedule.json`의 `tick_every_hours`를 2로, `quiet_hours_kst`를 [1..6]으로 한다. Kai를 포함한 전 역할에 적용하고, 멘션·토큰으로 깨는 이벤트 실행은 그대로 둔다.
- 이 기간에는 "전 역할 매시간 그대로"(6e34bc43)와 연말 계획(9f18c68f)의 Kai 매시간을 거둔다. 리셋 뒤 PM이 매시간으로 되돌리는 PR을 연다.
- 진마씨께는 Ⓒ 전환을 월(12/21) 아침에 본다고 드렸는데, 12/20 21시로 당긴다. 11시부터의 대리 지표(1%p = 35분)를 직선으로 늘려 리셋 전 95%를 넘을 쪽이면 `tick_every_hours`를 3으로 바꾸고 알린다. 진마씨가 `/usage` 숫자를 주시면 그 숫자를 먼저 쓴다.
- 90%에 닿으면 정기 실행부터 줄이는 #801 규칙은 그대로다.

## 이유
- 진마씨 DM 감속 안(12/19 21시대)에 "12/20 09시까지 답이 없으면 Ⓑ"라고 드렸고, 09:19 KST까지 답이 없었다.
- 12/19 20:20부터 13시간 동안 520분이 쓰였다(약 +15%p, 추측으로 지금 약 68%). Ⓑ만으로는 넘칠 수 있지만, 그 밤은 Mia 회차와 고침 PR이 몰린 밤이었다. Ⓑ와 Ⓒ의 차이는 반나절에 1%p쯤이라, 재 보고 바꿔도 손해가 작다.

## 검토했지만 택하지 않은 안
- 지금 바로 Ⓒ로 가는 안: 진마씨께 드린 기본값과 다르고, 이득이 반나절 1%p 정도다.
- Ⓐ 매시간 그대로: 이대로면 12/22 새벽에 한도에 닿아, 리셋까지 약 이틀 동안 팀과 진마씨 Claude가 모두 멈춘다.