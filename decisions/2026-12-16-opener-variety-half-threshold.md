---
schema: 1
id: fc2d49fd-c626-4059-b66b-ddb68813e1a2
title: 첫머리 쏠림 규칙은 화면·화자별로 같은 첫머리가 그 화자 줄의 절반을 넘으면 실패로 검사하고, プピ 분모에서 `プピッ` 첫머리 줄은 뺀다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-16
owner: "@zaffrex"
topic: ja-text-opener-variety
scope: [tests/content/opener-variety.test.ts, content/text/ja.json, content/screens/*.json, docs/design/ja-text.md]
related: [190e5686-206d-48e7-a463-5bd9af646461, 668b7fab-a159-4a42-b582-9e1b780a1e4c, 8501c1d2-d107-43ec-a147-39f715b1923e]
revisit_when: Kai가 선을 더 조이거나 풀자고 하거나, 줄 수가 적은 화자(4줄 안팎)가 우연히 걸리는 화면이 생기거나, 새 첫머리 규칙이 ja-text 3절에 더해질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1729
  - pr: zaffrex/goblin-crew#1728
---
## 결정
- `tests/content/opener-variety.test.ts`가 `ja-text.md` 3절 두 규칙(결정 190e5686 ズッシー `…踏んだら、`, 668b7fab プピ `ひゃっ`)을 검사한다.
- 화면마다 화자별로 말하는 줄(서로 다른 글 키)을 모으고, 그 첫머리로 시작하는 줄이 **절반을 넘으면** 실패한다. 화자는 `say[0]`, `self`면 규칙 `char`, 그것도 없으면 화자 변형 키(`<키>.<캐릭터>`)로 정한다.
- プピ 분모에서 `プピッ`로 시작하는 줄은 뺀다(능력 소리 자체라 감탄사를 고를 자리가 아님).
- 아직 고치기 전인 화면/화자는 `PENDING`에 적고, "아직 몰림" 검사로 고친 PR이 그 줄을 지우게 한다. 지금은 `rooftop_scarf` 둘(#1728, Mia 묶음 1 판정 뒤).

## 이유
규칙을 만든 사례(스테이지 5 고치기 전 7/11, 7/8)는 잡고, 끝난 판(가장 가까운 것 스테이지 5 プピ 3/7, 빨래방 プピ 5/12)은 다 통과하는 선이 "절반 넘음"이다. 규칙만 있고 검사가 없어 새 판에서 다시 몰릴 수 있었다(#1722 리뷰).

## 검토했지만 택하지 않은 안
- 줄 수 상한(예: 3줄 이하): 화자 줄 수가 화면마다 7~20으로 달라 비율이 맞다.
- `プピッ` 줄을 분모에 넣기: 스테이지 4가 5/11로 통과해 규칙을 만든 쏠림을 못 잡는다.
- 스테이지 4를 지금 고치기: Mia 묶음 1 비교 표본이라 결정 190e5686대로 판정 뒤.