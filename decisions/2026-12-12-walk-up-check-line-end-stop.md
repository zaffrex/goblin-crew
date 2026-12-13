---
schema: 1
id: bad598b5-ee26-44f3-bd91-f84aaa351c2d
title: 바닥 걷기 도착점 규칙은 그대로 두고, 놓은 뒤 걸어오기 검사의 96px 셈에서 줄 끝 멈춤(출발 쪽, 동료·놓인 물건에 4px 이하로 붙어 섬)은 뺀다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: floor-walk-stand-point
scope: [src/core/scene.ts, tests/content/placed-visible.test.ts, docs/design/ui-interaction.md]
supersedes: a2ad6f01-f1cc-4f22-80c3-7cfe8a95eb30
related: [1f7b3354-4613-48f9-bf1d-c80795669e7a, f72b0302-b1bc-43cc-a7cb-360434d4eb1b]
revisit_when: 줄 끝 멈춤 최대가 126px를 넘는 화면이 나오거나(로그 [placed-walk-up]), 플레이(Mia·진마씨)에서 "누른 데로 안 간다"가 나오거나, 놓인 물건이 몸 뒤로 숨었다는 기록이 다시 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
  - issue: zaffrex/goblin-crew#1283
  - issue: zaffrex/goblin-crew#802
---
## 결정
- 엔진 규칙은 결정 a2ad6f01 그대로다: `standAside`는 동료 몸과 안 겹치고 놓인 물건은 가로로 폭의 반 넘게 안 덮는 가장 가까운 x로 비켜 선다(같으면 왼쪽, y 그대로, 둘 다 만족하는 곳이 없으면 동료만 피함).
- 바뀌는 것은 검사 줄 하나다. `tests/content/placed-visible.test.ts` 걸어오기 검사에서 도착 x가 누른 x의 **출발 쪽**이고, 누른 쪽으로 가장 가까운 동료 몸·놓인 물건 상자와 도착 몸 사이 가로 틈이 `LINE_END_GAP`(= `APPROACH_GAP` 2 + 2 = 4px) 이하이면 "줄 끝 멈춤"으로 따로 세고 96px 셈에서 뺀다.
- 너머로 돌아간 거리, 앞에서 멈췄지만 줄과 4px 넘게 떨어진 거리는 그대로 96px 이하여야 한다. 놓인 물건 50% 이상 보임 기준도 그대로다.
- 팀 기록: `docs/decisions/2026-12-12-walk-up-check-line-end-stop.md`, 설계 `ui-interaction.md` 5-2-5절 개정 2026-12-12.

## 이유
- 96px 줄은 "누른 데로 안 간다"(Luna #1283), 즉 누른 곳 **너머로** 돌아가는 그림(빨래방 プピ 122~159px)을 막으려던 것이다.
- 공원 분수 v2(#1499)에서 부스러기·ノビー·プピ가 왼쪽 구석에 몰린 판에 ズッシー가 오른쪽에서 와 구석 바닥을 누르면 145에 선다(126px). 몰린 곳 바로 앞 사람 줄 끝에 선 그림이라 그렇게 안 읽힌다(Luna (가)).
- 재 보니: 공원 2,400회 중 96 셈 최대 76px, 줄 끝 874회(최대 126px). 빨래방 17,730회 중 96 셈 최대 79px, 줄 끝 8,020회(최대 93px).

## 검토했지만 택하지 않은 안
- 공원 왼쪽 구석만 알려진 예외 126: 같은 화면의 진짜 너머 돌기가 예외에 묻힌다.
- 엔진이 동료 몸을 조금 겹쳐 덜 비킴: 1배 픽셀에서 몸 둘이 한 덩어리로 보이고 얼굴·놓인 물건을 덮기 쉽다.