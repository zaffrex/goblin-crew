---
schema: 1
id: 57e1d58d-5893-4f2e-bef8-69c19155bfa0
title: 스테이지 5 M2 다음 수의 mailbox_stomp 둘째 줄은 `中が、からっぽだ。` 대신 세 상태 다 참인 `中で、ボワンと鳴った。`로 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-16
owner: "@zaffrex"
topic: shop-tree-mia-bundle1
scope: [docs/design/screens/shop_tree.md, content/text/ja.json]
related: [ebed71b0-90a1-4a3e-8315-5d018e80f2d9, 668b7fab-a159-4a42-b582-9e1b780a1e4c]
revisit_when: Mia 묶음 1(#1711)에서 M2가 걸려 이 줄을 실제로 넣을 때 말풍선 가림(cover.ts)이 문제되거나, `mailbox_stomp` 규칙에 상태별 `when`이 생기면
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1725
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- 스테이지 5 `shop_tree.md` 8-1절 M2 다음 수 ①은 `shop_tree.mailbox_stomp` 둘째 줄 `ポストは、動かない。`를 `中で、ボワンと鳴った。`(11자)로 바꾸는 안이다. 전 안 `中が、からっぽだ。`는 버린다.
- 기준 칸(두 회차 다 8클릭 넘음, 힌트 ② 확인 먼저)은 그대로다. #1711 claim 전에 고친다. 지금 `content/` 변화는 0이다.

## 이유
- `mailbox_stomp` 규칙에는 `when`이 없어서 우체통 세 상태(플러그 꽂힘 · 양말 낌 · 빔)에서 다 뜬다. `からっぽ`는 M2가 걸리는 자리(R1 전, 이름표 `コードの入ったポスト`)에서 거짓이 되고, "안에 아무것도 없다"로 읽혀 정답 물건에서 손을 떼게 하는 반대 단서가 된다.
- `空っぽ`는 정말 빈 상태에서 ノビー `mailbox_reach_empty`(`もう空っぽや`)가 쓰는 낱말이라, 같은 낱말이 두 상태를 가리키게 된다.
- `鳴った`는 세 상태 다 참이다. R1 성질("속이 비어 울린다")을 ズッシー 몸에서 시작하는 줄로 전하고(결정 ebed71b0), 빔 상태 プピ `mailbox_squeak_empty`(`ポストが\n鳴っただけです`)와 낱말이 이어진다.

## 검토했지만 택하지 않은 안
- `中が、からっぽだ。` 그대로: 위 이유로 버림.
- `ポストが、ボワン。`(9자): 더 짧지만 소리인지 아닌지가 덜 분명하다.
- 규칙에 `when`을 달아 상태별로 줄을 가르기: 화면 JSON 변경이라 claim 전 폴백 재확인이 다시 돌고, 대사 한 줄로 풀리는 문제다.

## 당시 상황과 제약
- 우려: 가장 긴 줄이 10 → 11자라 말풍선이 한 글자 넓어진다. 정답 밖 줄이라 H5 표 밖이다. M2가 걸려 넣을 때 Luna가 `cover.ts`로 잰다.