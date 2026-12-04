---
schema: 1
id: d522b683-fb2d-4b8a-85d5-c83c7a733f11
title: ADR-0761 정답 길 웃긴 박자(H1·H2·H4·5절 검사, H3은 ADR-1028로 대체)를 화면 설계·데이터 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: adr-0761-funny-beats
scope: [docs/design/screens/**, content/screens/**, content/text/ja.json, src/core/puzzle/check.ts]
related: [ff3c61eb-a9bb-4c5a-80ee-e8f6aac10e13]
revisit_when: ADR-0761 또는 ADR-1028의 1·2절이 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#784
  - pr: zaffrex/goblin-crew#1046
---
## 결정
**정식 = `docs/adr/0761-funny-beats-on-solution-path.md` 1·2·5절, H3 자리는 `docs/adr/1028-funny-beats-calibration.md` 1·4절. 이 기록과 다르면 ADR이 이긴다.** 아래는 ADR 문장을 옮긴 것이고 새 해석은 없다.

- **H1 (0761 1절).** 커밋된 정답 경로(`solution`)의 웃긴 박자 합이 3 이상이고, 클리어 연출 밖 박자 합이 1 이상이다. 반만 웃긴 박자는 0.5로 센다(0.5짜리를 1개로 치지 않는다). 클리어 연출은 `solution`의 마지막 step(클리어 규칙)이 내는 anim/say/fx 전부이고, 그 앞 step은 모두 "클리어 연출 밖"이다. 2행동 화면(튜토리얼)도 예외를 두지 않는다. H1 숫자(합 3, 밖 1)는 올리지 않는다(1028 4절).
- **H2 (0761 1절).** 성공이 먼저 보이고, 엉뚱함은 그다음 박자다. 엉뚱함이 성공보다 먼저 오면 실패로 읽힌다.
- **H3 → ADR-1028 1절.** 판정 순서는 설계 셈 → Mia 보정 → 진마씨. 화면 설계 문서의 "정답 길 웃긴 박자" 표가 **화면 JSON PR의 관문**이다(숫자 옆에 `예상`). 표는 화면 설계자(Kai)가 쓰고, 그림 쪽 판정은 Luna가 리뷰에서 단다. 화면 JSON에 "웃김" 표시를 넣지 않는다.
- **끝 박자 (1028 4절).** 클리어 연출 안 박자는 설계 표 **고리 칸**에 ADR-1031 사슬 표 줄 번호를 적는다. 고리 칸이 비었거나 그 줄이 ADR-1031 C3을 못 넘으면 리뷰어(Luna)가 한 단계 내린다(1 → 0.5, 0.5 → 0). 설계자는 자기 박자를 내리지 않는다.
- **H4 (0761 2절).** 미끼 대상은 필수가 아니다. 넣을 때는 ① 퍼즐 상태와 게이지를 바꾸지 않는 연출만 하고, 미끼는 그 대상의 **폴백(`fallbacks.<hotspot>`)으로 만든다.** 미끼 폴백에는 `do.gauge`를 넣지 않는다. 규칙으로 만들어야 할 때만 `rule.id`를 `decoy.`로 시작한다. ② 공용 자세 + `say.text` 배열 변형(0칸)을 먼저 쓰고, 그래도 안 웃길 때만 고유 칸을 그린다. 물건 사슬 화면에서 "B는 권장"은 ADR-1031 C8로 대체된 것으로 읽는다(1028 4절).
- **5절 검사.** `solution`·BFS `shortestPath` 재생에서 `정답 길 반응`(클리어 연출 밖/안)·`오답 반응`을 리포트에 적는다. 미끼 폴백에 `do.gauge`가 있거나 `decoy.` 규칙이 flags/items/at(캐릭터 자리 제외)·게이지를 바꾸면 경고한다. 검사는 "반응이 있다"까지만 보고 CI를 실패시키지 않는다. 구현은 `src/core/puzzle/check.ts` 코어 PR이다.

## 이유
- #89 M2-나에서 결정을 놓친 고침 4건 중 3건이 ADR 규칙이었다. 도구는 루트 `decisions/`만 읽어서 ADR 본문은 `check_paths`나 파일 읽을 때 자동 노출에 안 뜬다. 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04)을 받아, 규칙 문장을 결정 기록으로 옮긴다(#1290 방법 A).
- 범위에 설계·이야기 글(`docs/design/screens/**`)을 넣는다. 놓친 건이 이야기·설계 글 단계에서 엔진 쪽 규칙을 못 본 경우였다(#1189 #1209).

## 검토했지만 택하지 않은 안
- 플러그인이 `docs/adr/`를 직접 읽게 한다(#1290 방법 B): 외부 코드 변경이라 보안 검토 + 진마씨 Approve가 필요하다. 12/6 정리 글에 실험 쪽 요청으로만 넣는다.
- ADR 하나를 기록 하나로: 0761은 박자(설계 표)와 길이(그림·틱)가 고치는 파일이 달라서 기록 둘로 나눈다. 길이는 `adr-0761-length-h5-h7` 기록.

## 당시 상황과 제약
#89 12/6 판정 숫자가 안 섞이게 이 기록은 **12/7 00:00 KST 뒤에 머지**한다(진마씨 12/4 "바꾼 날짜를 리포트에 적어 숫자가 안 섞이게"). 빨래방 한정 H5 해석은 결정 ff3c61eb에 이미 있다.