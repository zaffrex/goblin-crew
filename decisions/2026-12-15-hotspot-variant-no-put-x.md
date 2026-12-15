---
schema: 1
id: 6ae96374-bb0d-42fb-bf07-070bf9b59e09
title: "내려놓기 금지 띠는 핫스팟 변형 `noPutX: [왼, 오]`(놓인 점 x, UI 전용)로 적고 putPoint가 모든 단계에서 지킨다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: placed-item
scope: [src/core/scene.ts, src/core/interact.ts, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, content/screens/rooftop_scarf.json, tests/content/put-band.test.ts]
related: [3f2179a3-8bc9-4514-b2d2-a8b710b2a7cb, 9b21b80c-504a-4b1a-a1f2-8160e0ad76d8]
revisit_when: noPutX를 쓰는 화면이 셋을 넘거나, 띠 때문에 놓인 물건이 96px 넘게 튀어 "엉뚱한 데 놓였다"는 보고가 나오거나, 12/24 order.json PR에서 placed-visible 바닥 덮음 검사가 띠 바깥 자리(x 153, 발이 띠 안일 때)로 깔판을 덮는 걸 잡으면
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1667
  - pr: zaffrex/goblin-crew#1668
  - pr: zaffrex/goblin-crew#1670
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- `HotspotVariant.noPutX?: [number, number]`. 쭉이가 그 물건을 내려놓은 **뒤 상태**의 첫 일치 변형(`box`·`name`과 같은 줄)에 있으면, 놓인 점 x(놓인 상자 아래 가운데)는 닫힌 범위 `[왼, 오]` 밖이어야 한다. 읽는 곳은 `hotspotNoPutX`(`src/core/interact.ts`).
- `putPoint`(`src/core/scene.ts`)는 **모든 단계**(바닥 대상+설 곳 비움 → 대상만 비움 → 예전 규칙 앞·등 뒤 → 동료 옆 → 영역 안 앞·등 뒤 → 발 x)의 후보에 띠 밖 조건을 더한다. **발 x가 띠 밖이면 후보는 띠의 같은 쪽만**이다(띠를 건너지 않는다). 발 x가 띠 안이면 양쪽 다 된다. 양옆 후보에는 띠 바로 바깥 x 둘(`왼−1`, `오+1`)을 더한다. 그래도 다 막히면 발 x(띠 밖이면 늘 된다), 발 x가 띠 안이면 걷기 영역 안 띠 바깥 x 중 발 x에 가장 가까운 것(같으면 왼쪽).
- 띠가 없는 화면은 결과가 그대로다(띠 없으면 조건이 늘 참, 후보 추가 0).
- 검사(`validate.ts`, `schema`): 정수 둘·왼 ≤ 오, 들 물건(`pick` 규칙 대상)에만.
- `step`·BFS·세이브는 안 읽는다(UI 연출만).
- 첫 적용: 스테이지 4 `rooftop_scarf` `towel` 흠뻑 변형 `noPutX: [154, 238]`. Kai 띠(결정 19ef3403, 짜는 점 = 흠뻑 상자 x + 20, x 152~236)를 놓인 점으로 옮긴 값이다. 짜는 점 = round(놓인 x − 22) + 20 = 놓인 x − 2.
- 검사 `tests/content/put-band.test.ts`: 띠 안 0, 띠 건넘 0, 그리고 `rooftop_scarf`는 `noPutX` 밖 놓인 x 전부의 짜는 점이 스카프 건조대 상자 + `ARC_REACH`(`art/scenes/rooftop_scarf.splash.mjs`) 띠 밖인지 본다.

## 이유
- Kai가 방식(화면 데이터 필드 / 화면 한정 상수)을 Theo에게 맡겼다. 같은 종류의 UI 전용 자리 필드(`walkUpX`·`standX`)가 변형에 있어서, 상태(흠뻑일 때만)를 따로 쓰지 않고 첫 일치 변형으로 붙일 수 있다.
- 마지막 예전 규칙 단계에서도 지켜야 한다(Kai: "막는 자리는 마지막 단계에서도"). 문제 56건이 다 바닥 대상 피하기 두 단계가 막혀 예전 규칙으로 떨어진 경우였다.
- 잰 값(`tests/content/put-band.test.ts`, 흠뻑 수건 든 상태 × 걷기 영역 4px × 좌우, 띠 걸린 놓기 1,256회): 띠 안 56 → 0회. 띠만 지키면 36회가 띠를 건너 반대편(153)에 떨어졌다(최대 199px). Kai(PR #1670): 그건 순간이동으로 보이고 153이 깔판을 덮어 R5와 헷갈리니, 띠 폭은 두고 건너기를 막는다. 같은 쪽 규칙을 더한 뒤 띠 건넘 0, 최대 옮김 126px(고치기 전과 같음), 96px 넘게 옮김 64 → 104회(새 40회는 발 240~260 → 354/358, 98~118px, 같은 쪽), 깔판 상자 20% 넘게 덮음 52 → 8회.

## 검토했지만 택하지 않은 안
- 화면 한정 상수(`scene.ts`에 `rooftop_scarf`·`towel` 하드코딩): 필드 0개지만 엔진이 화면 ID를 알게 되고, 그림이 바뀌어 숫자를 고칠 때 콘텐츠 PR이 코어를 건드린다.
- 띠를 짜는 점(더미 가운데)으로 적고 엔진이 칸에서 더미 오프셋을 계산: 그림 칸 구조에 엔진이 묶인다. 놓인 점 x로 적고 JSON note에 환산을 남긴다.
- 띠를 바닥 대상(`floorTargets`)처럼 상자로 넣기: 바닥 대상 단계는 96px 안에서만 찾고 실패하면 예전 규칙(바닥 대상 무시)으로 떨어져서 막는 게 안 된다.

## 당시 상황과 제약
- 스테이지 4는 12/24 요청 전까지 `order.json` 밖이라 `placed-visible` 검사가 안 돈다. 그래서 띠 검사는 `noPutX`를 단 화면 전부를 도는 별도 파일로 둔다.
- 띠 바깥 왼쪽 자리(놓인 x 153, 상자 131~174)는 깔판 상자(162~211)를 13px(26%) 덮는다. 상자 셈으로 20% 넘는 놓기는 52 → 8회로 줄었지만(발 236, 띠 안) 0은 아니다.