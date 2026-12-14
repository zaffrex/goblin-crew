---
schema: 1
id: 4e07988f-2082-4f3b-a6fd-fad28861eadf
title: 새 스테이지(4~)는 order.json 끝에 번호 순으로만 붙이고, 그 줄은 진마씨께 요청하는 실행에서 넣는다(그 전엔 ?screen=)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: screen-order
scope: [content/screens/order.json, tests/content/frozen-saves.test.ts]
related: [86c61b41-eb09-4418-b904-dd387d5be454, 41ca0bcc-af1e-4a01-a57a-ac0f36893d83, e98f6115-5bdf-4479-9d2e-28de6784c4f2]
revisit_when: 진마씨가 새 판도 화면 JSON 머지 즉시 기본 링크에 올리라고 하실 때, 진마씨가 새 판을 빨래방보다 약하다·"끝났는데 또?"라고 하실 때, 판이 6개를 넘을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1637
  - issue: zaffrex/goblin-crew#1635
  - pr: zaffrex/goblin-crew#1616
---
## 결정
**정식 = `docs/adr/1635-new-stages-append-after-laundromat.md` 결정 1~5. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.
- **자리**: 새 판은 `content/screens/order.json` **끝**(빨래방 뒤)에 붙인다. 중간에 끼우지 않는다. 스테이지 번호 순으로만 넣는다(5가 먼저 준비돼도 4를 기다린다). 중간 삽입은 `tests/content/frozen-saves.test.ts`가 막고, 번호 순은 지금은 PM 절차로만 지킨다(스테이지 4 `order.json` PR에서 Ben이 순서 = 번호 순 검사를 더함).
- **넣는 시점**: "거의 완성된 판" 기준(그림 + Mia 통과 + 체크리스트 + 대사 감수)을 채운 판을, PM이 진마씨 요청 글을 올리는 그 실행에서 한 줄 PR로 넣는다. 그 전엔 `?screen=<id>`로만 연다. 화면 JSON·그림·글 PR은 기다리지 않고 머지한다.
- **Mia 회차**: 새 판은 `?playtest=1&order=<설계 문서 '앞 판 다리' 표의 판>,<새 판>`, 새 판 JSON이 배포된 빌드에서만, 시작 전 `__gcFlow`로 순서 길이 확인.
- **지도**: 스테이지 4 `order.json` PR 전에 카드 4장 자리 + `<id>.map.name`이 머지돼 있어야 한다. 12/22까지 0칸 안이 없으면 대비책 (ㄱ): `mapReady`가 앞 3장만 그림(Theo, 결정 3db76b3e 좁힘 L1).
- 기본 링크 기록(86c61b41)은 **새 판의 순서 줄만** 좁힌다(대체 아님). 엔진·UI·고친 판은 지금처럼 머지 즉시 기본 링크. M2 순서(41ca0bcc)의 세 판 순서는 그대로이고, "빨래방이 마지막 판"은 스테이지 4가 들어가는 날부터 안 맞는다. 스테이지 6은 연말엔 안 넣는다.

## 이유
스테이지 번호·얼린 세이브(`m2-mid-2`)·퍼즐 순서(4·5의 쿵 다리 = 빨래방 R2 `hanger_shake`) 셋이 끝에 붙이기를 가리킨다. 요청 때 넣기는 기본 링크로 하시는 진마씨 플레이에 그림 없는 판이 끼는 걸 막는 가장 싼 길이다(거의 완성된 판만 결정과 기본 링크 결정이 겹치는 한 줄). PR #1637, Theo·Kai 승인.

## 검토했지만 택하지 않은 안
- 빨래방 앞에 끼움: 번호·세이브·쿵 다리 셋 다 어긋남
- 장 나누기(「第1章 おわり」): 글·코드가 늘고 "새 장 = 새 규칙"으로 읽혀 앞 판 다리를 약하게 함
- 화면 JSON 머지 날 넣기: 회색 판이 진마씨 기본 링크에 끼고 빨래방 「おしまい」가 사라짐
- 지도 버튼이 빠지게 두기: 진마씨가 #792에서 달라고 하신 버튼이 사라짐