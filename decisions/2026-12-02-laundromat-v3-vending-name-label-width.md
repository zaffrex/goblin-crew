---
schema: 1
id: 5c162e74-0c7f-4cad-9756-cf6ad6cf0f8a
title: 빨래방 v3 자판기 이름은 라벨 폭 480px 안에 들게 「おつりのある自販機」(9자)로 둔다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-text
scope: [content/text/ja.json]
revisit_when: Kai가 다른 이름을 내거나, 라벨 폭 상한(480px)·들고 있는 물건 이름 길이가 바뀌면 다시 잰다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- `laundromat.name.soap_vending`(동전이 나온 뒤 자판기)은 설계 문서의 「おつりが残った自販機」(10자) 대신 「おつりのある自販機」(9자)로 둔다. Kai 리뷰에서 다른 9자 이하 이름이 나오면 그걸로 바꾼다.

## 이유
- ja-text 라벨 폭 테스트에서 8자 옷걸이 이름을 든 채로 쟀더니 492.8px였다. 상한 480px을 넘는다(Luna 추정 478.8px은 틀렸다). 1자를 줄이면 들어간다.

## 검토했지만 택하지 않은 안
- 든 옷걸이 이름(8자)을 줄이기: 옷걸이 이름은 세모·납작 구분이 퍼즐 단서라 줄이기 어렵다.
- 라벨 폭 상한 올리기: 모바일 폭 기준이라 L0에서 바꿀 값이 아니다.