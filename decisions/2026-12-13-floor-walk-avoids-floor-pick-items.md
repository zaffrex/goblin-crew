---
schema: 1
id: ae36934f-279c-4ced-a452-3071733d91cb
title: 바닥 걷기 도착점은 바닥 집는 물건(pick 대상)도 폭의 반 넘게 안 덮되, 48px 안에서 비킬 수 있을 때만 그렇게 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-13
owner: "@zaffrex"
topic: floor-walk-stand-point
scope: [src/core/scene.ts, src/core/sceneStandAsideChain.test.ts, tests/content/placed-visible.test.ts, docs/design/ui-interaction.md]
supersedes: bad598b5-ee26-44f3-bd91-f84aaa351c2d
related: [a2ad6f01-f1cc-4f22-80c3-7cfe8a95eb30, 490c1064-25d8-47e2-9a36-448c6a4a07f7, f72b0302-b1bc-43cc-a7cb-360434d4eb1b]
revisit_when: 플레이(Mia·진마씨)에서 "누른 데로 안 간다"나 바닥 물건이 몸에 가려 안 보였다는 기록이 다시 나오거나, 공원 K2로 부스러기 자리가 바뀌어 48px 안에 비킬 곳이 없는 경우가 생기거나, 집는 물건이 아닌 바닥 대상(봉지 등)이 가려지는 기록이 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1521
  - issue: zaffrex/goblin-crew#802
  - issue: zaffrex/goblin-crew#1283
---
## 결정
- 결정 bad598b5의 내용(엔진 규칙은 a2ad6f01 그대로: `standAside`는 동료 몸과 안 겹치고 놓인 물건은 폭의 반 넘게 안 덮는 가장 가까운 x, 같으면 왼쪽, y 그대로, 둘 다 없으면 동료만 피함 / 걸어오기 검사 96px 셈에서 줄 끝 멈춤은 뺌)은 그대로 이어받는다.
- 더하는 것: `standAside` 맨 앞 단계. 바닥 집는 물건(`do.pick` 규칙 대상 중 지금 화면에 있고 상자 아래 끝이 `HIGH_TARGET_LINE` 아래인 것, `lowPickNow`)도 놓인 물건과 같은 "가로로 폭의 반 넘게 안 덮음" 기준으로 본다.
  - 동료·놓인 물건·집는 물건을 다 만족하는 가장 가까운 x가 누른 x에서 `STAND_ASIDE_CHAIN_MAX`(48px) 안이면 거기 선다.
  - 아니면 예전 규칙(동료 + 놓인 물건 → 동료만) 그대로다.
- 검사: `src/core/sceneStandAsideChain.test.ts`(공원 v2 부스러기 근처 바닥 396회에서 반 넘게 덮음 0회, 비킨 거리 48px 이하). 설계 `docs/design/ui-interaction.md` 5-2-5절 개정 2026-12-13.

## 이유
- Mia 묶음 1-2 실행 21(#1521, Luna 메모): ズッシー로 쓰레기통 앞 바닥을 누르자 장화가 부스러기 더미를 덮어 노란 줄 1~2줄만 남았다. 부스러기는 놓인 물건이 아니라 처음부터 바닥에 생긴 핫스팟이라 #1283 규칙 밖이었다.
- 재 보니 공원 부스러기 근처 바닥 396회 중 98회가 더미 상자 폭의 반 넘게 덮었고, 고친 뒤 0회, 가장 크게 비킴 19px다.

## 당시 상황과 제약
- 묶음 1 불통과 뒤 고칠 묶음(K1~K4) 단계라 화면 머지 멈춤이 풀려 있다. 빨래방은 진마씨 "가"로 끝난 판이라 걷기 그림이 되도록 안 바뀌게 했다.

## 검토했지만 택하지 않은 안
- 사슬 대상 전부(`chainTargets`, 비켜 서기 490c1064와 같은 목록): 빨래방 셔터·건조기·자판기처럼 사람이 앞에 서도 되는 키 큰 대상까지 들어가 빨래방 걸어오기 검사가 79 → 108px로 96 상한을 넘었다(96 안으로 자르면 96px로 상한에 붙음).
- 집는 물건, 상한 없이: 빨래방 가장 크게 비킴 79 → 86px, 줄 끝 최대 93 → 95px. 48px로 자르면 공원·빨래방 걸어오기 수치가 main과 같다.
- 행동 뒤 비켜 서기(`stepOffPoint`)가 이번 대상까지 피하게 하기(Luna K2 ③ 앞 절반, T8 プピ·T5 ズッシー): 정답 순서 밖이고 설 곳은 대상 옆이 원칙이라 이번엔 안 바꿨다.