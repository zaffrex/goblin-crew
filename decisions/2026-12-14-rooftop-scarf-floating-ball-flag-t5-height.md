---
schema: 1
id: 525029e6-ecc9-4988-a32f-76546663e1f1
title: 옥상 스카프 R2에서 빠진 공은 대야에 떠 있게 그리고, 순서로 갈리는 그림은 플래그 ball.in_basin(R2만 켬) 하나로 가르며, T5 물 튐은 R7과 같은 높이로 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: rooftop-scarf-design
scope: [docs/design/screens/rooftop_scarf.md, content/screens/rooftop_scarf.json]
related: [d522b683-fb2d-4b8a-85d5-c83c7a733f11, eadfaf00-9646-41a1-b64c-e4fd81ef79fe]
revisit_when: Mia 보정에서 R2 공 둥둥이 웃음으로 안 세어지거나, ball.in_basin 때문에 BFS 노드가 크게 늘어 Theo가 줄이자고 할 때. 또는 종이 시험에서 T5를 본 사람이 깔판으로 못 갈 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1589
  - pr: zaffrex/goblin-crew#1595
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- 스테이지 4 `rooftop_scarf` R2(대야가 바닥에 있을 때 プピ가 관을 울림)에서 빠진 공은 대야에 퐁당 떨어지고, 물이 차면 떠올라 둥둥 뜬다(새 칸 0, S5 위에 공 합성, 공 색은 노랑).
- 관을 먼저 울리는 T7 길에서는 공이 바닥 웅덩이로 떨어지고, 나중에 떨어진 대야에 깔려 안 보인다. 두 길의 물 찬 대야 그림이 갈리므로 플래그 `ball.in_basin`을 하나 둔다. R2만 켜고, 그림 변형에만 쓰며 다른 규칙 조건에는 쓰지 않는다.
- T5(바닥에 둔 흠뻑 수건 짜기)의 물 튐은 R7·T6과 같은 칸 S6·S7을 같은 높이(위 끝 y 170±4)로 쓰고, ズッシー도 `common.wet`이다. 다른 건 자리뿐이다.

## 이유
- 공이 어디 갔는지는 어차피 정해야 하는 물리다. 대야가 관 끝 바로 밑이라 R2에서는 공이 대야에 떨어질 수밖에 없다. 공 없는 S5를 쓰면 공이 공중에서 사라진다(Luna #1589 재리뷰).
- 둥둥 뜨는 범인 공은 R2 뒤의 엉뚱한 박자 후보다. H1 설계 셈에서 Kai는 0.5로 더 세고 Luna는 같은 박자로 본다. 판정은 ADR-1028대로 Mia 보정에 맡긴다.
- T5 높이가 다르면 깨달음이 "바로 밑이라서"가 아니라 "깔판이 특별해서"로 간다. 같은 짜기가 자리마다 물리가 다르면 F2도 어긋난다.

## 검토했지만 택하지 않은 안
- 공을 물에 가라앉는 것(골프공)으로 바꿔 플래그를 없애는 안: 두 길의 S5가 같아지지만 둥둥 박자와 C3 낱말 "공"이 빠진다.
- T5만 낮게 튀기(S6만): 위 이유로 버렸다.