---
schema: 1
id: de9429d1-0c64-41d2-9035-250b40b61520
title: Mia 회차는 판정 전에 실행별 --steps로 상태를 검사하고, 고리 앞 행동이 실제 판과 엇갈린 회차는 무효로 다시 돌린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: mia-why-gate
scope: [docs/team/status.md, docs/design/screens/laundromat*]
related: [902de2e3-7ae0-49cf-81f6-ac6ac7829951, 57978517-f9a2-45ed-b5f0-5a51da84d413, 87dd4a98-a38c-47bb-a044-d6b2bf9fc48d]
revisit_when: 동작 파일 아티팩트(#1258)가 머지되거나, 무효 회차가 한 묶음에 두 번 이상 나오면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 판정 전에 PM이 QA 실행 로그에서 실행별 `--steps`를 뽑아, 실행마다 앞 목록을 이어받는지 본다. 빠진 클릭이 퍼즐 플래그를 안 바꾸면(예: `gap_poke`, 폴백, 게이지만 차이) 같은 판으로 본다.
- 처음부터 새로 한 실행은 떼어 본다. 그 실행에서 누른 규칙이 진행 중 판의 플래그(예: `magpie.awake`)를 조건으로 보면 그 행동은 진단·셈에서 뺀다.
- 막힌 고리나 판정할 고리 앞 행동이 Mia가 여긴 판과 실제 판에서 엇갈리면 그 회차는 무효다. 관문·난이도·고칠 안 조건·"같은 판 두 번 불통과" 셈에 안 넣고, 같은 빌드로 꼬리 `다시`를 붙여 다시 돌린다.
- 회차 지시에 실행 번호, 앞 클릭 빼지 않기, 새로 시작하면 `(실행 N, 새 판)` 표시를 넣는다. Luna는 그림 칸 판정 때 스크린샷 상태가 누적 클릭과 맞는지 한 번 더 본다.
- 정식 기록: `docs/decisions/2026-12-02-mia-why-gate-procedure.md` "덧붙임 2".

## 이유
묶음 2-1에서 Mia가 "R1 뒤"라 여긴 건조기 쿵이 실제로는 R1 전 판이었다(Luna 스크린샷, Theo 로그 재현). 그대로 셌으면 새 고리 K1을 실패로 잘못 적고 진마씨 선택지 셈이 당겨졌다.

## 검토했지만 택하지 않은 안
- 어긋난 실행만 빼고 나머지로 판정: 막힌 고리 앞이 엇갈리면 남는 표본이 판정할 고리를 못 덮는다.
- 검사 없이 Mia 표만 믿기: 2-1을 잘못 셀 뻔했다.