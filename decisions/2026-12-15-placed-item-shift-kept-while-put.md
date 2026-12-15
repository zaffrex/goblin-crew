---
schema: 1
id: c3bb479f-86df-4e11-bc0e-512524ccfbcf
title: 내려놓은 물건 그림 옮김은 놓인 뒤 처음 센 값으로 붙잡아, 놓인 동안 모습이 바뀌어도 시트 원본 속 상대 자리 그대로 그린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: placed-item-art
scope: [src/core/sceneArt.ts, src/main.ts, art/scenes/*.objects.mjs]
related: [9b21b80c-504a-4b1a-a1f2-8160e0ad76d8, a58e9802-3c23-41f5-bef2-2813d404727c]
revisit_when: "놓인 채 모습이 바뀌는 들 물건에서 두 모습 칸의 시트 원본 자리(at)가 같은 자리를 뜻하지 않을 때(예: 모습이 바뀌며 화면 다른 곳으로 옮겨 가는 그림), 또는 Mia·진마씨가 놓인 물건이 모습 바뀔 때 엉뚱한 데 그려졌다고 할 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1669
  - pr: zaffrex/goblin-crew#1672
---
## 결정
- `placedShifts(meta, placed, flagsOf, kept)`(`src/core/sceneArt.ts`)는 놓인 물건마다 **놓인 뒤 처음 센 dx·dy**를 결과에 `at`과 같이 담는다. 다음 프레임에 `kept[id].at`이 지금 놓인 점과 같으면 그 값을 그대로 쓴다. 점이 다르거나(다시 놓음) `placed`에서 빠지면 지금 모습으로 새로 센다.
- `src/main.ts`는 `Session.placedShift`에 지난 결과를 두고 넘긴다. 화면 진입·처음부터 버튼에서 비운다.
- 그래서 놓여 있는 동안 모습이 바뀌면 그림 전체가 같은 양으로 옮겨지고, **시트 원본에서 모습 칸끼리의 상대 자리(`at`)가 화면에서도 그대로 남는다.** 그림 쪽은 놓인 채 바뀌는 모습 칸들을 원본에서 서로 맞는 자리에 둔다.
- 핫스팟 상자(`placedBox`)·`putPoint`·퍼즐 상태·세이브는 안 바뀐다.

## 이유
- 예전엔 매 프레임 지금 멈춘 모습 칸의 아래 가운데를 놓인 점에 다시 맞췄다. 옥상 바닥 수건은 흠뻑 칸(44×16, 웅덩이 포함)과 젖음 칸(32×12)의 상자가 달라서, T5 밟는 첫 칸에 더미가 오른쪽 2px·아래 4px 튀었다(#1669, PR #1667 리뷰).
- 배포 세 판은 결과가 같다: `crumbs`·`coin`은 모습 1개, `key`는 놓인 동안 `key.stolen`이 안 바뀜, `hanger` down → flat은 두 칸 폭 40·아래 끝 246이 같아 두 셈이 같은 자리.

## 검토했지만 택하지 않은 안
- 놓을 때 모습 칸 번호를 `SceneState.placed`에 같이 저장: 코어 상태 모양이 바뀌고 테스트·검사 여러 곳이 `Point`를 기대한다. 화면 그림만의 문제라 UI 세션에 두는 쪽을 골랐다.
- 모습마다 아래 가운데 다시 맞추기 유지 + 시트에서 칸 상자를 같게 맞추기: 웅덩이처럼 한 모습에만 있는 부분을 위해 다른 모습 칸에 빈 여백을 넣어야 하고, 그림 쪽이 화면마다 기억해야 한다.