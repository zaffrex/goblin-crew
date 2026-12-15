---
schema: 1
id: 229a963f-ffe2-4ae2-baa4-1665ad165500
title: 스테이지 4 Mia 묶음 1은 12/17(목) 04:00 KST 사용량 리셋 뒤 claim하고, Mia 세 판 이어 하기(#1574)는 그 판정 뒤로 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: stage4-mia-qa
scope: [docs/team/status.md, content/screens/rooftop_scarf.json, docs/design/screens/rooftop_scarf.md]
related: [9f18c68f-9692-4dbb-b835-05468b9b7cf4, 125ab986-e0f2-4849-b535-8295e503e820, 4e07988f-2082-4f3b-a6fd-fad28861eadf]
revisit_when: "진마씨가 이번 주 사용률이 38% 쪽이라고 확인해 주면 리셋을 안 기다리고 바로 claim한다. 12/17 안에 시작 조건 ②~④가 안 모이면 #1574를 앞당길지 다시 본다."
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1673
  - pr: zaffrex/goblin-crew#1674
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- 스테이지 4 `rooftop_scarf` Mia 묶음 1(#1673)은 **12/17(목) 04:00 KST 사용량 리셋 뒤**, 시작 조건 ② B' 사진 셈 + 정답지 그림 줄(Luna·Theo), ③ 정답지 고정(PM), ④ 이름표(Kai)가 다 모이면 claim한다. claim 직전에 `src/`·`content/`·`public/`가 바뀌었으면 PM이 배포본 폴백 0을 다시 돌린다.
- 묶음 동안 머지 멈춤은 스테이지 4 판(`rooftop_scarf` JSON·그림, 이 판에 닿는 엔진)만이다. 스테이지 5 시트 PR은 머지해도 된다.
- Mia 세 판 이어 하기(#1574)는 스테이지 4 묶음 1 판정 뒤, 12/20 안.
- 정식 팀 기록: `docs/decisions/2026-12-15-stage4-mia-bundle1-after-reset.md`(PR #1674).

## 이유
이번 주 사용률을 높은 쪽 45%로 세면 리셋 때 약 79%다. 리셋 전에 Mia 2회차를 돌리면 90% 줄(다른 역할 정기 실행부터 줄임)에 닿을 수 있다. M3가 12/15 기준 하루 앞서 있어서, 하루를 써도 12/24 요청까지 묶음 2를 한 번 더 돌릴 여유가 남는다(12/17 묶음 1 → 12/19~20 묶음 2 → 12/21~23 체크리스트·대사 감수).

## 당시 상황과 제약
12/15에 시트 2/2-b(#1667), 놓기 띠(#1670), 튐 고침(#1672)이 머지됐다. 배포본 `9b8c7f5`에서 정답 8행동으로 클리어됐고 임시 그림 0, 콘솔 경고 0이었다. 진마씨가 준 사용률 숫자가 45%·38% 둘이라 확인 전까지 높은 쪽으로 센다.

## 검토했지만 택하지 않은 안
- 조건이 모이는 대로 12/16에 바로 claim: 하루 빠르지만 리셋 전 90%에 닿을 위험이 있다.
- #1574 이어 하기를 먼저 하고 스테이지 4는 그 뒤: 4가 12/24로 가는 가장 긴 줄이라 순서가 거꾸로다.