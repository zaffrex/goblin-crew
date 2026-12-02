---
schema: 1
id: 469011b2-0602-4d2f-973b-23d9bd27c33e
title: 빨래방 v3 둥지는 잔가지·철사·옷걸이 갈고리로 엮고, 병뚜껑은 v2 실루엣 그대로 빨간 왕관 색(white 톱니)으로 칠하며, 반짝임은 sparkStar를 칸에 합성한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-art
scope: [art/scenes/laundromat.nest-v3.mjs, art/scenes/laundromat.objects.mjs, docs/design/screens/laundromat-v3-nest-preview.mjs, docs/design/screens/laundromat-v3-story.md, content/screens/laundromat.json]
supersedes: c34b360b-0394-4d6b-89aa-3273789a0151
related: [58832d3a-ff5e-4ddd-b942-f9586b9fbc64, 5be7be0e-f23f-4829-aae3-c3f6865d20ed, cc464616-0b15-4041-b0a8-aa2e8c5768a6, fac85337-9fb2-4d67-8972-1c96dda314eb, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: v3 화면 JSON replay나 Mia 첫 회차에서 둥지가 선반 바구니와 헷갈리거나, 빨간 병뚜껑이 딸기·열매·하트처럼 다른 물건으로 읽히거나(그때는 톱니 white를 늘리거나 면을 납작하게), R1 뒤 빈 둥지만 거듭 눌러 막힐 때(반짝 주기를 더 늦춘다)
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - pr: zaffrex/goblin-crew#1222
---
## 결정
결정 c34b360b의 둥지 몸·철사·갈고리·자리·별 합성·대기 반복은 그대로 이어받는다. 바뀌는 것은 병뚜껑 색 하나다.
- 둥지 몸: 196,41 29×12(결정 58832d3a), 아래 외곽선 y 52 = 덕트 윗면. 어두운 몸(woodD·wood) 위에 잔가지 막대(윗단 tan, 아래 woodL)를 엇갈려 꽂는다. 철사(lint 심 + 첫 픽셀 white) 세 가닥이 엮이고, 왼쪽 끝 옷걸이 갈고리(목 x 198)가 5px 솟는다. 칸 상자 196,36 29×17.
- **병뚜껑**: v2 `bottleCap` 실루엣(외곽선 포함 자리 같음)을 몸 200,44에 두되 `bottleCap(img, x, y, { tone: 'red' })`로 **빨간 왕관 색**을 칠한다. 면 redL(빛, 위 왼쪽) → red(그늘), 톱니 끝 white(빛 쪽), 톱니 사이 홈 redD. v2 기본 `tone: 'silver'`는 그대로라 v2 그림 변화 0. 새 손그림 0칸.
- 반짝임: prop-fx `shine` 대신 `sparkStar`를 병뚜껑 빛 자리(201,46)에 합성, `NEST_V3_LOOP` [2600, 100, 200, 100]ms. 최종 ms는 JSON replay에서 Theo.
- 검사: `node docs/design/screens/laundromat-v3-nest-preview.mjs` 18줄(실루엣 = v2, 은색 픽셀 0, 빨강 면 ≥ 8, 바깥 톱니 white ≥ 4 추가).

## 이유
- 은색 병뚜껑은 위 왼쪽 빛 → 아래 오른쪽 그늘로 공처럼 칠해져서 별이 없는 2.6초 동안 1배·4배 모두 회색 돌로 읽혔다(PR #1222 Luna·Theo·PM 같은 인상).
- "왜" 관문 ○는 `before.png` 한 장으로 판정한다(결정 57978517). 별이 찍힐 확률은 약 13%라 별 없이도 "병뚜껑 = 반짝이 수집"이 읽혀야 R4' 그림 줄이 △로 안 떨어진다.
- v3 100엔 앞면(은색 7×7, 테 + 가운데 면, PR #1226)과 크기·색이 같아, 은색 그대로나 "테 + 면" 시안은 둥지에 동전이 있는 것으로 읽힌다. 빨강은 동전·열쇠(금색)와 색으로 갈린다.
- 4배 시안 6장(현재·톱니만 white·크림프 은색 두 벌·테+면·빨강)을 2배·1배로 줄여 보면 빨강만 1배에서 "병뚜껑"으로 남았다. 별 대비도 82% → 88%로 올랐다.

## 검토했지만 택하지 않은 안
- PM ① 톱니만 white(은색 유지): 톱니가 ink 외곽선 1px 돌기라 white 끝이 4배에서도 점 몇 개로만 보이고, 몸은 여전히 회색 공이다.
- 은색 크림프(톱니 홈을 lav로 번갈아): 4배에서는 주름이 보이지만 1배에서는 회색 덩어리.
- 테 + 가운데 어두운 면: 100엔 앞면 그림 약속과 같아 동전으로 읽힌다.
- PM ② 판정 절차를 반복 모음으로 바꾸기: 그림은 회색 돌 그대로라 Mia가 실제로 본 화면과 판정 화면이 갈린다.

## 당시 상황과 제약
- v3 그림 상한 15칸에 붙어 있어 새 손그림 없이 색만 바꿨다. 빨강은 v2 길바닥 열쇠 끈(redD 3px)에도 있지만 자리가 바닥 틈이고 크기가 작아 둥지 병뚜껑과 헷갈릴 가능성은 작다고 봤다(추측, Mia 회차에서 본다).