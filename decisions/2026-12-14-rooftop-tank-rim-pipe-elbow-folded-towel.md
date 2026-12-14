---
schema: 1
id: 983f64f3-0176-4e6e-af40-296d3279590b
title: 옥상 대야가 떠 보이던 것은 탱크 윗변 lav 테 + 접촉 그늘로, 관은 탱크 옆벽 엘보로, 건조대 수건은 봉에 반 접힌 모양(집게 없음)으로 고친다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: rooftop-scarf-art
scope: [art/scenes/rooftop_scarf.mjs, art/scenes/rooftop_scarf.water.mjs, art/scenes/rooftop_scarf.towel.mjs, docs/design/screens/rooftop_scarf-name-test.mjs, docs/design/screens/rooftop_scarf-bg-preview.mjs, docs/design/screens/rooftop_scarf-water-preview.mjs]
related: [9b7e43c7-0a55-4ca6-9cd2-b08628daca8f, 75248335-4d99-4be5-adbe-99862655bbba]
revisit_when: 12/16 종이 시험 다시 묻기에서 2번이 또 "상자", 4번이 "떠 있음", 5번이 "옆 장대"로 읽히거나 Mia 블라인드에서 T10 뒤 바로 "무겁게"로 가는 것이 뻔함 신호로 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1584
  - pr: zaffrex/goblin-crew#1626
---
## 결정
- **물탱크 윗변**: 탱크 맨 윗줄은 lav(Y131) 테, 그 밑 한 줄만 white 빛으로 한다. 왼쪽 cotton 빛 띠는 두지 않는다. bg-preview가 윗변 줄 vs 하늘 ≥ 30, 왼쪽 끝 줄 vs 왼쪽 뒤 ≥ 30을 검사한다.
- **탱크 위 대야**: 멈춘 모습(`BASIN_TOP`)에만 대야 바닥 오른쪽 탱크 윗면 빛 줄(y 137)에 dusk 접촉 그늘 5px(`BASIN_TOP_SHADOW`, 외곽선 없음)을 합성한다. 대야 x는 시안 E 그대로 둔다.
- **관**: 가로 이음을 탱크 옆벽 안 6px(`PIPE_INTO_TANK`)까지 넣는 엘보 + 탱크 면 위 세로 7px 와셔 테(dusk·lav)를 관 물건이 그린다. 배경 와셔는 지운다. S4는 같은 칸을 다시 굽는다(0칸).
- **건조대 마른 수건**: `rackTowel`(봉 위 2px만 올라오는 거의 평평한 접힌 단, 접힘 골은 양 끝만, 가로 단 띠 M·L·M + 술, 뒤 자락은 앞 술 밑으로 2줄 더 처지고 그 3줄만 오른쪽으로 2px 어긋남. 오른쪽 세로 띠는 상자 옆면으로 읽혀 안 둔다). 세로 줄은 넣지 않는다. 빨래집게(`PINS`)는 없앤다. T10 이유는 "반 접혀 걸쳐서 안 날아감"(대사·설계 줄은 Kai).
- 셋 다 새 칸 0, 상한 7 그대로.

## 이유
1배 흑백 이름 맞히기(#1584, Ben)에서 2번 수건이 "상자", 4번 대야가 "공중에 뜬 그릇", 5번 관이 "물탱크 옆 장대"로 읽혔다. 1배 값을 덤프해 보니 원인은 이랬다. 대야 외곽선은 탱크 윗줄에 이미 닿아 있었지만, 윗줄 white 249·cotton 222가 하늘 디더 222~237에 녹아 보이는 윗변이 y 138로 내려가 있었다. 관은 가로 이음이 관 폭 안에 숨어 길이가 0이었고, 탱크 왼쪽 빛 띠가 벽과 같은 222라 2px 밝은 틈이 생겼다. 수건은 임시 네모의 세로 줄이 널빤지로 읽혔다. 집게는 1배에서 1×3px이라 T10 이유를 그림으로 못 보여 줬다.

## 검토했지만 택하지 않은 안
- 대야 바닥을 탱크 앞 가장자리가 1~2px 가리게 겹치기(Kai 안): 대야 입구가 보이는 위에서 본 그림이라 앞 가장자리가 바닥을 가릴 수 없고, "탱크에 빠진 대야"로 읽힌다.
- 대야를 오른쪽으로 3px 옮겨 무게중심을 탱크 위로: 시안 E(걸친 폭 9/22)와 관 x 234로 곧게 떨어지는 길이 깨져서 이번엔 안 했다.
- 수건 둥근 지붕 접힘(봉 위 3px 돔): 1배에서 빵·투구로 읽혔다.
- 관 끝 공 크기·모양 바꾸기: 명도는 관과 77, 테와 121 차로 통과라 다시 묻기("5번 끝에 뭐가 있나") 뒤로 미뤘다.