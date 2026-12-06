---
schema: 1
id: cdca3898-0150-4cf4-92ef-a54a1d07be5c
title: "ADR-0065 6·7절: 걷기 중 탭은 걷기만 건너뛰고 새 행동·큐를 받지 않으며, solution 자동 플레이는 rule·move만으로 게이지 0 없이 clear한다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0065-puzzle-data-model
scope: [src/core/scene.ts, src/core/interact.ts, src/engine/**, docs/design/ui-interaction.md, tests/playthrough/**, content/screens/**]
related: [ab081f61-64aa-47cd-ac5f-77c31bc09a38, 69cfa33c-745e-4771-a0d5-349b123b0d3b]
revisit_when: ADR-0065 6·7절이나 `docs/design/ui-interaction.md` 5절이 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#68
  - pr: zaffrex/goblin-crew#87
---
## 결정
**정식 = `docs/adr/0065-puzzle-data-model.md` 6·7절(6절 2026-11-15 개정 #68 포함). 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.

- **6절**: `step`은 즉시 끝나고 상태도 즉시 확정된다. 엔진은 이벤트를 시간에 맞춰 재생만 한다.
  - `walk` 재생 중 탭은 걷기만 끝 위치로 건너뛰고 **새 행동은 받지 않는다.** 남은 `anim`·`say`는 그대로 재생한다(새 행동이 반응을 밀어내지 않게, ADR-0018 F2. 구현 `sceneTap`).
  - 반응 재생 중 입력은 대사 넘기기로만 쓴다. 반응이 끝나야 다음 행동을 받는다.
  - 같은 `floor` 안 바닥 걷기는 퍼즐 행동이 아니라 **`step`을 부르지 않는다.** `floor`가 아닌 자리에서 바닥을 누르면 `move floor` 행동이다.
  - **큐(입력 미리 쌓기)는 두지 않는다.** 연출 중 입력은 버린다.
- **7절**: `solution`은 화면 JSON의 `Action` 배열이다. 자동 플레이 테스트(`tests/playthrough/`)는 `initialState`부터 `step`하며 확인한다: 모든 행동의 `source`가 `rule` 또는 `move`, **게이지가 0이 되지 않는다**, 마지막 행동에서 `clear`. 길이(M6)는 `solution` 길이와 BFS 최단으로 센다(캐릭터 전환은 행동이 아니라 빠진다).

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A. 입력·장면 파일(`scene.ts`·`interact.ts`)과 플레이 테스트를 고칠 때 이 규칙이 `check_paths`에 안 떴다.

## 당시 상황과 제약
ADR-0065 원문 금지 문장 중 6·7절 몫 4개를 모두 남겼다. M6 숫자는 기록 ab081f61(ADR-0018 1절, ADR-1031이 바꾼 값)이 맡는다.