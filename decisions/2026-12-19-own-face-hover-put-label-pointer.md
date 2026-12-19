---
schema: 1
id: e7221b5b-7664-4572-a9a1-e767bf531193
title: "HUD 기본 화살표 규칙의 예외는 하나: 쭉이가 골라진 채 든 물건을 놓을 수 있을 때 내 얼굴 칸 호버는 `{item}をおろす` + 손가락 커서"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-19
owner: "@zaffrex"
topic: hud-hover-cursor
scope: [src/main.ts, src/core/interact.ts, docs/design/ui-interaction.md]
related: [ad09c0a6-fde8-44dd-95c7-6ba4161cec88]
revisit_when: Mia나 진마씨가 "얼굴마다 커서가 다르다"를 헷갈린다고 짚을 때, 또는 내려놓기 입력 자체(ⓑ, L2)를 바꿀 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1803
  - pr: zaffrex/goblin-crew#1808
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- 데스크톱에서 쉴 때, HUD 얼굴 칸 호버는 **누르면 내려놓기가 될 때만**(쭉이 골라짐 + 든 채 + `free` 자리) 칸 설명 대신 `{item}をおろす`(`ui.verb.put`, 배지 호버와 같은 글)와 손가락 커서를 띄운다. 판정은 `hudFaceLabel`(`src/core/interact.ts`, `ownFaceIntent`가 `act`일 때).
- 그 밖(빈손, `free` 아님, 다른 사람이 골라짐, 연출 중)은 칸 설명 그대로, 커서는 기본 화살표다.
- 6절 "HUD는 기본 화살표"(PR #112)의 예외는 이 경우 하나다. 다른 얼굴(누르면 전환)은 화살표로 둔다.
- 설계 문서 `docs/design/ui-interaction.md` 6-4-6절 개정 2026-12-20이 팀 기록이다.

## 이유
- Mia가 묶음 3 두 회차 다 이미 골라진 쭉이 얼굴을 한 번 더 눌러 든 수건을 모르게 내려놓았다(3-1 #17, 3-2 #12). 누르기 전에 "놓는다"를 볼 방법이 없었다.
- 얼굴과 배지는 같은 버튼(6-4-6a)이라 같은 글·같은 커서여야 같은 것으로 읽힌다.
- "누르면 손에 든 걸 잃는" 클릭만 손가락으로 튀게 하는 것이 신호가 된다. 놓기가 안 될 때까지 바꾸면 전환 클릭에 거짓 "놓는다"가 뜬다.

## 당시 상황과 제약
- #1584 묶음 3 판정 뒤 PM 표 ③(새 그림 칸 0, 입력 표 ADR-1031 4절 그대로라 L2 아님). PR #1803(Theo) 구현, Luna 리뷰에서 headless Chrome으로 5자리 확인.
- 터치·빠른 클릭은 이걸로 못 돕는다. ④(놓기 한 줄 말풍선)가 맡는다.

## 검토했지만 택하지 않은 안
- 모든 얼굴 칸을 손가락 커서로 통일: 누를 수 있다는 것만 알리고 "놓는다"는 위험 신호가 묻힌다. PR #112 화살표 규칙도 넓게 깨진다.
- 커서는 화살표 그대로 두고 라벨만 바꾸기: 배지(손가락)와 얼굴이 다른 버튼처럼 보인다.
- 내려놓기 입력 자체 바꾸기(ⓑ): L2이고 배지 덫이 남아 혼자로는 모자라다(PM 표 "안 넣는 것").