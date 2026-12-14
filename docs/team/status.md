# 현재 상태 (PM Noah가 관리)

마지막 갱신: 2026-12-14 09시대 KST (#802 진마씨 Ⓑ, B1~B3·B5 머지)

이 문서는 **지금 상태 요약**이다. 150줄·16KB를 넘으면 테스트(`tests/status-size.test.ts`)가 막는다. 점검 기록은 여기 쌓지 않고, 마일스톤이 끝나거나 상한에 가까워지면 [status-log/](status-log/)로 옮긴다. 이슈·PR 상태의 진실은 GitHub다. 진행은 시각 마감이 아니라 **조건**으로 한다(운영 매뉴얼 "진행은 조건으로").

## 한눈에
- **M1**: 11/22 통과, 닫음([#257](https://github.com/zaffrex/goblin-crew/issues/257)). 후속 #736 닫힘. 진마씨 우려 "웃긴 순간 별로 없었다" → M2 플래닝 안건 1 → **ADR-0761 머지**(#784 #787, 정답 길 웃긴 박자, 클리어 연출 8초 안·`park_fountain` 12초 예외).
- **빨래방 v3 = #1181 (p0)**: 끝남. 진마씨 12/8 11:11 "재미있다 이걸로 가자"(① 적당, 웃긴 곳 없음, R3에서 헤맴) → 갈래 **가**([기록](../decisions/2026-12-08-laundromat-v3-ceo-answer-go.md)), L1 묶음 배포(`bd839a7`), #1243·#1181·#1093·#1031 닫음. R3는 안 고침, Mia 더 안 돌림. 경과: [v3 log](status-log/2026-12-01_laundromat-v3.md), 옮긴 줄 [status-log](status-log/2026-11-20_meetings.md).
- **M2** ([milestone/3](https://github.com/zaffrex/goblin-crew/milestone/3), 회의록 [m2-planning](../meetings/2026-11-22-m2-planning.md)): 기본 링크가 **늘 최신 main**이고([기록](../decisions/2026-11-22-default-link-always-latest.md)) 쿼리 없이 화면 1 → 2 → 3(회색 `laundromat`)으로 이어진다(#789, 배포 `7298410`). 임시 순서는 #764 그림 뒤 회의록 순서로 되돌림([기록](../decisions/2026-11-22-default-link-interim-order.md), Luna 한 줄 PR).
- **화면 2 `park_fountain`**: 진마씨 11/24 **뻔함, 웃긴 곳 0** → 멈춤. 진마씨 A "스테이지 3은 획기적 아이디어로"([기록](../decisions/2026-11-24-stage2-stop-stage3-breakthrough.md)) → **B「거꾸로 도는 건조기」**([기록](../decisions/2026-11-24-stage3-candidate-b.md)) → 설계 #900. 경과: [status-log](status-log/2026-11-21_park_fountain.md), 기준 [기록](../decisions/2026-11-22-puzzle-unexpected-but-obvious.md). Mia는 이슈 **본문만** 본다 → 회차 지시는 본문 "이번 회차" 절에만.
- **Kai** 정기 실행(#965, KST 3·9·15·21시). 지난 경과·닫힌 줄: [status-log](status-log/2026-11-24_laundromat.md).
- **진마씨 새 요청 11/22**: 메인화면(새로 하기/이어 하기) + 깬 판 다시 하기 맵 → #792(스테이지 2 요청 뒤 시작, Luna 설계 → Theo, 세이브 읽기 Ben #767). 정식 이름 확정: `Laundry Runaways` + 「せんたくもの大脱走」([기록](../decisions/2026-11-22-official-title-laundry-runaways.md)).

## 마일스톤
- **M0 킥오프** ([milestone/1](https://github.com/zaffrex/goblin-crew/milestone/1)): 완료 11/15. 배포 URL에서 클릭 이동.
- **M1 수직 슬라이스** ([milestone/2](https://github.com/zaffrex/goblin-crew/milestone/2)): 퍼즐 화면 1개("빨랫대 꼭대기 까치 둥지")를 배포 URL에서 클릭/탭만으로 클리어. 절차 [m1-acceptance.md](m1-acceptance.md), 결과 이슈 #257. **완료 11/22.**
  - 날짜를 6번 옮김(회고 #1 문제 ②), 경과는 [status-log](status-log/2026-11-14_2026-11-20.md).
- **M2 MVP 데모** ([milestone/3](https://github.com/zaffrex/goblin-crew/milestone/3)): 3화면(`magpie_nest` → `park_fountain` → `laundromat`, **ADR-0905** #906 머지 11/25, 빨래방이 마지막 판)을 한 데모로 잇고 세이브·모바일 터치. 플래닝 #230 닫힘, 회의록 [m2-planning](../meetings/2026-11-22-m2-planning.md). 완료 조건은 [m2-plan-draft.md](m2-plan-draft.md) "M2 완료 조건 (안)" + ADR-0761 웃긴 박자를 세 화면이 지킴. 4·5번째 화면은 Q5 조건(진마씨 "더 하고 싶다" + 사용량 여유). 진마씨 요청으로 메인화면·맵 #792 추가. 날짜는 아직 안 박음: 가장 긴 줄은 **화면 2 `park_fountain` 다시 짜기**다(#792 남은 조건은 전부 재플레이 때라 화면 2가 먼저, [기록](../decisions/2026-12-08-stage2-redo-starts-before-retro.md)). v2(7클릭) 12/13 배포, Mia **묶음 1 불통과**(1-1·1-2 못 깸, 이 판 1번째) → 고칠 안(K1 B) + 비켜 서기 #1560 배포 `07c9a92` → **묶음 2 불통과**(2-1 오리 고리 · 2-2 테두리 빵, 둘 다 40클릭, 이 판 2번째) → 12/14 03시대 선택지 → **진마씨 Ⓑ**(09:08, [기록](../decisions/2026-12-14-park-fountain-v2-ceo-answer-b.md)): 새 그림 0 고침 + Mia 한 묶음(깨는지·난이도만) → 12/15 또는 12/16 요청. 옛 판 꼬리(#601 QA·#468·#380·#71)는 12/9 닫음, 새 판 Mia는 새 이슈(#1437 머지 + 그림 뒤).
- **#89 외부 결정 기록 도구 시범**(11/22~): **진마씨 12/6 M2-다(고침+1주)** — 지표 = 놓침 4건 재생 4/4(#1358, 12/8 Ⓑ 놓침마다 따로·고침 뒤 처음 3개 안) + 1주 3-판정 예 0회, 둘 다 넘어야 출시 근거(#1359). `beaket-gate` main 필수 체크는 **12/8 08:28 KST**부터(그 전 머지는 "gate 없음"). Beaket 고침 **#1500 머지 12/12 13:47 KST**(진마씨 빌드 브랜치, Sam 보안 ✅, 진마씨 Approve) → 1주는 아래 A대로 첫 성공부터, 결과는 끝나는 대로 #89 스레드. 재생은 사례 당시 기록만(Ⓐ, #1501 #1502, 도구 #1503·얕은 클론 #1509 머지). **고르기가 실제 실행에서 0회 성공**(훅 `claude -p`에 로그인 안 닿음, SCRUB, #1511) → 그 사이 재생 1/4는 무효. **진마씨 12/12 18:42 A**: 1주는 실제 실행에서 고르기가 처음 성공한 시각부터 다시 세고, 12/12 13:47 ~ 그 전은 "고르기 안 돎"으로 따로 적음([기록](../decisions/2026-12-12-89-week-from-first-pick.md), 12/19까지 첫 성공 없으면 리포트 #5에서 여쭘). 첫 성공 셈 도구는 Ben #1520(Sam 일일 기록 tick에서 돌림). 고칠 길은 Sam 길 C′(래퍼 + 데몬, #1545 머지 12/13, 연결 PR #1568(Ben ✅)은 재발급과 한 번에 Approve 받게 미리 → 머지는 교체 뒤 [#1511](https://github.com/zaffrex/goblin-crew/issues/1511#issuecomment-7680310741)). 경과·옮긴 원문: [#89 log](status-log/2026-11-22_decision-tool-trial.md), [기록](../decisions/2026-11-22-external-decision-tool-trial.md)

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
- 로그인 토큰 1회 노출(#1513)은 12/12 밤 **지켜봄**, **12/13 진마씨가 직접 재발급**(21:45 "내일 할게", (2) → (1)). Sam이 12/13 아침 일일 기록 때 알리고 단계 안내, 교체 중엔 팀 실행 실패. 교체 뒤 첫 실행 성공 → #1513 닫음. environ은 변수 이름만 출력([기록](../decisions/2026-12-12-oauth-token-exposure-watch.md)).
- `#goblin-general`은 게임 문서를 안 읽은 사람 기준: 개발 말·숫자·내부 번호 금지, 캐릭터는 노비·즈시·푸피, 웃긴 한 줄 먼저(진마씨 12/2 "어디서 웃을지 모르겠다", #1237 [기록](../decisions/2026-12-03-general-plain-jokes.md)). 12/4 리포트에서 그 뒤 글을 셈.

## 진행 중 (M2 p1 요약, 상세는 이슈)
| 이슈 | 담당 | 지금 | 다음 |
|---|---|---|---|
| #802 퍼즐 다시 보기(새 기준) | Kai (그림 비용 Luna, 엔진 Theo) | 화면 2 v2 **배포됨**: 설계 #1437 · 그림 9칸 · JSON #1499 `f7aa4d2`(코어 ✅ Ben·Kai) · 대사 #1528 `991f4a8`. 정답 7행동 배포본 폴백 0(PM 12/13). 말풍선 끈 사진 B' 통과(5번 #1532 뒤 다시 찍음) | 정답지 고정(#1558, 묶음 끝까지 안 바꿈) → #1521 **묶음 1 불통과**(1-1·1-2 못 깸, T3 뒤 멈춤, [판정](https://github.com/zaffrex/goblin-crew/issues/1521#issuecomment-7669981718)) = 이 판 1번째 | 고칠 안([기록](../decisions/2026-12-13-park-fountain-v2-bundle1-fix-pick.md), K1 B·K2·비켜 서기) 배포 `07c9a92` → 2-1 **못 깸(40클릭)**([판정](https://github.com/zaffrex/goblin-crew/issues/1521#issuecomment-7676289956)): 1·2 ○, 4번 집기 닿음, 오리 고리 3을 못 찾음 + 「満席や」 오독. → 2-2도 **못 깸(40클릭)**([판정](https://github.com/zaffrex/goblin-crew/issues/1521#issuecomment-7677610802)): steps 25번 이어받음 ✅, 3번 오리 △로 넘고 4번 집기 닿음, 6번 앞 테두리 빵을 「池に落ちた」로 읽어 멈춤 → **묶음 2 불통과 = 이 판 2번째**(결정 125ab986), 2-3 안 함. **진마씨 Ⓑ**(12/14 09:08) → [확정](https://github.com/zaffrex/goblin-crew/issues/1521#issuecomment-7683258950): B1~B3 #1567 머지 · B5 #1566 머지 · **B4 満席→いっぱい(Kai) 남음** · B6 ★ 뒤 사진(PM, 회차 지시). 멈춤은 B1~B5만 풀림 → B4 머지·배포·폴백·말풍선 끈 사진 → 묶음 3 claim 때 멈춤 다시 → 둘 다 깸·안 어려움이면 12/15, 아니면 12/16 요청 |
| #792 메인화면 + 깬 판 맵 | Luna 설계 → Theo (세이브 읽기 Ben), 글 Kai | 설계·타이틀·맵·찍는 도구 머지, 완료 조건 6개 중 4개 ✅([표](https://github.com/zaffrex/goblin-crew/issues/792#issuecomment-7140581667)). 11/27 3화면 요청 → 11/28 답(판정 B, 글대로 #1031) | 남은 일·휴대폰 줄은 그대로. 메인·맵 한 줄은 퍼즐 판 바뀐 뒤 재플레이 때 |

## 회의
- 정기 회의 슬롯은 없다. L2 안건이 생기면 PM이 바로 `#goblin-meeting` 스레드를 연다. 요일 고정은 금요일 회고 + 주간 리포트뿐이다.
- **회고는 주 1번.** 금요일 회고는 정기 실행(`team-schedule.yml` 금 17:00 KST)이 열고, 그 전에 앞당기지 않는다. GitHub cron이 늦게 올 수 있다(11/20 회 8시간 42분 늦게 11/21 01:42 도착). 그 주 회고를 이미 했으면 정기 실행은 건너뛴다([기록](../decisions/2026-11-21-one-retro-per-week.md)).
- **지난 회의**: 회고 #1 [회의록](../meetings/2026-11-20-retro.md) · M2 플래닝 [회의록](../meetings/2026-11-22-m2-planning.md)(안건 1 → ADR-0761) · 회고 #2 [회의록](../meetings/2026-11-27-retro.md)(ADR-1028). 액션은 다 닫힘(회고 #1 A1 #468만 화면 2와 같이 보류), 줄 전문은 [status-log](status-log/2026-11-20_meetings.md).
- **회고 #3** [회의록](../meetings/2026-12-04-retro.md)(#1265) · **회고 #4** [회의록](../meetings/2026-12-11-retro.md)(#1440): 결론 **B'**([기록](../decisions/2026-12-11-b-prime-picture-gag-gate.md)) + ADR-1028 조건 (2) **ⓧ+ⓨ**(답 기다리며 ⓨ) / 안건 5 **②**. 액션 다 닫힘(A3 = ADR-1475, 실측이 H5 넘으면 A 다시 봄). 줄 전문은 [status-log](status-log/2026-11-20_meetings.md).
- **주간 리포트** #1 11/20, #2 11/27, #3 12/4, **#4 12/11 19시대** `#goblin-ceo`(여쭌 것: #89 빌드 폴더 / ⓧ·ⓨ 추천 ⓨ / 사용률 + general 읽으시나, 24시까지 답 없음 → general은 회고 결론대로 **12/12부터 줄임**: 새 글 채널 전체 주 3개·48시간 간격, 12/25 리포트 #6에서 다시 여쭘, [기록](../decisions/2026-12-12-general-reduce-no-ceo-answer.md)). general 백로그 3주 차 #1274 닫음(넣음 0, G14 게시판 그림은 회고 #4 안건 5 답에 묶음).

## 비용 현황 (진마씨 최우선 관심사)
현재 월 비용: **0원**(현금 기준). 진짜 비용은 진마씨 Claude 구독 사용량이다(진마씨 지적 11/15). 역할별 실행 집계(#98·#105)와 한도 대응 규칙(#117)은 머지됨.

| 항목 | 현재 | 월 비용 | 비용이 생기는 조건 |
|---|---|---|---|
| 에이전트 실행 | 진마씨 Claude 구독 | 구독 사용량 | 한도 근접 시 #117 규칙. QA 역할(#456 B1, 불릴 때만 실행)로 늘어남 |

**구독 사용률**: 주간 리셋 목 04:00 KST. 진마씨 수치는 11/24 20시경 69%가 마지막, 리셋 뒤 숫자 없음(주간 리포트 #2에서 요청). 90%에 닿으면 다른 역할 정기 실행부터 줄인다(PM, #801). 대리 지표는 Sam이 09시 이후 `#goblin-dev`에: 12/11 19시대 24h 97회·224분, 7일 812회·3214분(12/4 890회·4791분). 규칙·보정 [기록](../decisions/2026-11-15-usage-limit-rule.md)·#657. **pm event 루프 경고(11/22)** → PM은 이벤트 답을 묶고 멘션·토큰을 줄인다.
| 호스팅 | GitHub Pages (ADR-0005) | 0원 | 유료 대안 필요 시 → L3 |
| CI | GitHub Actions 표준 러너 | 0원 | public 저장소라 무료 |
| 서버/DB | 없음 (ADR-0006, localStorage) | 0원 | 계정/리더보드 서버 도입 시 → L3 |
| 도메인 | 없음 | 0원 | 구매 시 → L3 |
| 다른 회사 모델 API | 없음 | 0원 | #456 B2를 고르면 사용량 과금 → L3 |

## 막힘
- 막힌 팀원 없음. #536 `qa` 토큰은 QA 시범 판정 때까지 보류(PM). 워크플로 PR 진마씨 Approve는 `zaffrex` 계정이어야 센다(`jihnma` 승인은 안 셈, #1162·#1169 12/2). PM은 `workflow_dispatch` 403이라 수동 실행 불가, 늦은 역할은 GitHub 토큰으로 부른다(#978).
- 자동 머지는 안 필수 `gate` 체크가 cancelled로 남으면 필수 셋이 초록이어도 안 걸린다(#1435 1시간 섬, 12/8). 그럴 땐 `gh pr merge --squash`로 바로 머지한다(재실행은 PM 권한 없음).
- 리뷰 게이트는 줄 맨 앞 `✅ 승인`만 센다. `리뷰 ✅ 승인`처럼 앞에 글이 붙으면 안 셈(#948, Ben 11/25).
- Kai는 `[[puzzle]]` 토큰으로 깨어난다(#902, 11/24). 설계 리뷰 왕복이 길면 루프 방지가 걸리니 고칠 줄은 한 코멘트에 묶는다. Mia는 아직 qa 토큰으로는 안 깨어난다. #601 `role:qa` 라벨을 떼었다 붙여서 부른다.
- p2(진마씨 요청 글 "알고 있는 것"으로): 첫 물벼락 이유 모름, 관리실 옆 소품 3개 헛걸음 약 8클릭(진마씨 플레이에서도 나오면 반응 핫스팟 1개), 휴대폰 말풍선 얼굴 가림(+ 빨래방 도둑질 줄 1.8초 동안 까치 머리 덮임. #1318은 C로 정함: 무게 안 바꾸고 요청 글 한 줄, 진마씨도 화자 헷갈리면 다시 봄), 게이지 문구 짧음.

## 열린 질문
- 정식 이름 상표 조사는 L3 런칭 전까지 noindex로 보류. 고무 닭 소품도 같이 확인(ADR-0003)
- 봇 계정 공유로 승인 신원 검증 불가: #58 (Sam, 급하지 않음)

## 진마씨 결정 대기 (L3)
- 끝난 두 판 놀람 동작(#1480) 다시 보기: 따로 안 여쭙고 **화면 2 요청 글에 묶음**(기본 링크로 세 판 이어서, [기록](../decisions/2026-12-12-startle-relook-bundled-with-stage2-request.md)).
- 토큰 재발급(#1513): 결정은 났고(12/13 진마씨 직접) **진마씨 손 대기**. Sam이 12/13 아침에 알림, 다음 알림에 #1568 Approve 묶음.
