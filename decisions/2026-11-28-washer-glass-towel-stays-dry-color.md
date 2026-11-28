---
schema: 1
id: ecaf5e6b-a687-4919-98d5-a2e1da2ba351
title: 빨래방 세탁기 유리 너머 수건(N6)은 마른 색으로 그리고, 젖은 색은 문이 벌컥 열린 뒤(N7)부터 쓴다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-28
owner: "@zaffrex"
topic: laundromat-v2-art
scope: [art/scenes/laundromat.towel.mjs, art/scenes/laundromat.objects.mjs, docs/design/screens/laundromat-v2.md]
revisit_when: Mia나 진마씨 플레이에서 "세탁기 안 수건이 안 젖은 것 같다" 또는 "유리 속이 뭔지 모르겠다"는 보고가 나오면, 또는 세탁기 유리 색을 바꾸면
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1083
  - issue: zaffrex/goblin-crew#1067
---
## 결정
- 빨래방 v2 N6(문 닫힌 1번 세탁기 유리 너머에서 도는 수건 2칸)은 수건을 **마른 색**(tealL 몸, tealM 단 띠)으로 그린다. ink 외곽선은 두르지 않고, 유리 반사 띠는 수건 뒤에 둔다.
- "물에 들어갔다"는 통 아래쪽 물(teal·tealM 섞음)과 거품(white 점)이 말한다. 물 윗선은 두 칸에서 반대로 기운다.
- 젖은 색(teal·tealD)은 문이 벌컥 열린 뒤(N7 젖음, N3 젖음)부터 쓴다. 물건 시트에 붙일 때 `towel.wet`이 세탁 도중에 켜져 있어도 유리 너머 칸은 색을 바꾸지 않는다.

## 이유
- 젖은 수건 주색 teal(Y86)은 세탁기 유리 teal(Y86)과 명도 차가 0이라 유리 속에서 묻힌다(#1067 완료 조건 "청록 겹침"). 마른 tealL(Y188)은 유리 tealD와 135, teal과 102, 반사 tealM과 56 차이가 난다.
- 세탁하는 동안 플레이어가 봐야 하는 건 "수건이 통 속에서 돈다"이다. 젖었는지는 문이 벌컥 열릴 때 철퍽 소리, 물방울 효과, 색 바뀜으로 한 번에 보여 주는 게 더 잘 읽힌다.

## 당시 상황과 제약
- 수건의 마름 ↔ 젖음 짝은 전부 같은 칸에 색만 바꾸는 방식이다(9-2절, 0칸). 유리 색은 배경 세탁기(`laundromat.washer.mjs`)와 같아서 바꾸면 세탁기 네 대가 모두 바뀐다.

## 검토했지만 택하지 않은 안
- 유리 너머에도 젖은 색을 쓰기: 명도 차 0이라 수건이 사라진다.
- 유리 색을 바꾸기: 배경 세탁기 네 대를 다시 그려야 하고, 세탁기 명도 띠 검사도 다시 해야 한다.
- 수건 위에 반사를 aqua로 얹기: B칸 수건 머리만 하얗게 떠서 갈고리·물음표로 읽혔다(8배로 확인).