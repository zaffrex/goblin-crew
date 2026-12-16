---
schema: 1
id: b4b26112-2061-4bcc-9c1d-53c417f6f7cc
title: 옥상 스카프 관 떨림은 공용 fx rattle 대신 pop_fill·pop_spill 앞 ±2px 4칸(200ms)으로 하고, R2와 T7에 같이 넣는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-16
owner: "@zaffrex"
topic: rooftop-pipe-rattle
scope: [art/scenes/rooftop_scarf.water-anims.mjs, content/screens/rooftop_scarf.json, tests/art/adr0761-timing.test.ts, tests/art/r1-cells.test.ts]
related: [3b6235be-34d9-4211-9e5d-b22a265f2fa3, 680c27fe-a481-4a2a-a754-4529bf681f23, b6775f73-9969-4989-9d14-ff9e3ae119ff]
revisit_when: 스테이지 4 Mia 묶음 2에서도 R2 "왜" 줄에 떨림·울림 낱말이 두 회차 다 안 나올 때, 또는 pipe_squeak_open(열린 관 울림)의 fx rattle과 모양이 달라 헷갈린다는 보고가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1584
  - issue: zaffrex/goblin-crew#1673
---
## 결정
- 스테이지 4 `rooftop_scarf` R2 `pipe_spill_fill`과 T7 `pipe_spill`에서 관 떨림은 화면 JSON의 공용 `{"fx":["rattle","pipe"]}` 줄을 빼고, 관 anim `pipe.pop_fill`·`pipe.pop_spill` 첫 4칸 `PIPE_RATTLE_DX = [2, -2, 2, -2]`(50ms × 4 = 200ms)로 한다. 막힌 관 그림을 ±2px 옮겨 찍는다.
- `basin.fill`(R2 with 짝, 결정 680c27fe)은 앞에 빈 대야 200ms를 붙여 `pop_fill`과 같은 800ms로 맞춘다.
- 손그림 0칸, R1 장부 73 → 75(+2 = 옮겨 찍은 관 두 장). 전체 틱 R2 307 → 289, T7 331 → 313(−18), 덧붙임(H5)은 40·64틱 그대로.
- `H5_PLAIN` 두 줄에서 `fx:rattle@pipe`를 뺀다. `pipe_squeak_open`(이미 열린 관)은 fx rattle 그대로 둔다.

## 이유
- Mia 묶음 1 두 회차 다 R2가 ○이 아니어서 설계 8-1 M3 ①이 걸렸다(PM 판정 #1584). 다음 수가 "공용 fx 대신 시트 칸 ±2px 4칸 200ms, 빠짐보다 먼저"였다.
- T7도 같은 관을 같은 プピ로 울리는 길이다. R2만 바꾸면 T7을 먼저 본 플레이어는 다른 떨림을 본다. 원인 낱말 "떨림"을 두 길에서 같은 그림으로 보여 주려고 같이 바꿨다.

## 당시 상황과 제약
- 정답지(`98399b0`)는 안 바꾼다. 스테이지 4 판 머지 멈춤은 X1~X3·M3 PR만 풀렸다.

## 검토했지만 택하지 않은 안
- R2만 바꾸기: 두 길 떨림이 갈린다.
- 잦아드는 `[2, -2, 1, -1]`: 그림이 2장 더 늘고 스테이지 5와 폭이 달라진다.