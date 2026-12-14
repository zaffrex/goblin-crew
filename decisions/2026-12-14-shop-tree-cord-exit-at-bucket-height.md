---
schema: 1
id: 493b31bd-59b0-4cc0-b598-e470f87ff7be
title: 양말 트리(shop_tree)에서 전구 줄이 트리에서 나가는 점은 밑동이 아니라 트리 축 위 물통 손잡이 높이(y 132)로 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: shop-tree-cord
scope: [docs/design/screens/shop_tree*, content/screens/shop_tree.json, art/scenes/shop_tree*]
revisit_when: 'Kai가 PR #1628 리뷰에서 R3 뒤 거의 가로가 된 줄(N4)이 "묶였다"로 안 읽힌다고 하거나, 12/16 종이 시험·Mia 플레이에서 R4 "당겨서 돌았다"가 안 읽힐 때. 또는 차양·물통 높이를 바꿀 때'
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1628
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- 스테이지 5 `shop_tree`에서 전구 줄(장식 물건 `cord`, N4·N5)이 트리에서 나가는 점 `EXIT`은 **트리 축 위, 처음 물통 손잡이 높이 근처**인 (196, 132)로 둔다. 밑동(y 약 199)에서는 나가지 않는다.
- 감긴 줄은 트리 아래 단부터 `EXIT`까지 나선으로 감기고, `EXIT`에서 풀린 끝이 트리 앞으로 늘어져 바닥 → 우체통 발치 → 투입구로 간다.
- 시안 스크립트 `docs/design/screens/shop_tree-bg-sketch.mjs`가 "물통이 떨어지면 `EXIT` ↔ 손잡이 거리가 30px 이상 는다"를 검사한다(지금 95 → 128, +33px).

## 이유
- R4는 "떨어지는 물통이 줄을 당겨 트리를 돌린다"가 "알고 나면 당연"의 몸이다. 밑동에서 나가면 차양 위(y 약 125) 물통이 바닥(y 약 216)으로 떨어질 때 트리 ↔ 물통 거리가 124 → 100px로 **줄어서** 줄이 느슨해진다(당김 0). 그림이 거짓말을 하게 된다.
- 물통 높이에서 나가면 떨어질수록 거리가 늘어 감긴 줄을 풀며 트리를 돌린다.

## 당시 상황과 제약
- 설계 초안 3(`docs/design/screens/shop_tree.md` 2-1·2-4·6-3)은 "줄기 가운데 나가는 점"이라고만 적었고 px는 Luna 스케치에 맡겼다. 이 결정은 그 문장을 "트리 축 위, 물통 높이의 점"으로 읽은 것이다.
- 대가: R3 뒤 N4가 "곧은 사선"보다 거의 가로 줄(약 −5°)이 된다. "묶였다"는 팽팽한 곧은 줄과 기운 물통이 말해야 한다.

## 검토했지만 택하지 않은 안
- 밑동에서 나감(설계 문장을 글자 그대로 읽음): 위 이유로 물리가 틀린다.
- 차양을 낮추거나 물통을 트리 쪽으로 옮겨 각을 바꿈: 물통이 걷기 띠 위 차양 끝에 있어야 하고 시작 세 사람·`free` 자리와 겹치지 않아야 해서 배치가 무너진다.