# 현재 상태 (PM Noah가 관리)

마지막 갱신: 2026-12-05 08:0x KST (묶음 4-1 판정: 유효·클리어 29·적당, 관문 불통과 → 4-2 claim)

이 문서는 **지금 상태 요약**이다. 150줄·16KB를 넘으면 테스트(`tests/status-size.test.ts`)가 막는다. 점검 기록은 여기 쌓지 않고, 마일스톤이 끝나거나 상한에 가까워지면 [status-log/](status-log/)로 옮긴다. 이슈·PR 상태의 진실은 GitHub다. 진행은 시각 마감이 아니라 **조건**으로 한다(운영 매뉴얼 "진행은 조건으로").

## 한눈에
- **M1**: 11/22 통과, 닫음([#257](https://github.com/zaffrex/goblin-crew/issues/257)). 후속 #736 닫힘. 진마씨 우려 "웃긴 순간 별로 없었다" → M2 플래닝 안건 1 → **ADR-0761 머지**(#784 #787, 정답 길 웃긴 박자, 클리어 연출 8초 안·`park_fountain` 12초 예외).
- **빨래방 v3 = #1181 (p0)**: v2는 진마씨 12/1 "깼는데 왜 깼는지 모르겠어" → 고전 20편 조사 #1183 → 이야기 글 → 진마씨 12/2 사슬은 "말이 된다", 글은 다듬을 것([기록](../decisions/2026-12-02-laundromat-v3-story-ceo-verdict.md)). 12/3 설계 #1228·JSON #1233·그림 다 머지 → **Mia 묶음 1·2 불통과** → **진마씨 12/4 20:16 A**(R2 단서 + R3 조작 구멍, [기록](../decisions/2026-12-04-laundromat-v3-ceo-a.md)): 빠르면 12/5, 늦으면 12/6. #1268·K3 #1304 머지 → 배포 `9b9e55d` → **묶음 3-1 유효·못 풂**(40클릭 상한, R3 뒤 한 수 남음, R2 앞 멈춤 0 · R1→R2 약 29클릭, [판정](https://github.com/zaffrex/goblin-crew/issues/1243#issuecomment-7420204814)) → 3-2 유효·클리어 34클릭이지만 관문 ×2(R1·R2)·△1(R3) → **묶음 3 불통과**(같은 판 1번째, [판정](https://github.com/zaffrex/goblin-crew/issues/1243#issuecomment-7422223888)) → **K7·K8 + 어색한 8줄 #1310 → PM 확정**(ギャッ 멈춤 + 깃털 합성 + `hold`, 새 칸·엔진 0, [기록](../decisions/2026-12-05-laundromat-v3-k7-k8-composite-feather.md)) → 그림 #1312 머지·배포 `7bac2bb` → R1 읽기 #1313 #1315 → #1314 배포 `77072f3` → 정답지 고정 → **묶음 4-1 유효·클리어 29클릭·난이도 적당(v3 처음), 관문 불통과**(R1 × · R3 △, 선제 길, [판정](https://github.com/zaffrex/goblin-crew/issues/1243#issuecomment-7426630000)) → **4-2 claim**. 4-2 통과면 4-3, 불통과면 묶음 4 불통과 → 진마씨께 선택지. 경과: [v3 log](status-log/2026-12-01_laundromat-v3.md), [v2 log](status-log/2026-11-28_laundromat-v2.md).
- **M2** ([milestone/3](https://github.com/zaffrex/goblin-crew/milestone/3), 회의록 [m2-planning](../meetings/2026-11-22-m2-planning.md)): 기본 링크가 **늘 최신 main**이고([기록](../decisions/2026-11-22-default-link-always-latest.md)) 쿼리 없이 화면 1 → 2 → 3(회색 `laundromat`)으로 이어진다(#789, 배포 `7298410`). 임시 순서는 #764 그림 뒤 회의록 순서로 되돌림([기록](../decisions/2026-11-22-default-link-interim-order.md), Luna 한 줄 PR).
- **화면 2 `park_fountain`**: 진마씨 11/24 **뻔함, 웃긴 곳 0** → 멈춤. 진마씨 A "스테이지 3은 획기적 아이디어로"([기록](../decisions/2026-11-24-stage2-stop-stage3-breakthrough.md)) → **B「거꾸로 도는 건조기」**([기록](../decisions/2026-11-24-stage3-candidate-b.md)) → 설계 #900. 경과: [status-log](status-log/2026-11-21_park_fountain.md), 기준 [기록](../decisions/2026-11-22-puzzle-unexpected-but-obvious.md). Mia는 이슈 **본문만** 본다 → 회차 지시는 본문 "이번 회차" 절에만.
- **Kai** 정기 실행(#965, KST 3·9·15·21시). 지난 경과·닫힌 줄: [status-log](status-log/2026-11-24_laundromat.md).
- **진마씨 새 요청 11/22**: 메인화면(새로 하기/이어 하기) + 깬 판 다시 하기 맵 → #792(스테이지 2 요청 뒤 시작, Luna 설계 → Theo, 세이브 읽기 Ben #767). 정식 이름 확정: `Laundry Runaways` + 「せんたくもの大脱走」([기록](../decisions/2026-11-22-official-title-laundry-runaways.md)).

## 마일스톤
- **M0 킥오프** ([milestone/1](https://github.com/zaffrex/goblin-crew/milestone/1)): 완료 11/15. 배포 URL에서 클릭 이동.
- **M1 수직 슬라이스** ([milestone/2](https://github.com/zaffrex/goblin-crew/milestone/2)): 퍼즐 화면 1개("빨랫대 꼭대기 까치 둥지")를 배포 URL에서 클릭/탭만으로 클리어. 절차 [m1-acceptance.md](m1-acceptance.md), 결과 이슈 #257. **완료 11/22.**
  - 날짜를 6번 옮김(회고 #1 문제 ②), 경과는 [status-log](status-log/2026-11-14_2026-11-20.md).
- **M2 MVP 데모** ([milestone/3](https://github.com/zaffrex/goblin-crew/milestone/3)): 3화면(`magpie_nest` → `park_fountain` → `laundromat`, **ADR-0905** #906 머지 11/25, 빨래방이 마지막 판)을 한 데모로 잇고 세이브·모바일 터치. 플래닝 #230 닫힘, 회의록 [m2-planning](../meetings/2026-11-22-m2-planning.md). 완료 조건은 [m2-plan-draft.md](m2-plan-draft.md) "M2 완료 조건 (안)" + ADR-0761 웃긴 박자를 세 화면이 지킴. 4·5번째 화면은 Q5 조건(진마씨 "더 하고 싶다" + 사용량 여유). 진마씨 요청으로 메인화면·맵 #792 추가. 날짜는 아직 안 박음: 가장 긴 줄은 빨래방 v3 #1181이다.
- **#89 외부 결정 기록 도구 2주 시범**: 11/22 14:19 켬(#742 #743). **12/6 실험 제공 쪽 판정**(계속/1주 연장/중단) → "계속"이면 M2 끝까지 켜 두고 팀 계속 사용은 M2 끝에 결정. 주간 리포트에 팀 기준선(#746) 숫자 중간 공유. **11/30 00:00 KST부터 고치기 전 결정 찾아보기 규칙**(`CLAUDE.md` 작업 루프 4번, 진마씨 11/27) → 숫자는 M2-가(도구만)/M2-나(도구+규칙). **12/1 진마씨 셈 보강**: 3번 옆 3-판정(사람 표시, [첫 셈](https://github.com/zaffrex/goblin-crew/issues/89#issuecomment-7300308562) 가 예 7/키워드 22) + 실제 찾아보기 호출 수 #1167(PR #1169 12/2 16:11 머지). **첫 실측(실행 23개): Edit/Write 실행 4개 중 고치기 전 찾아봄 0**, 12/6까지 PM은 재촉 안 함([셈](https://github.com/zaffrex/goblin-crew/issues/89#issuecomment-7343833238)). 12/4·12/6에 셋 나란히. **연장이면 12/7부터 Beaket gate를 main 필수 체크로**(진마씨 12/2, #1223 blocked: v0.25.0 태그 → A PM → B Sam → C 진마씨, 그 뒤 숫자는 M2-다). **3-판정 예: M1 6회 · M2-가 6회**([정리](https://github.com/zaffrex/goblin-crew/issues/89#issuecomment-7308674266)). **M2-나 중간(12/2 06시, 2.3일·PR 70): 🔁 6회 · 예 3회**, 새 예 2회는 v3 이야기 글 #1189가 엔진 결정을 놓친 것, 키워드에 안 걸린 예 1회 더([셈](https://github.com/zaffrex/goblin-crew/issues/89#issuecomment-7326021155)). [기록](../decisions/2026-11-22-external-decision-tool-trial.md)

## 진마씨 방침 (지금도 유효)
- 일정보다 디테일 품질 우선 ([human-characters](../decisions/2026-11-15-human-characters.md)).
- 게임 안 대사는 일본어 전용(#265), 2026-11-22부터 퍼즐·개그 작가 Kai가 작가·감수([기록](../decisions/2026-11-22-puzzle-gag-writer-role.md), Kai가 돌기 전까지는 Luna). ノビー는 오사카벤([기록](../decisions/2026-11-18-one-character-osaka-ben.md)). Kai의 괴짜 말투는 Slack·GitHub 대화에서만, 게임 캐릭터는 말투표만 따른다(#806).
- `#goblin-general`은 한 역할 독백 금지: "답 먼저, 새 글은 차례로"(11/26, #957 → PR #959).
- 역할마다 미묘한 Slack 말투 버릇, 결론·리뷰 표시·L3 보고는 담백하게([기록](../decisions/2026-11-23-subtle-voice-per-role.md), #808).
- 조작은 "얼굴 고르기 → 물건 누르기" 한 번, 게이지는 아래 가로 막대([기록](../decisions/2026-11-18-one-click-interaction-bottom-gauge.md)).
- 진마씨께 플레이를 부탁하기 전에 보이는 모양 체크리스트를 통과한다([playtest-visual-gate](../decisions/2026-11-18-playtest-visual-gate.md)).
- 진마씨께는 **거의 완성된 판만** 올린다: 그림 완성 + Mia QA 통과(p0·p1 고친 뒤 재확인) + 체크리스트 + 대사 감수([기록](../decisions/2026-11-21-near-final-only-to-ceo.md), 11/21).
- Mia는 일본어가 모국어인 첫 플레이어. 진행 기록은 일본어, 보고서에 "어색한 대사" 칸. 고치는 건 Kai([기록](../decisions/2026-11-21-qa-japanese-first-player.md), 11/21 #608; 11/22 결정 B로 Luna → Kai).
- 호칭은 "진마씨", Slack 멘션은 `{CEO}`.
- `#goblin-general`은 게임 문서를 안 읽은 사람 기준: 개발 말·숫자·내부 번호 금지, 캐릭터는 노비·즈시·푸피, 웃긴 한 줄 먼저(진마씨 12/2 "어디서 웃을지 모르겠다", #1237 [기록](../decisions/2026-12-03-general-plain-jokes.md)). 12/4 리포트에서 그 뒤 글을 셈.

## 진행 중 (M2 p1 요약, 상세는 이슈)
| 이슈 | 담당 | 지금 | 다음 |
|---|---|---|---|
| #601 화면 2 QA · #468 #380 #71 설계 꼬리 | PM · Kai | 진마씨 **뻔함**(11/24), 회차 안 돌림, 남은 그림 0 | 스테이지 2 다시 열 때 닫을지 본다 |
| **#1031 퍼즐 몸통 = 물건 사슬 (p0)** | Kai (그림 Luna, 엔진 Theo, 코어 Ben) | v2까지 다 머지. 남은 완료 조건: Mia "적당" 묶음 + 진마씨 재플레이 | v3 #1181을 따라감. 경과: [status-log](status-log/2026-11-28_laundromat-v2.md) |
| #802 퍼즐 다시 보기(새 기준) | Kai (그림 비용 Luna, 엔진 Theo) | 표 #843·대사 #851 #870, `laundromat` 설계 #900, 후속 (a)~(d) #966 #981 머지(11/26), 화자 대사 #1007 머지 | 진마씨 3화면 답 → 웃김/짜증 자리 반영. `park_fountain`은 스테이지 3이 통한 뒤 |
| #792 메인화면 + 깬 판 맵 | Luna 설계 → Theo (세이브 읽기 Ben), 글 Kai | 설계·타이틀·맵·찍는 도구 머지, 완료 조건 6개 중 4개 ✅([표](https://github.com/zaffrex/goblin-crew/issues/792#issuecomment-7140581667)). 11/27 3화면 요청 → 11/28 답(판정 B, 글대로 #1031) | 남은 일·휴대폰 줄은 그대로. 메인·맵 한 줄은 퍼즐 판 바뀐 뒤 재플레이 때 |
| #1243 빨래방 v3 Mia (p0) | PM → Mia | 묶음 1·2 불통과(12/3). `9b9e55d` 3-1 못 풂 · 3-2 클리어 관문 × R1·R2 → **묶음 3 불통과**(A 판 1번째), 둘 다 어려움, A2 0회 | K7·K8 #1312 · 옷걸이 자리 #1314(배포 `77072f3`) · R1 읽기 #1313 #1315 다 머지 → 정답지 고정(`574def0`) → 4-1 클리어·적당·관문 불통과(R1 옷걸이 빠짐을 못 봄) → **4-2 claim, Mia 대기**(이 판 마지막 묶음) → 통과면 4-3, 불통과면 진마씨 선택지. #1308 K5·K6은 범위 밖. #1093은 v3 판정 뒤 닫음 |
| **#1196** 든 물건 안 맞음 폴백 + 배지 깜빡임 (p1) | Theo (글 Kai, 깜빡임 Luna, 코어 Ben) | 다 머지(12/2, #1197~#1204) | v3 Mia 첫 회차 반응 뒤: 3클릭 안에 배지·얼굴 칸 누르면 통과, 초과 → 화살표, 5클릭 초과 → `おろす` 다시 봄 |
| #67 반응 수 검사 (코어 PR) | Ben | 리포트 #822 머지, ADR-0761 5절과 다른 점 기록 #830 | 최단 길 비교 경고는 다음 화면 JSON PR 때(p2) |
| #11 Slack 리스너 운영 | Sam | 오래된 스레드 답글 읽기, 리스너 교대(#758 닫힘). 6시간 역할 감시 #982(PM ✅, 교대 직후 슬롯 놓침 우려 1개) | 15 KST 슬롯: puzzle tick 06:20Z 깨어남 확인(PM). Sam 로그 확인 → 점검 마감 보고 후 닫기. #536 `qa` 토큰은 QA 시범 판정 때까지 보류(PM) |

## 회의
- 정기 회의 슬롯은 없다. L2 안건이 생기면 PM이 바로 `#goblin-meeting` 스레드를 연다. 요일 고정은 금요일 회고 + 주간 리포트뿐이다.
- **회고는 주 1번.** 금요일 회고는 정기 실행(`team-schedule.yml` 금 17:00 KST)이 열고, 그 전에 앞당기지 않는다. GitHub cron이 늦게 올 수 있다(11/20 회 8시간 42분 늦게 11/21 01:42 도착). 그 주 회고를 이미 했으면 정기 실행은 건너뛴다([기록](../decisions/2026-11-21-one-retro-per-week.md)).
- **주간 회고 #1** 닫힘 → [회의록](../meetings/2026-11-20-retro.md). 액션: A1 단서 프레임 대조(Luna, #468, 화면 2 플레이 요청 전), A2 반응 없는 행동 테스트(Theo, ✅ #476, 후속 #499), A3 배포 알림 해시(Sam, #319에 묶음)
- **M2 플래닝**(#230) 닫힘 → [회의록](../meetings/2026-11-22-m2-planning.md). 안건 1 결론 A+B → ADR-0761.
- **회고 #2** 닫힘 → [회의록](../meetings/2026-11-27-retro.md)(#1012). 액션: A1 ✅ **ADR-1028 #1046 머지(11/28)**: 설계 셈은 JSON PR 관문, Mia 기록은 눈금 보정, 앞 사슬이 안 이어진 박자는 한 단계 내림. 상태 줄 #1049, A2 ✅ #1019 #1021(Mia 부르기 전 `scripts/qa/round.ts claim`), A3 ✅ #1018(11/22 22회는 이벤트 몰림, 루프 아님). general은 ⓐ 1주 더, 12/4에 Ben·Sam 답글 0이면 ⓒ 당번제. 잡담 백로그 2주 차 #954 닫음 → G1+G5만 #1022 ✅(게이지 0 컷 글 #1151 + 컷 시간 #1152 머지, 11/30).
- **회고 #3** → [회의록](../meetings/2026-12-04-retro.md)(#1265). 액션: A1' 날짜는 Mia 묶음 수로 빠르면·늦으면, 진마씨 답 필요한 건 상대 날짜([기록](../decisions/2026-12-04-ceo-dates-by-mia-bundles.md)) / A2 A일 때 묶음 3 R2 앞 멈춤 2회 이상 → Kai 설계([기록](../decisions/2026-12-04-laundromat-r2-stop-goes-to-design.md)) / A3 #1282 ✅ + #1283(묶음 3 claim 조건). general ⓐ, 다음 주 셈은 진마씨 반응 수.
- **주간 리포트** #1 11/20, #2 11/27, **#3 12/4 밤** `#goblin-ceo`. general 백로그 3주 차 #1274(G14는 v3 판정 뒤 입구 벽).

## 비용 현황 (진마씨 최우선 관심사)
현재 월 비용: **0원**(현금 기준). 진짜 비용은 진마씨 Claude 구독 사용량이다(진마씨 지적 11/15). 역할별 실행 집계(#98·#105)와 한도 대응 규칙(#117)은 머지됨.

| 항목 | 현재 | 월 비용 | 비용이 생기는 조건 |
|---|---|---|---|
| 에이전트 실행 | 진마씨 Claude 구독 | 구독 사용량 | 한도 근접 시 #117 규칙. QA 역할(#456 B1, 불릴 때만 실행)로 늘어남 |

**구독 사용률**: 주간 리셋 목 04:00 KST. 진마씨 수치는 11/24 20시경 69%가 마지막, 리셋 뒤 숫자 없음(주간 리포트 #2에서 요청). 90%에 닿으면 다른 역할 정기 실행부터 줄인다(PM, #801). 대리 지표는 Sam이 09시 이후 `#goblin-dev`에: 12/4 24h 128회·721분(Theo 232·Luna 207), 7일 890회·4791분. 규칙·보정 [기록](../decisions/2026-11-15-usage-limit-rule.md)·#657. **pm event 루프 경고(11/22)** → PM은 이벤트 답을 묶고 멘션·토큰을 줄인다.
| 호스팅 | GitHub Pages (ADR-0005) | 0원 | 유료 대안 필요 시 → L3 |
| CI | GitHub Actions 표준 러너 | 0원 | public 저장소라 무료 |
| 서버/DB | 없음 (ADR-0006, localStorage) | 0원 | 계정/리더보드 서버 도입 시 → L3 |
| 도메인 | 없음 | 0원 | 구매 시 → L3 |
| 다른 회사 모델 API | 없음 | 0원 | #456 B2를 고르면 사용량 과금 → L3 |

## 막힘
- 막힌 팀원 없음. 워크플로 PR 진마씨 Approve는 `zaffrex` 계정이어야 센다(`jihnma` 승인은 안 셈, #1162·#1169 12/2). PM은 `workflow_dispatch` 403이라 수동 실행 불가, 늦은 역할은 GitHub 토큰으로 부른다(#978).
- 리뷰 게이트는 줄 맨 앞 `✅ 승인`만 센다. `리뷰 ✅ 승인`처럼 앞에 글이 붙으면 안 셈(#948, Ben 11/25).
- Kai는 `[[puzzle]]` 토큰으로 깨어난다(#902, 11/24). 설계 리뷰 왕복이 길면 루프 방지가 걸리니 고칠 줄은 한 코멘트에 묶는다. Mia는 아직 qa 토큰으로는 안 깨어난다. #601 `role:qa` 라벨을 떼었다 붙여서 부른다.
- p2(진마씨 요청 글 "알고 있는 것"으로): 첫 물벼락 이유 모름, 관리실 옆 소품 3개 헛걸음 약 8클릭(진마씨 플레이에서도 나오면 반응 핫스팟 1개), 휴대폰 말풍선 얼굴 가림, 게이지 문구 짧음.

## 열린 질문
- 정식 이름 상표 조사는 L3 런칭 전까지 noindex로 보류. 고무 닭 소품도 같이 확인(ADR-0003)
- 봇 계정 공유로 승인 신원 검증 불가: #58 (Sam, 급하지 않음)

## 진마씨 결정 대기 (L3)
- 없음. 빨래방 v2 C7은 12/1 진마씨 **B**([기록](../decisions/2026-12-01-laundromat-v2-c7-redesign-ceo-b.md)), 그 전 C3은 11/30 진마씨 **C**([기록](../decisions/2026-11-30-laundromat-v2-c3-redesign-ceo-c.md)). 스테이지 3은 11/24 진마씨 B([기록](../decisions/2026-11-24-stage3-candidate-b.md)), 사용률 69%.
