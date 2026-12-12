---
schema: 1
id: f5d1e50f-3104-4d36-a167-cea31f22cf3f
title: 높은 대상 뒤 비켜 서기는 핫스팟 stepOffCover 비율까지 덮어도 되고, 공원 v2 분수 테두리에만 0.25를 단다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: step-off
scope: [src/core/scene.ts, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, content/screens/park_fountain.json, tests/art/park-fountain-step-off-cover.test.ts]
related: [490c1064-25d8-47e2-9a36-448c6a4a07f7, 887be873-8060-48a2-ae20-1fe2b42661c1, b084e358-c2b7-4b60-b625-737ef08d1f21]
revisit_when: Mia나 진마씨가 "분수를 눌렀는데 사람이 골라졌다"고 적거나, 다른 화면이 넓은 띠 사슬 대상 때문에 96px 넘게 되돌아 걷는 경우
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
  - issue: zaffrex/goblin-crew#802
---
## 결정
- `HotspotDef.stepOffCover?: number`(0 초과 1 미만)를 더한다. 이 필드를 단 대상은 `stepOffPoint`의 피할 목록에서 빠진다. 대신 몸이 그 상자 폭의 이 비율까지만 덮게 따로 본다.
- 적용 범위는 온 쪽 끝까지 찾는 갈래뿐이다(높은 대상이고, 바닥으로 내려온 대상도 `hold` 낮은 그림도 없을 때). 가까운 곳 갈래와 `makeRoom`은 그대로다.
- 데이터는 `park_fountain` `fountain`의 `"stepOffCover": 0.25` 한 줄이다. `crumbs_rim`·`duck`은 그대로 피한다.
- 결정 490c1064(사슬 대상은 피함)는 이 필드를 단 대상만 빼고 그대로다.

## 이유
- 공원 v2 분수 테두리(192px)가 사슬 대상이 됐다. 그 뒤 비켜 서기가 띠를 다 피하느라 T6 ノビー가 136px, 6번(정답 길) プピ가 188px를 되돌아 걸었다.
- 바꾼 뒤에는 T6 59px이고, 6번은 220에 그대로 남는다.
- 빨래방(161건)과 튜토리얼(46건)은 바뀐 것이 0이다.

## 검토했지만 택하지 않은 안
- (가) 그대로 두기: 정답 길에서 눈이 걷는 몸으로 끌려 내려온다.
- (나) 넓은 띠는 엔진 규칙으로 1/4까지 덮게 하기: 빨래방 `shutter`도 걸려서 끝난 판의 비켜 서기가 407에서 146으로 바뀐다.
- 가까운 곳 갈래에도 켜기: T4 시작 자리 봉지 쿵이 372(22px)에서 301(93px, 동료 둘을 건넘)로 바뀐다.