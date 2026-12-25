---
schema: 1
id: b8d1e43b-0219-45d2-8544-88ec4f991b18
title: 연시(2027-01-02 09시)까지 정기 실행은 PM 하루 한 번만 두고, 팀은 진마씨 답·열린 PR 마무리·스테이지 4 부탁만 한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-22
owner: "@zaffrex"
topic: team-schedule-frequency
scope: [team/schedule.json]
supersedes: 886c4cfd-09d3-463a-8215-226bdf933a17
related: [9f18c68f-9692-4dbb-b835-05468b9b7cf4, a74e1c87-e87e-46af-9d52-fd42509c84a9, 4042ebbb-009b-4a7f-8dd6-3fb35643c028]
revisit_when: 진마씨가 Ⓐ(전부 멈춤)·Ⓒ(6시간마다)로 답하거나 재개 날을 주실 때, 또는 2027-01-02 09시 재개 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1831
  - pr: zaffrex/goblin-crew#1839
---
## 당시 상황과 제약
진마씨가 2026-12-22 15:18 KST DM으로 "연시까지 일을 줄이고 싶어. 토큰을 다른 데 써야 할 것 같아서"라고 하셨다. 그때는 2시간마다·쉼 01~06시로 돌았고(하루 약 9%, 추측), 리셋 뒤 매시간으로 되돌릴 예정이었다.

## 결정
- `team/schedule.json`: `tick_roles` ["pm"], `tick_every_hours` 24(KST 09시 한 번), `meetings_enabled` false, 쉼 01~06시 그대로. `paused`는 안 쓴다.
- 멘션·토큰·DM 이벤트 실행은 남기되 새 일을 벌이지 않는다. 하는 일은 진마씨 답, 열린 PR 마무리, 스테이지 4 12/24 부탁뿐이다.
- 스테이지 5 묶음 3·부탁, 스테이지 6, 아이디어 장, Kai 매시간, 금요일 회고는 1월로 미룬다.
- 2027-01-02 09시 PM 실행에서 되돌리는 PR을 연다.
- 진마씨 갈래 답(Ⓐ/Ⓑ/Ⓒ) 대기 중이며 12/22 18시 무답이면 이 안(Ⓑ)이다.

## 이유
거의 다 줄이면서(하루 약 1~2%, 추측) 이미 끝난 스테이지 4 작업을 버리지 않고, 진마씨가 부르시면 답할 수 있다. `paused`를 쓰면 Slack 감시도 꺼져 DM에 못 깬다.

## 검토했지만 택하지 않은 안
- Ⓐ 전부 멈춤(`TEAM_PAUSED`): 사용량 0이지만 DM에 못 깨고 4도 1월로 밀린다. 진마씨가 고르시면 이걸로.
- Ⓒ 전 역할 6시간마다: 하루 약 4~5%로 덜 줄고 4·5가 며칠씩 밀린다.