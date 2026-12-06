---
schema: 1
id: c0a1a548-3973-4661-9b6d-903d4891abe8
title: ADR-0065 파일 배치·ID 문법·화면 JSON 필드 규칙(서는 자리·핫스팟·variants·플래그·아이템)을 화면 데이터·설계·검사 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0065-puzzle-data-model
scope: [content/screens/**, content/characters.json, content/text/ja.json, docs/design/screens/**, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, src/core/save/schema.ts]
related: [62749acf-4155-4a09-bd80-a8c05f7abd13, 042fb914-74fd-4b79-8f2d-40dc15f5ddcc, 3652cc6f-8376-42f6-bd64-2f68c20f4d7d, cb3d5e86-6a61-4fa4-8e4a-c7ba070d90ab, 0d995a4a-8660-4e30-8782-167ccc114f3a, e98f6115-5bdf-4479-9d2e-28de6784c4f2]
revisit_when: ADR-0065 1~3절이 개정되거나 새 ADR이 이 절을 대체하면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#87
---
## 결정
**정식 = `docs/adr/0065-puzzle-data-model.md` 1·2·3절(개정 포함). 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.

- **파일(1절)**: 화면 하나 = `content/screens/<screenId>.json`(파일 이름 = 화면 ID), 공통 폴백 `content/characters.json`, 글 `content/text/ja.json`. 형식은 JSON만, **YAML·JSON5는 쓰지 않는다.** 주석은 `"note"` 필드(코어 무시). 스키마 검사는 의존성 없이 `validate.ts`가 하고 `npm test`가 부른다.
- **ID(2절)**: `^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$`, 64자 이하. 필드 이름은 camelCase. 화면·아이템·글 ID는 전역 유일, 핫스팟·서는 자리·플래그·규칙 ID는 화면 안 유일(밖에서는 `<screenId>/<localId>`). 관례: 플래그 `<대상>.<상태>`, 아이템 `item.<이름>`, 글 `<screenId>.<이름>`·`char.<캐릭터>.<이름>`. 위반은 검증 **실패**. 세이브 `ID_RE`(`src/core/save/schema.ts`)는 더 넓게 둔다.
- **서는 자리(3절)**: `floor`(`free: true`) 하나, 정원 없음. 나머지 정원 1(`capacity`). `hold: true` = 유지 상태, `releaseTo` 필수(`free` 자리). **`hold` 자리는 `move`로 갈 수 없다**(그 자리 `move` 규칙이 있으면 규칙, 없으면 `invalid`). 규칙 효과로만 들어간다. `board` 자리끼리는 판 위로 걷고 **뛰어내리지 않는다**, 바닥에서 오는데 정원이 차서 못 가면 `board` 점까지 걷고 **뛰지 않는다**. `releaseShow`·`takenShow`는 연출이라 BFS 영향 없음.
- **이름 금지(3절, #438)**: `stay`는 예약어라 자리 ID로 **쓸 수 없다.** 캐릭터 ID(`jjuk`·`ppik`·`mukjik`)와 `self`도 자리·핫스팟 ID로 **쓸 수 없다.** `box`가 있는 자리는 클릭 대상이라 **같은 ID로 핫스팟을 따로 만들지 않는다.** 좌표 `x, y`는 엔진 전용이고 **코어 규칙은 쓰지 않는다.**
- **핫스팟(3절)**: `box` 최소 24×24(ADR-0007 결정 6). `approach` = 문자열 또는 동사별 맵, `stay` = 걷지 않음, 기본 `floor`. 맵의 `from: { 지금 선 자리: … }`가 먼저(#688). `variants`는 `when.flags`만, 첫 일치, 퍼즐 상태를 늘리지 않는다. `box`는 hitTest·그리기만 쓰고, `approach`가 바뀌면 `step`이 그 값을 쓴다(`name`은 UI 라벨만, 결정 cb3d5e86). `hintAbility`가 **없으면 힌트 ②를 띄우지 않고**, 지금 캐릭터 자기 능력이면 **띄우지 않는다.**
- **플래그·아이템·리셋(3절)**: 플래그는 선언한 것만, **불리언만**(열거형이 필요하면 ADR 개정). 아이템은 파티 공용 정렬 목록이고 **화면 사이에 넘기지 않는다**(쭉이 손 `hands`는 ADR-1031·결정 042fb914, 파티 `items`와 섞지 않음). NPC 리셋은 대상 핫스팟 단위, 암묵적 화면 전체 반응 없음(필요하면 `do`에 명시).

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A. #89 M2-나 놓침 4건 중 3건이 ADR 규칙이었고, 화면 JSON·설계 글을 고칠 때 ADR-0065가 `check_paths`에 안 떴다.
- 범위에 `docs/design/screens/**`를 넣는다: 서는 자리·ID 규칙은 설계 글 단계에서 정해진다(#1290 규칙, #1189 #1209).

## 당시 상황과 제약
ADR-0065 원문 금지 문장 중 1~3절 몫 12개를 모두 굵게 또는 그대로 남겼다. 3절 예시 JSON(뼈대)은 규칙이 아니라 옮기지 않았다. 순서 파일 `order.json` 위치(8절 끝)는 결정 e98f6115가 이미 적고 있다.