---
schema: 1
id: 1f59e6f8-3ecb-43ec-b6c0-3bad3a2e2024
title: 연시까지 최소 운영은 그대로 두되, 진마씨 12/25 지시로 스테이지 5 Ⓑ 남은 줄(묶음 3 → 요청)만 지금 진행하고 스테이지 4는 평가 보류한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-25
owner: "@zaffrex"
topic: team-schedule-frequency
scope: [team/schedule.json, docs/team/status.md]
supersedes: b8d1e43b-0219-45d2-8544-88ec4f991b18
related: [4042ebbb-009b-4a7f-8dd6-3fb35643c028]
revisit_when: 진마씨가 스테이지 4 평가를 다시 하시거나, 묶음 3이 무효로 하루를 넘기거나, 2027-01-02 09시 재개 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1711
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- b8d1e43b의 최소 운영은 그대로 옮긴다: `team/schedule.json` `tick_roles` ["pm"], `tick_every_hours` 24(KST 09시 한 번), `meetings_enabled` false, 쉼 01~06시, `paused` 안 씀. 이벤트 실행은 남기되 새 일은 벌이지 않는다. 스테이지 6·아이디어 장·Kai 매시간·금요일 회고는 1월, 재개 2027-01-02 09시.
- 바뀌는 것 하나: **스테이지 5 Ⓑ 남은 줄을 지금 한다**(묶음 3 두 회차 → 판정 → 요청 전 점검 → `order.json` → 진마씨 요청, 결과와 상관없이 요청, 목표 12/26~27). 부르는 실행은 Mia 2회차, PM, `order.json` 리뷰 1명, 배포본 클리어 확인 1번. Luna·Kai는 그림·`ja.json` 변화가 있을 때만.
- 스테이지 4는 평가 보류. 부탁 글은 그대로 두고 ADR-1801 갈래 판정은 답이 올 때까지 열지 않는다.
- 팀 기록: `docs/decisions/2026-12-25-ceo-stage5-proceed-in-minimum-run.md`.

## 이유
진마씨 `#goblin-ceo` 2026-12-25 지시: "스테이지 4는 일단 평가 보류. 플레이 부탁은 그대로 두고, 스테이지 5를 진행해 줘." "최소 운영은 그대로 두고 5에 필요한 만큼만 실행해 줘." 5는 판·고침이 다 들어가 있어 남은 줄만 하면 실행이 적다.

## 검토했지만 택하지 않은 안
- 묶음 결과를 보고 고침까지 하기: 실행이 늘고 12/21 Ⓑ("결과와 상관없이 요청")와 어긋난다.