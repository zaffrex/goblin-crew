---
schema: 1
id: 32f4356b-6b20-44ac-998d-c2fd91aba144
title: 장면 테스트의 '대기열 빌 때까지' 루프는 isBusy 대신 상한 있는 stillBusy(20,000번)로 돌리고, ci.yml timeout은 건드리지 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: test-busy-loop-guard
scope: [src/core/testkit.ts, src/core/**/*.test.ts, src/engine/**/*.test.ts, tests/**/*.test.ts]
revisit_when: 20,000틱 넘게 busy여야 하는 테스트가 생길 때, 또는 ci.yml에 timeout-minutes를 넣을 때(진마씨 Approve 필요)
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1221
  - pr: zaffrex/goblin-crew#1219
---
## 결정
- 장면 테스트에서 "대기열이 빌 때까지 틱" 루프의 조건은 `isBusy(s)` 대신 `src/core/testkit.ts`의 `stillBusy(s)`를 쓴다. 뜻은 같고, 같은 판(`SceneState`)에서 쉬지 않고 `BUSY_LOOP_LIMIT`(20,000)번 넘게 busy면 던진다. busy가 아닌 걸 한 번 보면 셈이 0으로 돌아간다.
- 이미 자기 상한이 있는 루프(`for (let i = 0; i < N && isBusy(s); i++)`, `scene.test.ts` `idle`)는 그대로 둔다.
- `.github/workflows/ci.yml`에 `timeout-minutes`를 넣는 건 이번에 하지 않는다.

## 이유
- vitest `testTimeout`은 동기 무한 루프를 못 끊는다. `ci.yml`에 `timeout-minutes`가 없어 기본 360분이라, 회귀로 대기열이 안 비면 CI가 실패 대신 6시간 매달리고 그 PR 자동 머지도 멈춘다(#1219 Sam 리뷰).
- 루프 조건만 바꾸면 본문(`continue`, 틱 순서)을 안 건드려서 51곳을 기계적으로 바꿀 수 있다.
- 20,000틱 = 333초로, 지금 가장 긴 연출(빨래방 클리어 646틱)보다 30배 넘게 크다.

## 당시 상황과 제약
- 상한 없는 `while (isBusy(s))`가 9파일 51곳, 이미 상한 있는 파일별 `settle` 헬퍼(3000~20,000)도 여러 개 있었다.
- `ci.yml`은 CODEOWNERS 대상이라 진마씨 Approve가 있어야 머지된다.

## 검토했지만 택하지 않은 안
- `ci.yml` `timeout-minutes`: 매달림 시간만 줄고 실패 위치를 안 알려 주며, 진마씨 Approve가 필요하다. 나중에 같이 넣어도 된다.
- 콜백형 `settle(d, s, each)`: 본문이 틱 전에 읽는 루프(`scene.test.ts` 62·392줄)와 `continue`를 고쳐 써야 해서 바꾸다 틀릴 위험이 크다.
- 제너레이터 `for (const _ of whileBusy(s))`: typescript-eslint `no-unused-vars`가 안 쓰는 루프 변수를 막는다.
- lint 규칙으로 `while (isBusy(` 금지: 이번 위험 크기에 비해 과하다.