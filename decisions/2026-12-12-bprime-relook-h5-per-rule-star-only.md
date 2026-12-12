---
schema: 1
id: 5bc5d948-59f9-412d-8bda-c9b67525b39a
title: B' 다시 볼 조건의 H5는 규칙마다 재고, A(큰 웃음 시간 예외)는 ★ 규칙이 90틱을 넘을 때만 다시 본다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: funny-beats-timing
scope: [docs/decisions/2026-12-11-b-prime-picture-gag-gate.md, docs/design/screens/park_fountain-v2.md, tests/art/adr0761-timing.test.ts]
related: [eadfaf00-9646-41a1-b64c-e4fd81ef79fe, b6775f73-9969-4989-9d14-ff9e3ae119ff]
revisit_when: 화면 2 JSON PR(#1499) 최종 실측에서 ★ 규칙(`bag_pop`)이 90틱을 넘거나, 대사를 줄여도 다른 규칙이 H5를 못 맞출 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1437
  - pr: zaffrex/goblin-crew#1510
---
## 결정
- B' 결정의 다시 볼 조건 "화면 2 덧붙임 합이 H5를 넘으면 A"에서 "합"은 규칙마다 따로 재는 H5(덧붙임 ≤ 90틱, `adr0761-timing`)로 읽는다.
- A(큰 웃음 1자리 시간 예외)는 **★ 규칙이 90틱을 넘을 때만** 다시 본다. 대사 풍선 탓으로 넘는 다른 규칙은 대사 글자부터 줄인다.
- 판정 숫자는 #1499가 설계 줄(`wind_up`, `crumbs_rim.drop`, `say:키#줄`)을 다 붙인 뒤 값이다. 12/12 드래프트 중간 값(`ce4386a`, ★ 59틱, 대사 넷 초과)은 이 조건에 걸지 않는다.

## 이유
A는 큰 웃음 시간 예외라서, 대사 풍선 초과로 A를 다시 열면 원인과 처방이 어긋난다. 넘친 넷은 다 2줄 대사 풍선 탓이었다(Theo 실측). ★은 59틱이라 예외 없이 들어간다.

## 당시 상황과 제약
Kai가 #1437 R9에서 PM 판단을 물었다(2026-12-12). PM 판정은 #1437 코멘트에 남겼다. 팀 기록은 `docs/decisions/2026-12-11-b-prime-picture-gag-gate.md` 덧붙임(#1510)이다.

## 검토했지만 택하지 않은 안
- 어느 규칙이든 H5를 넘으면 A를 다시 봄: 대사 길이 문제를 시간 예외로 덮게 된다.
- 12/12 드래프트 값으로 바로 판정: 고침 5 전 값이라 판정 대상이 아니다.

우려: `say:키#줄`로 한 줄을 담백한 판에 남기면 H5 숫자는 맞아도 화면 시간은 그대로다. Mia "왜" 칸에서 그 줄이 △를 부르는지 본다.