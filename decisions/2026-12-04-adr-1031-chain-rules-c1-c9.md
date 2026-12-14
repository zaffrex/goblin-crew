---
schema: 1
id: e2a52a6c-8e82-4c74-876b-41282094eaeb
title: ADR-1031 물건 사슬 정의와 숫자 원칙(고리 종류·chain 태그, C1~C9)을 화면 설계·데이터·검사 파일에 걸어 둔다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: adr-1031-item-chain
scope: [docs/design/screens/**, content/screens/**, src/core/puzzle/check.ts, docs/design/ability-property-table.md]
related: [4df7b10c-2152-4283-9211-57b751d1f8f3, 042fb914-74fd-4b79-8f2d-40dc15f5ddcc]
revisit_when: ADR-1031 1·2절이 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#1037
---
## 결정
**정식 = `docs/adr/1031-item-chain-puzzle-body.md` 1·2절. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다. 일반 화면 = 튜토리얼(`magpie_nest`)이 아닌 화면.

- **고리 종류(1절)**: 집기(`pick`)·내려놓기(`put`)는 운반이라 깊이에 안 센다. 변화 `chain: "change"`, 결합 `"combine"`, 쓰기·내주기 `"use"`. `chain` 태그는 사람이 달고, 검사는 태그가 모양에 맞는지만 본다. 손에서 물건 둘 합치기 없음. 묵직이·삑삑이는 든 물건에 능력을 못 쓴다(변화는 화면에 놓인 물건에만).
- **C1** 일반 화면 `solution`에 결합 + 쓰기 ≥3, 튜토리얼은 집기 ≥1 (CI 실패)
- **C2** 변화 ≥1, 결합 ≥1, 변화된 물건이 결합 재료(순서까지) (CI 실패)
- **C3** 고리마다 결과가 화면에 보이고 설계 문서 성질 표에 "A는 ~하고 B는 ~하니 ~" 한 문장. 클리어 직전 고리는 반드시 (설계 리뷰)
- **C4** (a) 정답 길 클릭 중 쭉이 ≤60% (경고) (b) 묵직이·삑삑이가 변화·결합 고리 각 ≥1 (CI 실패) (c) 특기 변화는 `docs/design/ability-property-table.md` 공통 표, 화면만의 NPC·장치 버릇 고리는 화면당 ≤1 (사람)
- **C5** 처음 보인 변화 규칙을 정답 길에서 ≥2번(두 번째는 다른 물건) (경고)
- **C6** 일반 화면 정답 8~12클릭(집기·내려놓기 포함, 걷기·얼굴 고르기 제외), 의존 깊이 ≥5, 한 층 폭 ≥2. 튜토리얼 2~4 (경고, 넘으면 PR에 이유)
- **C7** 다룰 물건 5~6개(사람), 쭉이가 들 물건 ≤4 (CI 실패)
- **C8** 그럴듯한 오답 조합 3개를 첫 시도 표에, 반응은 모자란 성질을 보여 주되 정답 예고편 금지. 맞는 재료·틀린 순서엔 "거의 맞음" 반응 (사람) / **C9** 둘이 같이 타이밍 고리 ≤1 (사람)

## 이유
- #89 M2-나에서 결정을 놓친 고침 4건 중 3건이 ADR 규칙이었다. 도구는 루트 `decisions/`만 읽어 ADR 본문이 `check_paths`에 안 뜬다. 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04) → #1290 방법 A.
- 셈 구현 세부(리플레이로 맞은 규칙만 셈 등)는 결정 4df7b10c에 있다. 이 기록은 그 위 숫자와 정의다. 범위에 설계·이야기 글을 넣는 건 놓친 건이 그 단계에서 나서다(#1189 #1209).

## 검토했지만 택하지 않은 안
- ADR-1031 전체를 기록 하나로: 숫자 원칙(설계 글)·세이브(코어)·입력·그림(엔진·그림 파일)이 고치는 파일이 달라 셋으로 나눴다(`adr-1031-dead-ends-save`, `adr-1031-input-held-art`). 기록 하나에 규칙 10줄 이하(#1290 PM 우려).

## 당시 상황과 제약
#89 12/6 판정 숫자가 안 섞이게 **12/7 00:00 KST 뒤에 머지**한다. `CHAIN_EXEMPT`(세 화면 예외, 비어 가기만)는 2절에 있고 테스트가 이미 지킨다. ADR-0761 기록(#1296)과 같은 묶음이다.