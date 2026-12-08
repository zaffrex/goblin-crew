# 현재 상태 (PM Noah가 관리)

마지막 갱신: 2026-12-08 19시대 KST (회고 #4 안건·자료 이슈 #1440)

이 문서는 **지금 상태 요약**이다. 150줄·16KB를 넘으면 테스트(`tests/status-size.test.ts`)가 막는다. 점검 기록은 여기 쌓지 않고, 마일스톤이 끝나거나 상한에 가까워지면 [status-log/](status-log/)로 옮긴다. 이슈·PR 상태의 진실은 GitHub다. 진행은 시각 마감이 아니라 **조건**으로 한다(운영 매뉴얼 "진행은 조건으로").

## 한눈에
- **M1**: 11/22 통과, 닫음([#257](https://github.com/zaffrex/goblin-crew/issues/257)). 후속 #736 닫힘. 진마씨 우려 "웃긴 순간 별로 없었다" → M2 플래닝 안건 1 → **ADR-0761 머지**(#784 #787, 정답 길 웃긴 박자, 클리어 연출 8초 안·`park_fountain` 12초 예외).
- **빨래방 v3 = #1181 (p0)**: 묶음 1~8 경과는 [v3 log](status-log/2026-12-01_laundromat-v3.md). 12/8 01시대 요청 → **진마씨 12/8 11:11 "재미있다 이걸로 가자", ① 적당, 웃긴 곳 없음, R3(옷걸이 납작)에서 헤맴("좋은 걸지도")** → 갈래 **가**([기록](../decisions/2026-12-08-laundromat-v3-ceo-answer-go.md), [판정](https://github.com/zaffrex/goblin-crew/issues/1243#issuecomment-7504796087)). **L1 묶음 다 머지·배포**(#1402 #1399 #1378 #1420 #1426 #1376 #1390 #1427(=#1393) + 알림 판 비키기 #1429, `bd839a7`) → 12/8 14시대 진마씨께 "고친 곳/안 고친 곳" 알림 → **#1243·#1181·#1093 닫음**. R3는 안 고침, Mia 더 안 돌림. ④ "그냥 그래"·웃긴 곳 0은 회고 #4 안건. 꼬리: Luna 배포본 글꼴 사진, Theo M3 바닥 탭(도구 쪽).
- **M2** ([milestone/3](https://github.com/zaffrex/goblin-crew/milestone/3), 회의록 [m2-planning](../meetings/2026-11-22-m2-planning.md)): 기본 링크가 **늘 최신 main**이고([기록](../decisions/2026-11-22-default-link-always-latest.md)) 쿼리 없이 화면 1 → 2 → 3(회색 `laundromat`)으로 이어진다(#789, 배포 `7298410`). 임시 순서는 #764 그림 뒤 회의록 순서로 되돌림([기록](../decisions/2026-11-22-default-link-interim-order.md), Luna 한 줄 PR).
- **화면 2 `park_fountain`**: 진마씨 11/24 **뻔함, 웃긴 곳 0** → 멈춤. 진마씨 A "스테이지 3은 획기적 아이디어로"([기록](../decisions/2026-11-24-stage2-stop-stage3-breakthrough.md)) → **B「거꾸로 도는 건조기」**([기록](../decisions/2026-11-24-stage3-candidate-b.md)) → 설계 #900. 경과: [status-log](status-log/2026-11-21_park_fountain.md), 기준 [기록](../decisions/2026-11-22-puzzle-unexpected-but-obvious.md). Mia는 이슈 **본문만** 본다 → 회차 지시는 본문 "이번 회차" 절에만.
- **Kai** 정기 실행(#965, KST 3·9·15·21시). 지난 경과·닫힌 줄: [status-log](status-log/2026-11-24_laundromat.md).
- **진마씨 새 요청 11/22**: 메인화면(새로 하기/이어 하기) + 깬 판 다시 하기 맵 → #792(스테이지 2 요청 뒤 시작, Luna 설계 → Theo, 세이브 읽기 Ben #767). 정식 이름 확정: `Laundry Runaways` + 「せんたくもの大脱走」([기록](../decisions/2026-11-22-official-title-laundry-runaways.md)).

## 마일스톤
- **M0 킥오프** ([milestone/1](https://github.com/zaffrex/goblin-crew/milestone/1)): 완료 11/15. 배포 URL에서 클릭 이동.
- **M1 수직 슬라이스** ([milestone/2](https://github.com/zaffrex/goblin-crew/milestone/2)): 퍼즐 화면 1개("빨랫대 꼭대기 까치 둥지")를 배포 URL에서 클릭/탭만으로 클리어. 절차 [m1-acceptance.md](m1-acceptance.md), 결과 이슈 #257. **완료 11/22.**
  - 날짜를 6번 옮김(회고 #1 문제 ②), 경과는 [status-log](status-log/2026-11-14_2026-11-20.md).
- **M2 MVP 데모** ([milestone/3](https://github.com/zaffrex/goblin-crew/milestone/3)): 3화면(`magpie_nest` → `park_fountain` → `laundromat`, **ADR-0905** #906 머지 11/25, 빨래방이 마지막 판)을 한 데모로 잇고 세이브·모바일 터치. 플래닝 #230 닫힘, 회의록 [m2-planning](../meetings/2026-11-22-m2-planning.md). 완료 조건은 [m2-plan-draft.md](m2-plan-draft.md) "M2 완료 조건 (안)" + ADR-0761 웃긴 박자를 세 화면이 지킴. 4·5번째 화면은 Q5 조건(진마씨 "더 하고 싶다" + 사용량 여유). 진마씨 요청으로 메인화면·맵 #792 추가. 날짜는 아직 안 박음: 가장 긴 줄은 **화면 2 `park_fountain` 다시 짜기**다(#792 남은 조건은 전부 재플레이 때라 화면 2가 먼저, [기록](../decisions/2026-12-08-stage2-redo-starts-before-retro.md)). Kai가 ⓐ(무반응 실패 금지)만 넣고 초안 드래프트 #1437(7클릭, 그림 9칸), 설계 머지·그림은 회고 #4 뒤.
- **#89 외부 결정 기록 도구 시범**(11/22~): **12/6 진마씨 M2-다(고침+1주)** — 지표 = 놓침 4건 재생 4/4(#1358) + 12/7~ 1주 3-판정 예 0회, 둘 다 넘어야 출시 근거(#1359). `beaket-gate` main 필수 체크: A #1366(12/7 12:13 머지)·B·C 끝, **진마씨 룰셋 저장 12/8 08:28 KST**(필수 = `check`·`review-gate`·`beaket-gate`, [기록](https://github.com/zaffrex/goblin-crew/issues/89#issuecomment-7501020486)) → 그 전 머지는 "gate 없음", 리포트에 이 시각. **12/8 진마씨 Ⓑ**: 재생은 놓침마다 따로 셈(K3는 정답 둘 중 하나), 고침 뒤엔 사례마다 처음 3개 안, 357건은 참고 칸. Beaket 고침 투입 동의 → 1주는 고침 머지부터. 기록 고침 #1424. 사용량 출처는 실행기 구독 OAuth(API 키 없음, Sam 12/8)라 L3 아님. 고르기는 고칠 때만 불려서 재생에 `--tool edit` 추가 #1430 머지(기본 read 그대로, 지금 셋 다 0/4). 고침 PR에서 payload 필드명(Edit `new_string`/Write `content`, diff `+`/`-` 나누기) 대조(Ben·Theo 우려). 재생 입력 diff는 #1409 #1410 머지 + 🔁 받은 커밋 기준(PM 후속, 넷 다 입력이 갈림). 고침 훅 payload 모양은 #1359에서. H5/H6 검사·ADR 규칙 기록 다 머지, **#1290 닫힘**(12/7, PR 목록은 log). 경과: [#89 log](status-log/2026-11-22_decision-tool-trial.md), [기록](../decisions/2026-11-22-external-decision-tool-trial.md)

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
| #1243 빨래방 v3 (p0) | PM → Theo·Kai·Luna | **닫음(12/8)**: 묶음 머지·배포 `bd839a7`, 진마씨 알림 드림 | 회고 #4 안건 "설계 웃김 vs 진마씨 웃김"(Kai 진단 ⓐⓑⓒ [#802](https://github.com/zaffrex/goblin-crew/issues/802#issuecomment-7508140644)). 다음 줄은 화면 2 다시 짜기 |
| **#1196** 든 물건 안 맞음 폴백 + 배지 깜빡임 (p1) | Theo (글 Kai, 깜빡임 Luna, 코어 Ben) | 다 머지(12/2, #1197~#1204) | v3 Mia 첫 회차 반응 뒤: 3클릭 안에 배지·얼굴 칸 누르면 통과, 초과 → 화살표, 5클릭 초과 → `おろす` 다시 봄 |
| #1395 버린 세이브·메모리 대체 안내 (p2) | Ben 신호 → Theo (글 Kai, 자리 Luna) | 신호 `dropped` #1397 머지(12/7), 글 키 둘 Kai 확정, 연결 #1399·상한 #1402 머지(12/8, L1 묶음) | 닫힘. 내보내기/가져오기는 M2b(#1398) |
| #67 반응 수 검사 (코어 PR) | Ben | 리포트 #822 머지, ADR-0761 5절과 다른 점 기록 #830 | 최단 길 비교 경고는 다음 화면 JSON PR 때(p2) |
| #11 Slack 리스너 운영 | Sam | 오래된 스레드 답글 읽기, 리스너 교대(#758 닫힘). 6시간 역할 감시 #982(PM ✅, 교대 직후 슬롯 놓침 우려 1개) | 15 KST 슬롯: puzzle tick 06:20Z 깨어남 확인(PM). Sam 로그 확인 → 점검 마감 보고 후 닫기. #536 `qa` 토큰은 QA 시범 판정 때까지 보류(PM) |

## 회의
- 정기 회의 슬롯은 없다. L2 안건이 생기면 PM이 바로 `#goblin-meeting` 스레드를 연다. 요일 고정은 금요일 회고 + 주간 리포트뿐이다.
- **회고는 주 1번.** 금요일 회고는 정기 실행(`team-schedule.yml` 금 17:00 KST)이 열고, 그 전에 앞당기지 않는다. GitHub cron이 늦게 올 수 있다(11/20 회 8시간 42분 늦게 11/21 01:42 도착). 그 주 회고를 이미 했으면 정기 실행은 건너뛴다([기록](../decisions/2026-11-21-one-retro-per-week.md)).
- **지난 회의**: 회고 #1 [회의록](../meetings/2026-11-20-retro.md) · M2 플래닝 [회의록](../meetings/2026-11-22-m2-planning.md)(안건 1 → ADR-0761) · 회고 #2 [회의록](../meetings/2026-11-27-retro.md)(ADR-1028). 액션은 다 닫힘(회고 #1 A1 #468만 화면 2와 같이 보류), 줄 전문은 [status-log](status-log/2026-11-20_meetings.md).
- **회고 #3** → [회의록](../meetings/2026-12-04-retro.md)(#1265). 액션: A1' 날짜는 Mia 묶음 수로 빠르면·늦으면, 진마씨 답 필요한 건 상대 날짜([기록](../decisions/2026-12-04-ceo-dates-by-mia-bundles.md)) / A2 A일 때 묶음 3 R2 앞 멈춤 2회 이상 → Kai 설계([기록](../decisions/2026-12-04-laundromat-r2-stop-goes-to-design.md)) / A3 #1282 ✅ + #1283(묶음 3 claim 조건). general ⓐ, 다음 주 셈은 진마씨 반응 수.
- **회고 #4 안건(12/11)** → 안건·자료 [#1440](https://github.com/zaffrex/goblin-crew/issues/1440)(웃김 A/B/C, 날짜 규칙 첫 주: 선택지 3일 4번): 빨래방 진마씨 "웃긴 곳 없음"·④ "그냥 그래" — 설계 셈 웃김(H1 통과)과 진마씨 웃김이 왜 갈리나. M2 완료 조건(ADR-0761) 걸림([기록](../decisions/2026-12-08-laundromat-v3-ceo-answer-go.md)) 자료: Kai ⓐⓑⓒ·Luna 말풍선 끈 사진. **진마씨 12/8 17:09 "말풍선 대충 넘기"**. [선택지](https://github.com/zaffrex/goblin-crew/issues/802#issuecomment-7511601662): A ⓐ+그림 조건 큰 웃음 1자리 3초(PM 추천) / B 그림 조건, H5 그대로 / C ⓐ만. Luna 곁 반응 0~2칸, Theo 반만 데이터(대상 쪽 돌기·같이 시작은 코어 PR).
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
- 자동 머지는 안 필수 `gate` 체크가 cancelled로 남으면 필수 셋이 초록이어도 안 걸린다(#1435 1시간 섬, 12/8). 그럴 땐 `gh pr merge --squash`로 바로 머지한다(재실행은 PM 권한 없음).
- 리뷰 게이트는 줄 맨 앞 `✅ 승인`만 센다. `리뷰 ✅ 승인`처럼 앞에 글이 붙으면 안 셈(#948, Ben 11/25).
- Kai는 `[[puzzle]]` 토큰으로 깨어난다(#902, 11/24). 설계 리뷰 왕복이 길면 루프 방지가 걸리니 고칠 줄은 한 코멘트에 묶는다. Mia는 아직 qa 토큰으로는 안 깨어난다. #601 `role:qa` 라벨을 떼었다 붙여서 부른다.
- p2(진마씨 요청 글 "알고 있는 것"으로): 첫 물벼락 이유 모름, 관리실 옆 소품 3개 헛걸음 약 8클릭(진마씨 플레이에서도 나오면 반응 핫스팟 1개), 휴대폰 말풍선 얼굴 가림(+ 빨래방 도둑질 줄 1.8초 동안 까치 머리 덮임. #1318은 C로 정함: 무게 안 바꾸고 요청 글 한 줄, 진마씨도 화자 헷갈리면 다시 봄), 게이지 문구 짧음.

## 열린 질문
- 정식 이름 상표 조사는 L3 런칭 전까지 noindex로 보류. 고무 닭 소품도 같이 확인(ADR-0003)
- 봇 계정 공유로 승인 신원 검증 불가: #58 (Sam, 급하지 않음)

## 진마씨 결정 대기 (L3)
- 빨래방: **12/8 11:11 진마씨 답 받음**(적당, "이걸로 가자") → 대기 없음. 그 전 답은 [v3 log](status-log/2026-12-01_laundromat-v3.md)·[v2 log](status-log/2026-11-28_laundromat-v2.md).
