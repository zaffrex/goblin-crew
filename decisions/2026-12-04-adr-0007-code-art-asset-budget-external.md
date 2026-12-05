---
schema: 1
id: 6c4c58bb-8495-4353-95e6-239c26ce202f
title: ADR-0007 제작 방식(코드로 그리는 아트·인덱스 PNG)·에셋 예산·글꼴·외부 에셋 금지를 그림·빌드·라이선스 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: adr-0007-art-style
scope: [art/**, public/**, tests/art/load-budget.test.ts, tests/art/sprites.test.ts, tests/art/png.ts, docs/assets-licenses.md, index.html]
revisit_when: ADR-0007 7~10절이 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다. 유료 도구·유료 에셋이 필요해지면 L3다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
---
## 결정
**정식 = `docs/adr/0007-art-style-palette-resolution.md` 7·8·9·10절. 이 기록과 다르면 ADR이 이긴다.** 아래는 ADR 문장을 옮긴 것이고 새 해석은 없다.

- **원본은 저장소의 텍스트 (7절).** 생성 스크립트 또는 텍스트 픽셀 격자로 그리고, 스크립트가 인덱스 PNG를 출력한다. 사람 캐릭터는 몸 = 코드 조립·명암, 머리·손 = 손으로 찍은 격자. 무료 도구로 손본 PNG는 보송 팔레트 인덱스 PNG + 원본 파일을 같이 커밋할 때만. 유료 도구는 L3.
- **형식 (8절).** 8비트 인덱스 PNG(보송 팔레트, 투명은 tRNS). PNG는 `art/lib/pixel.mjs`가 팔레트 파일 하나로 쓰고, 캐릭터 시트의 `PLTE` 앞 32색이 보송 팔레트와 다르면 실패(`tests/art/sprites.test.ts`).
- **예산 (8절).** 캐릭터 시트 합계 300KB 경고선(`tests/art/sprites.test.ts`), 화면별 시트 화면당 100KB 이하, 배경 화면당 100KB 이하(빌드 실패: `art/scene-build.mjs` `BG_MAX_BYTES`), 배포본 합계 3MB 경고선(`tests/art/load-budget.test.ts`). 정상 에셋으로 넘으면 숫자를 몰래 올리지 않고 L1로 올린다.
- **글꼴 (9절).** 대사는 DOM, 시스템 글꼴(0KB)로 시작. 말풍선 틀은 캔버스 픽셀, 글자색 0번 ink, 바탕 6번 white. 픽셀 웹폰트는 OFL + 쓴 글자만 서브셋 150KB 이하일 때(L1, 라이선스 기록). 최소 글자 14 CSS px(ADR-0004).
- **외부 에셋 (10절).** MVP 그림(스프라이트·배경·UI)은 전부 팀이 만든다. 외부에서 가져올 수 있는 것은 글꼴(OFL)과 사운드(CC0/CC-BY)뿐이고, 같은 PR에서 `docs/assets-licenses.md`에 경로·출처·저작자·라이선스를 적는다. 기록 없는 외부 파일은 리뷰에서 반려한다.

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A.
- 10절은 헌장 IP 가드레일과 같은 줄이다. `public/**`에 파일을 넣는 PR에서 떠야 해서 범위에 넣었다. 외부 에셋 하나가 3MB 경고선을 바로 넘길 수 있다(`load-budget.test.ts` 주석).

## 당시 상황과 제약
**12/7 00:00 KST 뒤에 머지**한다(#1290). 원본 위치·출력 커밋·검사 위치 같은 세부는 `docs/decisions/2026-11-15-sprite-asset-pipeline.md`가 정했다.