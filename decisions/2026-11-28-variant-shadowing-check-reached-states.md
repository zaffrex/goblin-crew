---
schema: 1
id: 68f9936f-5dbc-4a73-ad20-684674b59411
title: 핫스팟 `variants` 가림은 BFS로 닿은 상태의 플래그로 판정하고, 첫 일치가 한 번도 안 되는 줄은 화면 검사 실패로 낸다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-28
owner: "@zaffrex"
topic: screen-check-variants
scope: [src/core/puzzle/check.ts, content/screens/*.json]
related: [cb3d5e86-6a61-4fa4-8e4a-c7ba070d90ab, 3652cc6f-8376-42f6-bd64-2f68c20f4d7d]
revisit_when: 의도적으로 닿지 않는 변형 줄(다음 화면 대비 등)이 필요하다는 반례가 나오거나, 변형 조건이 플래그 말고 다른 것(손, 놓인 자리)을 보게 될 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1081
  - issue: zaffrex/goblin-crew#1031
  - pr: zaffrex/goblin-crew#1072
---
## 결정
- `checkScreen`은 BFS가 닿은 상태의 퍼즐 플래그 조합을 모으고, `variantErrors`가 핫스팟이 있는(`present` 켜짐) 상태마다 첫 일치 `variants` 줄을 고른다.
- 한 번도 첫 일치가 안 되는 줄은 `reportErrors`에 들어가 **CI 실패**다. 두 가지로 적는다: "맞는 상태마다 앞 줄 variants[j]가 먼저 맞음" / "닿는 상태 중 맞는 곳 없음".
- 탐색이 잘리면 판정하지 않는다.

## 당시 상황과 제약
`variants`는 첫 일치 하나만 쓴다(`step`, `hotspotBox`, `hotspotNameId`). 빨래방 v2에서 젖은 수건은 `towel.down`도 참이라, `towel.down` 줄이 `towel.wet` 줄보다 앞이면 `ぬれたタオル` 라벨이 영영 안 나온다. #1072 때 Kai·Ben이 "검사로 못 잡음, 화면 JSON 리뷰 때 눈으로"라고 했다.

## 이유
- "젖으면 down도 참"은 규칙을 돌려야 알 수 있다. 닿는 상태를 보면 실제 화면에서 쓰이는지 그대로 판정된다.
- 첫 일치가 한 번도 안 되는 줄은 화면에 절대 안 나오는 죽은 데이터라 고칠 일만 있다. 그래서 경고가 아니라 실패다.
- 비용: 화면 검사 시간 248~291ms → 267~273ms, 잡음 안.

## 검토했지만 택하지 않은 안
- **정적 부분집합 검사**(앞 줄 조건 ⊆ 뒤 줄 조건이면 가림): 설계 모양 `{towel.down}` / `{towel.wet}`은 서로 부분집합이 아니라 이 사례를 못 잡는다.
- **경고만**: 리뷰에서 눈으로 보던 것과 다를 바 없어 놓치기 쉽다. 반례가 나오면 그때 내린다.