---
schema: 1
id: d60b6d14-4526-4010-9182-03f686dfdb39
title: 게이지 0 컷은 max(90틱, 말풍선 공식)만큼 남고, busy 뒤 전환·컷 상자 탭도 컷을 내린다(상자 탭은 버림)
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: faint-cut
scope: [src/core/scene.ts, src/main.ts, index.html, scripts/playtest/replay.ts]
revisit_when: 플레이에서 기절 글이 오래 남아 답답하다거나, 기절 글을 눌렀는데 아무 일도 없었다는 보고가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1022
  - pr: zaffrex/goblin-crew#1151
---
## 결정
- `scene.ts` `faintCutTicks(data)` = `max(TIMING.faintCut(90), sayDuration(data, '', 'ui.faint'))`. 지금 글 21자 → 228틱(3.8초).
- busy(앞 60틱) 뒤 `sceneTap`의 `walk`·`act`·`switch`가 컷을 내린다. busy 중에는 무엇도 컷을 안 내린다.
- `#faint`는 `pointer-events: auto`. 상자 안 pointerdown은 `dismissFaintCut`으로 컷만 내리고 캔버스로 안 간다. busy 중이면 아무것도 안 한다.
- 팀 기록은 `docs/decisions/2026-12-01-faint-cut-time-and-dismiss.md`, 설계 `ui-interaction.md` 5절 예외 여섯·6-6절이 우선이다.

## 이유
고정 1.5초로는 21자 글 둘째 줄을 못 읽는다. 시간만 늘리면 공원 단서(`statue`·`jacket`)가 최대 100% 3.8초 가려지고, `pointer-events: none` 상자를 누른 탭이 안 보이는 물건에 행동으로 나간다(틈 0.5초 → 2.8초).

## 검토했지만 택하지 않은 안
- 그대로 1.5초: 글을 못 읽는다.
- 시간만 늘림: 위 가림·탭 새는 문제(Luna 반대).