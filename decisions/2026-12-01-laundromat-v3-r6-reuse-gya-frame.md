---
schema: 1
id: 3fbf14e8-a163-49bf-a26a-dede8557b82f
title: 빨래방 v3 R6 바꿔치기는 새 칸 없이 R1 ギャッ 부리 벌림 칸을 바구니 자리에 옮겨 찍어 15칸 상한에 맞춘다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [docs/design/screens/laundromat-v3-story.md, art/scenes/laundromat*.mjs]
related: [ea3021a6-795c-44de-84cf-04c27d01ae72, 584e8abb-7501-4de4-b714-ffd0ea9ed554]
revisit_when: Mia "왜" 관문 R6 줄이 △·×로 나오거나(바구니 자리 ギャッ 칸이 "100엔을 물려고 벌렸다"로 안 읽힘), v3 설계에서 새 칸이 더 필요해 15칸 상한을 다시 셀 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1190
  - issue: zaffrex/goblin-crew#1181
---
## 결정
빨래방 v3 새 칸은 16칸에서 1칸을 줄여 **15칸**(ADR-0422 상한)으로 한다. 뺄 칸은 R6 "바꿔치기(까치가 장대 끝 100엔을 묾)" 칸이다. R6 까치 anim은 `magpieSitKey`(0) → **R1 ギャッ 부리 벌림 칸을 바구니 자리에 옮겨 찍기**(0) → 100엔을 문 앉은 까치(1칸)로 짜고, 열쇠는 부리가 벌어지는 칸 신호에 코드로 떨어진다. ギャッ 칸은 앉은 까치 20×18 상자(`magpieSit` 몸) 위에 그리고 옷걸이는 칸에 넣지 않는다(옮겨 찍어도 옷걸이가 안 딸려 오게). `MAGPIE_KEY_ZONE` 비움을 v2 둥지에만 거는 조건이 이 칸에도 걸린다.

## 당시 상황과 제약
- Luna 셈 14칸 + Theo carry 2칸(`CARRY_MAX` 20×20) = 16칸으로 상한을 1칸 넘었다(PR #1190).
- 칸 수는 Luna가 정한다(그림 비용 원칙 4). Luna가 PR #1190 리뷰에서 (c)를 골랐다.

## 검토했지만 택하지 않은 안
- (a) 낚아채기 칸 빼기: 열쇠가 갈고리 끝에서 사라졌다가 약 90px 떨어진 바구니에서 다시 나타난다. 화면 하나의 반전이 그 칸에 걸려 있어 R4'가 "왜" 관문 ×로 갈 자리를 만든다.
- (b) 세모 옷걸이 carry 칸 빼기: T4 "맞는 재료·틀린 모양" 실패가 약해지고 규칙 모양(든 물건 × 틈 → 바닥 물건 × ノビー)이 바뀐다.

## 이유
원인 낱말을 하나도 안 건드리고 1칸을 줄인다. 오히려 R1과 R6이 같은 부리 벌림 그림이 되어 원인 낱말 "부리를 벌림"을 플레이어가 그림으로 두 번 본다(ADR-1031 C5 같은 줄 ≥2를 그림으로 받침). 장대 끝 100엔과 부리가 0px라 100엔이 부리로 "들어간" 것으로 읽힌다. 리스크: 15칸에 딱 붙어서 R2 웃긴 박자 같은 추가 연출은 칸 0짜리로만 찾아야 한다.