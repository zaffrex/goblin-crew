---
schema: 1
id: 8d506786-9d0f-4a31-9f76-82e10897873d
title: "진마씨 답이 늦으면 스테이지 4는 12/19 21시 뒤 Ⓑ, 화면 2 멈춤은 12/20 09시에 #1745·#1698만 풀고, 12/22까지 없으면 #1711 먼저"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-17
owner: "@zaffrex"
topic: year-end-push
scope: [docs/team/status.md, content/screens/park_fountain.json, content/screens/rooftop_scarf.json, content/screens/shop_tree.json, src/core/scene.ts]
related: [9f18c68f-9692-4dbb-b835-05468b9b7cf4]
revisit_when: 진마씨가 "판을 바꾸지 말라/기다려라"라고 하시거나, 12/20 머지 뒤 공원 즈시 비키기가 다음 정답 대상을 가리거나, 화면 2 답이 「어려움」일 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - url: https://github.com/zaffrex/goblin-crew/blob/main/docs/decisions/2026-12-17-ceo-answers-late-fallback-dates.md
  - pr: zaffrex/goblin-crew#1750
---
## 결정
진마씨 답이 늦을 때를 대비해 날짜를 정했다. 스테이지 4는 12/19 21시까지 답이 없으면 추천 Ⓑ로 간다. 화면 2 멈춤은 12/20 09시까지 답이 없으면 #1745·#1698 두 개만 풀어 머지한다. 12/22까지 화면 2 답이 없으면 #1711을 #1574 세 판 이어 하기보다 먼저 claim한다. 자세한 내용은 팀 기록 `docs/decisions/2026-12-17-ceo-answers-late-fallback-dates.md`에 있다.

## 이유
See `docs/decisions/2026-12-17-ceo-answers-late-fallback-dates.md`.