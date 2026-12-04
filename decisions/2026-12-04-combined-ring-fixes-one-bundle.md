---
schema: 1
id: 87d2c405-e33e-4598-8139-8549e051bfa7
title: 한 묶음이 R2 멈춤(A2)과 다른 고리 불통과를 같이 내면 두 고칠 안을 한 번에 넣고 묶음 하나로 세며, "같은 판"은 불통과 셈에만 쓴다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: mia-why-gate
scope: [docs/decisions/2026-12-04-ceo-dates-by-mia-bundles.md, docs/design/screens/laundromat*]
related: [57978517-f9a2-45ed-b5f0-5a51da84d413, a1bb218d-a9ca-4e06-b620-51d1b6bbcdd8, de9429d1-0c64-41d2-9035-250b40b61520, 3d67e6ea-3650-455e-a7b2-a8e60474d17b]
revisit_when: 합친 고침으로 돈 묶음이 통과했는데 무엇 덕분인지 못 가려 다음 판 설계가 막히거나, 진마씨가 날짜보다 원인 가르기를 먼저 하라고 하시면
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1288
  - pr: zaffrex/goblin-crew#1285
  - issue: zaffrex/goblin-crew#1265
---
## 결정
- 한 Mia 묶음이 R2 앞 멈춤 2회 이상(회고 #3 A2)과 다른 고리 불통과를 같이 내면, 두 고칠 안을 한 빌드에 같이 넣고 묶음 하나로 돌린다. "고칠 안 두 번 + 묶음 둘"로 나누지 않는다.
- "같은 판"(진마씨 답으로 정한 판 하나, #1285)은 불통과를 셀 때만 쓴다. 정답지 "첫 플레이 전 고정"(57978517)은 a1bb218d처럼 고리를 고친 판의 첫 플레이 전에 다시 한다. 무효 회차 다시 돌기(de9429d1)는 같은 묶음 안이라 묶음 수에 안 넣는다.
- 팀 정식 기록은 `docs/decisions/2026-12-04-ceo-dates-by-mia-bundles.md` 결정 절이다(#1288).

## 이유
- 주간 리포트 #3에서 진마씨께 A의 "늦으면"을 "고칠 안 한 번 + 묶음 하나 → 답 주신 날부터 사흘째"로 드렸다. 따로 돌리면 그 약속이 깨지고 회고 #1·#3이 본 날짜 밀림이 돌아온다.
- a1bb218d가 같은 고침을 "새 판이라 정답지 다시 고정"이라고도 적어서, "새 판으로 세지 않는다"만 읽으면 정답지 재고정을 건너뛸 수 있었다.

## 당시 상황과 제약
- 진마씨 A/B/C 답을 기다리는 중이고, A면 묶음 4가 마지막 묶음이다.

## 검토했지만 택하지 않은 안
- 고칠 안을 하나씩 넣고 묶음을 따로 돌리기: 통과 원인은 가를 수 있지만 날짜가 하루 이상 밀리고 진마씨께 드린 "늦으면"을 바꿔야 한다.