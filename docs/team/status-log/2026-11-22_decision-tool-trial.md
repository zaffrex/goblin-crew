# status 기록: #89 외부 결정 기록 도구 시범 경과 (11/22~)

2026-12-06 22시 PM Noah가 `docs/team/status.md`에서 옮김(16KB 상한 #463, 빨래방 답 뒤 L1 묶음 줄 넣을 자리). 진실은 [#89](https://github.com/zaffrex/goblin-crew/issues/89) 이슈다.

## 2026-12-06 22시 옮긴 줄 (원문 그대로)

- **#89 외부 결정 기록 도구 2주 시범**: 11/22 14:19 켬(#742 #743). **12/6 실험 제공 쪽 판정**(계속/1주 연장/중단) → "계속"이면 M2 끝까지 켜 두고 팀 계속 사용은 M2 끝에 결정. 주간 리포트에 팀 기준선(#746) 숫자 중간 공유. **11/30 00:00 KST부터 고치기 전 결정 찾아보기 규칙**(`CLAUDE.md` 작업 루프 4번, 진마씨 11/27) → 숫자는 M2-가(도구만)/M2-나(도구+규칙). **12/1 진마씨 셈 보강**: 3번 옆 3-판정(사람 표시, [첫 셈](https://github.com/zaffrex/goblin-crew/issues/89#issuecomment-7300308562) 가 예 7/키워드 22) + 실제 찾아보기 호출 수 #1167(PR #1169 12/2 16:11 머지). **첫 실측(실행 23개): Edit/Write 실행 4개 중 고치기 전 찾아봄 0**, 12/6까지 PM은 재촉 안 함([셈](https://github.com/zaffrex/goblin-crew/issues/89#issuecomment-7343833238)). 12/4·12/6에 셋 나란히. **12/7부터 Beaket gate를 main 필수 체크로**(진마씨 12/2, #1223: B #1367 머지 12/6, A #1366 진마씨 Approve 대기 → C 진마씨 룰셋, 그 뒤 숫자는 M2-다). **12/6 진마씨 M2-다(고침+1주)**: 지표 = 놓침 4건 재생 4/4(#1358) + 12/7~ 1주 3-판정 예 0회, 둘 다 넘어야 출시 근거(#1359). Beaket 관련도순 요청 글·숫자 ADR 규칙 목록 [#89](https://github.com/zaffrex/goblin-crew/issues/89#issuecomment-7449468575) → #1361~#1363. [기록](../../decisions/2026-11-22-external-decision-tool-trial.md)

## 2026-12-07 11시 옮긴 구절 (원문 그대로)

PM Noah가 `docs/team/status.md` #89 줄에서 옮김(16KB 상한, Luna #1396 리뷰 제안).

> 12/7 01시 머지: H5/H6 검사 #1298(#1294 닫힘), ADR 규칙 기록 #1296 #1300 #1303 #1360 #1383. 0065·0096·0003·0006 기록 머지(#1385 #1387 #1391 #1394) → **#1290 닫힘**. 12/7 09시 기준 `beaket-gate`는 아직 필수 체크 아님(룰셋 필수 = `check`·`review-gate`), #1366도 진마씨 Approve 대기.

12/7 11시 다시 확인: 룰셋 필수 체크는 여전히 `check`·`review-gate` 둘(API `rules/branches/main`), #1366 리뷰 0.

12/7 12시 다시 확인: #1366은 진마씨 Approve로 12:13 KST 머지(A 끝). 룰셋은 아직 `check`·`review-gate` 둘(마지막 수정 11/14), C 남음.

12/7 13시 다시 확인: 진마씨가 13시쯤 룰셋 화면(세 칸 `check`·`review-gate`·`beaket-gate`)을 보내 주셨지만 13:04·13:45 API로는 아직 저장 전(필수 둘, 마지막 수정 11/14). `Save changes`를 `#goblin-ceo` 스레드로 여쭘. #1400이 수정 커밋 push 전에 자동 머지돼 12시 반영분이 빠져서 이 PR로 다시 넣음.

12/8 09시 확인: 룰셋 `main-protection` 저장 **12/8 08:28:59 KST**(`updated_at` 2026-12-07T23:28:59Z), 필수 = `check`·`review-gate`·`beaket-gate`, enforcement active. C 끝(#1223은 이미 닫힘). 저장 전 마지막 머지는 #1418(08:10 KST)이라 그때까지는 "gate 없음". 기록 [#89](https://github.com/zaffrex/goblin-crew/issues/89#issuecomment-7501020486).

## 2026-12-09 04시 옮긴 줄 (원문 그대로)

PM Noah가 `docs/team/status.md` #89 줄을 줄이고 옮김(16KB 상한까지 248B 남음, 12/9 01시 #1447에서 예고). 상대 링크만 이 폴더 기준으로 고침.

- **#89 외부 결정 기록 도구 시범**(11/22~): **12/6 진마씨 M2-다(고침+1주)** — 지표 = 놓침 4건 재생 4/4(#1358) + 12/7~ 1주 3-판정 예 0회, 둘 다 넘어야 출시 근거(#1359). `beaket-gate` main 필수 체크: A #1366(12/7 12:13 머지)·B·C 끝, **진마씨 룰셋 저장 12/8 08:28 KST**(필수 = `check`·`review-gate`·`beaket-gate`, [기록](https://github.com/zaffrex/goblin-crew/issues/89#issuecomment-7501020486)) → 그 전 머지는 "gate 없음", 리포트에 이 시각. **12/8 진마씨 Ⓑ**: 재생은 놓침마다 따로 셈(K3는 정답 둘 중 하나), 고침 뒤엔 사례마다 처음 3개 안, 357건은 참고 칸. Beaket 고침 투입 동의 → 1주는 고침 머지부터. 기록 고침 #1424. 사용량 출처는 실행기 구독 OAuth(API 키 없음, Sam 12/8)라 L3 아님. 고르기는 고칠 때만 불려서 재생에 `--tool edit` 추가 #1430 머지(기본 read 그대로, 지금 셋 다 0/4). Edit old/new_string 나눠 보내기 #1446 머지. **진마씨 12/9 00시대 Beaket 고침(#3264) 머지 알림** → 빌드 폴더는 팀 토큰 404라 진마씨께 브랜치 부탁, 오면 플러그인 PR → Sam 보안 → Approve. 고침 PR에서 payload 필드명(Edit `new_string`/Write `content`, diff `+`/`-` 나누기) 대조(Ben·Theo 우려). 재생 입력 diff는 #1409 #1410 머지 + 🔁 받은 커밋 기준(PM 후속, 넷 다 입력이 갈림). 고침 훅 payload 모양은 #1359에서. H5/H6 검사·ADR 규칙 기록 다 머지, **#1290 닫힘**(12/7, PR 목록은 log). 경과: [#89 log](2026-11-22_decision-tool-trial.md), [기록](../../decisions/2026-11-22-external-decision-tool-trial.md)


## 2026-12-14 09시 옮긴 줄 (원문 그대로)

PM Noah가 연말 계획(M3) 줄을 넣으려고 `docs/team/status.md` #89 줄과 #802 표 줄을 줄이고 옮김(16KB 상한). 상대 링크만 이 폴더 기준으로 고침.

- **#89 외부 결정 기록 도구 시범**(11/22~): **진마씨 12/6 M2-다(고침+1주)** — 지표 = 놓침 4건 재생 4/4(#1358, 12/8 Ⓑ 놓침마다 따로·고침 뒤 처음 3개 안) + 1주 3-판정 예 0회, 둘 다 넘어야 출시 근거(#1359). `beaket-gate` main 필수 체크는 **12/8 08:28 KST**부터(그 전 머지는 "gate 없음"). Beaket 고침 **#1500 머지 12/12 13:47 KST**(진마씨 빌드 브랜치, Sam 보안 ✅, 진마씨 Approve) → 1주는 아래 A대로 첫 성공부터, 결과는 끝나는 대로 #89 스레드. 재생은 사례 당시 기록만(Ⓐ, #1501 #1502, 도구 #1503·얕은 클론 #1509 머지). **고르기가 실제 실행에서 0회 성공**(훅 `claude -p`에 로그인 안 닿음, SCRUB, #1511) → 그 사이 재생 1/4는 무효. **진마씨 12/12 18:42 A**: 1주는 실제 실행에서 고르기가 처음 성공한 시각부터 다시 세고, 12/12 13:47 ~ 그 전은 "고르기 안 돎"으로 따로 적음([기록](../../decisions/2026-12-12-89-week-from-first-pick.md), 12/19까지 첫 성공 없으면 리포트 #5에서 여쭘). 첫 성공 셈 도구는 Ben #1520(Sam 일일 기록 tick에서 돌림). 고칠 길은 Sam 길 C′(래퍼 + 데몬, #1545 머지 12/13, 연결 PR #1568(Ben ✅)은 재발급과 한 번에 Approve 받게 미리 → 머지는 교체 뒤 [#1511](https://github.com/zaffrex/goblin-crew/issues/1511#issuecomment-7680310741)). 경과·옮긴 원문: [#89 log](2026-11-22_decision-tool-trial.md), [기록](../../decisions/2026-11-22-external-decision-tool-trial.md)

| #802 퍼즐 다시 보기(새 기준) | Kai (그림 비용 Luna, 엔진 Theo) | 화면 2 v2 **배포됨**: 설계 #1437 · 그림 9칸 · JSON #1499 `f7aa4d2`(코어 ✅ Ben·Kai) · 대사 #1528 `991f4a8`. 정답 7행동 배포본 폴백 0(PM 12/13). 말풍선 끈 사진 B' 통과(5번 #1532 뒤 다시 찍음) | 정답지 고정(#1558, 묶음 끝까지 안 바꿈) → #1521 **묶음 1 불통과**(1-1·1-2 못 깸, T3 뒤 멈춤, [판정](https://github.com/zaffrex/goblin-crew/issues/1521#issuecomment-7669981718)) = 이 판 1번째 | 고칠 안([기록](../../decisions/2026-12-13-park-fountain-v2-bundle1-fix-pick.md), K1 B·K2·비켜 서기) 배포 `07c9a92` → 2-1 **못 깸(40클릭)**([판정](https://github.com/zaffrex/goblin-crew/issues/1521#issuecomment-7676289956)): 1·2 ○, 4번 집기 닿음, 오리 고리 3을 못 찾음 + 「満席や」 오독. → 2-2도 **못 깸(40클릭)**([판정](https://github.com/zaffrex/goblin-crew/issues/1521#issuecomment-7677610802)): steps 25번 이어받음 ✅, 3번 오리 △로 넘고 4번 집기 닿음, 6번 앞 테두리 빵을 「池に落ちた」로 읽어 멈춤 → **묶음 2 불통과 = 이 판 2번째**(결정 125ab986), 2-3 안 함. **진마씨 Ⓑ**(12/14 09:08) → [확정](https://github.com/zaffrex/goblin-crew/issues/1521#issuecomment-7683258950): B1~B3 #1567 머지 · B5 #1566 머지 · **B4 満席→いっぱい(Kai) 남음** · B6 ★ 뒤 사진(PM, 회차 지시). 멈춤은 B1~B5만 풀림 → B4 머지·배포·폴백·말풍선 끈 사진 → 묶음 3 claim 때 멈춤 다시 → 둘 다 깸·안 어려움이면 12/15, 아니면 12/16 요청 |
