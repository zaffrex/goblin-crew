---
schema: 1
id: 145f6a5e-4626-4ccf-bc48-a164e4dc1d49
title: 양말 트리 R4에서 줄은 cord.pull(bucket.fall에 with, 50·50·600 = 700ms)로 떨어지는 물통을 따라 당겨지고 쿵 끝 66틱에 N5로 풀린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: shop-tree-cord
scope: [docs/design/screens/shop_tree*, content/screens/shop_tree.json, art/scenes/shop_tree*]
related: [493b31bd-59b0-4cc0-b598-e470f87ff7be, 9e42fa85-8eb4-46b6-9501-b91104f867d7]
revisit_when: 종이 시험·Mia 기록에서 R4 원인 답이 △("쿵 해서 돌았다", 당김 빠짐)로 많이 나올 때, 또는 화면 JSON PR에서 pull 끝 틱과 N5로 바뀌는 틱이 어긋날 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1649
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- 스테이지 5 `shop_tree` R4에서 장식 물건 `cord`에 자기 anim `cord.pull`을 둔다. `bucket.fall`에 `with: true`로 붙여 쿵 칸 신호(24틱)에 같이 시작한다.
- 칸은 3개다. N4를 그리는 함수로 끝점만 떨어지는 손잡이 자리 2곳 → 바닥 물통 손잡이로 옮긴 곧은 줄이고, 줄 길이는 98 → 130px(+31px)이다. 칸 셈은 N6과 같은 셈법으로 0칸이다.
- ms는 **50·50·600(합 700ms = 42틱)** 으로 둔다. 24 + 42 = 66틱(쿵 끝 = 회전 시작)에 끝나고, 그다음 멈춘 모습은 플래그대로 N5다. 마지막 칸에 `hold`는 쓰지 않는다.
- `bucket.fall`은 실측 50·50·100(12틱)이다.

## 이유
- 이전 안대로 줄이 자기 anim 없이 66틱까지 N4로 남으면, 물통이 30틱에 바닥에 닿은 뒤 약 36틱 동안 줄이 빈 차양 끝을 가리킨다. 그러면 R4 성질 문장("떨어지는 물통이 줄을 홱 당기니")이 끈 사진에서 거짓이 되고, 정답지 원인 낱말 "당김(감긴 줄)"이 그림에 없다.
- `hold`는 그 행동 동안 붙드는 쪽이라(결정 9d92b8b7·b084e358), 회전 중에도 팽팽한 줄이 남을 수 있다. 합 700ms는 `sock_awning.slide`(R5)와 같은 셈이고 엔진에 새 기능이 필요 없다.
- 쿵 안에서 끝나므로 R4 덧붙임은 0틱이다(H5 셈 그대로).

## 검토했지만 택하지 않은 안
- `cord.pull` 없이 66틱에 N4 → N5로 바꾸기(이전 설계): 위 틈 때문에 뺐다.
- 마지막 칸 `hold`(Luna 첫 제안): 언제 놓이는지가 쿵 끝과 묶여 있지 않아 뺐다.
- 회전을 물통이 닿는 30틱에 앞당기기: R4 연출 순서(쿵 끝 `tree.spin`, Theo Q5-2)를 바꿔야 해서 뺐다.