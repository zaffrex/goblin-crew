---
schema: 1
id: 228e7e0d-71cb-44f7-a4db-6eaa9f5a31ad
title: 빨래방 v3 진입은 움직임 먼저·대사 뒤로 하고 E1을 빼며, 시코 뒤 ドスン은 남긴 채 ピッ을 잇는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-opening
scope: [docs/design/screens/laundromat-v3-story.md, content/screens/laundromat.json, content/text/ja.json]
supersedes: c6540627-17d1-430c-9a4e-3988a6ef2c89
related: [ff3c61eb-a9bb-4c5a-80ee-e8f6aac10e13]
revisit_when: 진입이 10초를 넘을 때, Mia가 "왜 갇혔나·왜 열쇠가 장대에 있었나"를 모른다고 적을 때, ドスン·ピッ이 스크린샷에서 겹쳐 보일 때, Mia가 리모컨을 누르려 할 때(안 B)
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - pr: zaffrex/goblin-crew#1209
  - pr: zaffrex/goblin-crew#1210
---
## 결정
결정 c6540627의 뼈대(밤 11시 문단속, ズッシー 시코가 셔터 리모컨을 밟음, 리모컨은 안 그림 0칸)는 그대로다. 바뀌는 것:
- 순서는 **움직임 먼저, 대사 뒤**: 셔터 열린 채 시작(시작 모습 `hold`, Theo #1210) → ズッシー `common.stomp` + `stomp_text`(`ドスン`, 칸 신호) → `ピッ`(`beep_text`) → 셔터 내려옴 → ノビー 놀람 → 열쇠 미끄러짐 → `gap.glint` → プピ E2 `ひいっ！\nリモコン踏んでます！` → ズッシー E3 `…足の下で、\nぺしゃんこ。`. 약 543틱(9.1초, Theo 셈).
- ノビー E1 `戸締まりは\n任しとき！`는 뺀다. "문단속 중"은 시작 카드 줄 후보 `閉店の戸締まり中！`(9자, 키는 v3 설계 문서)와 장대 끝 열쇠 그림이 말한다.
- 시코 뒤 `ドスン`은 남긴다(Luna 제안 "`ピッ`만"은 안 받음).
- "말풍선 1초 뒤 넘김, 다 넘기면 5초" 셈은 버린다. 10초를 넘으면 E3부터 줄인다.

## 당시 상황과 제약
시작 연출 중 월드 탭 한 번이면 남은 연출이 통째로 끝난다(`skipIntro`, #700). 옛 순서(E1 → 시코 → 셔터)면 E1을 넘기려고 누른 사람은 셔터 장면을 못 본다(Theo PR #1209 리뷰). PM #1181 후속 할 일 2·6.

## 이유
- 원인(밟음 → 셔터 → 열쇠가 나감)이 말풍선이 뜨기 전 약 3.3초 안에 다 지나가서, 대사를 탭으로 넘긴 사람도 원인을 본다.
- `ドスン`: 시그니처 규칙(`fx.ts` `SIGNATURES`)대로라 예외를 안 적어도 되고, 칸 신호라 0틱이며, 큰 `ドスン` 뒤 작은 `ピッ`의 낙차가 농담이 된다.

## 검토했지만 택하지 않은 안
- E1을 움직임 뒤로 옮기기: 셔터가 닫힌 뒤 「戸締まりは任しとき！」는 앞뒤가 안 맞는다.
- `ピッ`만(Luna): 시그니처 규칙 예외가 생기고, 낙차 농담이 빠진다. 겹침이 보이면 그때 다시 본다.