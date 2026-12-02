---
schema: 1
id: 6d00ca5c-892f-4b8b-b114-abf91a2e70dd
title: 빨래방 v3 100엔 앞면은 몸 7×7 한 그림을 반환구·장대 끝·배지에 같이 쓰고, 100엔 문 까치는 동전을 부리 끝 위로 들어 뽐내게 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [art/scenes/laundromat.coin-face.mjs, art/scenes/laundromat.objects.mjs, docs/design/screens/laundromat-v3-coin-preview.mjs, docs/design/screens/laundromat-v3-story.md]
related: [7eddc391-f989-4471-b51f-56dce76c3a3f, efe78680-a897-41c6-9ad7-d2e10bbd48b2, 58832d3a-ff5e-4ddd-b942-f9586b9fbc64]
revisit_when: Mia `--no-bubble` 칸이나 진마씨 플레이에서 반환구 100엔을 못 보거나, 100엔 문 까치가 1배에서 풍선·막대사탕으로 읽힌다는 보고가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 100엔 앞면은 새 손그림 1칸이다. 몸 7×7(외곽선 포함 9×9), 은색(white·lint·lav·dusk)이고 둥근 매끈한 외곽선 + 테 안쪽 lav 홈 고리 + 가운데 면으로 그린다(`art/scenes/laundromat.coin-face.mjs` `coinFace`).
- 같은 그림을 세 곳에 쓴다. ① R5 반환구에 걸친 거스름돈 `coinInReturn`: 상자 465,197 9×9, 반환구 입(467,195 5×4) 아래 턱보다 위 2줄은 입 안 폭에서만, 그리고 ink 없이 은색 몸만 보인다. ② 장대 끝 carry 9×9, 배지도 같은 칸(`heldBadgeBox` 13×13, 배율 1). ③ 100엔 문 앉은 까치.
- 100엔 문 앉은 까치(새 칸 1, 합성)는 smug 앉음 위에 동전 몸을 상자 기준 (19, −3)에 둬서 부리 끝 위로 들어 뽐내게 한다. 부리 ink가 동전 몸 1px를 덮는다. 상자 밖으로 위 4px·오른쪽 7px 나간다(27×22).
- `magpieSitKey(img, at)`에 `{ x, y, flip }`을 더하고, 까치 + 문 물건을 한 판에 찍은 뒤 함께 뒤집는 `magpieSitHolding`을 둔다(결정 7eddc391 약속). 자리를 안 주면 v2 그대로(픽셀 변화 0).
- 떨어져 구르는 박자는 v2 `spill_coin` 옆모습 칸을 재사용한다(0칸).

## 이유
- 설계 7-1이 "반환구·carry 같은 그림"이라 크기를 하나로 맞췄다. 7×7이면 G1 R5 "앞면 ≥ 6×6"을 넘고 홀수라 가운데가 있는 둥근 모양이 된다.
- 반환구 입(5px)보다 동전이 넓어서 그대로 얹으면 입이 다 가려져 "반환구에 남은 거스름돈"이 안 읽혔다. 위 2줄을 입 속에 넣으면 어두운 입 속에 은색 윗테가 보인다. ink 외곽선은 입 plum과 명도 차가 작아(가장자리 81%) 입 속에서는 뺐다(100%).
- 열쇠처럼 부리 밑에 매달면 동전이 머리에 붙어 4배에서 "눈 위 안경"으로 읽혔다. 부리 끝 위로 들면 v3.1 V8 "100엔 문 까치가 흡족하게 뽐냄"이 몸짓으로 보인다.

## 당시 상황과 제약
- v3 15칸 상한에 붙어 있다(7-1). 이 PR은 10·11칸째다.
- 빌드에는 아직 안 붙인다. v3 화면 JSON이 `coin` 핫스팟·`magpie` 선반 줄을 만들면 붙인다(결정 90a1246f).

## 검토했지만 택하지 않은 안
- 가운데 dusk 점 하나: 4배에서 볼트 머리·단추로 읽혔다.
- 홈 고리 없는 매끈한 원: 쇠구슬로 읽혔다.
- 반환구 입을 동전 폭만큼 넓히기: v2와 같이 쓰는 자판기·배경 그림이 바뀐다.
- 부리 밑에 매달기(열쇠 문 까치와 같은 자리): 머리와 겹쳐 안경으로 읽혔다.