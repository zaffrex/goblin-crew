---
schema: 1
id: 389b29a5-387a-45f2-8a6c-a2fe0f813cf9
title: 같은 반응 규칙 짝(rule-mirrors)은 거울 쪽 조건만 더 좁혀도 되게 하고(narrowerWhen), 동사·do·show는 글자 그대로 같게 지킨다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: rule-mirrors
scope: [tests/content/rule-mirrors.test.ts]
related: [a1bb218d-a9ca-4e06-b620-51d1b6bbcdd8]
revisit_when: 거울 짝이 조건을 원본과 다르게(좁히기가 아닌 다른 조건으로) 둬야 하는 경우가 생기거나, show 일부만 같아야 하는 짝이 생길 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1256
  - pr: zaffrex/goblin-crew#1254
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- "대상만 다르고 반응은 같은" 규칙 짝은 `tests/content/rule-mirrors.test.ts` `MIRRORS` 한 곳에 모은다. 짝마다 새 테스트 파일을 만들지 않는다.
- 짝에 넷째 칸 `narrowerWhen: true`를 달 수 있다. 달면 거울의 `when`은 원본 `when`을 다 담아야 하고(`toMatchObject`), 조건을 더 붙여도 된다. `verb`·`do`·`show`는 그대로 글자까지 같아야 한다. 안 달면 전처럼 `when`까지 같다.
- 첫 적용: 빨래방 K1 `hanger_shake_dryer`(조건에 `magpie.awake: true` 더함) ↔ `hanger_shake`. 결정 a1bb218d "연출·대사는 `hanger_shake`와 같다"를 테스트가 지킨다.

## 이유
- K1 show는 #1254에서 손으로 맞췄다. `hanger_shake`에만 칸(예: #1253 `duct_shake`)을 더하면 K1이 몰래 갈라진다(Kai #1254 재리뷰, PM #1254 코멘트).
- 이미 같은 뜻의 검사(#838)가 있어 거기 넣는 게 한 곳에서 짝을 보기 쉽다.
- K1은 조건이 원본보다 좁아서 기존의 "`when`까지 같음"으로는 못 넣는다. 원본 조건을 다 담게 하면 `hanger.down: false` 같은 조건이 빠지는 것도 잡는다.

## 검토했지만 택하지 않은 안
- `laundromat-timing` 등 화면 테스트에 show 비교만 따로 넣기: 짝 목록이 두 곳으로 갈라진다.
- `when`을 아예 비교에서 빼기: 원본 조건이 빠지는 실수를 못 잡는다.