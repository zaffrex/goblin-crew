---
schema: 1
id: c62f021f-d960-4ca1-86c2-e5ff62cebfc9
title: shop_tree 전구 줄은 트리 밑동이 아니라 트리 축 위 물통 높이 (196, 132)에서 나가고, 묶은 줄 N4·N5는 전구 없이 줄만 그린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: shop-tree-cord
scope: [docs/design/screens/shop_tree.md, docs/design/screens/shop_tree-bg-sketch.mjs, content/screens/shop_tree.json, art/scenes/shop_tree*]
related: [75248335-4d99-4be5-adbe-99862655bbba]
revisit_when: 종이 시험이나 Mia 플레이에서 R3 뒤 거의 가로인 줄이 "묶였다"로 안 읽히거나 배경 장식 줄로 읽힐 때, 또는 차양·물통 자리가 바뀌어 물통이 떨어질 때 줄 당김이 +30px 아래로 떨어질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1628
  - pr: zaffrex/goblin-crew#1629
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- 스테이지 5 `shop_tree`에서 전구 줄이 트리에서 나가는 점은 **트리 축 위, 물통 높이 (196, 132)**다. 감긴 줄은 아래 단 → 이 점까지 나선이고, 풀린 끝은 이 점에서 트리 앞으로 늘어져 바닥 → 우체통 발치 → 투입구로 간다. `cord` N4·N5도 이 점에서 나간다.
- R3 뒤 N4는 거의 가로(약 −5°)의 팽팽한 곧은 줄이다. **N4·N5는 전구 없이 줄만**, N4는 처짐 0, 물통 손잡이 끝에 플러그 머리를 남긴다(0칸).
- 자리 숫자의 임시 원본은 `docs/design/screens/shop_tree-bg-sketch.mjs`, 화면 JSON PR에서 옮긴다.

## 이유
- 밑동(y 약 199)에서 나가면 물통이 차양에서 떨어질 때 트리 ↔ 물통 거리가 124 → 100px로 줄어 줄이 느슨해진다. R4 성질 문장 "떨어지는 물통이 감긴 줄을 홱 당겨 트리가 돈다"가 그림에서 거짓이 된다. 물통 높이면 95 → 128px(+33)로 당긴다.
- 옆에서 오른쪽으로 당긴 줄이 줄기 앞면에서 떨어지는 점은 화면에서 축 x에 놓이고, 회전 중에도 한 점이라 줄 끝이 붙어 있다.
- "묶였다"는 기울기가 아니라 R3 전후 차이(바닥 줄이 사라지고 트리 → 손잡이 줄이 생김)로 읽힌다. 배경 건물 사이에 전구 달린 가로줄이 있어서, N4에 전구를 달면 원래 있던 장식 줄로 묻힐 수 있다.

## 검토했지만 택하지 않은 안
- 밑동에서 나가는 점(설계 초안 3 "줄기 가운데 나가는 점"의 첫 읽기): 당김 0이라 뺐다.
- 곧은 사선 N4를 위해 물통이나 트리 자리를 옮기기: 차양 끝 밑 물통 자리·`free` 띠·시작 자리가 같이 흔들려서 뺐다.