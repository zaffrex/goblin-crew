---
schema: 1
id: 25d5ac26-10ff-4528-9eae-7279549ba3df
title: 원거리 동사가 걸어갈 발 x는 핫스팟 변형 `walkUpX`(UI 전용)로 적고, 바닥/높은 대상 규칙보다 먼저 쓴다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: approach-walk
scope: [src/core/puzzle/types.ts, src/core/puzzle/validate.ts, src/core/scene.ts, src/core/interact.ts, content/screens/*.json]
related: [918736d7-6a84-41fc-86c5-a0360dd17af7, 609befad-d76c-446a-9d23-9e5a540cfedb]
revisit_when: "`walkUpX`를 쓰는 화면이 셋을 넘거나, 설 곳 숫자 때문에 바람 줄이 동료를 지나는 상태가 JSON PR 검사에서 나올 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1504
  - pr: zaffrex/goblin-crew#1437
  - url: https://github.com/zaffrex/goblin-crew/blob/main/docs/decisions/2026-12-12-hotspot-variant-walkup-x.md
---
## 당시 상황과 제약
화면 2 v2 `bag_puff`(プピ × 등받이 봉지)에서 바람이 봉지에 안 닿는다(#1504). 결정 918736d7은 `walkUp` 설 곳을 "바닥/높은 대상 규칙 그대로"로 둬서, 높은 대상인 봉지에는 상자 가운데 x 394에 선다.

## 결정
`HotspotVariant.walkUpX?: number`를 더한다. 같은 첫 일치 변형의 `walkUp`에 있는 동사가 걸을 때 `approachPoint`는 그 x에 선다(바닥/높은 대상 규칙보다 먼저, 볼 방향·내려서기 y·걷기 영역 자르기는 그대로). 검사: 정수 아님·`walkUp` 없는 변형은 `schema`, 걷기 영역 밖은 `spot-area`. `step`·BFS·세이브·`reachPoint`·원래 걷는 동사는 안 읽는다. 팀 기록은 `docs/decisions/2026-12-12-hotspot-variant-walkup-x.md`가 우선이다.

## 이유
See `docs/decisions/2026-12-12-hotspot-variant-walkup-x.md`.