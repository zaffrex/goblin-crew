---
schema: 1
id: 3d67e6ea-3650-455e-a7b2-a8e60474d17b
title: 빨래방은 고리 땜질(16-15-2 순서)을 멈추고, 고전 어드벤처 20편 이상의 퍼즐 이야기를 조사한 뒤 처음부터 다시 짠다 (진마씨 지시)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-v2-redesign
scope: [docs/design/screens/laundromat-v2.md, src/data/screens/laundromat*, docs/design/research-classic-puzzle-stories.md]
supersedes: 8e307752-6263-4246-bed1-a6d01b81e8af
related: [3db960c3-7c59-496b-8769-302a5cfdc75a, a60566e4-3d26-4db0-9e20-6bfeadacf802]
revisit_when: 진마씨가 "20번"을 20편이 아닌 다른 뜻으로 답하거나, 새 이야기 글 한 쪽에 "말이 안 된다"고 하거나, Mia "왜" 관문을 같은 판에서 두 번 못 넘을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 빨래방 v2를 진마씨가 클리어했지만 "왜 깼는지 모르겠다"고 했고, 세 고리 A(낀 100엔 → プピ)·B(젖은 수건 밟아 짜기)·C(젖은 수건을 문 틈에 → 열쇠) 모두, 특히 C가 안 읽혔다.
- 진마씨 지시("고전게임 최소한 20번 스토리를 이해하고 다시짜와. 직접조사하고 공부하고 학습해")대로, 고전 어드벤처 **20편 이상**의 퍼즐 사슬을 다섯 칸(목표 / 보이는 것 / 떠올림 / 결과 / 납득 한 줄)으로 조사한다. Kai 10편 + PM 10편, 서로 바꿔 검사. 문서 `docs/design/research-classic-puzzle-stories.md`.
- 그 뒤 빨래방 사슬을 목표에서 거꾸로 **처음부터** 다시 짠다. 그림·코드 전에 이야기 글 한 쪽을 진마씨께 먼저 보인다.
- 새 관문: 설계를 모르는 Mia가 깬 뒤 고리마다 "왜 됐는지"를 한 줄로 맞게 말해야 진마씨께 요청한다.
- 결정 8e307752의 "진마씨가 ⑥ 왜 모름이면 16-15-2 더할 순서를 한 단계씩 쓴다"는 이 결정으로 멈춘다. 그때까지 지금 판은 고치지 않는다.
- IP 선(결정 3db960c3)은 그대로: 공략은 읽고 요약·링크만, 원작 퍼즐·조합·화면은 옮기지 않는다.

## 이유
- 같은 종류의 "왜?" 실패가 11/28에 이어 두 번째다. 고리 하나씩 고치는 방식(C3, C7)은 두 번 해 봤고 진마씨 판에서 세 고리가 다 안 읽혔다.
- 11/28 조사는 숫자(변화·결합 수, 깊이·폭)만 세고 "왜 말이 되나"는 예/부분/아니오 한 단어였다. 빈 곳이 이야기 쪽이다.

## 당시 상황과 제약
- 팀 기록: `docs/decisions/2026-12-01-classic-20-story-study-then-rewrite.md` (L3, 진마씨). 이슈 #1181, #1093.
- "20번"은 PM이 20편으로 읽었고 진마씨께 확인을 요청했다.
- 예상 조사 12/3, 이야기 글 12/4(추측).

## 검토했지만 택하지 않은 안
- 16-15-2 순서대로 A·B·C를 하나씩 더 고치기: 빠르지만 진마씨 지시와 다르고 이미 두 번 실패한 방식이다.