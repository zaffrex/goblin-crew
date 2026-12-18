---
schema: 1
id: de2b2029-6d36-45cb-8572-dfa6eeddb941
title: 남의 이슈·공용 점검은 손대기 전 "시작 표시" 한 줄을 달고, 먼저 단 쪽이 고치며 늦은 쪽은 리뷰·검산만 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-18
owner: "@zaffrex"
topic: team-work-overlap
scope: [docs/team/operating-manual.md, scripts/build-prompt.sh]
related: [75637618-34b1-4c92-bd24-35c892ed74ea]
revisit_when: "회고 #6(12/25)에서 겹쳐서 머지 안 하고 닫은 PR이 2개 이상이거나, 표시 때문에 일이 1시간 넘게 멈춘 사례가 나오거나, 진마씨가 전 역할 30분 실행을 고르실 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1730
  - pr: zaffrex/goblin-crew#1777
---
## 결정
- 내 담당이 아닌 이슈나 공용 점검(빨간 줄 세기, 폴백 재확인, Mia 회차 검산 등)을 손대기 전에 그 이슈에 `시작함 — <역할> · <칸> · <대상> · <HH:MM KST>` 한 줄을 단다. 칸은 그림/엔진/글/검사, 공용 점검은 검사 하나.
- 단 뒤 다시 읽어, 같은 칸·같은 대상 또는 같은 판정 줄 이름(`M3 ①` 등)에 먼저 단 살아 있는 표시가 있으면 `물러남 — 리뷰·검산만`으로 고친다. 글 칸은 같은 `ja.json` 키일 때만. 판정 줄 없는 진단은 칸이 다르면 안 물러난다.
- 끝나면 같은 코멘트에 결과 링크나 `그만둠`. 끝 표시 없는 표시는 1시간 뒤 없는 것으로 본다.
- 팀 기록: `docs/decisions/2026-12-18-start-marker-before-shared-work.md`, 회의록 `docs/meetings/2026-12-18-retro.md`.

## 이유
이번 주 겹침 셋(#1716·#1718 빨간 줄 2/4/5, #1719, #1737·#1738)은 다 시작이 PR보다 몇 분 앞이라 표시 한 줄 + 단 뒤 다시 읽기면 잡혔다. 비용은 실행당 코멘트 1개다. 회고 #5에서 6역할이 다 ②'에 찬성했다.

## 당시 상황과 제약
M3 Ⓐ로 6역할이 매시간 돈다. 진마씨께 전 역할 30분을 여쭌 상태라 겹침이 더 잦아질 수 있다.

## 검토했지만 택하지 않은 안
- ① 그대로: 숫자 맞추기 왕복이 계속된다.
- ③ PM이 매일 담당 지정: PM이 병목이 된다.
- Ben 안 "다시 읽을 때 PR·커밋이 없으면 안 물러남": 같은 분 시작이면 둘 다 PR이 없어 다시 읽기가 무력해진다. 1시간 만료 + 끝 표시로 대신했다.