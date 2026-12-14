---
schema: 1
id: 9b7e43c7-0a55-4ca6-9cd2-b08628daca8f
title: 옥상 물 고리 S5는 빈 대야와 같은 몸에 입구 색만 tealD → aqua로 바꾸고, S4 물줄기는 teal·aqua로 공을 4px 밀어낸 한 칸으로 그린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: rooftop-scarf-art
scope: [art/scenes/rooftop_scarf.water.mjs, docs/design/screens/rooftop_scarf-water-preview.mjs]
related: [525029e6-ecc9-4988-a32f-76546663e1f1, d181e562-b57b-4e79-9f98-ef5ad42609f6, 7475f7ce-dc91-4088-9aac-256dca05cdf7]
revisit_when: 12/16 종이 시험(1배 흑백 이름 맞히기)에서 물 찬 대야가 "빈 대야"·"뚜껑"으로 읽히거나, R2 뒤 "왜 됐나"에 공이 빠진 원인(떨림·막힌 관)이 안 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- 대야는 옆에서 조금 위로 본 그림 하나(22×10, 위 4줄 입구 + 아래 6줄 좁아지는 몸)로 두고, **빈 대야와 S5(물 찬 대야)는 몸·테가 같고 입구 안 색만 다르다**: 빔 = tealD(구멍), 참 = aqua 물 + 앞쪽 tealL 한 줄 + white 반짝 2px. 명도 차 180이라 1배 흑백에서도 갈린다.
- S4(공 빠짐 + 첫 물줄기)는 한 칸이다. 공을 관 끝 아래로 4px 내리고, 관 끝 → 공 사이를 물줄기(가운데 aqua 1px + 양옆 teal, 공에 닿는 줄은 5px로 퍼짐)로 잇는다. 관 끝 양옆 물방울 4점(aqua·white). 물은 외곽선 없음.
- 물줄기에 tealL은 쓰지 않는다: 뒤 바닥 lint(Y178)와 10 차라 녹는다. teal 92·aqua 55 차.
- 뜬 공(`ball.in_basin`, 결정 525029e6)은 S5 위에 공 위 4줄을 합성하고(대야 가운데 x를 1px 비킴), 물에 닿는 줄 양옆은 white 잔물결로 공(yel Y208)과 물(aqua Y233, 25 차)을 가른다. 둥둥 위 칸은 공 5줄을 다 보이고 물 닿는 줄은 같다(0칸).
- 관 막힘·열림, 빈 대야는 멈춘 모습(장면 몫)이라 칸에 안 센다. 새 칸은 S4·S5 둘(설계 6-1 상한 7 안).

## 이유
- "비었다 → 찼다"가 원인(R2)의 결과라 한눈에 갈려야 한다. 몸까지 바꾸면 다른 물건으로 읽힐 수 있어 같은 대야임을 몸 그림으로 지키고 입구 색만 바꿨다.
- 정답지 R2 원인 낱말은 "떨림·막힌 관(공)"이다. 물이 공을 밀어내는 한 칸이 원인을 그림으로 보여 준다(B' 판정의 말풍선 끈 사진에서도 보임).

## 검토했지만 택하지 않은 안
- 물줄기 반복 2칸: 상한 7을 넘는다(설계 4-3절).
- S4 공을 3px만 내림: 관 끝 테와 공 사이 물이 2px라 1배에서 안 보였다.
- 대야 물을 tealL 한 색으로: 공(yel)·바닥과 명도 차가 모자랐다.