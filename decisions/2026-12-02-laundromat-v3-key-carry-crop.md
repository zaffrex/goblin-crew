---
schema: 1
id: 53feb211-31a1-4265-8438-1a3a3d5ef900
title: 빨래방 v3 집은 열쇠의 장대 끝·배지 칸은 O1 길바닥 열쇠에서 고리·몸·이 17×8을 잘라 쓴다(새 칸 0)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-art
scope: [docs/design/screens/laundromat-v3-story.md, art/scenes/laundromat*.mjs]
related: [273fa50d-6b4b-45ae-9eb7-8f6098e8606f, 4c6e0105-1f9b-43ce-9d34-7695e458775c, 5ee059e4-d2c2-4c1a-8bfb-cfe70391f210]
revisit_when: 그림 PR 스크린샷에서 17px 홀수 폭이 집게와 반 px 어긋나 보이면 한 열 더 잘라 18로 맞춘다. 배지 자리(HELD_BADGE_ZONE)나 CARRY_MAX가 바뀌면 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1203
  - issue: zaffrex/goblin-crew#1181
---
## 결정
빨래방 v3에서 `pick_key`로 집은 열쇠의 `carry` 칸(장대 끝 + 든 물건 배지)은 O1 길바닥 열쇠 `KEY_ROWS` 열 13~29(고리 8×8 + 몸 + 이, 외곽선 포함 17×8)를 잘라 쓴다. 새 칸 0이라 v3 그림은 15칸 그대로다. 배지는 1배, 상자 (277,12) 21×12다.

## 이유
- O1은 30×8이라 `CARRY_MAX` 20(ADR-1031 5절)과 배지 자리(그림 22×10까지)를 둘 다 넘는다. 줄을 안 두면 장대 끝에 패째 30px가 올라가고 배지가 34×12로 탭 자리 밖 8px까지 나간다.
- 잘라 쓴 칸은 바닥 열쇠와 방향이 같아(고리 왼쪽, 이 위) 집기 전후가 같은 물건으로 읽힌다.
- 바깥 외곽선이 전부 ink라, 깜빡임 hint 2px(결정 4c6e0105) 바로 안쪽에 금색이 안 닿는다(셈: 바깥 금색 0, 금색이 비치는 곳은 고리 구멍 2×2뿐).

## 검토했지만 택하지 않은 안
- 부리 열쇠 `BEAK_KEY` 세로 그대로(외곽선 7×12): 높이 12가 배지 그림 높이 10을 넘는다.
- `BEAK_KEY`를 90° 돌린 12×7: 자리는 맞지만 바닥 열쇠와 고리 모양(구멍 2×2, 8×8)이 달라 집기 전후 같은 물건으로 덜 읽힌다.
- 새 손그림 1칸: 15칸 상한에 붙어 있어 안 늘린다.

## 당시 상황과 제약
진마씨 v3 "말이 된다/안 된다" 답 전이라 그림·JSON은 시작하지 않았다(결정 3d67e6ea). 이야기 글 7-1 표에 줄만 더했다(PR #1203).