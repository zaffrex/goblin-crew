---
schema: 1
id: ab081f61-64aa-47cd-ac5f-77c31bc09a38
title: ADR-0018 능력 매트릭스 규칙(필수 능력 M1~M4, solution 비율 M5, 길이 M6)을 화면 설계·데이터·검사 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0018-puzzle-principles
scope: [docs/design/screens/**, docs/design/mvp-screen-matrix.md, content/screens/**, src/core/puzzle/check.ts, src/core/puzzle/bfs.ts]
revisit_when: ADR-0018 1절이 다시 개정되거나(새 ADR), 화면이 6개 이상으로 늘어 M3~M5를 다시 볼 때. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#21
---
## 결정
**정식 = `docs/adr/0018-puzzle-design-principles.md` 1절. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다. 1절 첫 문단 "퍼즐 = 능력 매트릭스" 정의와 M6 일반 화면 값은 ADR-1031이 바꿨다(기록 e2a52a6c, #1300). M1~M5는 그대로이고 ADR-1031 C1~C9가 그 위에 얹힌다.

- "필수" = 그 능력을 쓸 수 없으면 그 화면을 풀 수 없다. 실패 반응에만 나오는 능력은 필수가 아니다.
- **M1** 모든 화면은 필수 능력 ≥2. 검사: 능력 하나를 끈 BFS로 풀리면 그 능력은 필수가 아니다
- **M2** MVP 화면 중 ≥1개는 세 능력이 모두 필수 / **M3** 각 능력은 전체 화면의 절반 이상에서 필수 / **M4** 어떤 능력도 2화면 연속으로 필수에서 빠지지 않는다
- **M5** 커밋된 `solution`에서 한 능력이 능력 동사의 절반 이하. 분모는 능력 동사만(이동·아이템 사용·보기 제외). BFS 최단 경로가 아니라 `solution`으로 센다. `solution` 길이가 최단과 같은지도 본다
- **M6** 튜토리얼 화면 2~4 행동(그대로. 입력 1번 = 1행동, 서는 자리 이동 포함, 캐릭터 전환 제외). 일반 화면 "4~10 행동"은 ADR-1031 C6 "8~12클릭"으로 바뀌었다(셈법도 C6을 따른다)
- ADR 판정 구분: M1~M4는 **실패**(머지 막음), M5·M6은 **경고**(PR에 이유를 적고 머지 가능)
- 매트릭스(`docs/design/mvp-screen-matrix.md`)는 계획이고 검증은 BFS가 한다. 다르면 매트릭스를 고친다.

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04): #89에서 놓친 고침 4건 중 3건이 ADR 규칙이었고, 도구는 루트 `decisions/`만 읽어 ADR 본문이 `check_paths`에 안 뜬다. #1290 방법 A, 표 순서 3(ADR-0018).
- 범위에 설계·이야기 글을 넣는다. 놓친 건이 설계 글 단계에서 났다(#1189 #1209).

## 검토했지만 택하지 않은 안
- ADR-0018 전체를 기록 하나로: 매트릭스(설계·검사), 상태·공정성·게이지(설계·엔진), 반응·글·ID(그림·글·세이브)가 고치는 파일이 달라 셋으로 나눴다(`adr-0018-state-fairness-gauge`, `adr-0018-reactions-text-ids`). 기록 하나에 규칙 10줄 이하(#1290).

## 당시 상황과 제약
#89 12/6 판정 숫자가 안 섞이게 12/7 00:00 KST 뒤에 머지한다. 반대 의견·예상 반론·결과 절은 옮기지 않았다(파일 규칙이 아님).