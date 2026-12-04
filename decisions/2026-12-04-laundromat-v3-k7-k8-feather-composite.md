---
schema: 1
id: 3ffe0448-2edc-4123-9e37-3b5b0f563d6e
title: "빨래방 v3 K7·K8: 깃털은 옷걸이 칸에 합성하고, 깬 빈 부리 까치는 ギャッ으로 멈추며, 집은 뒤 바닥 옷걸이는 hanger.picked로 깃털을 뺀다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [art/scenes/laundromat.mjs, art/scenes/laundromat.hanger.mjs, content/screens/laundromat.json, docs/design/screens/laundromat-v3-story.md]
supersedes: 58832d3a-ff5e-4ddd-b942-f9586b9fbc64
related: [584e8abb-7501-4de4-b714-ffd0ea9ed554, a2ad6f01-f1cc-4f22-80c3-7cfe8a95eb30, f72b0302-b1bc-43cc-a7cb-360434d4eb1b, 5ee059e4-d2c2-4c1a-8bfb-cfe70391f210, 2a6853af-8d8f-43d6-80c9-e4601fc48ba4]
revisit_when: 묶음 4에서 R1·R2가 또 ×이거나, Mia가 R6을 미리 예상함 2회 이상·까치를 "화남"으로 적을 때, 또는 그림만을 위한 퍼즐 플래그가 한 화면에 둘 이상 필요해질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1181
  - pr: zaffrex/goblin-crew#1310
---
## 결정
결정 58832d3a의 내용(덕트 옷걸이 자리·갈고리 모양·둥지 계획·깬 까치 날기 길·바구니 착지)은 그대로 이어받는다. 바뀌는 것 셋:
1. **깬 빈 부리 까치 멈춘 모습**은 딴청 `smug`가 아니라 ギャッ(`gya_basket`과 같은 칸)이다. `fly_shelf` 마지막 칸도 ギャッ. 멈춘 모습 줄에 `keep: [[246, 134, 4, 7]]`(부리·입속). 열쇠·100엔을 물면 부리 닫은 칸 그대로. `peek`(smug 80 → 내려다보기)은 그대로.
2. **까치 깃털**은 장식 물건이 아니라 옷걸이 그림 함수(`hookedHanger`·`triHangerFloor`·`flatHangerFloor`의 `feather` 옵션)에 합성한다. O8 깃털 5×10을 뒤집고 깃대를 4줄로 늘려 세모 꼭짓점 바로 밑에 매단다(덕트·떨어짐·바닥 같은 상대 자리). 납작은 대각선 뒤집어 누임. 장대 끝·배지·자는 까치가 문 칸·R4 뒤 칸은 없음. 새 칸 0, 엔진 0.
3. `hanger_pick`이 그림 전용 퍼즐 플래그 `hanger.picked`를 켜고, 집은 뒤 바닥 세모·납작은 깃털 없는 칸을 그린다.

## 이유
- 장식 물건이면 다른 물건 anim이 차례로만 돌아 옷걸이와 같이 못 떨어지고, 첫 anim 끝에 먼저 뜨며 `pop-in` 검사가 못 잡는다(Theo #1310). 합성은 틱 변화 0.
- 묶음 3 R1 ×는 정지 사진에 놀람·부리 벌림이 없어서였다. ギャッ 멈춤과 깃털이 8초 뒤 사진에 남는다.
- 깃털이 있으면 놓인 옷걸이가 동료에게 반 넘게 덮여(96/197) `placed-visible` 50% 규칙에 걸린다. 플래그가 엔진 0으로 가장 싸다. BFS 150 → 190 상태, 정답·최단 10클릭 그대로.

## 검토했지만 택하지 않은 안
- 목 꼬임 옆 깃털 자리(#1310 Luna 리뷰 초안): 1배에서 꼭짓점 매듭 혹으로 읽혔다.
- 엔진 "놓인 물건 칸" 키: 코드·형식 개정이 든다. 그림 전용 플래그가 또 필요해지면 그쪽으로.
- 바닥 깃털 4×4: 먼지 한 점으로 읽혀 같은 물건 이음이 약하다.

팀 기록: `docs/decisions/2026-12-05-laundromat-v3-k7-k8-feather-composite.md`.