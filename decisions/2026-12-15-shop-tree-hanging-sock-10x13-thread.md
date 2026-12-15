---
schema: 1
id: 65dc5f55-609d-4b36-8923-0ab06330c029
title: 양말 트리 대롱 양말은 10×13 L자(다리 7줄·고무단 7px)와 원뿔 가장자리까지 닿는 plum 실로 그리고, 색·고무단만 바꾸는 안은 쓰지 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: shop-tree-art
scope: [art/scenes/shop_tree.tree.mjs, docs/design/screens/shop_tree-tree-preview.mjs, docs/design/screens/shop_tree.md]
related: [212d2603-8fab-4820-b373-ca56d6587cdf, 493b31bd-59b0-4cc0-b598-e470f87ff7be]
revisit_when: Mia 첫 회차 B0에서 꼭대기 양말이 여전히 양말로 안 읽히거나(새·장화 등), 물건 시트 PR에서 트리 칸 100KB·TREE_BOX를 넘을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1658
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- 스테이지 5 `shop_tree` 트리 기본 모습(장면 몫)과 뒤집힌 모습(T1·T4)의 대롱 양말은 **10×13**으로 그린다. 고무단 2줄(7px, 다리보다 넓게) + 다리 7줄(5px) + 발 4줄의 L자. 긴 쪽 13 ≤ 수평 양말 12 + 1.
- 왼 짝은 그냥 좌우 뒤집지 않고 따로 칠한 `SOCK_V_L`을 쓴다(그늘은 오른쪽·아래, ADR-0007 3-3 광원).
- 걸린 실은 걸린 점 `SOCK_HANG`에서 원뿔 가장자리(3줄 위)까지 plum 1px 사선으로 그리고, 외곽선은 두르지 않는다.
- `SOCK_HANG`, 회전 칸 N1~N3, 뒤집힘 규칙(결정 212d2603)은 그대로다. 새 칸 0.

## 이유
- 종이 시험 B0(Kai, #1585, 12/15)에서 8×10 양말이 「ピンクの小鳥」로 읽혔다. 원인은 다리:발이 6:3이라 덩어리가 둥글고 고무단이 "머리", 발끝이 "꼬리"로 보인 것과, 실이 허공을 가리켜 왼 짝이 트리 옆에 떠 "앉아" 보인 것 두 가지다.
- 다리를 발의 약 두 배로 늘리고 실을 원뿔에 닿게 하면 "매달린 양말"이 1배에서 먼저 읽힌다(PR #1658 1배·흑백 미리보기).

## 검토했지만 택하지 않은 안
- 색이나 발목 고무단만 바꾸기(Kai 제안 대안): 덩어리 모양이 그대로라 "다른 색 새"가 된다. 칸 수도 똑같이 0이라 싼 쪽을 고를 이유가 없다.
- 양말을 아래 단 끝(가지 끝)에 거는 안: 감긴 줄·N1~N3 걸린 점이 다 바뀌고 설계의 "꼭대기" 셋업과 어긋난다.

## 당시 상황과 제약
- 설계 8절 Q11에 "안 읽히면 세로로 키움(최대 10×13, 장면 몫 0칸)"이 미리 정해져 있었다. 흑백에서는 "흰 장화"로 볼 위험이 남아 있어 Mia 첫 회차 B0로 다시 본다.