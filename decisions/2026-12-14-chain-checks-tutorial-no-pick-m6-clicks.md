---
schema: 1
id: 0acfbab2-a00f-415f-94ec-158ca895b9e4
title: ADR-1031 사슬 검사는 solution 리플레이에서 실제로 맞은 규칙만 세고, 튜토리얼은 상수 목록으로 C7과 M6 클릭 경고만 본다(집기 ≥1 없음)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: chain-checks
scope: [src/core/puzzle/check.ts, src/core/puzzle/chain.test.ts, content/screens/**]
supersedes: 4df7b10c-2152-4283-9211-57b751d1f8f3
related: [e2a52a6c-8e82-4c74-876b-41282094eaeb, 00068f13-d83a-494f-905e-bc4beada4b63, 8501c1d2-d107-43ec-a147-39f715b1923e]
revisit_when: 튜토리얼 화면이 둘 이상이 되거나, magpie_nest 퍼즐을 다시 짜기로 진마씨가 정하거나(ADR-1590 선택지 B), ADR-1590 다시 볼 조건 1·2로 B를 다시 볼 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1590
  - pr: zaffrex/goblin-crew#1591
  - pr: zaffrex/goblin-crew#1051
---
## 결정
- C1·C2·C4(b)는 `solution`을 `step`으로 리플레이해 실제로 맞은 규칙(`StepResult.ruleId`)의 `chain` 태그만 센다. C1은 맞은 규칙의 서로 다른 id 수다. (4df7b10c 그대로)
- C2 "변화가 켠 플래그"는 상태 변화(앞 true 아님 → 뒤 true)로 보고, 결합 쪽은 `when.flags` true와 재료 물건 `present.flags` true를 간선으로 본다. C4(b)는 `start.at`의 쭉이 아닌 캐릭터별 `change`·`combine` ≥1. C7은 정적 셈이고 `CHAIN_EXEMPT`·튜토리얼에도 건다. (4df7b10c 그대로)
- **바뀐 줄**: 튜토리얼(`CHAIN_TUTORIAL = ['magpie_nest']`)은 `chainErrors`에서 C7만 본다. C1 "집기 ≥1" 갈래는 지웠다(ADR-1590 1절). 집기를 처음 만나는 곳은 C10 "첫 집기 화면"으로 옮겼고, 자리는 `tests/content/first-pick-screen.test.ts`가 고정한다.
- **바뀐 줄**: 튜토리얼 M6 클릭 2~4 경고(`CLICKS_TUTORIAL`)는 `chainWarnings`에서 `CHAIN_EXEMPT` 리턴 **앞**에 돈다. 경고 글은 `M6 클릭 N: 튜토리얼 2~4 밖`. C6 깊이·폭·C4(a)는 튜토리얼에 안 건다.
- `CHAIN_EXEMPT`는 `['magpie_nest']` 하나로 굳는다. 테스트가 `toEqual(['magpie_nest'])`로 고정한다. 새 화면은 못 넣는다.

## 이유
- ADR-1590(L2, PR #1591 머지 2026-12-14, PM·Luna·Theo ✅)이 ADR-1031 2절 C1 튜토리얼 줄을 지우고 C10을 새로 뒀다. `magpie_nest`는 `CHAIN_EXEMPT`에 있어서 튜토리얼 C1 갈래는 한 번도 안 돌던 죽은 코드였다.
- M6 클릭 경고는 원래 경고 칸인데 예외 리턴에 막혀 안 돌았다. 살려도 `magpie_nest`는 4클릭이라 경고 0이다.
- 진마씨가 통과시킨 판이라 `magpie_nest` 퍼즐은 안 바꾼다(#1574 규칙). 그래서 예외 목록은 비어 가지 않고 하나로 굳는다.

## 검토했지만 택하지 않은 안
- 튜토리얼 갈래와 `CHAIN_TUTORIAL` 상수를 같이 지우기: M6 클릭 경고가 튜토리얼을 알아야 해서 상수는 남겼다(ADR-1590 3절).
- 튜토리얼에 집기 고리 더하기(ADR-1590 B): 끝낸 판을 바꿔 진마씨 여쭘이 필요하고, 화면 2 묶음 1 원인(T3 그림 오독)과 고치는 곳이 다르다.

## 당시 상황과 제약
코어 PR이라 다른 역할 2명 리뷰. `check.ts`는 `hintSpent` 때문에 번들에 들어가지만, 이 변경 전후 `vite build` JS가 268,695B·sha256 같음(리포트 함수가 트리셰이킹으로 빠짐).