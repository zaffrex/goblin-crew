---
schema: 1
id: d59ca7d5-186e-45a3-8133-7c5ce7d207c9
title: 빨래방 v3 깬 빈 부리 까치는 바구니 위에 ギャッ 칸으로 멈추고, 놀란 깃털은 옷걸이 칸에 합성해 같이 떨어지게 한다(K7·K8)
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [docs/design/screens/laundromat-v3.md, art/scenes/laundromat.mjs, art/scenes/laundromat.hanger.mjs, art/scenes/laundromat.objects.mjs, public/scenes/laundromat-objects.json]
supersedes: 58832d3a-ff5e-4ddd-b942-f9586b9fbc64
related: [fda406f4-5ccb-4b79-a5be-9b2f707dc593]
revisit_when: 묶음 4에서 "R6 예상함"과 "까치가 화남·지키는 중"을 합쳐 2회 이상이면 K7-1을 R2 전까지만 ギャッ으로 줄인다. Mia가 K1 길에서 "ノビー가 미리 피했다"류를 적으면 hold를 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1310
  - issue: zaffrex/goblin-crew#1243
---
## 결정
결정 58832d3a(덕트 옷걸이 x 229 말린 갈고리, 상자 204,47 51×41, 깬 까치가 옷걸이 오른쪽 밖으로 돌아 바구니 231,134에 내려앉음)와 그것이 이어받은 584e8abb의 내용은 **그대로 이어받는다.** 바뀌는 것은 "빈 부리 대기 모습 = 딴청 `smug`" 하나와 옷걸이 칸 그림이다.
1. K7-1: `magpie.awake` 모습 줄 `draw`를 `gya_basket` 칸으로(순서·조건 그대로). `fly_shelf` 마지막 칸도 `gya_basket`. `peek` 첫 칸 smug 80ms는 그대로. 멈춘 ギャッ 줄에 `keep: [[246, 134, 5, 7]]`.
2. K7-2·K8-1: `HEAD_FEATHER` 5×10을 옷걸이 그림 함수(`hookedHanger`·`triHangerFloor`·`flatHangerFloor`)에 합성. 목 꼬임(229, 64~66) 바로 밑, 깃대 끝 (230,63), 바닥 세모·납작도 같은 상대 자리. `fall_hook` 첫 칸부터 붙음. 장식 물건 `feather`는 안 쓴다. `carry`·배지·R4 칸에는 안 그린다. 흔들림 자국은 뺀다.
3. `HANGER_DROP`에 `hold: true`(결정 fda406f4로 떨어진 옷걸이 위 동료가 비킴).
새 손그림 0, 새 시트 칸 0, 엔진·규칙·틱 변화 0. 팀 기록: `docs/decisions/2026-12-05-laundromat-v3-k7-k8-composite-feather.md`.

## 이유
묶음 3 R1·R2 ×는 원인이 움직이는 0.5초에만 있고 8초 뒤 정지 사진에 흔적이 0이었기 때문이다. 장식 물건은 대기열이 차례로만 돌아 옷걸이와 같이 안 떨어지고, 먼저 떠도 `pop-in.test.ts`가 못 잡으며, 새 칸 8~9개와 까딱 반복 때 2px 뜸이 생긴다(PR #1310 Theo·Luna). 합성은 이 셋이 다 0이다.

## 검토했지만 택하지 않은 안
- 장식 물건 `feather`(`ids: []`) 멈춘 모습 셋: 위 이유.
- 집은 뒤 바닥에 깃털만 장식으로 남김(ⓐ): 핫스팟 없는 그림이라 "반응 0 클릭"을 새로 만든다.
- 바닥 옷걸이 자리 옮기기(K1 가림 대안): "곧장 떨어짐"이 깨진다.