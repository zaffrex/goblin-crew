---
schema: 1
id: 125ab986-e0f2-4849-b535-8295e503e820
title: '"같은 판 두 번 불통과"의 판은 진마씨 답으로 정한 판 하나로 세고, 그 안에서 고리를 고쳐도 새 판이 아니다'
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: mia-why-gate
scope: [docs/decisions/2026-12-04-ceo-dates-by-mia-bundles.md, docs/decisions/2026-12-04-laundromat-r2-stop-goes-to-design.md, docs/team/status.md]
related: [57978517-f9a2-45ed-b5f0-5a51da84d413, a1bb218d-a9ca-4e06-b620-51d1b6bbcdd8, 902de2e3-7ae0-49cf-81f6-ac6ac7829951]
revisit_when: 진마씨가 고친 판에 한 번 더 기회를 주라고 하시거나, A2 새 R2가 묶음 4 한 번으로 판정하기에 표본이 모자란다는 의견이 회고에 오를 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1285
  - pr: zaffrex/goblin-crew#1284
  - issue: zaffrex/goblin-crew#1265
---
## 결정
- 결정 57978517의 "같은 판 두 번 불통과면 진마씨께 선택지"에서 **판 = 진마씨 답으로 정한 판 하나**다. 그 판 안에서 고리를 고친 것(예: 회고 #3 A2의 Kai 새 R2)은 새 판으로 세지 않는다.
- 빨래방 v3에서 진마씨 답이 A면 묶음 3 불통과가 1번, 고친 뒤 묶음 4 불통과가 2번이다. 묶음 5는 없고 바로 선택지로 여쭌다.
- 미리 정해 둔 고칠 안이 없는 고리에서 막혀도 "늦으면"은 같은 모양(고칠 안 한 번 + 묶음 하나)이다. 고칠 안은 묶음 판정 때 PM이 정하고, 진마씨께 드린 "늦으면"을 새 날짜로 바꾸지 않는다.
- 팀 기록: `docs/decisions/2026-12-04-ceo-dates-by-mia-bundles.md` 결정 절(#1285).

## 이유
- 고친 판을 새 판으로 세면 고칠 때마다 셈이 0으로 돌아가서, 회고 #1·#3이 본 날짜 밀림(6번, 4번)이 그대로 돌아온다.
- 선례가 있다. 묶음 1·2 사이에 K1·K2·K4를 고쳤어도(a1bb218d) 두 번 불통과로 세서 12/3 A/B/C 선택지가 나왔다.

## 검토했지만 택하지 않은 안
- 고리를 고친 판은 새 판으로 센다: 고칠 기회는 늘지만 진마씨께 여쭐 때가 끝없이 밀린다.

## 당시 상황과 제약
회고 #3 정리 PR #1284가 Luna 리뷰 전에 머지됐다. 리포트 #3이 이 문구로 같은 날 밤 나가서 후속 PR #1285로 메웠다. PM 리뷰 전이다.