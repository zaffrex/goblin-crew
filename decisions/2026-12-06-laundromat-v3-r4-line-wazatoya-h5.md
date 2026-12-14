---
schema: 1
id: 1630320c-069b-4c82-9e6e-0c64f99753fe
title: 빨래방 v3 R4 벽에 선 옷걸이는 농담으로 받되, ノビー 둘째 줄은 H5 실측(97틱)으로 `わざとや` 4자로 줄이고 ピシッ은 남긴다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: laundromat-v3-r4-lean
scope: [docs/design/screens/laundromat-v3-story.md, docs/design/screens/laundromat-v3.md, content/screens/laundromat.json, content/text/ja.json, art/ui/fx-text.mjs, tests/art/adr0761-timing.test.ts]
supersedes: 234ec76a-db17-4721-8d5b-074f1ee2510b
related: [ea3021a6-795c-44de-84cf-04c27d01ae72, a7c048fc-f1f5-4c8b-af45-19ccb484776b, b6775f73-9969-4989-9d14-ff9e3ae119ff, 701711be-2aaf-49b4-aae8-99bad427dac2]
revisit_when: Mia 보고나 진마씨 플레이에서 R4가 "그냥 우연/버그 같다"로 읽히거나 `わざとや`가 우기는 말로 안 읽힐 때, 또는 R4 덧붙임 실측이 다시 90틱을 넘을 때(그때는 ピシッ을 뺀다)
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1299
  - pr: zaffrex/goblin-crew#1298
---
## 결정
- 결정 234ec76a의 뼈대는 그대로 이어받는다: 납작 옷걸이가 열쇠를 단 채 날아가 셔터 옆 벽에 기대 서는 움직임·자리·칸(결정 ea3021a6)은 안 바꾸고, 날아가는 까닭은 물리(힘껏 챔질), 똑바로 서는 건 우연이며, 착지 순간 글자 fx `ピシッ`, 쓰러지는 소리 `カシャン`, ノビー가 우연을 허세로 우긴다.
- 바뀌는 것은 대사 하나다: `laundromat.gap_hook` = `釣れた！\nわざとや`(4 / 4자, 옛 `釣れた！\n狙い通りやで`). `gap_hook_keep`도 같은 키를 쓴다.
- `tests/art/adr0761-timing.test.ts` `KNOWN_OVER`의 `laundromat/gap_hook`(97) 잠금을 지운다. 실측 81틱(R4_steal), 74틱(R4_keep)으로 H5 90틱 안이다.
- 234ec76a의 "넘으면 R4' 꼬리 → `ピシッ` 순으로 빼고 대사는 마지막까지" 순서는 이번에 대사 글자 수를 먼저 줄이는 쪽으로 바꾼다. 다시 넘으면 그때 `ピシッ`을 뺀다.

## 당시 상황과 제약
PR #1298(ADR-0761 H5·H6 CI 검사) 실측으로 R4 덧붙임이 97틱이었다(셈 78). `ピシッ`이 대기열에 끼면 `gap.lean_glint`가 말풍선과 겹쳐 이어 시작하지 못해(결정 5b68be9e) 19틱이 더 붙는다. 같은 브랜치에서 잰 값: `狙い通りや` 89 · `わざとや` 81 · `ピシッ` 빼기 48. 빨래방 판 머지는 진마씨 플레이 답까지 멈춤이라(#1379) 이 변경은 답 뒤 L1 묶음에 들어간다.

## 이유
- `ピシッ`은 "말도 안 되게 딱 섰다"를 소리로 찍는 순간이라, 빼면 우기는 대사가 받을 우연이 화면에서 약해진다. 대사 2자를 줄이는 쪽이 웃음 손실이 작다.
- `わざとや`(일부러야)는 우연을 자기 솜씨로 우기는 뜻을 그대로 지키고 ノビー 오사카벤 `や` 끝도 맞는다.
- `狙い通りや`(89)는 한도와 1틱 차라 다음 고침에 바로 넘는다.
- R4_keep은 옛 줄로 90틱(한도 딱)이었고 새 줄로 74틱이라 여유가 생긴다.
- 원인 낱말(`갈고리 · 열쇠 고리`, 결정 701711be)과 상관없는 줄이라 Mia 정답지는 안 바뀐다.

## 검토했지만 택하지 않은 안
- `ピシッ` 빼기(48틱): 가장 짧지만 착지 순간의 "딱"이 사라진다.
- `狙い通りや`(89틱): 한도 1틱 차라 여유가 없다.
- `KNOWN_OVER` 잠금 유지: H5 한도를 넘긴 채 두는 것이라 ADR-0761과 어긋난다.