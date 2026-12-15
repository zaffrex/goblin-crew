---
schema: 1
id: c5f82f64-d0d2-42be-98f5-b1074d45c119
title: 옥상 스카프 깔판 위 흠뻑 수건의 웅덩이는 더미 밑 나무가 아니라 깔판 앞 콘크리트(y 227부터 6줄)에 그리고, 미리보기 검사로 대비를 막는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: rooftop-scarf-art
scope: [art/scenes/rooftop_scarf.objects.mjs, docs/design/screens/rooftop_scarf-objects-preview.mjs]
related: [3a41f633-62b4-4ba8-a13a-a4439d312248, 5e098725-562c-41a9-94fe-902143035bd3, 525029e6-ecc9-4988-a32f-76546663e1f1]
revisit_when: Mia·진마씨 플레이에서 깔판 앞 웅덩이를 "바닥 얼룩"으로 읽고 흠뻑 수건 밟기(T5·R7)가 안 나오거나, 깔판 색을 바꿔 웅덩이가 나무 위에서도 명도 차 30을 넘게 될 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1659
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- 스테이지 4 `rooftop_scarf` 깔판(`mat`)의 `towel.on_mat` + `towel.soaked` 모습은 N3 젖은 더미(`MAT_PILE_AT`, 꼭대기 가운데 = `WRING_SRC` 187,210)와 N12 웅덩이 44×6을 **깔판 앞 콘크리트**에 따로 그린다. 웅덩이 자리 `MAT_PUDDLE_AT` = (더미 x + `PUDDLE_AT.dx`, 깔판 아래 끝 + 1) = (167, 227). 깔판 클릭 상자(아래 끝 233) 안이다.
- 짠 뒤(`towel.wet`) 모습에는 웅덩이가 없다(흠뻑 ↔ 짬을 웅덩이 하나로 가름).
- `docs/design/screens/rooftop_scarf-objects-preview.mjs` 검사 2가 웅덩이 픽셀의 절반 이상이 뒤 배경과 명도 차 30 이상인지, 검사 3이 짠 뒤 웅덩이 자리에 그림이 0인지 막는다.
- 시트 2/2의 `mat.lay`·`mat.splash` 마지막 칸도 이 자리를 따른다. 바닥에 내려놓은 흠뻑 수건(`towel` 바닥 모습)은 빨래방과 같은 `soakedPile`(더미 밑 웅덩이)을 그대로 쓴다(콘크리트 위라 대비 문제 없음).

## 이유
- 빨래방 N12 자리(결정 3a41f633)처럼 더미 바로 밑에 두면 웅덩이가 깔판 나무 위에 놓인다. teal(Y86)과 wood(Y103)가 17 차라 미리보기 검사에서 30 넘는 픽셀이 21/206뿐이었다.
- 웅덩이는 설계 4-2 (다)에서 "흠뻑 수건을 밟아 본다"(T5·R7)를 받치는 그림 단서라 1배에서 먼저 보여야 한다. 콘크리트(lint Y178)로 옮기니 212/237이다.
- "물이 판 틈으로 빠져 앞에 고였다"는 깔판이라는 물건과 맞는 그림이고, 새 칸 0이다.

## 검토했지만 택하지 않은 안
- 웅덩이를 더미 밑 그대로 두고 색만 밝게(tealL·aqua): 깔판 woodL(Y149)과 가까워지고 빨래방 N12와 다른 색이 되어 "같은 젖음 = 같은 그림" 말이 흐려진다.
- 깔판 색을 바꿈: 종이 시험 4·이름 맞히기에 쓴 그림이라 안 바꾼다(Kai 판정 ④).

## 당시 상황과 제약
- 물건 시트 1/2(PR #1659, 멈춘 모습만, 결정 5e098725 방식)에서 정했다. 결정 3a41f633은 빨래방 화면 기록이라 뒤집지 않는다.