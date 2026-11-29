---
schema: 1
id: 3a41f633-62b4-4ba8-a13a-a4439d312248
title: 빨래방 v2 N12 물웅덩이는 44×6 한 칸을 더미 아래·오른쪽으로 내밀어 그리고, 따로 물건이 아니라 towel 흠뻑 멈춘 모습에 합성한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-v2-towel-art
scope: [art/scenes/laundromat.towel.mjs, art/scenes/laundromat.mjs, docs/design/screens/laundromat-v2-puddle-preview.mjs, docs/design/screens/laundromat-v2.md]
related: [669d8e83-c6bd-49c2-8b7e-1eba4ba5fa27, 3ddae7d2-c9f0-4560-9b41-bc7c12852ce7, fac85337-9fb2-4d67-8972-1c96dda314eb, 87e298d6-7538-490b-8995-97abf8c9b2a1, ecaf5e6b-a687-4919-98d5-a2e1da2ba351]
revisit_when: 성질 효과 시트(prop-fx 물방울)가 엔진에 붙어 흠뻑 ↔ 짠 뒤를 다른 그림으로도 가를 수 있게 될 때, 또는 묶음 3에서 웅덩이를 못 봤다는 기록이 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1133
  - pr: zaffrex/goblin-crew#1132
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- N12(흠뻑 수건 밑 물웅덩이)는 손그림 1칸 44×6이다(`soakPuddle`). N3 더미 그림 상자 기준 `PUDDLE_AT` dx −4, dy 10: 더미 아래로 4줄(y 244~247), 왼쪽 밖 4px, 오른쪽 밖 8px.
- 색: 몸 teal, 형광등 반사 tealL 가로 줄 + white 1점, 가장자리 tealD. tealM은 쓰지 않는다. 외곽선(ink)은 두르지 않는다(물은 바닥, 만지는 물건은 수건).
- 시트에서는 따로 장식 물건으로 두지 않고 `towel`의 흠뻑 멈춘 모습(`towel.soaked` 줄)과 `towel.burst_out` 마지막 칸에 `soakedPile`(웅덩이 → N3 젖음 순서)로 합성한다. 짤 때는 상태가 바뀌는 순간 같이 꺼지고 따로 anim을 두지 않는다.
- `laundromat-v2-puddle-preview.mjs`가 크기·명도 차·자리·안 가린 픽셀 ≥ 120·プピ가 가장 많이 가릴 때 60% 이상 보임을 검사한다.

## 이유
- 설계 표의 약 36×4를 더미 아래 끝에 맞추면 양옆 2px만 보여 눈에 안 들어온다. 캐릭터는 발 기준선 위로만 그려져서, 더미 아래로 내민 줄은 동료가 앞에 서도 남는다.
- ⑦에서 プピ는 세탁기(낮은 대상) 옆에 선다. 까치 쪽에서 오면 x 156으로 더미 왼쪽 앞을 가려서 오른쪽으로 치우쳤다. 왼쪽 끝 x 152는 틈 상자 끝 120과 32px 떨어져 수건 → 틈을 미리 잇지 않는다.
- 판자 이음매 wood(Y103)와 teal(Y86) 차가 17뿐이라 가장자리를 tealD(차 50)로 두른다. tealM은 woodL과 17 차라 띠 결정 fac85337을 못 지킨다.
- 장식 물건(`ids: []`)으로 따로 두면 보이는 플래그가 첫 anim(プピ 연출) 끝에 바뀌어 수건이 떨어지기 전에 웅덩이가 먼저 보인다. 수건 모습에 합성하면 `burst_out`과 같이 나타난다. 흠뻑 상태는 집기 규칙 조건 밖이라 바닥 들 물건 상자 검사(`pick-item-hitbox`)에도 안 걸린다.
- prop-fx 물방울이 아직 엔진에 안 붙어서 지금 흠뻑 ↔ 짠 뒤를 가르는 그림은 이 칸 하나다(바뀐 픽셀 179).

## 검토했지만 택하지 않은 안
- 약 36×4 더미 아래 끝 맞춤: 양옆 2px만 보임.
- 웅덩이를 장식 물건 `puddle`로 따로 둠: 나타나는 시점이 수건보다 앞선다.
- 가장자리 없이 teal 한 색: 이음매 줄 위에서 끝이 묻힌다.