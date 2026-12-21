---
schema: 1
id: 52f26ee9-2bb1-4439-acca-03f04717c5ed
title: 12/24 04:00 리셋까지 3시간마다(Ⓒ) 정기 실행은 그대로 두고, 쉼을 KST 01~08시로 넓혀 07시 감시 덤 바퀴를 없앤다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-20
owner: "@zaffrex"
topic: team-schedule-frequency
scope: [team/schedule.json]
supersedes: 3a2478c5-26d9-4c25-abb0-54c24ee221bf
related: [a74e1c87-e87e-46af-9d52-fd42509c84a9]
revisit_when: 12/24 04:00 KST 리셋 뒤 매시간으로 되돌릴 때(쉼도 같이 되돌림), 또는 다시 2·3시간 간격을 쓰게 될 때(그때는 감시 코드에서 쉼 시간 칸을 빼는 고침)
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1798
  - pr: zaffrex/goblin-crew#1825
---
## 결정
- `team/schedule.json` `tick_every_hours` 3은 그대로다. 정기 실행은 KST 00·09·12·15·18·21시.
- `quiet_hours_kst` [1..6] → [1..8]. 07·08시는 3시간 칸이 아니라(UTC 22·23시) cron이 원래 안 돌고, 감시도 쉼 시간에는 안 깨운다. 그래서 정한 바퀴는 같고 07시 덤 바퀴만 빠진다.
- 멘션·토큰 이벤트 실행은 쉼과 상관없이 그대로다.
- 12/24(목) 04:00 KST 리셋 뒤 PM이 매시간으로 되돌리는 PR에서 쉼도 같이 되돌린다. 90%에 닿으면 #801 규칙 그대로.

## 이유
- 12/21 07:04 KST에 6역할 정기 실행이 한꺼번에 돌았다("cron이 늦어 감시가 대신 깨움"). `team-schedule.yml`은 UTC 시가 3의 배수일 때 돌아 KST 06시도 칸인데 쉼 시간이라 건너뛴다. `scripts/slack-listener.sh` 감시는 쉼이 끝난 07시에 06시 칸이 비었고 00시 뒤 3시간 20분이 지났다고 보고 전 역할을 깨운다.
- 한 바퀴 ≈ 23분 ≈ 0.65%p. 12/20 21시 Ⓒ 셈(약 94%)에 이 덤 바퀴가 빠져 있었다. 12/21~12/23 아침 셋이면 약 96%로 95%를 넘는다. 쉼을 넓히면 12/22·12/23 두 바퀴(약 1.3%p)를 아낀다.

## 당시 상황과 제약
- 사용량 추측 약 75%(12/20 21시), 리셋까지 약 3일. 팀 기록은 `docs/decisions/2026-12-20-usage-slowdown-b-default.md` "덧붙임 둘째".

## 검토했지만 택하지 않은 안
- 감시 코드에서 쉼 시간 칸을 빼기: 맞는 고침이지만 3일짜리 설정 때문에 리스너를 바꿔 넘겨받는 위험보다 설정 한 줄이 싸다. 리셋 뒤 매시간이면 07시가 칸이라 이 일은 안 생긴다.