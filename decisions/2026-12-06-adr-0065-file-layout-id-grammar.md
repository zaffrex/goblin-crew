---
schema: 1
id: 96fd136b-f5c3-46ae-946c-24ecd27b08ae
title: ADR-0065 화면 데이터 파일 배치와 ID 문법(소문자 snake_case·점 마디·64자, 예약 ID 금지)을 데이터·검사 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0065-puzzle-data-model
scope: [content/screens/**, content/text/ja.json, content/characters.json, src/core/puzzle/validate.ts, src/core/puzzle/types.ts, docs/design/screens/**]
related: [62749acf-4155-4a09-bd80-a8c05f7abd13, 1f6a4f7b-2d18-4af1-aca7-ba34c4fbcb11]
revisit_when: ADR-0065 1·2절이 개정되거나, 콘텐츠 형식을 JSON 밖으로 바꾸고 싶어지거나, 세이브 ID_RE를 좁힐 때(Ben 별도 PR). 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - pr: zaffrex/goblin-crew#87
  - pr: zaffrex/goblin-crew#439
---
## 결정
**정식 = `docs/adr/0065-puzzle-data-model.md` 1·2절과 3절 서는 자리 줄의 예약 ID(2026-11-19 개정 #438). 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.

- **파일 배치 (1절).** 화면 하나 = `content/screens/<screenId>.json` 하나, 파일 이름 = 화면 ID. 캐릭터 공통 폴백은 `content/characters.json`, 문자열은 `content/text/ja.json`(`{ textId: "대사" }`). 코어는 `src/core/puzzle/`(`types.ts`·`step.ts`·`validate.ts`·`bfs.ts`), 정답 자동 플레이는 `tests/playthrough/`.
- **형식은 JSON이다. YAML·JSON5는 쓰지 않는다**(파서 의존성). 주석이 필요하면 아무 객체에나 `"note"` 문자열 필드(코어는 무시).
- **스키마 검사는 의존성 없이 `validate.ts`로 직접** 하고, `npm test`에서 부른다.
- **데이터 ID (2절).** `^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$`, 64자 이하(`validate.ts` `ID_RE`·`ID_MAX`). 마디는 소문자 snake_case, 구분은 `.`. 데이터 **필드 이름**은 camelCase(`gripPoint`, `releaseTo`)이고 ID와 다른 것이다.
- **범위.** 화면·아이템·텍스트 ID는 전역 유일. 핫스팟·서는 자리·플래그·규칙 ID는 화면 안에서 유일하고, 밖에서 가리킬 때는 `<screenId>/<localId>`(로그, 테스트 이름).
- **이름공간 관례.** 플래그 `<대상>.<상태>`, 아이템 `item.<이름>`, 텍스트 `<screenId>.<이름>` 또는 `char.<캐릭터>.<이름>`. 핫스팟과 서는 자리는 같은 이름공간이다(**같은 ID로 핫스팟을 따로 만들지 않는다**, 상자 있는 자리가 곧 클릭 대상).
- **ID 위반은 콘텐츠 검증 실패**다. 세이브 `ID_RE`(`src/core/save/schema.ts`, 대문자 허용)는 더 넓어서 그대로 두고, 좁히는 건 Ben 판단 별도 PR.
- **예약 ID (3절, #438).** `stay`는 예약어라 **자리 ID로 쓸 수 없다.** 캐릭터 ID(`jjuk`·`ppik`·`mukjik`)와 `self`도 **서는 자리·핫스팟 ID로 쓸 수 없다**(화자·대상 이름은 캐릭터 ID·`self`를 먼저 찾아서 같은 ID면 연출이 캐릭터에게 조용히 간다).

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A. 화면 JSON·글·설계 글을 고칠 때 ADR 본문은 `check_paths`에 안 떴다.
- ID는 세이브(ADR-0018 I1~I3)와 테스트 이름에 그대로 남아서, 데이터를 쓰는 단계(설계 글 포함)에서 지켜야 한다.

## 당시 상황과 제약
ADR-0065는 Theo가 썼고 #1290 표 5번이다. 안정 ID 정책(I1~I3) 자체는 기록 62749acf에 있다. ADR 8절 표의 I2 "커밋된 ID 매니페스트(`content/ids.json`)"는 12/7 현재 파일이 없다(검사 미구현). 이 기록은 그 줄을 규칙으로 옮기지 않았다.