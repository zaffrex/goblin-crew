---
schema: 1
id: 4296d7dd-22a6-4b85-9491-49542e14f2d2
title: 정답 길 대상 그림 잉크 몫은 그 순간 그리는 칸 전부(기울기 칸 → 반복 칸 전부 → 멈춘 칸)를 재고 가장 낮은 몫으로 판정한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-13
owner: "@zaffrex"
topic: solution-target-clickable
scope: [tests/content/solution-target-clickable.test.ts]
supersedes: 3f4d858e-3515-4ccc-8821-453ebdfb9779
related: [a08cb002-ade4-407a-bbff-0201b3dedfb1]
revisit_when: 엔진 `sceneDraws`가 멈춘 모습을 고르는 순서(기울기 → loop → frame)를 바꾸거나, 대기열이 빈 판에도 붙든 hold 칸을 남기게 되면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1546
  - pr: zaffrex/goblin-crew#1543
---
## 결정
- 결정 3f4d858e의 셋째 기준(상자 안 그림 잉크 픽셀 `MIN_SHARE` 90% 이상이 정답 행동, 마우스 slop 0·터치 slop 8, 놓인 물건은 상자 옮김만큼 옮김, 잉크 0px는 건너뜀)은 그대로 두고, **재는 칸**만 바꾼다.
- 재는 칸 = 대기열이 빈 판에서 `sceneDraws`가 그 대상을 그릴 수 있는 칸 전부: 기울기 칸(`tiltFrame(o, tiltOf(...))`)이 있으면 그것 하나, 없으면 멈춘 모습의 반복 칸(`pic.loop.frames`) 전부, 없으면 멈춘 칸(`pic.frame`).
- 칸마다 몫을 재고 **가장 낮은 몫**으로 판정한다. 실패 메시지에 잰 칸 번호를 적는다.
- 붙든 `hold` 칸은 대기열이 비면 풀려서 이 판에는 없으니 재지 않는다.
- 빈 검사 아님 단언: 화면 1 #3 `seesaw_right`가 멈춘 칸이 아니라 기울어진 칸을 재고, `nest`는 반복 칸을 여러 개 잰다.

## 이유
- 엔진은 `tilted ?? (loop ? 반복 칸 : frame)`을 그리는데 검사는 `pic.frame`만 봤다. 화면 1 #3 시소는 실제로 칸 14(기울어짐)로 그려지는데 검사는 칸 12(쉼)를 쟀다.
- 반복 칸은 시각에 따라 바뀌어 플레이어가 어느 칸에서 누를지 모르니 가장 나쁜 칸이 기준이어야 한다.
- 2026-12-13 main `ba4547f` 실측에서 바뀐 칸 전부 100%라 데이터 고칠 것은 0이다.

## 검토했지만 택하지 않은 안
- 반복 칸을 합집합 잉크로 재기: 한 칸만 크게 덮여도 다른 칸이 몫을 메워 구멍이 남는다.
- 멈춘 칸 그대로 + 기울기만 더하기: 반복 칸 대상(화면 1 까치·둥지, 빨래방 까치·옷걸이)이 계속 첫 칸만 재진다.