---
schema: 1
id: 06d428f1-6eb0-462c-b7bf-6cfbd3ee5ce3
title: 사용률 45%(12/14 09:52) 기준으로 전 역할 30분(Ⓑ)은 켜지 않고 Kai 매시간(Ⓐ)을 연말 실행 빈도의 위쪽 끝으로 둔다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: team-schedule-frequency
scope: [team/schedule.json, .github/workflows/team-schedule.yml]
related: [9f18c68f-9692-4dbb-b835-05468b9b7cf4]
revisit_when: 진마씨가 구독 한도 상향을 따로 말씀하시거나, 금요일 리포트 사용률로 본 한 주 예상이 Ⓐ로 70% 아래로 떨어질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1579
  - issue: zaffrex/goblin-crew#1573
---
## 결정
- 연말(~12/31) 실행 빈도는 Ⓐ(Kai 포함 전 역할 매시간)에서 멈춘다. 전 역할 30분(Ⓑ, `team-schedule.yml` 변경)은 이번 주기에도 다음 주에도 켜지 않는다.
- 연말 계획(9f18c68f) 7번의 "12/17에 Ⓑ를 여쭌다"는 지운다. 대신 금요일 리포트 사용률로 다음 주 속도를 다시 본다.
- 진마씨께 ① Ⓐ 그대로(추천) ② 구독 한도 상향 + Ⓑ(돈, L3)를 올렸고, 진마씨가 ①을 고르셨다(12/14 09:54). 구독 한도는 그대로다.
- 팀 정식 기록: `docs/decisions/2026-12-14-year-end-push-plan.md` 7번, 보정 점은 `docs/decisions/2026-11-15-usage-limit-rule.md`.

## 이유
- 진마씨 사용률 45%(12/14 09:52, 주기 12/10 목 04:00~ 의 60.7% 지점). `usage-report.sh 102` 493회 / 1,802분, 1%당 약 40분.
- 지금 속도면 리셋(12/17 04:00) 때 약 74%, Kai 매시간을 더하면 약 79%. Ⓑ(약 2배)면 12/16 낮쯤 90%에 닿아 리셋 전에 도리어 줄여야 한다.
- 한 주 통째로는 Ⓐ만으로 약 85~90%(진마씨 본인 사용 제외)라 지금 구독에선 Ⓐ가 위쪽 끝이다.
- 병목은 실행 수보다 Luna 그림이라 횟수만 늘려도 판이 비례해 늘지 않는다.

## 검토했지만 택하지 않은 안
- Ⓑ 전 역할 30분: 위 숫자로 한도를 넘는다.
- Luna만 30분: designer가 분의 약 37%라 Ⓐ 대비 약 +30%, 리셋 때 약 89%로 빠듯하고 다음 주는 넘는다.