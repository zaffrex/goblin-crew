---
schema: 1
id: 902cfa24-3233-4cdd-8268-ffbfc3b441e8
title: 빨래방 번호표는 세탁기만 달고, 건조기에는 번호표도 다른 표시판도 두지 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-art
scope: [art/scenes/laundromat.dryer.mjs, art/scenes/laundromat.washer.mjs]
revisit_when: 묶음 2 이후에도 Mia나 진마씨가 건조기를 세탁기로 부르거나, 휴대폰 1배에서 건조기 앞판이 밋밋하다는 말이 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1109
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- `laundromat` 앞판 번호표(cotton 판 5×7 + dusk 숫자 3×5)는 세탁기 1~4번만 단다.
- 3번 건조기(`laundromat.dryer.mjs`)에는 번호표를 그리지 않는다. 그 자리(앞판 왼쪽 아래 x+4, y+57, 5×7)는 몸 색 purL 그대로 둔다. 다른 표시판(열 모양 그림 등)도 두지 않는다.
- 새 칸 0이다. 코드로 그리는 건조기 몸이 걸리는 시트 칸 10개가 칸마다 35px씩 바뀐다.

## 이유
- Mia 1-1 다시(#1093, G3) "×세탁기를 글은 乾燥機라 부름": 건조기가 세탁기 줄과 같은 번호표에 숫자 3까지 달고 있어서, 눈이 "세탁기 3번"으로 먼저 읽었다. 번호표를 세탁기만의 표시로 남기면 건조기는 몸 색(lilac)과 X자 테이프만으로 "줄에 안 낀 다른 기계"로 읽힌다.
- PM 묶음 1 분류 6번(건조기 번호판 "3" 지우기, 그림 0칸)에서 정했다.

## 당시 상황과 제약
- 빨래방 v2 묶음 1이 어려움으로 끝났고, 묶음 2 전에 p1·p2를 한 번에 고치는 중이었다(PR #1109).
- 글 이름 `laundromat.name.dryer_3` = `3番の乾燥機`는 Kai 몫이라 같은 묶음에 따로 고친다. 핫스팟 ID `dryer_3`은 식별자라 그대로 둔다.

## 검토했지만 택하지 않은 안
- 같은 판에 숫자 대신 열 모양(물결 3줄): 같은 자리에 같은 판이 있으면 여전히 "세탁기 줄 번호표"로 읽히고, 빈 둥지 병뚜껑(#1106)처럼 작고 밝은 점이 눈을 끄는 일을 또 만들 수 있어서 택하지 않았다.
- 숫자만 바꾸기(예: 5): 세탁기 줄 번호로 읽히는 건 그대로라 택하지 않았다.
- 둥근 문 모양 바꾸기: 고친 칸이 3~4칸(추측)이라, 번호표를 뺀 뒤에도 묶음 2에서 같은 헷갈림이 나오면 그때 본다.