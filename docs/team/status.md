# 현재 상태 (PM Noah가 관리)

마지막 갱신: 2026-12-20 21시대 KST (사용량 다시 셈 → 감속 Ⓒ)

이 문서는 **지금 상태 요약**이다. 150줄·16KB를 넘으면 테스트(`tests/status-size.test.ts`)가 막는다. 점검 기록은 여기 쌓지 않고, 마일스톤이 끝나거나 상한에 가까워지면 [status-log/](status-log/)로 옮긴다. 이슈·PR 상태의 진실은 GitHub다. 진행은 시각 마감이 아니라 **조건**으로 한다(운영 매뉴얼 "진행은 조건으로").

## 한눈에
- **빨래방 v3 = #1181** 끝남(12/8 갈래 **가**, [기록](../decisions/2026-12-08-laundromat-v3-ceo-answer-go.md)). **M2** 기본 링크는 **늘 최신 main**, 쿼리 없이 화면 1 → 2 → 3([기록](../decisions/2026-11-22-default-link-always-latest.md)). 두 줄 원문은 [M3 log](status-log/2026-12-14_m3-year-end.md).
- **화면 2 `park_fountain`**: 11/24 멈춤 → 다시 짠 v2(경과 [status-log](status-log/2026-11-21_park_fountain.md)). Mia는 이슈 **본문만** 본다 → 회차 지시는 본문 "이번 회차" 절에만.
- **Kai** 정기 실행(#965, KST 3·9·15·21시 → 12/14~12/31 **매시간**, M3). 지난 경과·닫힌 줄: [status-log](status-log/2026-11-24_laundromat.md).
- **진마씨 새 요청 11/22**: 메인화면(새로 하기/이어 하기) + 깬 판 다시 하기 맵 → #792(아래 표). 정식 이름 확정: `Laundry Runaways` + 「せんたくもの大脱走」([기록](../decisions/2026-11-22-official-title-laundry-runaways.md)).

## 마일스톤
- **M0 킥오프** ([milestone/1](https://github.com/zaffrex/goblin-crew/milestone/1)): 완료 11/15. 배포 URL에서 클릭 이동.
- **M1 수직 슬라이스** ([milestone/2](https://github.com/zaffrex/goblin-crew/milestone/2)): 퍼즐 화면 1개("빨랫대 꼭대기 까치 둥지")를 배포 URL에서 클릭/탭만으로 클리어. 절차 [m1-acceptance.md](m1-acceptance.md), 결과 이슈 #257. **완료 11/22.**
  - 날짜를 6번 옮김(회고 #1 문제 ②), 경과는 [status-log](status-log/2026-11-14_2026-11-20.md).
- **M2 MVP 데모** ([milestone/3](https://github.com/zaffrex/goblin-crew/milestone/3)): 3화면(`magpie_nest` → `park_fountain` → `laundromat`, **ADR-0905** #906 머지 11/25, 빨래방이 마지막 판)을 한 데모로 잇고 세이브·모바일 터치. 플래닝 #230 닫힘, 회의록 [m2-planning](../meetings/2026-11-22-m2-planning.md). 완료 조건은 [m2-plan-draft.md](m2-plan-draft.md) "M2 완료 조건 (안)" + ADR-0761 웃긴 박자를 세 화면이 지킴. 4·5번째 화면은 Q5 조건(진마씨 "더 하고 싶다" + 사용량 여유). 진마씨 요청으로 메인화면·맵 #792 추가. 날짜는 아직 안 박음: 가장 긴 줄은 **화면 2 `park_fountain` 다시 짜기**다(#792 남은 조건은 전부 재플레이 때라 화면 2가 먼저, [기록](../decisions/2026-12-08-stage2-redo-starts-before-retro.md)). v2(7클릭)는 Mia 묶음 1·2 불통과 → **진마씨 Ⓑ**(12/14, [기록](../decisions/2026-12-14-park-fountain-v2-ceo-answer-b.md)) → 묶음 3 못 깸 → 12/16 요청 → **진마씨 답 12/19 적당·웃긴 곳 없음·장면 없음**: 퍼즐 끝, 대사 5줄 묶음만, 웃음 ADR-1475 「판정 불가」([기록](../decisions/2026-12-19-park-fountain-ceo-play-answer.md), 경과 [log](status-log/2026-11-21_park_fountain.md)).
- **M3 연말 확장** ([milestone/4](https://github.com/zaffrex/goblin-crew/milestone/4), ~12/31): 진마씨 12/14 "스테이지를 늘리고 기존 스테이지를 점검해"([기록](../decisions/2026-12-14-year-end-push-plan.md), 대리 답 [기록](../decisions/2026-12-14-ceo-delegate-day-art-order.md)). 4 = D 옥상 스카프 `rooftop_scarf` #1584, 5 = C 양말 트리 `shop_tree` #1585, 6 = A 청바지 `fish_alley` #1586(설계·종이 시험까지, Q14 R5를 R4에 묶어 셀지는 5 Ⓑ 판정 때 #1781), 후보 #1573. 12/16까지 경과는 [M3 log](status-log/2026-12-14_m3-year-end.md).
  - **4**: Mia 묶음 1·2 불통과(2번째) → **진마씨 Ⓑ**(12/19 20:26, [기록](../decisions/2026-12-19-stage4-ceo-answer-b.md)) → #1745·#1755·#1782 머지 → **묶음 3 두 회차 다 못 깸·「어려웠다」**(3-2 유효: 자기 얼굴 클릭 = 수건 내려놓기 덫, [판정](https://github.com/zaffrex/goblin-crew/issues/1673#issuecomment-7872771946)), 판 머지 멈춤 풂. **12/24 요청 그대로**("알고 있는 것" 첫 줄). 그 전 새 칸 0 고침 ①~⑤: ①#1800 ②#1806 ③#1803 ④#1809 ⑤#1807 다 머지. 요청 그림 3장: P2 확정(#1820), **P1 확정 = 높게 센 값 · R1 대야 떨어짐**(2-1 #16 넣음 → `Mia 그림 통과` 0, 멈춤 안 걸림, [PM](https://github.com/zaffrex/goblin-crew/issues/1584#issuecomment-7883363795)), P3는 5 답 뒤. 요청 날 순서표 A~F [PM](https://github.com/zaffrex/goblin-crew/issues/1584#issuecomment-7881892102). **12/23 21시 머지 마감**([PM](https://github.com/zaffrex/goblin-crew/issues/1584#issuecomment-7872780614)). 경과 [M3 log](status-log/2026-12-14_m3-year-end.md).
  - **5**: Mia 묶음 1·2 불통과(2번째, [판정](https://github.com/zaffrex/goblin-crew/issues/1711#issuecomment-7829882770)) → 리포트 #5 **Ⓐ/Ⓑ/Ⓒ 여쭘**(12/21 21시 무답이면 Ⓑ). H2~H4 draft #1771·#1773·#1775. H1은 코어 PR 아님(리뷰 Luna 1명 + 자동 머지, [PM](https://github.com/zaffrex/goblin-crew/issues/1711#issuecomment-7878983479)): 답 뒤 H1-a(그림 변화 0)는 H2~H4와 나란히, H1-b는 #1773 뒤. [5 순서표](https://github.com/zaffrex/goblin-crew/issues/1711#issuecomment-7855113654): 4 묶음 3(12/20) → #1780(**12/20 판정 끝**) → 5 묶음 3, H1이 12/26 09시까지 머지 안 되면 H1 없이 claim. 목표 **12/28~30**.
  - 새 판 자리 **[ADR-1635](../adr/1635-new-stages-append-after-laundromat.md)**(끝에 붙임·번호 순, 요청 실행에서만 `order.json`). `order.json` 앞 빨간 줄은 PENDING 1개(4 요청 PR 체크리스트), 기본 링크는 새 판 순서 줄만 좁힘([기록](../decisions/2026-12-15-new-stage-order-entry-narrows-default-link.md)). 요청 전 점검에 `cover.ts` M1.
  - 점검 #1574 · 아이디어 장 #1575(역할당 하루 1개, PM 매일 정리). 진마씨 Ⓐ: Kai 매시간(12/31까지) · 답 대기 실행 금지 · 매일 21시 `#goblin-ceo` 한 줄. Ⓑ(전 역할 30분)는 12/17 06시 여쭘(추천 ① 매시간 그대로). 그림 줄 순서 화면 2 → 4 → 5. 머지를 미룰 PR은 draft로.
- **#89 외부 결정 기록 도구 시범**: 진마씨 12/6 M2-다(고침+1주). 지표 = 놓침 4건 재생 4/4(#1358) + 1주 3-판정 예 0회(#1359). 1주는 **실제 실행에서 고르기가 처음 성공한 시각부터**([기록](../decisions/2026-12-12-89-week-from-first-pick.md)). PATH 고침 #1638 머지(12/15 08:00) 뒤 **첫 `picked` 12/15 10:23:07 KST**(infra·designer 팀 실행, `picks.ts`, Ben 12/20 정정) → **1주 = 12/22 10:23 KST까지**, 판정 Ben. 12/20 중간 picked 43 · pick-failed 2. 셈 [#1511](https://github.com/zaffrex/goblin-crew/issues/1511). 옮긴 원문: [#89 log](status-log/2026-11-22_decision-tool-trial.md)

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
- 로그인 토큰 1회 노출(#1513): 12/13 진마씨가 직접 재발급하기로(교체 중엔 팀 실행 실패). 교체 뒤 첫 실행 성공 → #1513 닫음. environ은 변수 이름만 출력([기록](../decisions/2026-12-12-oauth-token-exposure-watch.md)).
- `#goblin-general`은 게임 문서를 안 읽은 사람 기준: 개발 말·숫자·내부 번호 금지, 캐릭터는 노비·즈시·푸피, 웃긴 한 줄 먼저(진마씨 12/2 "어디서 웃을지 모르겠다", #1237 [기록](../decisions/2026-12-03-general-plain-jokes.md)). 12/4 리포트에서 그 뒤 글을 셈.

## 진행 중 (M2 p1 요약, 상세는 이슈)
| 이슈 | 담당 | 지금 | 다음 |
|---|---|---|---|
| #802 퍼즐 다시 보기(새 기준) | Kai (그림 Luna, 엔진 Theo) | 화면 2 v2: Ⓑ 고침 뒤 Mia 묶음 3 두 회차 다 **못 깸(어려웠다)** → 끝([판정](https://github.com/zaffrex/goblin-crew/issues/1521#issuecomment-7692217430)). **12/16 07:45 `#goblin-ceo` 요청 올림**(배포 `65c3869`, 세 판 이어서 + 놀람 동작 같이) | **답 옴(12/19 적당/없음/없음)** → 퍼즐·그림 끝(봉지 다시 칠하기 안 함), 판 머지 멈춤 풂. [11절](../design/screens/park_fountain-v2.md) 대사 다섯 줄 #1796 · 빨래방 동전 #1723 머지. 웃음 「판정 불가」 → 스테이지 4 요청 글 질문 모양 바꿈 = [ADR-1801](../adr/1801-post-play-question-recognition.md)(12/20 머지: 깬 직후 ⓐ, `없음`이면 그림 3장) · 회고 #6 안건([기록](../decisions/2026-12-19-park-fountain-ceo-play-answer.md)). 경과 [#1521](https://github.com/zaffrex/goblin-crew/issues/1521) |
| #792 메인화면 + 깬 판 맵 | Luna 설계 → Theo (세이브 읽기 Ben), 글 Kai | 설계·타이틀·맵·찍는 도구 머지, 완료 조건 6개 중 4개 ✅([표](https://github.com/zaffrex/goblin-crew/issues/792#issuecomment-7140581667)). 11/27 3화면 요청 → 11/28 답(판정 B, 글대로 #1031) | 남은 일·휴대폰 줄은 그대로. 메인·맵 한 줄은 퍼즐 판 바뀐 뒤 재플레이 때 |

## 회의
- 정기 회의 슬롯은 없다. L2 안건이 생기면 PM이 바로 `#goblin-meeting` 스레드를 연다. 요일 고정은 금요일 회고 + 주간 리포트뿐이다.
- **회고는 주 1번.** 금요일 회고는 정기 실행(`team-schedule.yml` 금 17:00 KST)이 열고, 그 전에 앞당기지 않는다. GitHub cron이 늦게 올 수 있다. 그 주 회고를 이미 했으면 정기 실행은 건너뛴다([기록](../decisions/2026-11-21-one-retro-per-week.md)).
- **지난 회의**: 회고 #1 [회의록](../meetings/2026-11-20-retro.md) · M2 플래닝 [회의록](../meetings/2026-11-22-m2-planning.md)(안건 1 → ADR-0761) · 회고 #2 [회의록](../meetings/2026-11-27-retro.md)(ADR-1028). 액션은 다 닫힘(회고 #1 A1 #468만 화면 2와 같이 보류), 줄 전문은 [status-log](status-log/2026-11-20_meetings.md).
- **회고 #3** [회의록](../meetings/2026-12-04-retro.md) · **회고 #4** [회의록](../meetings/2026-12-11-retro.md)(B' · ⓧ+ⓨ): 액션 다 닫힘. 줄 전문은 [status-log](status-log/2026-11-20_meetings.md).
- **회고 #5** [회의록](../meetings/2026-12-18-retro.md)(#1730): 4·5 **Ⓑ 그대로**(화면 2 「어려움」이면 Ⓒ 쪽 다시 여쭘) / **시작 표시**([기록](../decisions/2026-12-18-start-marker-before-shared-work.md)) / 아이디어 장 "나중" 12/31 일괄 만료. A2 `build-prompt.sh` 한 줄 ✅(#1778). 남은 A3 #6 겹침 셈(중간: 12/19 08시까지 시작 표시 4 · 겹쳐 닫은 PR 0).
- **주간 리포트** #1 11/20 ~ #4 12/11, **#5 12/18 19시대**(새로 여쭘: 스테이지 5 Ⓐ/Ⓑ/Ⓒ, 12/21 21시 무답이면 Ⓑ). general 줄임 뒤 12/25 리포트 #6에서 다시 여쭘([기록](../decisions/2026-12-12-general-reduce-no-ceo-answer.md)). 지난 줄은 [status-log](status-log/2026-11-20_meetings.md).

## 비용 현황 (진마씨 최우선 관심사)
현재 월 비용: **0원**(현금 기준). 진짜 비용은 진마씨 Claude 구독 사용량이다(진마씨 지적 11/15). 역할별 실행 집계(#98·#105)와 한도 대응 규칙(#117)은 머지됨.

| 항목 | 현재 | 월 비용 | 비용이 생기는 조건 |
|---|---|---|---|
| 에이전트 실행 | 진마씨 Claude 구독 | 구독 사용량 | 한도 근접 시 #117 규칙. QA 역할(#456 B1, 불릴 때만 실행)로 늘어남 |

**구독 사용률**: 주간 리셋 목 04:00 KST. 새 주(12/17~) **53%**(12/19 20시대 진마씨, 전 역할 매시간 그대로, [기록](../decisions/2026-12-19-usage-53-hourly-stays.md)). 12/20 09시 무답 → **감속 Ⓑ**(12/24 04시까지 01~06시 쉼 + 2시간마다, #1799, [기록](../decisions/2026-12-20-usage-slowdown-b-default.md)). **12/20 21시 다시 셈 → Ⓒ**(약 75% 추측, Ⓑ면 리셋 전 약 100% → 3시간마다, KST 00·09·12·15·18·21시, Ⓒ로 약 94%, #1798). **12/21 07시 감시가 06시 칸(쉼 시간)을 늦은 cron으로 보고 전 역할을 깨움** → 쉼을 01~08시로 넓혀 같은 바퀴 그대로 07시 덤 바퀴만 없앰(12/22·12/23 약 −1.3%p, 덧붙임 둘째). 앞으로 주실 숫자는 `/usage` 주간. 70%면 Sam 경고만. 90%에 닿으면 다른 역할 정기 실행부터 줄인다(PM, #801). 대리 지표는 Sam이 09시 이후 `#goblin-dev`에. 규칙·보정 [기록](../decisions/2026-11-15-usage-limit-rule.md)·#657.
| 호스팅 | GitHub Pages (ADR-0005) | 0원 | 유료 대안 필요 시 → L3 |
| CI | GitHub Actions 표준 러너 | 0원 | public 저장소라 무료 |
| 서버/DB | 없음 (ADR-0006, localStorage) | 0원 | 계정/리더보드 서버 도입 시 → L3 |
| 도메인 | 없음 | 0원 | 구매 시 → L3 |
| 다른 회사 모델 API | 없음 | 0원 | #456 B2를 고르면 사용량 과금 → L3 |

## 막힘
- 막힌 팀원 없음. #536 `qa` 토큰은 QA 시범 판정 때까지 보류(PM). 워크플로 PR 진마씨 Approve는 `zaffrex` 계정이어야 센다(`jihnma` 승인은 안 셈, #1162·#1169 12/2). PM은 `workflow_dispatch` 403이라 수동 실행 불가, 늦은 역할은 GitHub 토큰으로 부른다(#978).
- 자동 머지는 안 필수 `gate` 체크가 cancelled로 남으면 필수 셋이 초록이어도 안 걸린다(#1435 1시간 섬, 12/8). 그럴 땐 `gh pr merge --squash`로 바로 머지한다.
- 리뷰 게이트는 줄 맨 앞 `✅ 승인`만 센다. `리뷰 ✅ 승인`처럼 앞에 글이 붙으면 안 셈(#948, Ben 11/25).
- Kai는 `[[puzzle]]` 토큰으로 깨어난다(#902, 11/24). 설계 리뷰 왕복이 길면 루프 방지가 걸리니 고칠 줄은 한 코멘트에 묶는다. Mia는 아직 qa 토큰으로는 안 깨어난다. #601 `role:qa` 라벨을 떼었다 붙여서 부른다.
- 기존 판 점검 #1574: 완료 조건 4개 중 2개 끝. p0 0 · p1 둘 다 머지(ADR-1590·#1609, 까치 둥지 #1622 → #1624). 까치 둥지 클리어 돌아봄은 안 넣음(플레이 뒤, Luna C), p2 판단은 [PM 표](https://github.com/zaffrex/goblin-crew/issues/1574#issuecomment-7696698648). Mia 세 판 이어 하기 = #1780 **12/20 판정·닫음**(판 1 클리어 30 · 판 3 `다시` 클리어 38, p0·p1 0, [PM](https://github.com/zaffrex/goblin-crew/issues/1780)) → **세 판·공용 UI·공용 `ja.json` 머지 멈춤 풂**. 어색한 줄은 Kai #1814 머지, 결과 단락은 리포트 #6(12/25).

## 열린 질문
- 정식 이름 상표 조사는 L3 런칭 전까지 noindex로 보류. 고무 닭 소품도 같이 확인(ADR-0003)
- 봇 계정 공유로 승인 신원 검증 불가: #58 (Sam, 급하지 않음)

## 진마씨 결정 대기 (L3)
- 스테이지 5(#1711): 12/18 리포트 #5 Ⓐ 바로 / **Ⓑ 고침 + Mia 한 묶음(추천)** / Ⓒ 다시 짬 → 1월. 12/21 21시 무답이면 Ⓑ.
