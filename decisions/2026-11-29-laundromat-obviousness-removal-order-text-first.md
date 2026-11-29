---
schema: 1
id: a203b002-5d29-4c62-afb5-be26ab4b8d12
title: 빨래방 묶음 2가 '뻔함'으로 나오면 단서는 글부터 빼고(C3 A 첫 줄 → 힌트 ② → 출렁), 뻔함은 세는 줄 4개 바로 뒤 정답 단계 수로 판정한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-clue-chain
scope: [docs/design/screens/laundromat-v2.md, content/screens/laundromat.json, content/text/ja.json]
related: [1c2a84b9-2def-4a3b-aa8d-9b7d3d1a8f0d, 498efd4d-7252-460c-b273-eb51b0fdee0e]
revisit_when: 묶음 2 결과가 나와 분류할 때, 또는 C3 다리 줄(✓) 바로 뒤 정답이 몰릴 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1112
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- `laundromat` v2 C3(덕트 위 수건)의 ノビー 첫 실패 줄 `laundromat.towel_reach`(`誰か落としてくれへん？`)은 뻔함 가드에서 **⚠ 반**으로 본다. ② 자판기 쿵(동전이 떨어짐) 바로 뒤라 "누구"가 ズッシー 하나로 읽힌다. ②를 건너뛰고 오면 ✓. "⚠는 두 번째 실패 뒤에만"의 유일한 예외이고, 묶음 2에서 한 번 그대로 가 본다.
- 묶음 2가 뻔함 쪽으로 나오면 **글부터** 뺀다: ① `towel_reach`를 "높다"까지(`あかん！\n天井までは無理や`)로 되돌림 → ② `towel.hintAbility: stomp`(힌트 ②) 뺌 → ③ C(ズッシー × 까치 출렁)·D(까치 떠날 때 수건 출렁).
- 판정: 단계마다 정답 행동 바로 앞에 본 줄을 센다. 세는 줄 = `laundromat.towel_reach`, `laundromat.towel_reach_again`, `char.ppik.hint_stomp`, `laundromat.towel_stomp`. 이 줄 바로 뒤 정답인 단계가 **3단계 이상**이면 ③과 상관없이 뻔함 쪽이다. 다리 줄(`gap_poke_again`·`gap_towel_slip_again`·`washer_stretch`·`washer_poke_full`)은 ✓라 셈에 안 넣고 따로 적는다.
- 설계 원본은 `docs/design/screens/laundromat-v2.md` 15절·15-3절.

## 이유
- D(출렁)는 글 0줄이고 행동을 말하지 않는 "화면에서 보고 알아채는" 단서라 뻔함의 원인일 가능성이 가장 낮다(PM 리뷰 #1112).
- 공원 분수가 "뻔함"을 받은 모양이 "첫 실패가 정답 쪽을 가리킴"이었고 `towel_reach`가 같은 모양이다.
- 이번 PR이 C1·C3·C5에 두 번째 줄을 같이 진하게 해서, 한 줄씩은 순해도 이어 보면 길 전체를 말할 수 있다. ③ 하나만 보는 기준으로는 못 잡는다.

## 검토했지만 택하지 않은 안
- D(출렁)부터 빼기(PR 초안): 글 단서를 남기고 화면 단서를 먼저 지우는 셈이라 진마씨 기준("화면에서 알아챔")과 거꾸로다.
- 다리 줄까지 3단계 셈에 넣기: ✓ 줄까지 세면 묶음 2에서 거의 모든 단계가 걸려 판정이 무의미해진다. 따로 적어 두고 몰리면 ⚠로 올린다.