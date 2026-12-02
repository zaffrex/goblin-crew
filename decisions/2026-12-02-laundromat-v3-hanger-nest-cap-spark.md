---
schema: 1
id: c34b360b-0394-4d6b-89aa-3273789a0151
title: 빨래방 v3 둥지는 잔가지 막대를 엇갈려 꽂고 철사 세 가닥·옷걸이 갈고리로 엮으며, 병뚜껑 반짝임은 prop-fx shine 대신 sparkStar를 칸에 합성한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-art
scope: [art/scenes/laundromat.nest-v3.mjs, docs/design/screens/laundromat-v3-nest-preview.mjs, docs/design/screens/laundromat-v3-story.md, content/screens/laundromat.json]
related: [58832d3a-ff5e-4ddd-b942-f9586b9fbc64, 5be7be0e-f23f-4829-aae3-c3f6865d20ed, cc464616-0b15-4041-b0a8-aa2e8c5768a6, fac85337-9fb2-4d67-8972-1c96dda314eb, 90a1246f-e268-4206-9b83-1a2354735a5a]
revisit_when: v3 화면 JSON replay나 Mia 첫 회차에서 둥지가 선반 바구니와 헷갈리거나, R1 뒤 빈 둥지(병뚜껑 반짝)만 거듭 눌러 막히거나(그때 반짝 주기를 더 늦춘다), 병뚜껑이 반짝이가 아니라 돌로 읽힐 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 빨래방 v3 "옷걸이로 엮은 둥지 + 반짝이"(7-1, 15칸 중 9칸째)는 둥지 몸이 새 손그림 1칸이고, 병뚜껑·별은 재사용이다.
  - 몸: 둥지 계획 196,41 29×12(결정 58832d3a)를 외곽선까지 채운다. 아래 외곽선 y 52 = 덕트 윗면이라 덕트에 얹힌다. 어두운 몸(woodD·wood) 위에 밝은 잔가지 막대(윗단 tan, 아래 woodL)를 두 방향으로 엇갈려 꽂고, 몇 개는 윗단 위로 1~2px 삐져나온다.
  - 옷걸이: 잔가지 사이로 철사(lint 심 + 첫 픽셀 white) 세 가닥이 들락날락하고(위를 다시 덮는 막대로 엮임), 왼쪽 끝에 옷걸이 갈고리(목 x 198, 위로 말림)가 둥지 위로 5px 솟는다. 칸 상자는 갈고리 포함 196,36 29×17.
  - 병뚜껑: v2 `bottleCap`을 몸 200,44(외곽선 포함 199~207 × 43~51)에 둔다. 자는 까치(210,26)·ギャッ 칸이 가리는 픽셀 0.
- 반짝임은 prop-fx `shine`을 쓰지 않고 `sparkStar`(둥지 열쇠·`gap.glint`와 같은 별)를 병뚜껑 빛 자리(201,46)에 합성한 칸으로 대기 반복을 만든다: `NEST_V3_LOOP` [멈춤 2600, 작은 별 100, 큰 별 200, 작은 별 100]ms = 3초. 최종 ms는 화면 JSON replay에서 Theo가 정한다.
- 검사: `node docs/design/screens/laundromat-v3-nest-preview.mjs` 15줄.

## 이유
- prop-fx `shine`은 칸 상자 오른쪽 위(pin top-right, 결정 cc464616)에 붙는다. 이 둥지는 R1 전부터 오른쪽에 자는 까치가 앉아 있어 별이 까치 머리 위에 뜨고 병뚜껑과 떨어진다. 병뚜껑은 까치에 안 가리는 왼쪽에 있어야 R1 전에도 "반짝이 수집가"가 보인다(R4' 원인 낱말 "반짝이 좋아함", G2).
- 첫 시안(줄마다 같은 대각 짜임)은 4배에서 빵 바구니로 읽혔다. R6 까치가 앉는 선반 바구니와 헷갈리면 안 되어 막대를 엇갈리고 테두리를 들쭉날쭉하게 했다.
- 철사·갈고리는 R1 까치가 문 세모 옷걸이와 같은 lint 심 + ink 외곽선이라 "이 새는 옷걸이를 모은다"가 R1 전에 그림으로 보인다.
- 한 바퀴 3초는 v2 둥지 반짝(1.76초)보다 늦다. v2에서 빈 둥지 반짝이 눈을 끌어 지운 일(#1106, 설계 8절 6번)이 있어서다.

## 검토했지만 택하지 않은 안
- prop-fx `shine` 그대로: 별이 자는 까치 머리 위에 떠서 병뚜껑을 가리키지 못한다.
- 병뚜껑을 둥지 오른쪽 위(칸 상자 오른쪽 위)에 두기: R1 전에는 자는 까치에 가린다.
- 고른 짜임 줄(첫 시안): 바구니로 읽힌다.

## 당시 상황과 제약
- v3 그림 상한 15칸에 딱 붙어 있어 병뚜껑·별은 재사용(0칸)이어야 했다. 빌드에는 v3 화면 JSON이 장식 물건 `nest`를 두면 붙인다(결정 90a1246f).