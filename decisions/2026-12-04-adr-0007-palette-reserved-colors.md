---
schema: 1
id: f09e57ab-3ce9-4b11-ab2e-f8b13d4b82f2
title: ADR-0007 해상도 480×270·보송 32색 팔레트·예약색(ink·hint)·위치로 만드는 호버 외곽선을 그림·엔진 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: adr-0007-art-style
scope: [art/**, docs/design/art/**, docs/design/screens/*.mjs, src/core/config.ts, src/core/outline.ts, src/core/sceneFx.ts, src/core/fxShape.ts, src/engine/sceneArt.ts, src/engine/hud.ts, index.html, tests/art/**, tests/index-html.test.ts]
revisit_when: ADR-0007 1·2절이 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다. 팔레트가 32색을 넘어야 하면 ADR-0007을 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
related: [682a4a40-c2ff-4c3a-9498-39993b155926]
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#42
---
## 결정
**정식 = `docs/adr/0007-art-style-palette-resolution.md` 1·2절. 이 기록과 다르면 ADR이 이긴다.** 아래는 ADR 문장을 옮긴 것이고 새 해석은 없다. "효과 입자"는 원문 "모든 에셋"을 기존 결정 682a4a40(`prop-fx`)과 효과 코드 주석(`art/lib/fx.mjs`)대로 적용한 것이다.

- **해상도 (1절).** 내부 해상도 480×270(`src/core/config.ts`). 배율은 ADR-0004대로(2배 이상 정수, 미만 비정수 nearest-neighbor). 레터박스는 팔레트 0번 `#1b1720`(테스트: `tests/index-html.test.ts`).
- **32색 (2절).** 캔버스에 그리는 모든 에셋(배경·스프라이트·UI·효과 입자)은 `docs/design/art/bosong-32.hex`의 32색만 쓴다. DOM 오버레이는 같은 HEX를 쓴다. 색을 더하거나 바꾸는 것은 L1(디자이너 + FE 합의, 결정 기록), 32색을 넘기면 ADR을 다시 본다.
- **예약색 (2절).** 0번 ink와 31번 hint는 배경에 쓰지 않는다(빌드 실패: `art/scene-build.mjs`). ink는 ① 만질 수 있는 것의 외곽선 ② 만질 수 있는 것 안쪽의 선·가장 어두운 단(눈동자·입·눈꺼풀, 머리카락·신발 가장 어두운 단과 그 경계선) ③ 레터박스 ④ DOM 대사 글자색에만. hint는 호버·선택 강조에만.
- **호버 외곽선 (2절).** 색이 아니라 위치로 만든다: 투명 픽셀과 4방향으로 맞닿은 가장 바깥 불투명 픽셀만 hint로 바꾼다(`src/core/outline.ts`). 로드할 때 한 번 만들어 캐시하고, 장대처럼 실행 중 모양이 바뀌면 조각을 먼저 합친 뒤 다시 만든다(조각마다 만들면 이음매에 주황 줄).
- **피부·나무 (2절 리스크).** 피부와 나무가 같은 wood ramp라, 나무 소품은 10~11번(어두운 쪽), 피부는 12~13번(밝은 쪽) 위주로 칠한다.

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04): #89에서 결정을 놓친 고침 중 다수가 ADR 규칙이었고, 도구는 ADR 본문을 안 띄운다. #1290 방법 A대로 규칙 문장을 결정 기록으로 옮긴다.
- 범위는 ADR이 적은 폴더가 아니라 **규칙을 실제로 막거나 쓰는 파일**로 잡았다(`art/scene-build.mjs` 예약색 검사, `art/lib/pixel.mjs` 팔레트 읽기, `outline.ts`, 효과 입자 `sceneFx.ts`·`fxShape.ts`, 레터박스 `index.html`). 설계 글 옆 미리보기 스크립트(`docs/design/screens/*.mjs`)도 팔레트로 그려서 넣었다.

## 검토했지만 택하지 않은 안
- ADR-0007을 기록 하나로: 11개 절이 고치는 파일이 달라(팔레트 / 읽기 규칙·축척 / 스프라이트 규격 / 클릭 대상 / 제작·예산) 다섯으로 나눴다. 같은 `topic: adr-0007-art-style`로 묶인다.

## 당시 상황과 제약
#89 12/6 판정 숫자가 안 섞이게 **12/7 00:00 KST 뒤에 머지**한다(#1290 머지 시각).