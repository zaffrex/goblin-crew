---
schema: 1
id: 6e34bc43-51c3-4b95-b7d8-00ea9820b631
title: 새 주 구독 사용률은 53%로 세고 전 역할 매시간 그대로 두며, 90% 전에 닿을 속도라 PM이 돈 안 드는 감속 안을 12/20 아침에 드린다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-19
owner: "@zaffrex"
topic: team-schedule-frequency
scope: [team/schedule.json, .github/workflows/team-schedule.yml, docs/team/status.md]
related: [c6af3d3e-a836-4c7e-9bf7-432e451c5633, 9f18c68f-9692-4dbb-b835-05468b9b7cf4]
revisit_when: 진마씨가 새 사용률 숫자를 주시면, 90%에 닿으면(#801 규칙), 12/20 감속 안에 진마씨가 답하시면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1573
---
## 결정
진마씨 답 "1. 53% 2. 지금처럼"(`#goblin-ceo` 12/17 06:26 사용률 질문 스레드, 2026-12-19 20:27 KST).
- 새 주(12/17 04:00 리셋~) 사용률 = 53%. 지난주 45% 셈은 끝.
- 전 역할 매시간 그대로(Ⓑ 30분 안 켬, c6af3d3e·9f18c68f 그대로). 한도 상향·현금 0원.
- 70% Sam 경고, 90% 정기 실행부터 줄임(#801) 그대로.
- 선형 셈(추측): 약 64시간에 53% → 12/21 17시대 90%, 12/22 05시대 100%, 다음 리셋 12/24 04:00. PM이 12/20 아침에 돈 안 드는 감속 안을 진마씨 DM에 한 줄로 드린다.
- 팀 기록: `docs/decisions/2026-12-19-usage-53-hourly-stays.md`.

## 이유
진마씨가 Ⓑ(돈)를 고르지 않으셨다. 다만 지금 속도면 12/24 스테이지 4 요청 준비 전에 한도에 닿을 수 있어 미리 안을 드린다.

## 검토했지만 택하지 않은 안
- 90%까지 아무것도 안 함: 90% 시점(월 저녁)에서 줄이면 12/22~24 준비가 몰린다.