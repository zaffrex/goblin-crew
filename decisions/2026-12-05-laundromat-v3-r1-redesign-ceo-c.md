---
schema: 1
id: af6f5a30-69d7-4890-b5a7-020c0bf8525c
title: 빨래방 v3 묶음 4 뒤 R1(까치가 놀라 옷걸이를 떨어뜨림) 한 고리만 동작부터 다시 짜고, 나머지 사슬·두 정답 길은 그대로 둔다 (진마씨 Ⓒ)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: laundromat-v3-r1
scope: [docs/design/screens/laundromat-v3.md, content/screens/laundromat.json]
related: [57978517-f9a2-45ed-b5f0-5a51da84d413, 125ab986-e0f2-4849-b535-8295e503e820, 87d2c405-e33e-4598-8139-8549e051bfa7]
revisit_when: 새 R1이 Mia 묶음 5에서도 "왜" 관문 ×이면 더 손대지 않고 "알고 있는 것"으로 넘길지 진마씨께 여쭌다
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1323
  - issue: zaffrex/goblin-crew#1243
---
## 결정
- 빨래방 v3는 R1 한 고리만 Kai가 동작부터 다시 짠다(#1323). 전제, R2~R6, 선제·거래 두 정답 길은 그대로다. 같이 움직여야 하는 규칙(T5, K1 `hanger_shake_dryer`, `dryer_stomp_doze`)이 있으면 설계 PR에 이유를 적는다.
- 조건: (가) "새가 물고 있던 걸 놓쳤다"가 `frames.ts --no-bubble` 행동 전·후 칸에서 보인다. 대사로 메우지 않는다 (나) 문 자세와 걸린 자세가 달라야 한다. 새 자리·떨어지는 거리도 범위 안이다 (다) ADR-1031 셈·ADR-0761 H5·H6, "적당" 난이도 유지.
- 정답지 R1 줄은 새로 쓰고 묶음 5 첫 플레이 전에 다시 고정한다. 묶음 5는 바뀐 판의 불통과 1번째로 센다.
- 예외: 묶음 5에서 R1이 × 또는 △로 불통과면 125ab986의 "두 번 불통과"를 기다리지 않고 바로 진마씨께 선택지로 여쭌다. R1이 ○이고 다른 고리만 걸리면 고칠 안 한 번 + 묶음 하나로 간다.
- 정식 기록: `docs/decisions/2026-12-05-laundromat-v3-bundle4-ceo-c.md`(L3, 진마씨).

## 이유
묶음 4 두 회차가 다 클리어·적당이었지만 두 번 다 R1 ×였다. 문 옷걸이와 걸린 옷걸이 자세가 같고 차이가 12px라 "원래 걸려 있던 옷걸이"로 읽혔다. R1은 이미 그림으로 한 번 고쳤으니, 진마씨가 그림 고침(Ⓑ) 대신 동작 다시 짜기(Ⓒ)를 골랐다.

## 검토했지만 택하지 않은 안
- Ⓐ 지금 판으로 바로 요청: 진마씨도 R1에서 "왜?"가 나올 수 있다.
- Ⓑ R1 그림만 고침(팀 추천, Luna draft #1322): 같은 고리를 그림으로 두 번째 고치는 것이라 진마씨가 고르지 않았다. #1322는 재료로 둔다.
