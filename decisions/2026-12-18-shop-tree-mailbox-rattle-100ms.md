---
schema: 1
id: bffe8a1b-8c6a-4663-983f-1c42f0158a83
title: 양말 트리 R1·R6 우체통 떨림은 RATTLE_DX ±2px 4칸 그대로 칸 시간만 100ms(400ms)로 늘리고, 새 칸 0·전체 틱 +0을 지킨다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-18
owner: "@zaffrex"
topic: shop-tree-mailbox-rattle
scope: [art/scenes/shop_tree.mailbox.mjs, art/scenes/shop_tree.objects.mjs, docs/design/screens/shop_tree-mailbox-preview.mjs, docs/design/screens/shop_tree.md, content/screens/shop_tree.json]
supersedes: 3b6235be-34d9-4211-9e5d-b22a265f2fa3
related: [57978517-f9a2-45ed-b5f0-5a51da84d413, c1e980a8-784b-48f1-85fb-b89af9028f22]
revisit_when: 다음 Mia 묶음에서 R1 "왜"에 떨림 낱말이 또 0이면(칸 시간은 더 안 늘리고 설계부터 다시 봄), 또는 진마씨 스테이지 5 답이 Ⓒ면(PR 닫음), 또는 스테이지 4 관 떨림 박자를 맞출지 그 판 묶음 뒤에 볼 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1711
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- 스테이지 5 `shop_tree` R1·R6 우체통 떨림은 `RATTLE_DX = [2, -2, 2, -2]`(폭·칸 수)와 그림 ±2 두 장을 그대로 두고, 칸 시간만 `MAILBOX_RATTLE_MS = 100`으로 늘린다. `POP_MS` = 떨림 100 × 4 + 낙하 50 × 3 = 550ms. 새 칸 0.
- 떨림 칸을 같이 쓰는 `mailbox.rattle`·`plug.pop`·`plug.slot_sock_rattle`·`sock_floor.pop`은 `POP_MS` 하나를 읽어 함께 바뀌고 위상은 그대로다.
- 화면 JSON은 안 바꾼다. 묶음이 プピ 연출 안에서 끝나 R1·R6 전체 틱은 그대로다(엔진 재생 483·259틱). 떨어지는 순간만 200ms 늦다.
- 스테이지 4 R2 관 `PIPE_RATTLE_MS`(50ms)는 그 판 Ⓑ 묶음과 섞지 않으려 안 바꾼다.
- 결정 3b6235be의 "50ms × 4 = 200ms"만 바뀌고 2px·공용 fx 안 씀·화면 JSON 그대로는 유효하다.
- 팀 기록: `docs/decisions/2026-12-18-shop-tree-mailbox-rattle-100ms.md`.

## 이유
- 묶음 2(#1711) 두 회차 다 R1 "왜"에 떨림·바람 낱말이 0이었고, PM이 G1·G2 결정의 다시 볼 조건대로 G1-나를 고칠 안 H4로 꺼냈다.
- 50ms 칸은 약 83ms 간격 사진에서 ±2가 한 번씩만 잡혀 "한 번 밀림"으로 읽혔다. 100ms면 어느 간격으로 찍어도 +2·−2가 다 잡힌다.

## 당시 상황과 제약
- 진마씨 스테이지 5 Ⓐ/Ⓑ/Ⓒ 답 전이라 draft로만 둔다(Ⓒ면 닫음). G1-가(우체통 옆에서 울기)는 이미 한 묶음을 돌았으니 이번 묶음의 새 변수는 이것 하나다.

## 검토했지만 택하지 않은 안
- 떨림 칸 수를 늘리기(±2 6칸): 같은 시간 늘림인데 위상 맞춘 그림 칸이 늘고 R1 칸 장부 경고선에 가까워진다.
- 스테이지 4 관 떨림도 같이 100ms: 그 판 Ⓑ 묶음에 변수가 섞인다.