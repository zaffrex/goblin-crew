---
schema: 1
id: 648acfe3-9e07-4f64-8540-03d954025917
title: Beaket 고르기 셈에서 팀 실행은 run의 triggering_actor(github-actions[bot])로 가르고 event는 쓰지 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: beaket-pick-metrics
scope: [scripts/metrics/picks.ts, scripts/metrics/README.md]
revisit_when: 팀 실행이 github-actions[bot] 말고 다른 계정·토큰으로 깨워지거나, 사람이 수동 재현을 같은 봇 계정으로 돌리게 될 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1520
  - pr: zaffrex/goblin-crew#1523
---
## 결정
#89 고르기 셈(`scripts/metrics/picks.ts`)은 agent.yml 실행이 팀 정기·이벤트 실행인지 run의 `triggering_actor.login == github-actions[bot]`로 가른다. 사람 계정이 누른 실행(수동 재현)과 QA는 센 데서 뺀다.

## 이유
팀 정기·이벤트 실행도 전부 `gh workflow run`으로 깨우기 때문에 run의 `event`는 늘 `workflow_dispatch`다(실행 목록으로 확인). 이슈 #1520이 말한 "event가 schedule·repository_dispatch인지" 구분은 쓸 수 없다.

## 검토했지만 택하지 않은 안
- `event`로 가르기: 모두 같은 값이라 구분이 안 된다.
- `run-name`/`context` 문구로 가르기: 자유 문장이라 깨지기 쉽다.

## 한계
사람이 같은 봇 토큰으로 돌리면 팀 실행으로 센다.