---
schema: 1
id: 34f011fe-d0d4-458a-a1ba-9c03040d8578
title: 내려놓기 알림 판이 놓인 물건과 겹치면 높이는 그대로 두고 같은 줄에서 옆으로 비킨다(위로 올리기·바탕 알파 낮추기 아님)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-08
owner: "@zaffrex"
topic: put-notice-label
scope: [src/core/hud.ts, src/main.ts, docs/design/ui-interaction.md]
related: [172c8490-3fdc-45eb-9cda-dfd368a826f2]
revisit_when: Luna 사진 리뷰나 Mia·진마씨 플레이에서 옆으로 비킨 알림을 못 봤다는 보고가 나오거나, 판 폭이 게임 폭 반을 넘는 글이 생겨 양쪽 다 화면 밖이 될 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1428
  - pr: zaffrex/goblin-crew#1429
---
## 결정
- 내려놓기 알림(`ui.put_done`)이 라벨에 떠 있을 때만, 판이 방금 놓은 물건 그림 상자(그린 칸 합친 상자, 옮김 반영, 시트에 없으면 핫스팟 상자) + 4px(`PUT_NOTICE_GAP`)와 겹치면 높이 `LABEL_BOTTOM`은 그대로 두고 같은 줄에서 옆으로 비킨다. 판 왼끝 = 물건 오른끝 + 4, 또는 판 오른끝 = 물건 왼끝 − 4.
- 고르는 순서: ① 화면 안(좌우 4px, `PUT_NOTICE_MARGIN`) ② 다른 놓인 물건(`scene.placed`)을 안 덮는 쪽 ③ 덜 움직이는 쪽, 같으면 오른쪽. 둘 다 화면 밖이면 가운데. 구현 `src/core/hud.ts` `putNoticeX`.
- 호버·터치 선택 라벨·다른 안내는 가운데 그대로다. 동료 발은 덮어도 된다. 비킨 쪽 화살표·꼬리 그림은 안 넣는다(#1427 테두리가 자리를 알린다).
- 팀 기록은 설계 `docs/design/ui-interaction.md` 6-3-5절이 우선이다.

## 이유
- 쭉이가 발 앞에 놓은 동전·열쇠가 알림 판 밑에 깔려, #1243의 "놓였는데 안 보임"을 알림이 다시 만들었다(#1428 재현, M3 f05).
- 작은 물건을 가리는 건 바탕이 아니라 글자와 8방향 검은 테두리라서 바탕 알파로는 안 풀린다(Luna).

## 검토했지만 택하지 않은 안
- A 위로 올리기: 판이 쭉이 정강이·무릎을 가리고, 말풍선을 못 놓게 비운 라벨 줄 위쪽(결정 172c8490)과 겹치며, 라벨 높이가 한 번만 달라져 눈이 찾아야 한다.
- B 바탕 알파 낮추기: 글자 획이 동전을 덮어 알파 0이어도 안 보이고, 다른 라벨까지 옅어진다.
- C 그대로 두고 테두리만: 동전 테두리도 판 밑이라 거의 안 보인다.
- 물건 상자로 핫스팟 상자 쓰기: 최소 24×24라 10px 동전에서 판이 필요 이상 멀리 간다.