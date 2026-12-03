---
schema: 1
id: 902de2e3-7ae0-49cf-81f6-ac6ac7829951
title: Mia "왜" 관문은 회차마다 판정해 묶음 2회차 둘 다 통과해야 하고, 선제 길에서 안 일어난 고리는 "해당 없음"으로 센다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: mia-why-gate
scope: [docs/team/status.md, docs/design/screens/laundromat*]
related: [57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: 관문을 통과한 판에서 진마씨가 "왜 깼는지 모르겠다"고 하거나, 묶음 3회차가 거래 길 표본 없이 끝나 "Mia 미확인" 고리가 진마씨 플레이에서 막히면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 클리어한 회차마다 고리별 ○△× 표를 따로 낸다. 못 깬 회차는 관문 불통과로 센다.
- 관문 통과 = 묶음 2회차 둘 다 통과. 갈리면 3회차(난이도 3회차와 같은 회차), 3회 중 2회 통과면 통과. 난이도 판정과 관문 판정은 따로 내고, 진마씨 요청은 둘 다 통과 + p0·p1 0일 때만.
- 깬 길(거래 길 / 선제 길)을 표 첫 줄에 적는다. 그 회차에 안 일어난 고리(선제 길의 도둑질)는 "해당 없음", ×로 안 센다. 선제 길 R6 줄은 설계 문서 2절 선제 순서 납득 한 줄과 맞댄다.
- 묶음 두 회차가 다 선제 길이면 3회차를 한 번 더 돌린다. 그래도 거래 길 표본이 0이면 "Mia 미확인"으로 두고 진마씨 요청 글 "알고 있는 것"에 장면 이름 없이 적는다.
- 정식 기록: `docs/decisions/2026-12-02-mia-why-gate-procedure.md` "덧붙임: 묶음 회차와 두 정답 길".

## 이유
처음 하는 두 사람 중 한 명이라도 "왜"를 놓치면 진마씨도 놓칠 수 있다(지난 판 C 고리). 선제 길은 설계상 정당한 풀이라 그 길에서 안 보는 고리를 ×로 세면 판정이 길 운에 좌우된다.

## 검토했지만 택하지 않은 안
- 묶음 중 한 회차만 통과해도 통과: 느슨해서 지난 판처럼 "절반만 읽힘"을 올리게 된다.
- Mia 본문에 길을 지정: 답이 샌다.