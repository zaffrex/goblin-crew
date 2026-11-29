---
schema: 1
id: a6c25a70-b636-4ea6-97e7-4c67ea542081
title: R1 새 칸 장부는 물건 모습 줄의 든 칸(`carry`)을 기본 칸으로 센다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: r1-cell-budget
scope: [tests/art/r1-cells.test.ts]
related: [5ee059e4-d2c2-4c1a-8bfb-cfe70391f210, bc3c9a81-7909-4542-9094-c058f8569d84]
revisit_when: 든 칸이 모습 줄마다 하나가 아니라 연출(반응)마다 따로 생기거나, 든 칸 수가 화면 반응 예산을 눈에 띄게 늘릴 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1086
---
## 결정
`tests/art/r1-cells.test.ts`는 물건 `default`·`states[]` 줄의 `carry` 칸(형식 17절, 쭉이가 든 물건 그림)을 `frame`·`loop.frames`와 같은 **기본 칸**으로 빼고, R1 반응 칸으로 세지 않는다.

## 당시 상황과 제약
빨래방 v2 물건 시트(#1086)에 수건 `carry`(N10 마름/젖음)가 처음 들어가자, 분류 검사가 그 두 칸을 "기본 칸도 반응 칸도 아닌 칸"으로 잡아 실패했다. 테스트 머리말은 시트에 새 키가 생기면 같은 PR에서 빼는 칸 목록을 고치라고 한다.

## 이유
`carry`는 모습 줄마다 하나씩 붙는 정지 그림이고, 특정 행동의 반응 연출이 아니다. 멈춘 모습(`frame`)과 성격이 같다. R1(ADR-0422)은 "반응 그림을 몇 칸 늘렸나"를 보는 예산이라, 들기 그림은 거기 넣지 않는다.

## 검토했지만 택하지 않은 안
- 반응 칸으로 세기: 집기 반응(`common.pick`)은 공용 캐릭터 연출이라 이미 0칸인데, 물건 쪽 든 칸만 반응 비용이 되어 앞뒤가 안 맞는다.
- 분류 검사에서 예외로 건너뛰기: 칸이 어디에도 안 세어져 장부 숫자(기본 칸 K)와 실제 시트가 어긋난다.