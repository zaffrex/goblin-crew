---
schema: 1
id: 7475f7ce-dc91-4088-9aac-256dca05cdf7
title: G3 칸당 21px는 모든 화면 물건 anim·반복에 vitest로 걸고, 넘는 것은 이유 낱말·px·ms 고정 목록에 두며 run 아닌 느린 도착은 slow 이유를 적는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: art-checks
scope: [tests/art/motion-step.test.ts, art/scenes/**, public/scenes/*-objects.json]
related: [6182ce95-8bd8-4be7-b960-0f64e9a2021d]
revisit_when: 상자 재기 오탐(한 칸에 조각 여럿)으로 새 예외가 화면마다 2개 넘게 늘거나, Luna가 slow 줄의 anim을 순간이동으로 판정할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1570
  - pr: zaffrex/goblin-crew#1583
  - issue: zaffrex/goblin-crew#1574
---
## 결정
- 설계 G3 "칸당 21px 안"은 공원·빨래방 설계 표만이 아니라 **모든 화면 물건 시트 anim(`variants` 포함)과 멈춘 모습 반복(`loop`, 끝 → 처음 포함)의 기본값**이다. 캐릭터 시트는 밖이다(Luna #1570 답 1).
- 검사는 `tests/art/motion-step.test.ts`. 재는 법: 이웃 칸 그린 상자의 왼·오른 끝 중 덜 움직인 쪽(dx), 위·아래 끝 중 덜 움직인 쪽(dy)의 큰 값.
- 넘는 anim은 `MOTION_ALLOW`에 **이유 낱말**(`flight`·`fall`·`throw`·`shake`·`run`·`bug`), **최대 px**, **넘는 칸 중 가장 긴 도착 ms**를 지금 값 그대로 적는다. 늘어도 줄어도 실패(래칫), 목록 밖 새 anim은 바로 실패.
- `bug`는 사라져 보이는 알려진 문제이고 `issue`(고칠 곳)를 꼭 적는다. 첫 적용 `laundromat/soap_vending.spill_coin`(#1574 p2).
- `run`·`bug`가 아닌 예외는 넘는 칸 도착이 90ms 안이어야 한다. 넘으면 `slow`에 이유를 적어야 통과한다. 첫 적용: `magpie.peck` 180ms, `magpie.twist` 120ms(둘 다 Luna 사진 판단 대기), `jacket.slide` 400ms(끝 칸 = 멈춘 모습, 빈 틈 2px), `dryer_3.duct_shake` 120ms(상자 오탐).

## 이유
- #1567에서 테두리 빵 끝 칸이 27px 뛰어도 vitest가 다 통과했다. 미리보기 스크립트에만 있던 기준이라 CI가 못 막았다(결정 6182ce95: 그림 고정 검사는 tests/art vitest).
- 이유 낱말을 같이 적어야 허용 목록 12줄이 "검사가 다 예외"로 안 보이고, 새 예외를 리뷰어가 낱말로 판단한다(Luna).
- 느린 큰 걸음은 순간이동으로 읽힌다(Luna). 다만 그대로 걸면 Luna가 통과로 본 4개가 걸려서, 막지 않고 이유를 글로 남기게 했다.

## 검토했지만 택하지 않은 안
- 도착 ≤ 90ms를 예외 없이 건다: peck·twist·jacket.slide·duct_shake 4개가 걸린다. 끝 칸이 멈춘 모습(400ms)인 경우나 상자 오탐까지 실패가 되어, 그림을 안 바꿀 이유로 테스트를 고치게 된다.
- 재는 법을 상자 빈 틈(두 상자가 안 겹치는 거리)으로: 오탐은 줄지만 이슈 본문·설계 표가 쓴 숫자(21px)와 기준이 달라져 G3 뜻이 바뀐다.
- 허용 목록에 숫자 없이 이름만: 이미 넘는 anim이 더 커져도 못 잡는다.

## 당시 상황과 제약
- 화면 2 묶음 3 머지 멈춤 중이라 테스트 파일 하나만 바꾼다(번들 0B). main `a2cdc1a` 실측: 80여 anim 중 12개, 반복 9개는 전부 21px 안.