---
schema: 1
id: a5585297-1929-4d5c-9fc5-f38efdd76405
title: '#89 M2-다 1주는 고친 Beaket 고르기가 팀 실행에서 처음 성공한 시각부터 세고, 그 전은 "고르기 안 돎"으로 따로 적는다'
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: decision-tool-trial-metrics
scope: [docs/decisions/2026-12-06-89-extension-replay-metric.md, docs/decisions/2026-12-12-89-week-from-first-pick.md, scripts/metrics/**]
related: [8a4cf3c9-257c-493c-9c52-8c0bd39ef4a2, 372d0fcd-8caa-4eee-bc46-765ed675e7b5]
revisit_when: 12/19까지 첫 성공(picked ≥1)이 없거나, 첫 성공 뒤 1주 동안 pick-failed가 picked보다 많을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#89
  - issue: zaffrex/goblin-crew#1511
  - pr: zaffrex/goblin-crew#1516
---
## 결정
- #89 M2-다 1주 = 팀 정기·이벤트 실행(QA 제외) 아티팩트에서 고르기 `picked`가 처음 1 이상 찍힌 실행의 이벤트 시각부터 7일. 수동 재현·로컬 실행은 안 센다.
- 12/12 13:47 KST(#1500 머지) ~ 첫 성공 직전은 "고르기 안 돎" 구간으로 숫자를 따로 적고 M2-다에 섞지 않는다.
- 고르기를 고치는 PR이 머지돼도 1주는 머지가 아니라 머지 뒤 첫 성공부터다.
- 재생 점수도 고르기가 도는 환경에서 잰 값만 센다.
- 팀 기록: `docs/decisions/2026-12-12-89-week-from-first-pick.md`(L3, 진마씨 12/12 18:42 A).

## 이유
머지 뒤 실행 25회에서 `picked` 0·`pick-failed` 2였다(훅 `claude -p`에 SCRUB로 로그인 안 닿음, #1511). 머지 시각부터 세면 1주가 고침 전 동작을 잰다.

## 당시 상황과 제약
고칠 길(Sam 길 C)은 보안 L3 #1513 답에 묶여 있어 첫 성공 시각을 알 수 없다.

## 검토했지만 택하지 않은 안
- B. 그대로 12/12 13:47 ~ 12/19 13:47: 일정은 지키지만 고침을 못 잰다.