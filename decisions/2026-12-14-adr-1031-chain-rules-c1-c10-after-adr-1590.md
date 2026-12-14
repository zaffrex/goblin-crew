---
schema: 1
id: c9433632-99ac-4877-9191-b23a26c20e19
title: ADR-1031 물건 사슬 정의와 숫자 원칙(C1~C9, 튜토리얼 C1 삭제는 ADR-1590)과 C10 첫 집기 화면을 화면 설계·데이터·검사 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: adr-1031-item-chain
scope: [docs/design/screens/**, content/screens/**, src/core/puzzle/check.ts, docs/design/ability-property-table.md, tests/content/first-pick-screen.test.ts]
supersedes: e2a52a6c-8e82-4c74-876b-41282094eaeb
related: [042fb914-74fd-4b79-8f2d-40dc15f5ddcc, 8501c1d2-d107-43ec-a147-39f715b1923e, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: ADR-1031 1·2절이나 ADR-1590이 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1590
  - pr: zaffrex/goblin-crew#1591
  - pr: zaffrex/goblin-crew#1037
  - issue: zaffrex/goblin-crew#1290
---
## 결정
**정식 = `docs/adr/1031-item-chain-puzzle-body.md` 1·2절과 `docs/adr/1590-first-pick-screen-clue.md` 1·2절. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다. 일반 화면 = 튜토리얼(`magpie_nest`)이 아닌 화면.

- **고리 종류(1031 1절)**: 집기(`pick`)·내려놓기(`put`)는 운반이라 깊이에 안 센다. 변화 `chain: "change"`, 결합 `"combine"`, 쓰기·내주기 `"use"`. 태그는 사람이 달고 검사는 모양만 본다. 손에서 물건 둘 합치기 없음. 묵직이·삑삑이는 든 물건에 능력을 못 쓴다.
- **C1** 일반 화면 `solution`에 결합 + 쓰기 ≥3 (CI 실패). 튜토리얼 "집기 ≥1"은 **ADR-1590이 지웠다**. 튜토리얼은 C7과 M6 클릭 2~4(경고)만 본다.
- **C2** 변화 ≥1, 결합 ≥1, 변화된 물건이 결합 재료(순서까지) (CI 실패) / **C3** 고리마다 결과가 화면에 보이고 성질 표에 한 문장 (설계 리뷰)
- **C4** (a) 정답 길 쭉이 ≤60% (경고) (b) 묵직이·삑삑이 변화·결합 각 ≥1 (CI 실패) (c) 특기 변화는 공통 표, 화면만의 버릇 고리 ≤1 (사람)
- **C5** 처음 보인 변화 규칙을 정답 길에서 ≥2번 (경고) / **C6** 일반 화면 8~12클릭, 깊이 ≥5, 폭 ≥2. 튜토리얼 2~4 (경고) / **C7** 다룰 물건 5~6개(사람), 쭉이가 들 물건 ≤4 (CI 실패) / **C8** 오답 조합 3개 첫 시도 표 (사람) / **C9** 타이밍 고리 ≤1 (사람)
- **C10 첫 집기 화면(ADR-1590 2절)**: `order.json` 순서로 `solution` 리플레이에서 `pick`이 처음 맞는 화면·행동. (a) 첫 집기 전에 말풍선 끈 사진에서 ① 닿음 ② 물건 칸이 대답함(`rattle`만은 안 셈) ③ ノビー 몸은 그대로인 자리 ≥1. 자리는 정답 길 위이거나 설계 문서 첫 시도 표의 시도다. 첫 시도 표 자리만으로 셀 때는 Mia 기록에서 첫 집기 전에 그 시도가 나온 회차 수를 같이 적는다 (Luna 사진·설계 리뷰) (b) 대사·라벨만은 안 셈 (c) 첫 집기 자리 `park_fountain` i 3 `crumbs_pick`을 테스트가 고정, 바뀌면 그 PR이 새 자리 설계 문서에 C10 표를 쓰고 고정값을 고친다 (CI 실패).
- `CHAIN_EXEMPT`는 `['magpie_nest']` 하나로 굳는다(ADR-1590 1절).

## 이유
- e2a52a6c의 다시 볼 조건("ADR-1031 1·2절이 개정되면 같은 PR에서 이 기록도 고친다")대로, ADR-1590(PR #1591 머지 2026-12-14)이 2절 C1 튜토리얼 줄과 예외 목록 줄을 바꿨고 C10을 더했다. 코어 PR(`check.ts`)에서 같이 고친다.
- 나머지 C1~C9 숫자는 e2a52a6c와 같다.

## 검토했지만 택하지 않은 안
- e2a52a6c를 그대로 두고 새 기록에 C10만: 같은 범위에 "튜토리얼 집기 ≥1"이 계속 떠서 check_paths가 틀린 규칙을 보여 준다.