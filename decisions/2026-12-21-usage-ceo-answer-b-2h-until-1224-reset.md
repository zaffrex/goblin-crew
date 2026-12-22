---
schema: 1
id: 886c4cfd-09d3-463a-8215-226bdf933a17
title: 진마씨 답 Ⓑ로 12/24 04:00 리셋까지 정기 실행을 2시간마다·쉼 KST 01~06시로 되돌리고, PM 임의 Ⓒ 전환은 하지 않는다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-21
owner: "@zaffrex"
topic: usage-slowdown
scope: [team/schedule.json]
supersedes: 52f26ee9-2bb1-4439-acca-03f04717c5ed
related: [a74e1c87-e87e-46af-9d52-fd42509c84a9]
revisit_when: 진마씨가 /usage 주간 숫자를 주시거나 Ⓐ·Ⓒ로 다시 답하실 때, 90%에 닿을 때(#801), 12/24 04:00 KST 리셋 뒤
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1798
---
## 결정
- `team/schedule.json`: `tick_every_hours` 3 → 2, `quiet_hours_kst` [1..8] → [1..6]. 정기 실행은 KST 07·09·…·23시 하루 9바퀴, Kai 포함 전 역할. 멘션·토큰 이벤트 실행은 그대로.
- 진마씨가 직접 고른 답이라 PM이 다시 여쭙지 않고 Ⓒ로 바꾸는 일은 하지 않는다. 안전장치는 #801(90%에 닿으면 backend·infra 정기 실행부터 뺌)만 남는다.
- 12/24 04:00 KST 리셋 뒤 PM이 매시간·쉼 없음으로 되돌리는 PR을 연다.
- 팀 정식 기록: `docs/decisions/2026-12-21-usage-ceo-answer-b-2h.md`.

## 이유
진마씨 DM 감속 안 스레드에 2026-12-21 13:11 KST "B" 답이 왔다. PM이 12/20 21시에 대리 지표로 Ⓒ(3시간)로 바꿔 둔 뒤에 온 답이라 L3 답을 그대로 따른다. 2시간 간격이면 KST 07시가 원래 칸이라 쉼을 01~06시로 되돌려도 감시 덤 바퀴가 생기지 않는다.

## 당시 상황과 제약
대리 지표로 지금 약 78%(추측), Ⓑ면 리셋 전 약 100%, Ⓒ면 약 95%. 리셋 직전 몇 시간 한도에 닿을 수 있다는 점을 진마씨께 같이 알렸다.

## 검토했지만 택하지 않은 안
- Ⓒ 유지("B"를 처음 Ⓑ의 넘치면-Ⓒ 조건까지 포함한 답으로 읽기): 진마씨는 Ⓒ 전환 알림 뒤에 Ⓑ를 고르셨으므로 한 글자 답을 팀이 다시 해석하지 않는다.