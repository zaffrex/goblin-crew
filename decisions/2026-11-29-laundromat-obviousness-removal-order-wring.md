---
schema: 1
id: 669d8e83-c6bd-49c2-8b7e-1eba4ba5fa27
title: 빨래방 묶음 3이 '뻔함'이면 짜기 고리 글부터 뺀다(⓪ towel_heavy_again 물 낱말 → ① washer_after_soak 탈수 낱말 → ② 짜기 결과 줄), 웅덩이 그림은 안 뺀다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-clue-chain
scope: [docs/design/screens/laundromat-v2.md, content/screens/laundromat.json, content/text/ja.json]
supersedes: d902eb01-f9b5-43fd-9279-d7a380d66aae
related: [498efd4d-7252-460c-b273-eb51b0fdee0e]
revisit_when: 묶음 3 결과가 나와 분류할 때, 또는 세는 줄 바로 뒤 짜기(ズッシー × 흠뻑 수건)가 몰릴 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- C3(덕트 위 수건 쿵)이 빠지고 짜기 고리(C8')가 생겨서, 묶음 3 뺄 순서를 C8' 기준으로 새로 정한다.
- 뻔함 쪽이면 글부터: **⓪ `laundromat.towel_heavy_again`을 `やっぱりあかん。\n全然上がらへん`으로(물 낱말 뺌) → ① `laundromat.washer_after_soak`를 `あれ？\nもう空っぽや`로(탈수 낱말 뺌) → ② 짜기 결과 줄 `ちょうどいい重さだ`를 `…水が出た。`로.** 물웅덩이 그림(흠뻑 ↔ 젖음을 가르는 유일한 칸)은 빼지 않는다.
- 어려움 쪽이면 더한다: ① ズッシー × 마른 수건 줄에 "젖었으면 짤 수 있었다" 한 걸음 ② 흠뻑일 때 힌트 ②(`stomp`)가 뜨게.
- 판정 셈은 이전 그대로(정답 바로 앞 세는 줄, 3단계 이상이면 뻔함). 세는 줄 = `towel_heavy_again`, `washer_after_soak`, `towel_stomp`, `towel_reach_again`. `char.ppik.hint_stomp`는 이 화면에서 안 떠서 뺀다. H1 `nest_reach`는 다리 역할이 없어져 뺄 순서에서 뺀다(줄은 남김).
- 설계 원본은 `docs/design/screens/laundromat-v2.md` 16-5-1절.

## 이유
- 이전 순서(결정 d902eb01)는 전부 C3 줄이었다. C3이 없어지면 그 순서로는 뺄 게 없다.
- 새 고리에서 가장 최근에 진하게 한 글(두 번째 줄의 "물")부터 되돌리는 게 원인을 가르기 쉽다.
- 웅덩이는 물방울 뜻을 한 단 올리지 않으려고 둔 칸이라(Luna) 뻔함 조정 수단으로 쓰지 않는다.

## 검토했지만 택하지 않은 안
- 웅덩이를 먼저 빼기: 흠뻑과 젖음이 그림으로 안 갈려 성질이 보인다는 표 1절 3번을 어긴다.