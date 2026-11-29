---
schema: 1
id: d902eb01-f9b5-43fd-9279-d7a380d66aae
title: 빨래방 묶음 3이 '뻔함'으로 나오면 단서는 글부터 빼되 맨 앞에 H1 빈 둥지 줄의 수건 낱말을 빼고(⓪ → C3 A 첫 줄 → 힌트 ② → 출렁), 판정 셈은 그대로 한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-clue-chain
scope: [docs/design/screens/laundromat-v2.md, content/screens/laundromat.json, content/text/ja.json]
supersedes: a203b002-5d29-4c62-afb5-be26ab4b8d12
related: [1c2a84b9-2def-4a3b-aa8d-9b7d3d1a8f0d, 498efd4d-7252-460c-b273-eb51b0fdee0e]
revisit_when: 묶음 3 결과가 나와 분류할 때, 또는 `nest_reach` 바로 뒤 수건 쪽 정답(ズッシー × 수건)이 몰릴 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 묶음 2 = 어려움 뒤 p1(#1093 PM 분류)에서 C3 입구에 H1 빈 둥지 반응을 더했다. ノビー × 빈 둥지 `laundromat.nest_reach` = `あかん、届かへん。\n…布団、タオルやったんか`. 뻔함 가드는 ✓(물건이 수건이라는 것만, 누가 × 무엇은 말 안 함)이고 다리 줄(참고)로 적는다.
- 묶음 3이 뻔함 쪽으로 나오면 **글부터** 빼는 순서를 이렇게 바꾼다: **⓪ `nest_reach` 첫 줄을 `あかん、届かへん。\n巣、もう空っぽや`로(수건 낱말 뺌)** → ① `towel_reach`를 "높다"까지(`あかん！\n天井までは無理や`)로 → ② `towel.hintAbility: stomp`(힌트 ②) 뺌 → ③ C(ズッシー × 까치 출렁)·D(까치 떠날 때 수건 출렁).
- 든 채 × 틀린 대상 줄 `laundromat.hands_full`(ⓕ)은 "왜 안 되나" 줄이라 빼는 순서에 넣지 않는다.
- 판정은 이전 그대로다: 단계마다 정답 행동 바로 앞에 본 줄을 센다. 세는 줄 = `laundromat.towel_reach`, `laundromat.towel_reach_again`, `char.ppik.hint_stomp`, `laundromat.towel_stomp`. 이 줄 바로 뒤 정답인 단계가 3단계 이상이면 뻔함 쪽이다. 다리 줄(`gap_poke_again`·`gap_towel_slip_again`·`washer_stretch`·`washer_poke_full`·`nest_reach`)은 셈에 안 넣고 따로 적는다.
- 설계 원본은 `docs/design/screens/laundromat-v2.md` 15-4절.

## 이유
- H1은 묶음 2 뒤에 새로 더한 다리다. 뻔함이 나오면 가장 최근에 진하게 한 글부터 되돌리는 게 원인을 가르기 쉽다.
- 이전 순서의 근거(D 출렁은 글 0줄이라 마지막)는 그대로 맞다.

## 당시 상황과 제약
묶음 2(2-1 적당 / 2-2 어려움 / 2-3 어려움)도 C3에서 막혔다. 2-1 #7·2-2 #22가 까치 간 뒤 빈 둥지를 눌렀는데 걷기만 했다.

## 검토했지만 택하지 않은 안
- H1을 세는 줄(⚠)로 넣기: 누가·무엇을 말하지 않아서 ✓다. 세는 줄로 넣으면 C3 판정이 둥지 클릭 하나로 기운다.