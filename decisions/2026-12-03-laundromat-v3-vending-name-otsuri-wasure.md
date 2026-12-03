---
schema: 1
id: f9560bfc-7b32-4191-b076-89c006575abd
title: 빨래방 v3 자판기 이름(동전이 걸린 동안)은 9자 「おつり忘れの自販機」로 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: laundromat-v3-vending-name
scope: [content/text/ja.json]
supersedes: 5c162e74-0c7f-4cad-9756-cf6ad6cf0f8a
revisit_when: Mia·진마씨가 이 이름표를 어색하다고 하거나, "자판기가 거스름돈을 내주는 기계"로 읽어 물건을 사려 했다는 기록이 나오면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- `laundromat.name.soap_vending`(100엔이 반환구에 걸친 동안)을 「おつりのある自販機」 → 「おつり忘れの自販機」(9자)로 바꾼다. 떨어진 뒤 `soap_vending_empty` 「洗剤の自販機」는 그대로다.
- 원인 낱말 `おつり`(R5 정답지)는 그대로 남는다. 글자 수가 9자로 같아서 라벨 폭은 전과 같다.
- 결정 5c162e74의 "Kai 리뷰에서 다른 9자 이하 이름이 나오면 그걸로 바꾼다"를 실행한 것이다.

## 이유
- 「おつりのある自販機」는 "거스름돈을 내주는(잔돈 있는) 자판기"라는 기계 성질로도 읽힌다. 설계 뜻은 "누가 깜빡 두고 간 거스름돈"(이야기 글 V6·2-1 R5)이다.
- 「おつり忘れ」는 가게 안내문(「おつりの取り忘れにご注意」)에서 흔히 보는 말이라, 왜 동전이 거기 있는지와 남의 돈이 아니라 주인 없는 돈이라는 것을 한 낱말로 말한다.

## 당시 상황과 제약
- 처음 안 「おつりが残った自販機」(10자)는 든 물건 라벨이 480px를 넘어 #1233에서 9자로 줄였다. Mia v3 회차(#1243) 시작 전, 두 회차가 같은 빌드여야 해서 지금 정해야 했다.

## 검토했지만 택하지 않은 안
- 「おつりのある自販機」 그대로: 위 뜻 갈림.
- 「おつりが残る自販機」: 늘 그렇다는 습관 뜻으로 읽힌다.
- 「おつり残りの自販機」: 말이 어색하다.