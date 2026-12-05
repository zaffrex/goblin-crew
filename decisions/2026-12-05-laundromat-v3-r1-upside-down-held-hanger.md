---
schema: 1
id: ab81d66f-964d-41fa-a06f-d832b0bff2e0
title: "빨래방 v3 새 R1: 자는 까치는 옷걸이 아랫변을 물어 거꾸로 들고, ギャッ에 옷걸이가 반 바퀴 돌며 떨어져 덕트에 걸린다 (진마씨 Ⓒ)"
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: laundromat-v3-r1
scope: [docs/design/screens/laundromat-v3.md, docs/design/screens/laundromat-v3-story.md, art/scenes/laundromat.magpie-doze-hanger.mjs, art/scenes/laundromat.hanger.mjs, content/screens/laundromat.json]
supersedes: 5be7be0e-f23f-4829-aae3-c3f6865d20ed
related: [85a437cc-bc7a-407c-b613-a9d68d8fa776, 3ffe0448-2edc-4123-9e37-3b5b0f563d6e, 87d2c405-e33e-4598-8139-8549e051bfa7]
revisit_when: Mia 묶음 5에서도 R1이 ×이면(더 손대지 않고 진마씨께 "알고 있는 것"으로 넘길지 여쭘), 또는 Luna 그림에서 행동 전 칸 세모 몸통의 반 이상을 덕트 윗면(y 52) 위에 못 둘 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1323
  - issue: zaffrex/goblin-crew#1243
  - pr: zaffrex/goblin-crew#1322
---
## 결정
- 빨래방 v3 R1 전 멈춘 모습: 둥지 위 자는 까치(상자 210,26, z dusk는 그대로)가 세모 옷걸이의 **아랫변 가운데**를 물어, 옷걸이가 부리 밑에 **거꾸로**(갈고리가 아래로) 매달린다. 갈고리 머리는 덕트 윗면(y 52) 위에 두지 않는다. 깃털은 아직 없다.
- R1(`magpie_wake`, 규칙·플래그·show 순서 그대로): `magpie.gya` 뒤 `fall_hook`을 [부리에서 빠진 거꾸로 칸 40, 옆으로 누운 칸(90°) 60, H6 60, H6' 140, H6 120, H5 80]ms로 바꾼다(까딱 칸 이름은 코드 `FALL_HOOK` 순서, 마지막이 똑바른 H5라 멈춘 모습과 이어짐. 그림 PR에서 고침, Theo #1326 리뷰 3). 합 500ms 그대로라 H5 틱 변화 0. 끝 자세 H5·깃털(3ffe0448)·바구니 ギャッ 멈춤(K7)은 그대로.
- R2·T5·K1 `hanger_shake_dryer`·`dryer_stomp_doze`는 안 바뀐다(R1 끝 자세가 같음).
- 대사 `laundromat.magpie_wake`(プピ) = `ひゃっ！\nご、ごめんなさーい！`.
- 정답지 R1 줄(이야기 글 2절)을 새로 쓰고, 원인 낱말 **놀람 · 부리를 벌림**과 읽기 85a437cc는 그대로다. 묶음 5 첫 플레이 전에 PM이 고정한다.
- Luna draft #1322(문 칸 갈고리 머리 뺌)는 쓰지 않는다. 설계 원본: `docs/design/screens/laundromat-v3.md` 14절. 진마씨 Ⓒ 팀 기록: `docs/decisions/2026-12-05-laundromat-v3-bundle4-ceo-c.md`(PR #1324).

## 이유
- 묶음 4 두 회차 다 R1 ×. 문 옷걸이와 걸린 옷걸이가 같은 자세(갈고리 위, 세모 아래)이고 12px 차이라 "원래 덕트 걸이에 걸린 옷걸이 + 그 위의 새"로 읽혔다(결정 5be7be0e의 다시 볼 조건 그대로).
- "옷걸이는 갈고리로 걸린다"는 일상 지식이라, 갈고리가 아래를 향한 옷걸이는 누가 들고 있는 것으로 읽힌다. 행동 전·후 자세가 180° 다르고 세모 몸통이 덕트 위 → 아래로 약 30px 옮겨 가서, 멈춘 사진 두 장만으로 "부리에서 빠졌다"가 보인다(진마씨 Ⓒ 조건 가·나).
- 막대 가운데를 물면 나머지가 밑으로 늘어지니 중력과 맞는다. 둥지가 옷걸이로 엮여 있어 "다음 재료를 문 채 졸았다"가 그림과 이어진다.

## 당시 상황과 제약
- 진마씨 Ⓒ(#1323): R1 한 고리만 동작부터 다시, ADR-1031 셈·ADR-0761 H5·H6·"적당" 난이도 유지.
- 부리 끝(y 36)과 덕트 윗면(y 52) 사이가 16px라 거꾸로 세모 아래쪽은 덕트 앞에 걸칠 수 있다. 몸통 반 이상을 덕트 위에 두지 못하면 까치·둥지 올리기(천장까지 14px)는 Luna가 본다.
- 그림 비용 추정: 손그림 0~2, 새 시트 칸 +1, 엔진 0(칸 수는 Luna).

## 검토했지만 택하지 않은 안
- Ⓑ 갈고리 머리만 뺌(#1322): 세모가 여전히 똑바로, 덕트 밑 벽에 매달려 같은 이유로 또 ×가 날 수 있다.
- 걸리는 자리를 시계·세로 덕트 받침 등으로 옮겨 떨어지는 거리를 늘림: R2 그림·K8 깃털·바닥 자리·장대 닿음 규칙이 다 움직이고, 장대가 닿아 보일 위험.
- 귀퉁이를 물어 비스듬히 매달기: 자세 차이가 거꾸로보다 작고 모양이 탁하다.
- 놀란 까치가 옷걸이를 위로 던져 걸기: "던졌다"가 원인 읽기를 흐린다.