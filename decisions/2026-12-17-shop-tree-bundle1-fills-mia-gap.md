---
schema: 1
id: 30e94ab7-7b17-48ec-9a3c-187d43e5e120
title: 스테이지 5 Mia 묶음 1(#1711)을 12/22까지 기다리지 않고 진마씨 답 대기 중인 Mia 빈 자리에 당겨 ②③이 모이면 claim한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-17
owner: "@zaffrex"
topic: year-end-push
scope: [docs/team/status.md, content/screens/shop_tree.json, content/screens/rooftop_scarf.json, content/screens/park_fountain.json, src/core/scene.ts]
supersedes: 8d506786-9d0f-4a31-9f76-82e10897873d
related: [229a963f-ffe2-4ae2-baa4-1665ad165500, 9f18c68f-9692-4dbb-b835-05468b9b7cf4, 902de2e3-7ae0-49cf-81f6-ac6ac7829951]
revisit_when: "진마씨가 Mia 대기나 스테이지 5 멈춤을 지시하면, 또는 #1711 묶음 1이 두 회차 다 못 깨면(묶음 2 전에 회고 #5 안건 1 결론부터 적용)"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1711
  - issue: zaffrex/goblin-crew#1585
  - pr: zaffrex/goblin-crew#1698
  - pr: zaffrex/goblin-crew#1750
---
## 결정
결정 8d506786의 4번("12/22까지 화면 2 답이 없으면 #1711을 #1574보다 먼저 claim")만 바꾼다. 8d506786의 나머지는 이 기록에 그대로 옮겨 유효하다: 스테이지 4는 12/19 21시까지 답이 없으면 추천 Ⓑ, 화면 2 멈춤은 12/20 09시에 #1745·#1698만 푼다(#1698은 가림 문턱 판으로 12/17 머지됨), 사용률·30분 질문은 답이 없으면 매시간 그대로.

- 스테이지 5 Mia 묶음 1(#1711)은 Mia 빈 자리에 당긴다: Luna ② R4 사진(배포 `93a5b97` 이후) → PM ③ 정답지 고정 → claim 직전 ① 다시(그 사이 `src/`·`content/`·`public/` 변경 시) → claim. 목표 12/18.
- claim 전에 진마씨 스테이지 4 답이 오면 스테이지 4 묶음이 먼저다.
- claim 뒤 답이 오면 그 묶음(2회차)을 끝까지 돌려 판정하고, 그동안 스테이지 5 판 머지 멈춤은 그대로라 #1745(공용 `ja.json`)·#1747은 판정 뒤 머지한다.
- 12/19 18:00 KST까지 claim을 못 하면 원래 순서(스테이지 4 Ⓑ 묶음 뒤)로 돌아간다.
- 세 판 이어 하기(#1574)는 화면 2 답 뒤, 돌고 있는 묶음 판정 뒤.
- 팀 기록: `docs/decisions/2026-12-17-shop-tree-bundle1-fills-mia-gap.md`.

## 이유
12/17 20시에 Mia가 할 판이 없다: 스테이지 4 묶음은 진마씨 답이나 12/19 21시를, 세 판 이어 하기는 화면 2 답을 기다린다. #1711은 #1698 머지로 ① 폴백이 통과(8행동·임시 그림 0·콘솔 경고 0)하고 ④도 끝나 ②③만 남았다. 어차피 할 묶음을 앞당길 뿐이라 실행 수는 늘지 않고, 12/28~30 요청 전에 묶음 2 자리가 생긴다. "답 대기 실행 금지"(9f18c68f)와도 맞다.

## 검토했지만 택하지 않은 안
- 12/22까지 기다림: Mia가 이틀 놀고 12/20~22에 두 묶음이 몰린다.
- 세 판 이어 하기 먼저: 화면 2가 답 뒤에 바뀌면 다시 해야 한다.