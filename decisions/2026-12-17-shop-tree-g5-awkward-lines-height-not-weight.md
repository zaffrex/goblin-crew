---
schema: 1
id: 70fc8d46-49de-4de7-b478-9b13358ccd09
title: 스테이지 5 묶음 1 뒤 G5는 어색한 6줄만 고치고, 바닥 물통 `ゆるゆる` 탓은 무게가 아니라 땅 높이로 돌리며 M3 ①은 안 넣는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-17
owner: "@zaffrex"
topic: shop-tree-mia-bundle1
scope: [content/text/ja.json, docs/design/screens/shop_tree.md]
related: [57978517-f9a2-45ed-b5f0-5a51da84d413, 0603a07f-f691-4fb0-8d10-6b88b410a3ce]
revisit_when: 묶음 2에서 R3 "누르기 전 예상"이 두 회차 다 "맞음"이면 `bucket_tie_floor` 첫 줄부터 되돌린다. 묶음 2에서 M3이 두 회차 다 넘으면 M3 ① `tree_pull` 첫 탭을 넣는다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1760
  - issue: zaffrex/goblin-crew#1711
---
## 결정
PM 묶음 1 판정(#1711) 4절 G5로 `shop_tree` 정답 길 밖 6줄을 고친다. 규칙·플래그·그림 칸·정답지 변화 0, R1·R5 원인 낱말(떨림·울림, 차양 흔들림)은 넣지 않는다.
- `bucket_tie_floor` = `バケツに掛けても\n地面やとゆるゆるや` (탓을 무게 → 땅 높이로)
- `tree_reach_again` = `あーあ、またや。\nコードがからまってるやん`
- `bucket_reach` = `おっと、ぐらついた！\nつついても落ちへん`
- `tree_stomp_again` = `…踏み直した。\nコードが、からまってる。`
- `sock_awning_reach` = `うわっ、靴下が跳ねた！\nサオやと取れへんな`
- `sock_awning_squeak` = `うう…プピッが\n上まで届きません`
- `tree_stomp`는 안 고침(그림 탓, G3 뒤 다시 봄). M3 ① `tree_pull` `重いもんで引っぱらな`는 안 넣음(M3 한 회차만, 결정 0603a07f).
- 근거 표: `docs/design/screens/shop_tree.md` 8-2절.

## 이유
- 1-1 다시 Mia가 `ゆるゆる`를 "물통이 가볍다(무게 부족)"로 읽었다. R4 아하(쿵으로 무게를 더해 당김)와 반대로 미는 단서라, 탓을 높이로 옮겨 `bucket_rehang`(물통 다시 걸기)으로 잇는다.
- 나머지 다섯 줄은 Mia가 짚은 모순·헷갈림(감김 낱말 두 가지, `下から`와 ズッシー 모순, 보이는 양말에 `見えへん`, 화면에 안 보이는 `風`)을 설계 사실에 맞춘다.
- R1·R5 △는 그림에서 원인이 안 읽힌 것이라 대사 낱말로 메우면 결정 57978517의 땜질 금지에 걸린다.

## 검토했지만 택하지 않은 안
- Mia 예 `重しにならへん`: 같은 "무게" 읽기를 굳혀 반대 단서가 된다.
- Mia 예 `コードが、靴下に巻きついてる`: 설계(줄은 트리 아래 단에 감김, 결정 493b31bd)와 다르다.
- Mia 예 `聞こえません`: 양말이 듣는 꼴이 된다.
- M3 ①을 X-a와 같이 넣기: M3은 기록만이고, X-a는 1-1 다시 Mia 줄만으로 혼자 선다.