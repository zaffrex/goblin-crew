---
schema: 1
id: bcd76265-6586-4733-b75c-29082fd9c964
title: 자리 비켜 주기·비켜 서기는 몸 높이 안(walkArea.top − 가장 키 큰 몸) 높은 대상도 피하고, 행동으로 그 높이로 옮겨 온 대상 앞 동료도 비킨다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-17
owner: "@zaffrex"
topic: approach-make-room
scope: [src/core/scene.ts]
supersedes: 609befad-d76c-446a-9d23-9e5a540cfedb
related: [5049a733-d362-4ddf-a49b-95e211309ff3, 490c1064-25d8-47e2-9a36-448c6a4a07f7]
revisit_when: 비킨 동료가 대상과 2px 틈으로 붙어 한 덩어리로 읽힌다는 사진·플레이 기록이 나오거나, 행동하는 사람이 안 걷는 행동·바닥 직접 탭으로 몸 높이 안 높은 대상이 다시 가려진다는 기록이 나오면
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1744
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- 결정 609befad의 "높은 대상은 바닥 몸과 안 겹치니 넣지 않는다"를 **몸 높이 밖 높은 대상**으로 좁힌다. 나머지(이번 행동 대상과 `APPROACH_GAP` 넘게 떨어진 곳에 비켜 섬)는 그대로다.
- 기준선 `bodyBandTop` = 화면 `walkArea.top` − 가장 키 큰 서 있기 몸 높이(지금 ノビー 64px). 공통 띠면 136.
  1. `lowPuzzleTargets`: 아래 끝이 `bodyBandTop` 아래인 높은 대상(hintAbility 또는 chain 대상)도 넣는다. 비켜 서기·자리 비켜 주기가 같이 피한다.
  2. `makeRoom`: 이번 행동으로 대상 상자가 `bodyBandTop` ~ `HIGH_TARGET_LINE` 사이로 옮겨 오면(행동 앞뒤 상자가 다를 때만) 그 상자 앞에 서 있는 동료도 비킨다. 붙든 칸(`hold`)과 같은 대우.
- 높은/바닥 대상 분류 기준선은 그대로 `HIGH_TARGET_LINE`(= 200)이다(결정 5049a733).
- 팀 기록은 `docs/decisions/2026-11-26-approach-make-room.md` 개정 2026-12-17, 설계 `ui-interaction.md` 5-2-7절 개정 2026-12-17 줄이 우선이다.

## 이유
옥상 `rooftop_scarf` 건조대 스카프(아래 끝 191)는 y 200에 선 몸(136~200) 한가운데라, プピ × 안테나 스카프로 스카프가 날아온 자리 앞에 서 있던 ノビー·ズッシー가 스카프 816px 중 648·168px를 가렸다(Mia 묶음 2-1 행동 21, #1584 F1). 1번만으로는 이미 서 있는 사람 쪽으로 날아오는 경우를 못 막아 2번이 필요했다. 바뀐 뒤 가림 0·0, 다섯 판 1,218개 행동 diff 0.

## 당시 상황과 제약
스테이지 4 묶음 2 불통과 뒤 PM이 F1·F5만 판 머지 멈춤을 풀었다. 새 그림 칸 0, 틱 +0이어야 했다.

## 검토했지만 택하지 않은 안
- 2번을 "보여 줄 그림 전부와 겹친 동료가 비킴"으로 넓게: 공원 137개·빨래방 3개 행동 그림이 바뀌었다.
- 스카프를 앞층으로 그리기(Luna (가)): 짜기 물이 스카프 뒤로 숨는다.