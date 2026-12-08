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
