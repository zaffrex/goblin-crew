---
schema: 1
id: 918736d7-6a84-41fc-86c5-a0360dd17af7
title: "원거리 동사를 상태별로 걷게 하는 필드는 핫스팟 변형 `walkUp: Verb[]`(첫 일치 변형, UI 전용)로 하고, `TURN_VERBS`는 types.ts 한 곳에 둔다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: approach-walk
scope: [src/core/puzzle/types.ts, src/core/puzzle/validate.ts, src/core/scene.ts, src/core/interact.ts]
related: [348c1393-bad0-4bd1-9913-3dc28a3e291e, 68f9936f-5dbc-4a73-ad20-684674b59411, 609befad-d76c-446a-9d23-9e5a540cfedb]
revisit_when: 다른 화면에서 원거리 동사가 서는 자리를 대상 옆이 아닌 곳(지정 점)으로 골라야 할 때, 또는 Mia·진마씨 플레이에서 같은 대상·같은 동사인데 상태마다 서는 자리가 달라 헷갈린다는 보고가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1158
  - pr: zaffrex/goblin-crew#1156
---
## 결정
- `HotspotVariant.walkUp?: Verb[]`. 상자·`name`·`hint`와 같은 **첫 일치 변형**에서 읽는다(`hotspotWalksUp`, `src/core/interact.ts`).
- 목록에 있는 원거리 동사는 그 상태에서 `approachPoint`가 걷는 동사로 본다. 설 곳은 바닥/높은 대상 규칙 그대로(빨래방 `washer` 낀 동전은 바닥 대상 → 가까운 쪽 가장자리 옆).
- `TURN_VERBS`(`squeak`·`look`)는 `src/core/puzzle/types.ts`로 옮겨 엔진과 검사가 같은 목록을 읽는다.
- 검사(`validate.ts`, 오류 `schema`): 배열 아님, 빈 배열, `TURN_VERBS` 밖 동사, 같은 동사 두 번, `hintAbility` 없는 핫스팟.
- `step`·BFS·세이브는 안 읽는다(UI 연출만). 첫 적용은 빨래방 `washer` `coin.stuck` 변형 `["squeak"]`(화면 JSON PR).

## 이유
- `true` 대신 목록: 같은 상태에서 `look`까지 걸어가면 "살펴봤는데 プピ가 다가간다"가 예고가 된다(`laundromat-v2.md` 16-13-5).
- 첫 일치 변형: 가림 검사(결정 68f9936f)가 그 줄이 실제로 첫 일치가 되는지 이미 본다. `name`·`hint`와 같은 읽는 규칙이라 헷갈림이 적다.

## 검토했지만 택하지 않은 안
- 핫스팟 `approach` 맵에 원거리 동사 키를 허용: `approach`는 `step`이 읽는 퍼즐 데이터라 코어 판정까지 닿고, 지금 검사가 `look`에 경고를 낸다.
- 행동마다 설 점 `[x, y]` 지정: 지금 한 곳(발 x 236)은 바닥 대상 옆 규칙으로 그대로 나와서 필요 없다.