---
schema: 1
id: a7c048fc-f1f5-4c8b-af45-19ccb484776b
title: 빨래방 v3 R6 둘째 줄은 6자 `現金なやつや`로 줄이고, 까치 소리는 화면 1의 chirp_text(カチカチ)를 T7·R6에만 쓴다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-h5
scope: [docs/design/screens/laundromat-v3-story.md, content/screens/laundromat.json, content/text/ja.json]
related: [ff3c61eb-a9bb-4c5a-80ee-e8f6aac10e13, 584e8abb-7501-4de4-b714-ffd0ea9ed554, b936a462-846c-4a21-a2e2-2cd433cb403f]
revisit_when: JSON PR replay에서 R4·R6이 90틱을 넘을 때, Mia·진마씨가 `現金なやつや`를 어색하다거나 못 알아본다고 할 때, R6 "왜" 칸이 반짝이 원인을 못 적을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - pr: zaffrex/goblin-crew#1209
  - pr: zaffrex/goblin-crew#1215
---
## 결정
- R6 ノビー 줄: `よっしゃ、交換成立！\n現金なやつや`(10 / 6자). 덧붙인 6자 +48틱 + 까치 `カチカチ` 30틱 = 78틱(1.30초). Theo 고를 거리 ①(둘째 줄 6자 이하)이다.
- R4: 덧붙인 `狙い通りやで` +48틱 + `ピシッ` 30틱 = 78틱. R4' 꼬리(바구니에 돌아간 까치)에는 글자 fx를 처음부터 안 넣는다.
- 까치 소리 글자는 새 단어 `カチカチッ`·`カチッ` 대신 화면 1의 `chirp_text`(`カチカチ`)를 다시 쓴다. 쓰는 곳은 T7(열쇠 문 채 등 돌림)과 R6(100엔 뽐냄) 둘뿐이고, T5(고무 닭 다시)는 "이제 안 놀라 준다"를 소리 없음으로 보인다.
- v3 새 글자 fx 단어는 `ピッ`·`ピシッ`·`カシャン` 셋(Theo PR #1215).

## 이유
- `現金な(やつ)`는 "잇속 밝히는 녀석"이라는 흔한 관용구인데, 까치가 실제로 현금(100엔)을 받고 열쇠를 놓았으니 거래 확인 + 츳코미가 한 줄에 된다. 반짝이 원인은 그림 몫이라(결정 b936a462) 대사에서 빠져도 "왜" 관문 셈은 안 바뀐다.
- 까치 `カチカチ`는 "까치도 만족 = 거래" 박자라 R6에 남기고 싶다(PM 선호 ①과 같음).
- 화면 1에서 열쇠를 가져간 그 새라 같은 목소리가 맞고, 새 단어가 하나 준다(Luna 제안).

## 검토했지만 택하지 않은 안
- ② V8 `カチカチ` 빼기: 거래 박자가 대사 한쪽에만 남는다.
- ③ 둘째 줄 빼기: 72 → 30틱으로 가장 짧지만 ノビー 츳코미가 사라져 R6이 "결과 알림"만 된다.
- 옛 줄 `光るもんに弱いなあ`(9자): 102틱으로 H5를 넘는다.