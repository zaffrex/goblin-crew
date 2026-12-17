---
schema: 1
id: 0603a07f-f691-4fb0-8d10-6b88b410a3ce
title: 스테이지 5 M3 다음 수 ①은 tree_pull 첫 탭 둘째 줄을 `重いもんで引っぱらな`로 바꾸는 안으로 옮기고, tree_pull_again은 그대로 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-17
owner: "@zaffrex"
topic: shop-tree-mia-bundle1
scope: [docs/design/screens/shop_tree.md, content/text/ja.json]
related: [57e1d58d-5893-4f2e-bef8-69c19155bfa0]
revisit_when: '스테이지 5 Mia 묶음 1에서 M3이 걸려 ①을 넣은 뒤 묶음이 M6(뻔함) 쪽으로 나오거나, ja-text.md 3-1 "_again 2줄째에 단서를 한 걸음 더" 규칙을 #1575 정리에서 바꿀 때'
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1585
  - issue: zaffrex/goblin-crew#1575
---
## 결정
- `docs/design/screens/shop_tree.md` 8-1절 M3 다음 수 ①: `shop_tree.tree_pull`(첫 탭) 둘째 줄 `手やと力が足りへん` → `重いもんで引っぱらな`(10자). 전 안은 `tree_pull_again` 둘째 줄을 같은 글로 바꾸는 것이었다.
- `tree_pull_again`(`あーあ、またや。\nもっと強く引っぱらな`)은 그대로 둔다.
- 기준 칸(두 회차 다 8클릭 넘음)과 ②, 지금 대사는 그대로다. M3이 걸릴 때만 고친다. M6은 M3과 한 묶음에서 한쪽만 본다는 줄 그대로.

## 이유
- 스테이지 4 묶음 1 표 밖 X1·X4는 단서가 둘째 탭(`_again`)에만 있던 꼴이었고, 두 회차 다 같은 물건을 같은 사람으로 두 번 누르지 않았다. 고친 줄이 둘째 탭에 있으면 M3이 걸려 고쳐도 화면에 안 떠서 고쳤는지 가릴 수 없다(PM #1575 2026-12-17 답).
- 글은 전 안과 같은 `重いもんで引っぱらな`를 쓴다. 이미 리뷰를 거친 글이고, 물통 이름도 이름표 낱말(`落ちそう`)도 말하지 않는다. 화면에서 무거운 것은 우체통·물통 둘이라 우체통 빗나감(`plug_mailbox`)이 먼저 올 수 있고, 물통을 떨어뜨려 당긴다는 것은 T5를 거쳐야 이어져서 정답 예고편이 아니다.

## 검토했지만 택하지 않은 안
- `手より重いもんやな`(9자): "손보다 무거운 것"이 잘리는 꼴이라 어색하게 읽힐 수 있고 아직 아무도 안 본 글이다.
- `落ちる`가 들어간 글: 이름표 `落ちそうなバケツ`와 같은 낱말이라 정답 예고편이 된다.
- `tree_pull_again`을 `手やと力が足りへん`으로 맞바꾸기: 둘째 탭이 오히려 단서를 덜 주게 된다. 그대로 두면 같은 방향 되풀이라 3-1 "한 걸음 더"와는 M3이 걸린 판에서만 어긋난다.