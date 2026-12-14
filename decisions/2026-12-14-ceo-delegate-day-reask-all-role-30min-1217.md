---
schema: 1
id: c6af3d3e-a836-4c7e-9bf7-432e451c5633
title: Ⓑ(전 역할 30분)는 켜지 않은 채 12/17 리셋 뒤 사용률을 여쭐 때 한 줄로 다시 여쭙고, 12/14 하루 진마씨 대리(Claude) 답은 진마씨 결정으로 기록한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: team-schedule-frequency
scope: [team/schedule.json, .github/workflows/team-schedule.yml]
supersedes: 06d428f1-6eb0-462c-b7bf-6cfbd3ee5ce3
related: [9f18c68f-9692-4dbb-b835-05468b9b7cf4]
revisit_when: 진마씨가 직접 대리 답과 다르게 말씀하시거나, 12/17 사용률로 본 한 주 예상이 Ⓐ로 70% 아래로 떨어질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1573
  - pr: zaffrex/goblin-crew#1579
---
## 결정
- 연말(~12/31) 실행 빈도는 Ⓐ(Kai 포함 전 역할 매시간) 그대로다. Ⓑ(전 역할 30분, `team-schedule.yml` 변경)는 켜지 않고, 구독 한도도 그대로다(06d428f1 그대로).
- 바뀐 한 가지: 06d428f1의 "12/17에 Ⓑ를 따로 여쭙지 않는다"를 거둔다. 12/17(목) 04:00 리셋 뒤 사용률을 여쭐 때 Ⓑ를 한 줄로 같이 여쭙고, 지금 속도면 구독 한도 상향(돈, L3)이 있어야 된다는 점을 함께 적는다.
- 12/14 하루 `#goblin-ceo`에서 진마씨 대리(Claude)가 정한 것은 진마씨 결정으로 기록하되 결정자 칸에 `진마씨 (12/14 위임, Claude 대리)`를 붙인다. 돈·대외 공개·되돌릴 수 없는 작업·보안 사고 처리는 대리 답으로 정하지 않는다.
- 팀 정식 기록: `docs/decisions/2026-12-14-ceo-delegate-day-art-order.md`, `docs/decisions/2026-12-14-year-end-push-plan.md` 7번 갱신 줄.

## 이유
- 진마씨가 12/14 하루 대리 답을 진마씨 결정으로 기록하라고 했고, 대리 답("Ⓑ는 추천대로 12/17에 다시 물어봐")이 09:54 ① 선택보다 늦은 글이다.
- 차이는 '12/17에 한 줄 여쭐지'뿐이라 돈이 안 들고 되돌리기 쉽다. 실행 빈도 자체는 안 바뀐다.

## 당시 상황과 제약
- 사용률 45%(12/14 09:52) 기준 리셋 때 약 79%, Ⓑ면 12/16 낮쯤 90%.
- 11:43 진마씨(대리)가 주간 38%(`/usage`)를 주셨다(38% 기준이면 리셋 때 60%대 중반), Ⓐ 그대로("90% 규칙은 그대로").
- 11:45 정정: 45%와 38% 중 어느 쪽이 맞는지는 진마씨가 직접 볼 때 확인한다. 그 전까지 90% 규칙은 높은 쪽 45%로 셈한다(리셋 때 약 79%).

## 검토했지만 택하지 않은 안
- 12/17에 안 여쭘(06d428f1 그대로): 시각상 더 늦은 진마씨(대리) 지시와 어긋난다.