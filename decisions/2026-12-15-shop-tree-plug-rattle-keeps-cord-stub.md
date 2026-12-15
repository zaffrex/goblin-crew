---
schema: 1
id: 6d6b23cf-9ba8-4a45-b67f-c1bf6ba3e252
title: 양말 트리 R1 떨림 4칸은 plug.pop 칸이 토막 줄을 같이 그려 우체통과 함께 떨고, 줄은 튀는 칸에서 빠진다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: shop-tree-mailbox-rattle
scope: [art/scenes/shop_tree.mailbox.mjs, docs/design/screens/shop_tree-mailbox-preview.mjs, public/scenes/shop_tree-objects.*]
related: [3b6235be-34d9-4211-9e5d-b22a265f2fa3]
revisit_when: R1 떨림 칸 수·폭(RATTLE_DX)이나 우체통 꽂힘/빔 모습이 바뀔 때, 또는 Mia 묶음에서 R1 원인 칸이 "줄이 끊겼다/사라졌다"로 읽힐 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1701
  - issue: zaffrex/goblin-crew#1585
  - pr: zaffrex/goblin-crew#1696
---
## 결정
- 스테이지 5 `shop_tree` R1 `plug.pop` 떨림 4칸(0~3번)은 플러그 머리와 함께 **토막(투입구 → 받침 앞면 줄)** 을 같은 ±2px로 그린다. 토막 픽셀은 꽂힘 우체통 − 빔 우체통 차이로 뽑는다(안내판 위 어두운 단·끝 white 점까지 같음). 머리는 그 위에 얹는다.
- 줄은 튀는 칸(4번)에서 빠지고 그 뒤는 머리 + 꼬리 낙하선 그대로다.
- `mailbox.rattle`은 빔 모습 그대로 둔다.
- 미리보기 검사(`shop_tree-mailbox-preview.mjs`): 떨림 칸 줄 색 픽셀 = 꽂힘 토막을 dx 옮긴 자리, 줄 px + 머리 밑 px = 토막 px.
- 시트 그림은 ±2 두 장 그대로(칸 키만 9×7 → 9×64), 새 칸 0·틱 +0.

## 이유
12/16 말풍선 끈 사진(`frames.ts --no-bubble`, 4배)에서 우체통이 빔 모습으로 바뀌는 떨림 시작 틱에 앞면 줄이 먼저 사라져, 200ms 동안 투입구에 머리만 있고 줄이 끊겨 보였다. R1 원인 그림이 떨림인데 눈이 끊김으로 먼저 갔다. #1696(떨림 1px 100ms → 2px 200ms)이 이 끊김을 두 배로 늘렸다.

## 검토했지만 택하지 않은 안
- 떠는 동안 `mailbox.rattle`을 꽂힘(토막 있는) 모습으로 두기: 토막 끝 white 점과 플러그 머리가 같은 자리(`plug.pop` 0번 머리 가운데 = 토막 끝)에서 겹쳐 머리가 두 번 그려진 것처럼 보이고, R6과 같은 빔 모습 떨림 칸을 따로 둬야 해서 버렸다.
- 그대로 두기: 끊김 200ms가 R1 ○ 판정을 흐린다.