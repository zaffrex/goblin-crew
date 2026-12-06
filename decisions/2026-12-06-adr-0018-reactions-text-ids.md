---
schema: 1
id: 62749acf-4155-4a09-bd80-a8c05f7abd13
title: ADR-0018 반응 예산(R1~R4, R1 상한은 ADR-0422)과 안정 ID(I1~I3)를 화면 데이터·글·그림·세이브 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0018-puzzle-principles
scope: [docs/design/screens/**, content/screens/**, content/text/ja.json, src/core/puzzle/validate.ts, src/core/save/**, art/sprites/**, art/scenes/**, public/sprites/*-base.json, public/scenes/*-objects.json, tests/art/r1-cells.test.ts, src/core/puzzle/check.ts]
revisit_when: ADR-0018 5·6절이나 ADR-0422가 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#21
  - pr: zaffrex/goblin-crew#596
---
## 결정
**정식 = `docs/adr/0018-puzzle-design-principles.md` 5·6절, R1 상한은 `docs/adr/0422-r1-reaction-budget-in-cells.md`. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.

- **R1** (ADR-0422가 대체) 화면당 반응 그림 **새 칸 48개 이하**(경고), 고유 반응 이름 **4개 이상**(경고). 이름 12개 상한은 없어졌다. 검사: 새 칸 `tests/art/r1-cells.test.ts`(빌드된 시트 `public/sprites/*-base.json`·`public/scenes/*-objects.json`을 읽는다), 이름 하한 `src/core/puzzle/check.ts` `uniqueReactions`. `reuse` 이름도 하한에 센다
- **R2** 나머지 반응은 공용 실패 리액션(캐릭터당 넘어짐·납작·젖음·찌릿) + 엔진 효과 레이어 + 대사 조합으로 만든다
- **R3** 대사는 말풍선 1개에 최대 2줄, 줄당 14자 이하(`validate.ts` `textFits`)
- **R4** 정답 단계의 반응은 반드시 고유 애니메이션이다. 실패엔 공용 리액션을 써도 된다
- **I1** ID는 영어 소문자, 뜻을 담는다(`magpie_nest`, `magpie.on_ground`). 화면 이름·대사는 ID가 아니라 글 리소스다
- **I2** 세이브에 들어가는 ID(화면·상태 플래그·아이템·서는 자리)는 main 머지 뒤 이름을 바꾸지 않는다. 꼭 바꾸면 SaveStore 마이그레이션 별칭을 같은 PR에. ADR 판정 **실패**
- **I3** 규칙 ID도 같은 정책(자동 플레이 테스트·발동 로그가 참조). ID 문법은 ADR-0065가 정한다

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A. 화면 JSON·글·그림·세이브를 고칠 때 이 규칙이 `check_paths`에 안 떴다.
- 범위에 빌드된 시트를 넣는다: R1 새 칸은 소스가 아니라 빌드된 시트에서 세므로(ADR-0422 1절 2번), 시트 메타만 고치는 PR(`reuse`, `variants`)도 칸 수를 바꾼다(Luna #1383 리뷰).
- R1은 대체된 문장(이름 12개)을 옮기면 틀린 규칙이 뜨므로, 지금 유효한 ADR-0422 숫자로 적었다. 0761 길이 규칙(H5·H6)은 기록 #1296이 맡는다.

## 당시 상황과 제약
#89 12/6 판정 숫자가 안 섞이게 12/7 00:00 KST 뒤에 머지한다. R3 목표 12자(`ja-text.md` 2절)는 작가 안내라 옮기지 않았다.