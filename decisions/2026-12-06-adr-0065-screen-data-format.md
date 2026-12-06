---
schema: 1
id: 6acd2b14-d5af-406c-86d5-9b2b74ab4524
title: ADR-0065 화면 데이터 형식(서는 자리·hold·approach·variants·불리언 플래그·공용 인벤토리·대상 단위 반응)을 화면 데이터·코어 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0065-puzzle-data-model
scope: [content/screens/**, docs/design/screens/**, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, src/core/puzzle/step.ts, src/core/scene.ts, src/core/interact.ts]
related: [0d995a4a-8660-4e30-8782-167ccc114f3a, 69cfa33c-745e-4771-a0d5-349b123b0d3b, cb3d5e86-6a61-4fa4-8e4a-c7ba070d90ab, 3652cc6f-8376-42f6-bd64-2f68c20f4d7d, 9ef2b3f2-f406-42f6-8847-1360be747b93, 5049a733-d362-4ddf-a49b-95e211309ff3]
revisit_when: ADR-0065 3절이 개정되거나, 3상태 이상 NPC(열거형 플래그)·화면 사이 아이템 넘기기가 필요해질 때(ADR 다시 검토할 조건 1·2). 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - pr: zaffrex/goblin-crew#87
  - pr: zaffrex/goblin-crew#698
---
## 결정
**정식 = `docs/adr/0065-puzzle-data-model.md` 3절(2026-11-16 #157·11-19 #397 #438·11-22 #688·11-29 #1031 개정 포함). 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다. 뒤에 더해진 필드(`present`·`walkArea`·`hands` 등)는 각 결정 기록에 있다.

- **서는 자리(`spots`)가 위치 상태의 전부다.** `floor`(`free: true`)는 화면마다 하나, 정원 없음. 나머지는 정원 1이 기본(`capacity`로 바꿈). 좌표 `x, y`는 엔진이 걷기·그리기에만 쓰고 **코어 규칙은 쓰지 않는다.**
- **`hold: true` 자리 = 유지 상태**(ADR-0018 G2). `releaseTo` 필수이고 그 자리는 `free: true`여야 한다. **`hold` 자리는 `move`로 갈 수 없다**(그 자리 `move` 규칙이 있으면 그 규칙, 없으면 `invalid`). 규칙 효과 `do.move`로만 들어간다(걸어 갈 수 있으면 능력 없는 짧은 풀이가 생긴다). 선택 `releasePoint`(엔진 전용 발 위치).
- **`board: [x, y]`**(`free`·`hold` 아닌 자리, 엔진 전용): 이 점까지 걷고 깡충 올라선다. `board` 자리끼리는 판 위로 걷고 **뛰어내리지 않는다.** 정원이 차서 못 가면(`takenShow`) 이 점까지만 가 **뛰지 않는다.**
- `releaseShow`·`takenShow`는 연출이라 BFS에 영향이 없다. `box`가 있는 자리는 클릭 대상이다.
- **핫스팟 `approach`**: 손대기 전에 걸어갈 서는 자리. 문자열 또는 동사별 맵, 기본값 `floor`. `stay`는 걷지 않고 지금 자리에서 한다(원거리 동사). 맵의 선택 `from: { <지금 선 자리>: 자리·stay 또는 동사별 맵 }`은 그 자리에 선 사람에게 먼저 쓰고, 없는 동사는 바깥 맵으로 내려간다(#688). **안쪽 맵에는 `from`을 못 쓴다**(`validate.ts`). 서는 자리에 올라서는 건 `move`뿐이다.
- **`variants`**: `[{ when: { flags }, box?, approach?, name? }]`. **`when`은 `flags`만**, 처음 맞는 항목. 플래그에서 계산돼 퍼즐 상태가 늘지 않는다. `name`은 UI 라벨만 읽는다(#1031, 기록 cb3d5e86).
- **`hintAbility`**: 힌트 ②가 가리킬 능력 동사. **없으면 그 대상은 힌트를 띄우지 않는다**(장난감). 지금 캐릭터 자기 능력이면 **띄우지 않는다.**
- **플래그는 선언한 것만, 값은 불리언만.** 3상태 이상 NPC는 불리언 여러 개 + 규칙. 열거형이 필요하면 ADR 개정.
- **인벤토리는 파티 공용**, 정렬된 ID 목록. **화면 사이에 아이템을 넘기지 않는다**(`start.items`는 보통 `[]`, BFS는 화면마다 따로).
- **NPC 리셋 범위는 대상 핫스팟 단위.** 규칙은 자기 `target` 행동에만 발동한다. 다른 대상도 반응해야 하면 그 규칙 `do`에 플래그를 명시한다. 암묵적인 화면 전체 반응은 없다.

## 이유
- 진마씨 12/4 제안 1, #1290 방법 A. 설계 글·화면 JSON 단계에서 이 규칙이 안 보이면 코어 PR까지 가서야 걸린다.
- `hold`·`approach` 줄은 화면 1을 옮기다 실제로 깨졌던 곳(PR #88, #603 회차 → #688)이다.

## 당시 상황과 제약
핫스팟 `box` 최소 24×24는 기록 9ef2b3f2(ADR-0007 6절)에 있어 여기서 되풀이하지 않는다. 화면 사이 물건 금지는 ADR-1031(기록 0d995a4a)에도 있다.