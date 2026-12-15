---
schema: 1
id: 212d2603-8fab-4820-b373-ca56d6587cdf
title: 양말 트리 뒤집힘 칸(N3·T1/T4)은 원뿔·양말만 축으로 뒤집고 화분·받침대는 안 뒤집으며, 회전 칸에는 감긴 줄을 그리지 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: shop-tree-spin-art
scope: [art/scenes/shop_tree*, docs/design/screens/shop_tree-tree-preview.mjs, content/screens/shop_tree.json]
related: [493b31bd-59b0-4cc0-b598-e470f87ff7be, 7475f7ce-dc91-4088-9aac-256dca05cdf7, eadfaf00-9646-41a1-b64c-e4fd81ef79fe]
revisit_when: 받침대 무늬가 방향 없는 모양으로 바뀌거나, 종이 시험·Mia에서 회전이 "흔들림"으로만 읽혀 받침대도 같이 돌려 보여야 할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1647
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- 스테이지 5 `shop_tree` 트리의 뒤집힌 모습(회전 N3, 받침대째 끌려 도는 T1·T4)은 **원뿔·장식·양말 층만** 트리 축(x 196 픽셀 가운데, x' = 392 − x)으로 뒤집는다. **줄기·화분·받침대는 안 뒤집는다.** 칸을 통째로 flipAx하지 않는다.
- 회전 칸 N1~N3과 회전 뒤 모습에는 감긴 전구 줄을 그리지 않는다. 쿵 끝 66틱에 줄이 N4 → N5로 바뀌는 틱이 회전 시작이라 줄은 이미 풀린 상태다(설계 2-4·3-3).
- 원본 `art/scenes/shop_tree.tree.mjs`, 검사 `docs/design/screens/shop_tree-tree-preview.mjs`(N3 위쪽 = N1 거울, y ≥ 197 줄은 N1과 같음)가 막는다. 물건 시트 PR은 이 칸을 그대로 굽는다.

## 이유
- 받침대 옆면 ▷와 윗판 뒤 ◁는 "민다"가 아니라 "돈다"로 읽히게 하려고 #1640에서 넣은 단서다(Sam 이름 맞히기, Kai 판정). 칸을 통째로 뒤집으면 ▷가 ◁로 바뀌어, 돌 때마다 방향 무늬가 깜빡이고 단서가 거짓말이 된다.
- 원뿔은 좌우 대칭이 아니라(왼쪽 빛·오른쪽 그늘, 장식 자리, 양말 높이) 뒤집기만으로 회전처럼 보인다. 손그림 0칸이라 설계 6-1 칸 셈("뒤집기는 flipAx라 손은 2칸")도 그대로다.

## 검토했지만 택하지 않은 안
- 칸 전체 flipAx: 가장 단순하지만 위 이유로 받침대 화살표 방향이 뒤집힌다.
- 받침대 ▷를 칸마다 3px씩 옮겨 도는 것처럼: 재생 순서가 N1 → N2 → N3 → N2라 N2를 두 번 쓰면 무늬가 앞뒤로 오가 떨림으로 보인다. 그래서 받침대는 멈춰 두고 속도 선(효과, 외곽선 없음)으로 돈다는 느낌을 준다.