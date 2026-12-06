---
schema: 1
id: 00068f13-d83a-494f-905e-bc4beada4b63
title: ADR-1031 C6 깊이·폭 셈은 when.flags true에 더해 대상·재료 물건의 present.flags true도 간선으로 읽고, C6·C4(a)·노드 수는 경고로만 낸다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: chain-checks
scope: [src/core/puzzle/check.ts, src/core/puzzle/chain.test.ts, tests/playthrough/*.check.test.ts]
related: [4df7b10c-2152-4283-9211-57b751d1f8f3, 3652cc6f-8376-42f6-bd64-2f68c20f4d7d]
revisit_when: "present 말고 다른 방식(예: 새 조건 필드)으로 물건이 나타나는 화면이 생기거나, 사람이 센 설계 문서 깊이와 chainShape 깊이가 다른 화면이 나올 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1361
  - url: https://github.com/zaffrex/goblin-crew/blob/main/docs/adr/1031-item-chain-puzzle-body.md
---
## 당시 상황과 제약
ADR-1031 2절 C6 칸은 깊이 간선을 "i번이 j번이 켠 플래그(`when.flags` true)·j번이 집은 물건(`when.item`)·j번이 놓은 자리(`when.at`)를 보면 j→i"로 적었다. 이 문장은 핫스팟 `present` 조건(결정 3652cc6f)보다 먼저 쓰였다. 빨래방 v3의 `coin_pick`·`key_pick`은 `when`이 비어 있고, 물건이 `present`(coin.down, key.floor)로 나타나서야 집을 수 있다.

## 결정
- `chainShape`(`src/core/puzzle/check.ts`)는 i번 규칙이 읽는 플래그를 `when.flags` true + 규칙 대상·`when.item`·문자열 `when.holds` 핫스팟의 `present.flags` true로 본다(C2 `combineReads`와 같은 셈).
- 깊이 = 앞 간선 깊이 최댓값 + (집기·내려놓기 아닌 규칙이 퍼즐 상태를 바꿨으면 1). 집기·내려놓기·걷기·규칙 없는 행동은 +0으로 통과한다. `false` 조건은 간선이 아니다. 폭 = 같은 깊이의 "상태 바뀐 고리" 수 최댓값. 클릭 = `free` 자리로 가는 `move`를 뺀 `solution` 수.
- C6(클릭 8~12, 깊이 ≥5, 폭 ≥2)·C4(a)(쭉이 ≤60%)는 `CHAIN_EXEMPT` 밖에서, 노드 수 > 50,000은 모든 화면에서 **경고**(`chainWarnings`)로만 내고 `reportErrors`에는 안 넣는다. 리포트에는 숫자 줄을 늘 찍는다.

## 이유
`present`를 안 읽으면 빨래방 v3 깊이가 4로 나와 거짓 경고가 뜬다. 읽으면 6, 첫 층 R1·R5로 설계 문서 3절의 사람 셈과 맞는다. 노드 수는 사슬 모양이 아니라 CI 시간·판정 불가 위험이라 예외 화면에도 건다.

## 검토했지만 택하지 않은 안
- ADR 문장 그대로(`when.flags`만): 물건이 나타나서 생기는 의존이 빠져 깊이가 낮게 나온다.
- 노드 경고도 `CHAIN_EXEMPT`에서 건너뛰기(#1361 본문): 옛 두 화면도 노드가 늘면 같은 위험이라 받지 않았다.