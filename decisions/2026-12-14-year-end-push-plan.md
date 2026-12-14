---
schema: 1
id: 9f18c68f-9692-4dbb-b835-05468b9b7cf4
title: 연말(~12/31)은 새 스테이지 4·5를 M3로 겹쳐 진행하고 기존 판 점검·아이디어 장을 같이 돌리며, Kai 정기 실행을 매시간으로 당기고 답 대기 실행을 없앤다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: year-end-push
scope: [team/schedule.json, docs/team/status.md]
related: [41ca0bcc-af1e-4a01-a57a-ac0f36893d83, 270fd030-461f-4ef7-88f7-cd6bf011bafd]
revisit_when: 12/17 Ⓑ(30분) 여쭐지 판단, 구독 사용률 90% 도달(Kai 6시간 복귀·아이디어 장 멈춤), 12/24에 스테이지 4 요청 못 함(5는 설계까지로), 12/31 지남(Kai 6시간 복귀 PR)
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1573
  - issue: zaffrex/goblin-crew#1574
  - issue: zaffrex/goblin-crew#1575
---
## 결정
- M3 연말 확장(milestone 4, ~12/31)을 연다. M2 3화면 범위·순서(ADR-0905, 결정 41ca0bcc)는 그대로이고, 새 판 자리는 후보가 정해진 뒤 ADR-0905 개정(L2)으로 정한다.
- 새 스테이지 #1573: Kai 후보 5개 이상 → 진마씨가 3개 중 두 개 고름(24시간 답 없으면 팀) → 4 요청 12/24 목표, 5 12/28~30 목표. 12/24에 4가 늦으면 5는 설계까지.
- 기존 판 점검 #1574: 6역할 한 코멘트씩, p0·p1 12/20까지 머지. 끝낸 판의 퍼즐은 안 바꾸고, Mia 묶음 중 화면 머지 멈춤(a0cedad7)은 그대로.
- 아이디어 장 #1575: 역할당 하루 1개, PM 매일 정리, Slack 안 씀.
- `team/schedule.json` `tick_every_hours_by_role`에서 puzzle을 빼 Kai도 매시간(12/31까지). 첫 안 3시간 → 진마씨 "좀더 늘려도" 추가 지시로 1시간.
- 추가: 답 대기 실행 금지(막히면 M3 일 하나), 아이디어 하루 1개 꼭, 4·5 같이 시작 + 6은 설계까지, Mia 끝낸 두 판 이번 주 한 번씩, PM 매일 21시 `#goblin-ceo` 한 줄.
- 전 역할 30분(Ⓑ, 워크플로 변경·진마씨 Approve)은 12/17 사용률 보고 여쭘.
- 팀 기록: `docs/decisions/2026-12-14-year-end-push-plan.md`.

## 이유
진마씨 `#goblin-ceo` 2026-12-14 "스테이지를 늘리고 기존 스테이지를 점검해. 연말까지 더 바쁘게". M2 Q5 조건 앞부분이 채워졌다. 화면 2 v2 다시 짜기가 약 8일이라 겹치면 두 판이 닿는다. 후보·설계·대사가 다 Kai를 지나가서 Kai가 병목이고, 진마씨가 첫 안(3시간)에 "좀더 늘려도, 좀더 활동적이게"라고 해서 매시간으로 한다. 늘어나는 실행은 하루 약 20번(7일 812회 대비 약 +17%)이다. 횟수보다 그림이 병목이라 30분 일괄은 사흘 뒤 사용률을 보고 정한다.

## 검토했지만 택하지 않은 안
- 스테이지 4 하나만 차례로: 안전하지만 "더 바쁘게"와 안 맞는다.
- 4·5·6: 판마다 Mia 한 묶음도 못 돌려 "작고 완성된" 원칙과 부딪힌다.