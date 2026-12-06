---
schema: 1
id: ff3c61eb-a9bb-4c5a-80ee-e8f6aac10e13
title: ADR-0761 H5 "담백한 판"은 결과를 알리는 가장 짧은 성공 줄을 포함하고, 덧붙인 농담 줄·글자 fx는 1.5초 안에 센다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-story
scope: [docs/design/screens/laundromat-v3-story.md, content/screens/laundromat.json, content/text/ja.json]
related: [b936a462-846c-4a21-a2e2-2cd433cb403f, 234ec76a-db17-4721-8d5b-074f1ee2510b, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: JSON PR replay 실측이 같은 고리에서 1.5초를 두 번 넘거나, Mia 관문에서 결과 줄이 원인을 대신 말해 △가 나올 때(ADR-0761 검사 편입을 다시 봄)
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1211
  - pr: zaffrex/goblin-crew#1209
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- ADR-0761 H5(중간 성공 엉뚱함은 담백한 판보다 1.5초 안)의 **담백한 판**에는 결과를 알리는 가장 짧은 성공 줄 하나를 넣는다. 빨래방 v3 기준: R4 「釣れた!」, R6 10자 줄.
- 그 위에 덧붙인 농담 줄(예: 「狙い通りやで」)과 글자 fx(`ピシッ`·`カチカチッ` 등, 각 30틱)는 1.5초(90틱) 안에 센다.
- 지금 셈으로 R4(108틱)·R6(102틱)은 넘는다. R4는 `カチカチッ`을 처음부터 빼고, R6은 Kai가 Theo 고를 거리 ①~③ 중 고른다(PM 선호 ① 둘째 줄 6자 이하).
- 실측은 ADR-0761대로 JSON PR replay가 진짜다.

## 이유
v3는 고리마다 결과 줄이 Mia "왜" 관문의 보이는 길이라, 농담이 없어도 그 줄은 있다. 대신 ADR-0761 "결정" 절의 `latch_open` 예처럼 덧붙인 웃음(허세 대사·fx)은 늘어난 길이로 센다. Theo가 #1209 리뷰에서 기준을 PM 판단으로 넘겼다.

## 검토했지만 택하지 않은 안
- 대사 없는 판을 기준: 결과 줄까지 늘어난 길이로 세면 R4·R6 모두 농담 줄을 거의 못 붙인다. 결과 줄은 관문에 필요한 정보라 농담으로 보지 않는다.
- 줄 길이 상관없이 성공 줄 하나 통째 포함: 농담을 결과 줄 안에 늘려 넣으면 H5가 무력해진다.

## 당시 상황과 제약
팀 기록은 `docs/decisions/2026-12-02-laundromat-v3-story-ceo-verdict.md` 덧붙임 3번(PR #1211)이 우선이다.