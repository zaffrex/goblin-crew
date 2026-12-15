---
schema: 1
id: 4f257834-e589-4a07-bd88-883cdd5a0079
title: 양말 트리 R5(즈시 × 차양 위 양말)에서 즈시는 발 x 262(물통 왼쪽)에 서서, 몸이 물통 받기 "쏙"을 가리지 않게 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: shop-tree-art
scope: [content/screens/shop_tree.json, art/scenes/shop_tree.objects.mjs]
related: [22cc539f-b731-4024-b447-e1729f99d807, 145f6a5e-4626-4ccf-bc48-a164e4dc1d49]
revisit_when: 차양·물통 자리가 바뀌거나, Mia·진마씨 기록에서 R5 쿵이 "차양 기둥을 안 흔든다"(서 있는 자리가 멀어 보임)로 읽히면 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1688
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- 스테이지 5 `shop_tree` 핫스팟 `sock_awning`에 변형 한 줄 `{ when: { sock_a.awning: true }, standX: { stomp: 262 } }`를 둔다(결정 22cc539f 필드).
- 그래서 R5·R5'(즈시 × 차양 위 양말)에서 즈시는 차양 밑(발 x 약 304)이 아니라 떨어진 물통(x 286~301) 왼쪽에 서서 쿵 한다.
- 퍼즐 상태·BFS·대사·H5 표는 바뀌지 않는다(걷기는 H5 셈 밖). R4·T5(즈시 × 물통)는 그대로 둔다.

## 이유
- 시트 2/2-b(PR #1688)로 `bucket.catch`가 붙자 `sceneReactCover`(#527)가 R5 받기 칸이 즈시 몸에 0% 보인다고 잡았다. 미끄러지는 양말의 마지막 두 칸도 몸 뒤로 들어가서, 정답지 R5 그림 줄 "밑 물통에 쏙(N9)"이 끈 사진에서 안 보였다.
- 발 x 262면 몸이 물통 왼쪽에 서고 가림 검사를 통과한다. 정답 길 위 결과 그림이 보여야 B' 사진 셈과 Mia "왜" 관문이 선다.

## 검토했지만 택하지 않은 안
- 가림 검사 `KNOWN`에 올리고 그대로 두기: 정답 길 결과가 안 보이는 문제를 알면서 남기는 것이라 받지 않았다.
- 물통·차양 그림 자리 옮기기: 이미 그린 칸(N6'·N8·N9, 줄 N4·N5)과 R4 줄 당김 길이가 다 같이 바뀌어 비용이 크다.
- R4·T5에도 같은 줄 넣기: 그때는 낙하 칸이 위에서 보이고 착지 뒤 비켜 서기가 비켜 줘서 검사가 통과한다. 필요 없다.