---
schema: 1
id: 69cfa33c-745e-4771-a0d5-349b123b0d3b
title: ADR-0018 상태·시간(S1~S4), 공정성·힌트(F1~F3), 보송 게이지(G1~G3) 규칙을 화면 설계·데이터·장면 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0018-puzzle-principles
scope: [docs/design/screens/**, content/screens/**, src/core/puzzle/bfs.ts, src/core/puzzle/step.ts, src/core/puzzle/check.ts, src/core/scene.ts, docs/design/ui-interaction.md, art/scenes/**, art/sprites/**]
revisit_when: ADR-0018 2~4절이 개정되거나(새 ADR), 플레이에서 유지 상태를 잊고 헤매거나·게이지를 무시하거나·힌트 ②가 너무 일찍 정답을 알려 준다는 관찰이 나올 때(ADR-0018 "다시 검토할 조건"). 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#21
---
## 결정
**정식 = `docs/adr/0018-puzzle-design-principles.md` 2·3·4절. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.

- **S1** 정지 상태, 시간 제한 없음. NPC·장치도 시간 경과로 상태를 바꾸지 않는다(대기 애니메이션은 반복만, 상태는 플레이어 행동으로만)
- **S2** 유지 상태(다른 캐릭터로 바꿔도 남는 능력 상태)는 화면당 ≤2, 화면에 늘 보인다. 근거는 BFS 한계가 아니라 인지 부하
- **S3** 막다른 상태 금지: 도달 가능한 모든 상태(아이템 소모·유지 상태 풀림·게이지 리셋 뒤 포함)에서 정답으로 가는 길이 있다. BFS 검사, **실패**
- **S4** 화면 클리어는 출구 플래그 하나. "셋 다 건너가기"를 퍼즐 조건으로 쓰지 않는다
- **F1** 필수 핫스팟은 눈에 띈다(호버·탭에 이름, 배경과 명도 대비) / **F2** 실패 반응은 왜 안 되는지 보여 준다
- **F3** 힌트 2단계: ① 화면 들어가면 혼잣말(`onEnter`) ② 같은 핫스팟 폴백 실패 2번이면 다른 능력 암시 대사. 카운터는 UI 상태, 세이브·BFS에 안 넣는다
- **G1** 5칸 시작, 능력 사용은 무료, 다치는 실패만 1칸
- **G2** 0이 되면 "퇴근 못 하겠다" 컷 뒤 게이지가 다시 가득 찬다. 리셋은 셋의 서는 자리만 시작 위치로. 유지 상태는 서는 자리로만 모델링하고 **따로 플래그로 두지 않는다**(그래서 같이 풀린다). NPC·장치 상태, 진행 플래그, 얻은 아이템은 그대로. 리셋 뒤 상태도 S3 대상
- **G3** 화면을 넘어가면 가득(이월 없음, 회복 아이템 없음)

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A. 화면 설계 글·데이터·장면 코드를 고칠 때 이 규칙이 `check_paths`에 안 떴다.
- 범위에 그림 소스를 넣는다: F1 "배경과 명도 대비"는 배경 그림 규칙이고(빨래방 명도 띠 fac85337이 F1 적용), S2 "늘 보인다"는 유지 자세(`hold`)가 계속 그려진다는 뜻이다(Luna #1383 리뷰).
- 물건 소모·세이브 쪽 S3 보강(노드 5만, 화면 안 상태 저장 안 함)은 ADR-1031 3절 기록(0d995a4a, #1300)이 맡는다. 겹치는 문장은 ADR-0018 쪽 원칙만 남겼다.

## 당시 상황과 제약
#89 12/6 판정 숫자가 안 섞이게 12/7 00:00 KST 뒤에 머지한다. F2의 예시 문장(쭉이 떨기, "삑!" 글자)과 G2 근거 문단은 옮기지 않았다.