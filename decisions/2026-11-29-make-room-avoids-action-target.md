---
schema: 1
id: 609befad-d76c-446a-9d23-9e5a540cfedb
title: 자리 비켜 주기(makeRoom)의 비켜 설 곳은 낮은 퍼즐 대상에 더해 이번 행동 대상(낮을 때)과도 APPROACH_GAP 넘게 떨어진 곳으로 한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: approach-make-room
scope: [src/core/scene.ts]
supersedes: ed1aa819-eab5-4a9e-b4b3-1c99f3fe8823
revisit_when: 비켜 선 동료가 다른 든 물건 대상·hintAbility 없는 정답 대상을 가린다는 플레이 기록이 나오면(낮은 퍼즐 대상 정의 자체를 넓힐지 본다)
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1086
---
## 결정
- `scene.ts` `makeRoom`: 이전 결정(행동하는 사람 설 곳이 서 있는 동료와 겹치면 그 동료가 비켜 서고 행동하는 쪽을 본다)은 그대로다.
- 비켜 설 곳 조건에 **이번 행동 대상 상자(아래 끝이 `HIGH_TARGET_LINE` 아래일 때)와도 `APPROACH_GAP` 넘게 떨어짐**을 더한다. 높은 대상은 바닥 몸과 안 겹치니 넣지 않는다.
- 팀 기록은 `docs/decisions/2026-11-26-approach-make-room.md` 개정 2026-11-29, 설계 `ui-interaction.md` 5-2-7절 개정 줄이 우선이다.

## 이유
빨래방 v2 `gap`은 든 물건(젖은 수건) 대상이라 `hintAbility`가 없어 "낮은 퍼즐 대상"에서 빠진다. 수건 쿵 뒤 ズッシー가 x 132에 서 있으면, 쭉이 × 틈 때 ズッシー가 x 100(틈·열쇠 위)으로 비켜 서서 `gap.nudge`가 17%만 보였고(`sceneReactCover`), 클리어 그림(수건이 열쇠를 덮어 끌어옴)도 같은 자리라 가려진다. 바뀐 뒤 x 56으로 비켜 선다.

## 검토했지만 택하지 않은 안
- `gap`에 `hintAbility`를 붙이기: 힌트 UI 의미(능력 힌트)가 틀어진다.
- "낮은 퍼즐 대상"을 규칙 있는 대상 전부로 넓히기: `shutter`(x 24~152)가 들어와 셔터 앞 설 곳이 다 막힌다.