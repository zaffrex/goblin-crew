---
schema: 1
id: ffe1b4c0-42e8-4007-98d8-92edcb57e335
title: 빨래방 v3 R4' 도둑질 순간 ノビー `あっ、カギ！` 한 줄은 R4' 결과를 알리는 가장 짧은 줄이라 H5 담백한 판에 넣고 1.5초 셈 밖으로 둔다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: laundromat-v3-h5
scope: [content/screens/laundromat.json, content/text/ja.json, docs/design/screens/laundromat-v3.md]
related: [ff3c61eb-a9bb-4c5a-80ee-e8f6aac10e13, a7c048fc-f1f5-4c8b-af45-19ccb484776b, 902de2e3-7ae0-49cf-81f6-ac6ac7829951, c8f0a1d4-7fbb-45aa-ba3b-ba42467da20d, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: 이 줄에 둘째 줄·글자 fx를 붙이거나, Mia가 R4 뒤 "기다림이 길다"를 적거나, R4' "왜"를 대사로만 읽어 △가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1323
  - pr: zaffrex/goblin-crew#1332
---
## 결정
- `gap_hook` show의 `magpie.snatch` 바로 뒤 ノビー `laundromat.gap_hook_steal` = `あっ、カギ！`(6자)는 R4'의 결과를 알리는 가장 짧은 줄로 보고 ADR-0761 H5 담백한 판에 넣는다(ff3c61eb). H5 1.5초(90틱) 셈 밖이고, R4 덧붙임 78틱(a7c048fc)과 합치지 않는다.
- 조건: 줄은 하나만이다. 둘째 줄이나 글자 fx를 붙이면 그 몫은 덧붙임으로 H5 셈에 넣는다. 원인 낱말("반짝여서")은 쓰지 않는다. `gap_hook_keep`(선제 길)에는 안 넣는다.
- 팀 기록: `docs/decisions/2026-12-05-laundromat-v3-bundle5-ceo-c.md` 3번.

## 이유
- R4'는 관문에서 따로 센 고리이고(902de2e3) 지금 결과를 알리는 줄이 0개다. ff3c61eb는 고리마다 결과 줄 하나를 담백한 판에 넣는다.
- 줄은 "방금 뭔가 일어났다"까지만 말하는 외침이라 농담이 아니다. 5-1에서 채 가는 순간 무언으로 5클릭이 샌 것을 막는 정보다.

## 당시 상황과 제약
Theo 실측: R4 탭 → 대기열 빔이 504 → 612틱(+108틱). R4 덧붙임에 합치면 186틱이라 #1299로도 90틱 안에 안 들어가고, 그러면 줄을 빼야 했다(Kai 15-8 ②).

## 검토했지만 택하지 않은 안
- R4 덧붙임에 합쳐 H5로 셈: R4와 R4'는 다른 결과(열쇠가 나옴 / 까치가 채 감)이고, 합치면 클릭이 새는 곳을 고칠 대안이 없다.
- 두 줄(`持ってかれた！`까지): 대사가 그림 대신 "까치가 가져갔다"를 말해 R4' 그림 확인이 흐려진다(Theo 리스크).

## 리스크
R4 한 번에 기다리는 시간이 약 10.2초로 화면에서 가장 길다. Mia가 "길다"고 적으면 줄보다 `snatch` 칸 길이부터 본다.