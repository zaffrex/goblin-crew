---
schema: 1
id: ec3915b4-7d2c-411c-8a71-a07426e62cf4
title: 화면이 바뀌어 안 쓰게 된 엔진 기능의 테스트는 옛 화면 데이터를 src/core/testdata/에 얼려 두고 그걸로 계속 돌린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: engine-test-fixtures
scope: [src/core/testdata/**, src/core/*.test.ts, tests/art/laundromat-timing.test.ts, tests/art/lent-hand.test.ts, tests/art/wind.test.ts]
revisit_when: 얼린 데이터로만 도는 엔진 기능을 새 화면이 다시 쓰면 그 테스트를 새 화면으로 옮기고 픽스처를 지운다. 엔진 기능 자체를 빼면 테스트와 픽스처를 같이 지운다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 빨래방 v3(#1181)로 v2가 처음 쓰던 엔진 기능(keep 상자, prop 젖음, walkUp, variants hint: false, 바람 wind, lent 손 빼기, 진입 hold)을 실제 화면이 안 쓰게 됐다. 이 기능 테스트는 지우지 않고, main `ab5cc0b`의 v2 화면·시트 메타·글을 `src/core/testdata/laundromat-v2.{screen,objects,ja}.json`에 얼려 두고 그걸로 돌린다.
- 픽스처는 고치지 않는다. 사용처와 지울 조건은 `src/core/testdata/README.md`에 적는다.
- core 테스트는 JSON import로, `tests/art/`는 readFileSync로 읽는다(core는 node:fs 금지).

## 이유
- 엔진 기능은 남아 있어서 회귀 테스트가 필요하다. 실제 그림·타이밍 데이터로 잰 숫자(바람 틱, keep 상자 거리 1~5px, lent 줄)는 합성 데이터로 다시 만들면 같은 걸 보는지 확인하기 어렵다.

## 검토했지만 택하지 않은 안
- 테스트 삭제: 기능이 남는데 회귀를 못 잡는다.
- 합성 데이터로 다시 쓰기: 작업량이 크고, 실제 그림 값(칸 길이, 부리 점, keep 상자)을 다시 꾸며야 한다.