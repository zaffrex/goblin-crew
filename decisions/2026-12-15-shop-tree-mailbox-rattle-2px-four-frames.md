---
schema: 1
id: 3b6235be-34d9-4211-9e5d-b22a265f2fa3
title: 양말 트리 R1·R6 우체통 뱉기 전 떨림은 공용 fx가 아니라 시트 칸 RATTLE_DX ±2px 4칸(200ms)으로 하고, 새 칸 0·전체 틱 +0을 지킨다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: shop-tree-mailbox-rattle
scope: [art/scenes/shop_tree.mailbox.mjs, art/scenes/shop_tree.objects.mjs, docs/design/screens/shop_tree-mailbox-preview.mjs, docs/design/screens/shop_tree.md, content/screens/shop_tree.json]
related: [57978517-f9a2-45ed-b5f0-5a51da84d413, fec93685-470e-4def-b3d6-cef66534aabe, c1e980a8-784b-48f1-85fb-b89af9028f22]
revisit_when: 스테이지 5 말풍선 끈 사진(frames.ts --no-bubble)에서 R1·R6 빠짐 전 떨림이 여전히 안 읽히거나, Mia 묶음에서 R1·R6이 그림 쪽 이유로 △가 나올 때. 또는 엔진 show-with가 한 묶음에 물건 anim + 같은 물건 fx를 허용하게 바뀔 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1696
  - pr: zaffrex/goblin-crew#1691
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- 스테이지 5 `shop_tree` R1(`mailbox_squeak_plug`)·R6(`mailbox_squeak_sock`)에서 우체통이 플러그·양말을 뱉기 전 떨림은 `RATTLE_DX = [2, -2, 2, -2]`(50ms × 4 = 200ms)로 한다. 전에는 `[1, -1]`(100ms)였다.
- `mailbox.rattle`·`plug.pop`·`plug.slot_sock_rattle`(N10)·`sock_floor.pop`은 떨림 칸을 같은 위상으로 공유하고, `POP_MS`는 떨림 4칸 + 낙하 3칸이다.
- 같은 그림이 되풀이되므로 시트 그림은 ±2 두 장뿐이다(빌드가 같은 그림을 합친다). 새 칸 0, R1 칸 장부 그대로.
- 묶음이 바람 칸 1에 겹쳐 떠서 プピ `squeeze_chicken`(61틱) 안에 끝나므로 R1·R6 전체 틱은 그대로다(265·241틱, 엔진 재생).
- 화면 JSON(`content/screens/shop_tree.json`) show에는 `fx rattle`을 더하지 않는다.

## 이유
- 1px 100ms는 같은 우체통의 실패 T3(`fx rattle` 2px 0.4초)보다 약했고 1배 사진에서 안 보였다. R1·R6 원인 낱말이 "떨림"인데 그림 쪽 ○가 어려워 △ 두 개로 불통과가 날 수 있었다(PM, PR #1691 리뷰).
- 2px는 T3와 이 판의 앞 판 다리인 스테이지 4 R2 관 `fx rattle`과 같은 폭이라, "울려서 떨린다"가 같은 그림 말이 된다.

## 당시 상황과 제약
- PM 조건: 새 칸 없이 데이터로, 정답지 고정(스테이지 4 묶음 1 판정 뒤) 전에. 대사 땜질은 안 함(57978517).
- R1 칸 장부 47/48로 경고선 1칸 앞.

## 검토했지만 택하지 않은 안
- 묶음에 `{"fx":["rattle","mailbox"],"with":true}` 추가: `validate.ts` `show-with`(한 with 묶음에 같은 물건 두 번) 오류.
- 묶음 앞에 `fx rattle`(스테이지 4 R2 꼴): fx는 바람 칸에 뜨지만 뱉기 묶음은 プピ 연출 끝(61틱)까지 기다려 떨림과 빠짐 사이 0.3초 정지, +15틱. R6은 N10(장식 물건, ids 없음)이 fx 옮김을 안 받아 투입구에서 어긋난다.
- 묶음 뒤에 `fx rattle`: 떨림이 빠짐 뒤로 감, +30틱.
- 잦아드는 `[2, -2, 1, -1]`: 물건마다 그림 2장 늘어 R1 칸 약 53(경고선 48 넘음).