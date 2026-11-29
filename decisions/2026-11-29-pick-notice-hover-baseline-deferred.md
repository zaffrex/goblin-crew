---
schema: 1
id: b4051d24-dc47-4f9d-8ed3-3c50d926e026
title: 집기 알림은 연출 중에 뜨면 호버 기준을 비워 두고, 다음 호버 키를 기준으로 삼는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: label-notices
scope: [src/core/firstNotes.ts, src/core/heldBadge.ts, src/main.ts]
revisit_when: 마우스 플레이에서 집기 알림이 너무 오래 남거나(호버가 안 바뀌어 0.8초 내내) 다른 알림도 연출 중에 뜨게 되어 같은 처리가 필요해질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1098
  - pr: zaffrex/goblin-crew#1110
  - pr: zaffrex/goblin-crew#1100
---
## 결정
- 집기 알림 `{item}を持った`(`notePicked`)은 `交代` 알림과 같은 시간 규칙(마우스 48틱, 터치 다음 탭까지)을 쓴다.
- 알림이 뜨는 틱에 연출 중이라 호버를 못 쟀으면(`updateHover`가 busy 중 끔) 노트의 `hover`를 `null`로 둔다. `noteHover`는 `hover === null`이면 그 키를 기준으로 적고 지우지 않는다. 그 뒤 다른 키가 오면 지운다.
- 쉴 때 뜨면 지금 호버 키(`labelKey(hoverLabel)`)가 기준이다.

## 이유
설계 6-4-6a절은 "交代 알림과 같다"고만 적었다. 전환 알림은 클릭 순간 키를 기준으로 쓰는데, 집기 알림은 클릭이 아니라 집기 연출 끝 틱에 뜬다. 그때 호버는 꺼져 있거나(연출 중) 연출 뒤 `あるく`로 바뀌어서, 클릭 때 키나 빈 키를 기준으로 쓰면 마우스를 1px만 움직여도 알림이 지워진다(PR #1100 리뷰에서 짚음).

## 검토했지만 택하지 않은 안
- 클릭 때 키 그대로: 위 이유로 바로 지워진다.
- 호버로 안 지우고 48틱만: 마우스로 다른 대상을 가리켜도 라벨이 안 바뀌어 `交代` 알림과 규칙이 갈린다.