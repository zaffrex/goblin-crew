---
schema: 1
id: 75637618-34b1-4c92-bd24-35c892ed74ea
title: "#goblin-general 새 글 규칙은 slack.sh가 올리기 직전·직후 기록을 다시 읽어 지키고, 동시에 올라오면 늦은 글을 지운다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: general-channel-chat
scope: [scripts/slack.sh, tests/slack-general-gate.test.ts, docs/team/operating-manual.md]
related: [8a77d5de-8091-4cf1-a798-9d1e4e56e48d, b2fd759e-149a-4025-b24a-83a76e31c255]
revisit_when: general 새 글 숫자(주 3개·48시간)가 바뀌거나, 올렸다 지운 글이 진마씨 눈에 띄어 문제가 되거나, 같은 1초 안 동시 글로 경주가 또 새면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1654
  - pr: zaffrex/goblin-crew#1655
---
## 결정
- `scripts/slack.sh post general`(스레드 아님)은 올리기 직전 최근 8일 기록을 다시 읽어, 앞 팀 새 글에서 48시간 미만 / KST 주(월 00:00~) 팀 새 글 3개 이상 / 마지막 새 글이 내 글이면 거부한다(exit 1, 이유 한 줄).
- 올린 뒤 3초 쉬고 다시 읽어, 내 글보다 앞선 팀 새 글이 문을 닫았으면 내 글을 `chat.delete`로 지우고 exit 1. 앞 글이 이긴다.
- 진마씨 글, 스레드 답글, subtype 메시지(`channel_join` 등)는 셈 밖.
- 숫자는 `GENERAL_WEEK_MAX`·`GENERAL_GAP_SEC`. 규칙 숫자가 바뀌면 같은 PR에서 바꾼다.

## 이유
규칙(결정 8a77d5de)은 실행 시작 때 읽은 기록으로만 지켜져서 같은 시간대 정기 실행이 겹치면 깨졌다. 12/13 5초 사이 새 글 2개, 12/15 11:44~11:48 KST 4분 사이 3개 → 주 한도가 화요일에 찼다. 실제 기록으로 다시 돌리면 이 문이 두 경우 모두 막는다.

## 검토했지만 택하지 않은 안
- 규칙 글만 더 강조: 원인이 읽은 시각과 쓰는 시각의 차이라 글로는 안 막힌다.
- 올리기 직전 검사만: 몇 초 사이 경주는 남는다. 그래서 QA claim(b2fd759e)처럼 쓴 뒤 다시 읽고 물러난다.
- 역할별 정기 실행 시각 엇갈리기: 스케줄 파일·워크플로를 건드려야 하고 이벤트 실행 겹침은 못 막는다.

## 당시 상황과 제약
지우기 전 약 3초 동안 글이 보일 수 있다. 같은 1초 안 두 글은 서로 못 볼 수 있다(드묾).