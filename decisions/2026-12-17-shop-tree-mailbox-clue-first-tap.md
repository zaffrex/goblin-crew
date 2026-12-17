---
schema: 1
id: 32e8e191-fedf-4969-a584-0c1eae4e81d3
title: 스테이지 5 우체통 (가) 단서 `奥で引っかかってる`는 mailbox_reach 첫 탭에 두고, _again은 `揺れたら抜けそうや`로 한 걸음 더 간다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-17
owner: "@zaffrex"
topic: shop-tree-mia-bundle1
scope: [docs/design/screens/shop_tree.md, content/text/ja.json]
related: [0603a07f-f691-4fb0-8d10-6b88b410a3ce, 57e1d58d-5893-4f2e-bef8-69c19155bfa0, f7941a5a-5588-410a-b4cb-d702c954f74d]
revisit_when: '스테이지 5 Mia 묶음 1에서 두 회차 다 R1(プピ × 우체통)을 "누르기 전 예상" 맞음으로 적을 때(→ _again 둘째 줄부터 되돌림), 또는 #1575 정리에서 ja-text.md 3-1 "_again 2줄째에 단서를 한 걸음 더" 규칙을 바꿀 때'
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1585
  - issue: zaffrex/goblin-crew#1711
  - issue: zaffrex/goblin-crew#1575
---
## 결정
- `shop_tree.mailbox_reach`(첫 탭) = `おっと、入らへん！\n奥で引っかかってる` (9/9, 전 둘째 줄 `口が狭すぎや`).
- `shop_tree.mailbox_reach_again` = `あーあ、またや。\n揺れたら抜けそうや` (8/9, 전 둘째 줄 `奥で引っかかってる`).
- 규칙·플래그·그림 칸·정답 길·정답지 변화 0. 가장 긴 줄 9자 그대로라 말풍선 폭·줄 수 같음. #1711 claim 전에 넣는다.
- `shop_tree.md` 8-1절에 한 줄: 두 회차 다 R1을 "맞음"으로 예상하면 `_again` 둘째 줄을 `奥で引っかかってる`로 되돌린다(M2가 걸린 판에서는 안 봄).

## 이유
- `say` 목록 첫 줄만 뽑은 "첫 바퀴 대본"에서 4-2절 너무 어려움 점검 (가)를 받치는 줄 `奥で引っかかってる`만 둘째 탭에 있었다. 스테이지 4 묶음 1 X1·X4처럼 Mia는 같은 물건을 같은 사람으로 두 번 누르지 않았다(결정 0603a07f와 같은 근거).
- 스테이지 4 묶음 2도 불통과라 이 판 R1의 유일한 앞 판 다리(4 R2 울려 빼기)를 못 배웠을 수 있어 (가)가 더 위험하다.
- "입구가 좁다"는 그림(집게가 투입구에서 탁 막힘)이 이미 말한다. 글은 그림이 못 보여 주는 안쪽 사정을 말한다.
- `_again`은 `ja-text.md` 3-1 "2줄째에 단서를 한 걸음 더"를 지킨다: R1 성질(턱에 살짝 걸려 떨리면 빠짐). 누가·소리로는 안 말한다. 빨래방 `hanger_reach` `ダクトごと揺れたらなあ`(f7941a5a)와 같은 결.

## 검토했지만 택하지 않은 안
- 두 줄 맞바꾸기(`_again` = `口が狭すぎや`): 둘째 탭이 단서를 덜 줘서 3-1 규칙과 어긋난다.
- `_again`에 소리·プピ를 넣는 글: 4-2절 "소리로 빼라고는 안 말한다"를 넘는 정답 예고편.
- `揺れたら抜けそうやのに`(11자): 말풍선 폭이 늘어 `cover.ts` 숫자가 바뀐다.