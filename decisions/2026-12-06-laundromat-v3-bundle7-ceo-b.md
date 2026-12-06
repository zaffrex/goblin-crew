---
schema: 1
id: 3711c5e0-945b-47ae-a26c-346998b8b215
title: 빨래방 v3 묶음 7 뒤 판은 그대로, 새 그림 0으로 세 곳만 고쳐 Mia 한 묶음(깨는지·난이도만) 뒤 진마씨께 요청한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: laundromat-v3-ceo-play-request
scope: [content/screens/laundromat.json, docs/design/screens/laundromat-v3*.md]
related: [125ab986-e0f2-4849-b535-8295e503e820, 57978517-f9a2-45ed-b5f0-5a51da84d413, a0cedad7-ef73-4111-8609-2ae3a3f55616, 48b13c56-cf35-46cc-a9b3-c1943c63e4bf]
revisit_when: 묶음 8이 못 깸이거나 어려움이면 더 고치지 않고 12/8에 "알고 있는 것"과 함께 요청한다. 무효 회차로 하루 넘게 밀리면 진마씨께 알린다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1181
---
## 결정
진마씨 12/6 09:58 Ⓑ. 빨래방 v3 판은 그대로 두고 새 그림 0으로 세 곳만 고친다: ① 동전 든 채 막힘 글 `おろさな` + 배지는 누가 골라져 있든 쭉이 내려놓기 + 말풍선 keep에 든 물건(#1354 #1355 #1356) ② `釣れた！` 말풍선이 갈고리 끝을 안 가림(붙든 anim 칸 keep + Luna `gap.lean` keep 숫자) ③ 까치 거래 한 마디를 첫 판으로 당김. 말 없는 세탁기·벽 스위치 핫스팟은 안 넣고 요청 글 "알고 있는 것"으로 둔다.
묶음 8은 깨는지·난이도만 센다. 관문(○△×)은 기록만 하고, 정답지 `ee31c66`은 다시 고정하지 않는다. 깸·적당이면 빠르면 12/7, 아니면 12/8 요청. 그 뒤로는 더 안 돌린다.

## 이유
7-3을 못 깬 이유는 "왜"가 아니라 안내가 모자라 클릭이 샌 곳(동전 든 채 약 8클릭)이었고, 7-2에서 처음으로 여섯 고리 "왜"가 다 통했다. 판은 두고 안내만 고치는 게 가장 싸고 날짜가 이틀을 안 넘는다.

## 검토했지만 택하지 않은 안
- Ⓐ 그대로 바로 요청: 가장 빠르지만 "거의 완성된 판만" 방침에서 벗어난다.
- Ⓒ 고리 하나 빼고 다시 짜기: "어려움"의 뿌리를 건드리지만 Mia 기록이 0부터라 날짜가 또 밀린다.

팀 기록: `docs/decisions/2026-12-06-laundromat-v3-bundle7-ceo-b.md`가 우선이다.