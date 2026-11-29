---
schema: 1
id: 1c2a84b9-2def-4a3b-aa8d-9b7d3d1a8f0d
title: 빨래방 세탁기 2~4번은 핫스팟을 넣지 않고, 1번 이름표를 `空いてる洗濯機`로 바꿔 "쓸 수 있는 건 1번"을 알린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-v2-clue-chain
scope: [content/screens/laundromat.json, content/text/ja.json, docs/design/screens/laundromat-v2.md]
related: [90a1246f-e268-4206-9b83-1a2354735a5a, 498efd4d-7252-460c-b273-eb51b0fdee0e]
revisit_when: 묶음 2에서 Mia가 동전을 든 채 세탁기 2~4번을 또 누르고 1번으로 못 가면, 2·3번만 핫스팟으로 넣는 안(Theo ⓑ)을 다시 본다
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1112
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 빨래방 v2 세탁기 줄 2~4번에는 핫스팟(폴백 대사 포함)을 넣지 않는다. 눌러도 지금처럼 `あるく`다.
- 대신 1번 세탁기 이름(`laundromat.name.washer`)을 `洗濯機` → `空いてる洗濯機`로 바꾼다. 1번 위에 올리면 라벨이 "비어 있는 건 이것"을 말하고, 2~4번은 남의 빨래가 도는 통으로 읽힌다.
- 설계 원본은 `docs/design/screens/laundromat-v2.md` 15-2절(K9)이다.

## 당시 상황과 제약
Mia 묶음 1(#1093)에서 동전을 든 채 세탁기 4번만 누르고 1번은 한 번도 안 눌렀다. 2~4번이 무반응이라 "세탁기가 아니다"로 배웠다(Luna G2). PM 분류는 "세탁기 2~4번 폴백 한 줄"(Luna G2 ⓑ)을 단서 사슬 표 PR에 넣으라고 했다.

## 이유
- Theo 측정(#1093): 2~4번 상자를 넣으면 4번 문은 プピ 몸이 77%를 먹고, 가운데는 11개 상태 전부 プピ로 바뀐다. 시작 배치·상자 크기로 안 풀린다. 넣으면 1-2 #6·#10 "캐릭터만 골라짐"을 새로 만든다.
- 핫스팟을 넣으면 물건 시트에 그 대상을 그려야 한다(결정 90a1246f). 단서가 아닌 폴백에 그림 칸이 드는 셈이라 그림 비용 원칙(새 칸은 단서일 때만)과 안 맞는다.
- 이름표는 엔진 0줄·그림 0칸이고, 2번은 그림부터 빨래가 도는 통이라 "남의 것"이 그림과 맞는다.

## 검토했지만 택하지 않은 안
- Luna G2 ⓑ 2~4번을 한 핫스팟으로 묶고 폴백 한 줄: 위 가림 숫자와 그림 칸 때문에 버렸다.
- Theo ⓑ 2·3번만 핫스팟: 4번이 빠지면 같은 혼란이 남고 그림 칸은 여전히 든다. 묶음 2에서 또 나오면 다시 본다.
- Theo ⓒ 동료 몸 위에 핫스팟이 있으면 핫스팟 먼저(입력 규칙 변경): 빨래방은 바닥 거의 전부 뒤에 상자가 있어 캐릭터 바꾸기가 거의 안 된다. #736 지적으로 되돌아간다.
- Luna G2 ⓐ 2~4번에 "사용 중" 램프 그림: 배경 그림 손질이 들고, 무반응이 아무것도 안 가르치는 문제는 그대로다.