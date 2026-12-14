---
schema: 1
id: e231358c-bae2-473c-82c8-33d9dd5b3175
title: 옥상 스카프는 짜기를 처음 가르치는 판으로 두고, 화면 안 짜기 다리(물 찬 대야 쿵 → 물 튐)는 종이 시험에서 첫 밟기가 안 나올 때만 넣는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: rooftop-scarf-design
scope: [docs/design/screens/rooftop_scarf.md, content/screens/rooftop_scarf.json]
related: [525029e6-ecc9-4988-a32f-76546663e1f1, 3e151320-b464-41c3-b942-0e42cc1501ec]
revisit_when: 12/16 종이 시험이나 Mia 첫 플레이에서 흠뻑 수건이 생긴 뒤 ズッシー로 밟아 보기가 안 나오거나 오래 걸릴 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1639
  - pr: zaffrex/goblin-crew#1637
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- 배포된 빨래방 v3에는 `towel`·`wring` 규칙도, プピ가 울려서 낀 걸 빼는 규칙도 없다. 그래서 스테이지 4 `rooftop_scarf`가 짜기(T5·R7)와 울려 빼기(R2)를 **처음 가르치는 판**이다. 설계 문서의 "빨래방에서 배운" 줄은 고쳤다(1-3절 앞 판 다리 표).
- 쿵 → 떨어뜨리기의 앞 판 출처는 빨래방 v3 R2 `hanger_shake`다(정답 길 위). 화면 2 `bag_shake`는 다른 길이라 출처로 들지 않는다.
- 화면 안 짜기 다리는 **지금 넣지 않는다.** 12/16 종이 시험에서 흠뻑 수건이 생긴 뒤 ズッシー로 밟아 보기까지 클릭 수를 보고, 막히면 그때 `basin_stomp_full`(ズッシー × 물 찬 대야)을 "출렁"에서 "물이 곧게 위로 튐(S6·S7 같은 칸) + ズッシー 흠뻑"으로 바꾼다(Q15, 새 칸 0 예상).

## 이유
- 대야 쿵 물 튐은 "밟으면 물이 위로 튄다"를 미리 보여 줘서 R7 물대포의 놀람을 줄인다(정답 예고편에 가깝다).
- T5는 실패 자체가 단서라서(물은 높이 튄다) 첫 밟기가 한 번만 나오면 풀린다. 막히는 건 그 한 번이 안 나올 때뿐이고, 이건 종이 시험에서 바로 보인다.

## 검토했지만 택하지 않은 안
- 다리를 지금 넣기: 뻔함 쪽 위험을 먼저 지는 셈이고, 막힘은 아직 관찰된 적이 없다.
- 대사로만 다리 놓기(R4 `towel_soak` 줄에 물 낱말 더하기): 밟아 보라는 쪽으로 이어지지 않는다.
