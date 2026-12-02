---
schema: 1
id: ad09c0a6-fde8-44dd-95c7-6ba4161cec88
title: 든 물건 배지 최대 자리 HELD_BADGE_ZONE을 26×14에서 26×24((272,6)–(298,30))로 세로만 늘리고, 세모 옷걸이는 장대 끝 칸 통째를 배지로 쓴다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: held-item-badge
scope: [src/core/hud.ts, src/core/heldBadge.test.ts, tests/content/held-badge-zone.test.ts]
related: [aedaf395-529e-4733-a10d-193abc1ac60a, 5ee059e4-d2c2-4c1a-8bfb-cfe70391f210, 8501c1d2-d107-43ec-a147-39f715b1923e]
revisit_when: 오른쪽 위 (264..306, ..38)에 화면 대상이 꼭 있어야 하는 화면이 생기거나(검사 빨강), 큰 배지가 단서를 덮었다·의도치 않게 내려놓았다는 플레이 보고가 나오면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - pr: zaffrex/goblin-crew#1212
---
## 결정
- `HELD_BADGE_ZONE` = `{ left: 272, top: HELD_BADGE_MID_Y - 12, width: 26, height: 24 }` = (272,6)–(298,30). 그림 22×20(1배)까지 든다. 쭉이 얼굴 칸 높이(y 4~32) 안.
- 빨래방 v3 세모 옷걸이 배지는 장대 끝 칸 20×18 통째 → `heldBadgeBox` (274,7) 24×22, 배율 1. 배지 전용 칸 키 `badge`는 만들지 않고 `carry ?? frame` 그대로.
- 결정 aedaf395(배지 자리 누르기 = 쭉이 얼굴 칸)의 규칙은 그대로이고 상자 숫자만 바뀐다. 터치 여유 포함 탭 자리 (264,-2)–(306,38).
- 팀 기록은 `docs/decisions/2026-12-02-held-badge-zone-26x24.md`가 우선이다.

## 이유
세모 carry는 T4(틈 14px보다 높다) 때문에 18px 높이가 필요하다. 위 10줄만 잘라 쓴 배지(안 가)는 Luna가 그려 보니 1배·4배에서 "갈고리 + 발톱"으로 읽혔다(PR #1212). (라)는 상수 1개 + 테스트 숫자, 그림 0칸이고, 배포 3화면 대상과 늘린 자리 + 8px 겹침 0개다.

## 검토했지만 택하지 않은 안
- (가) `badge` 칸 키 + 위 10줄 잘라 쓰기: 엔진 +25줄, 그림이 안 읽힘.
- 세모 carry를 22×10 안으로: T4 단서가 약해짐.
- 세모를 들었는데 납작 배지: 화면이 거짓말.