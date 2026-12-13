---
schema: 1
id: 3f4d858e-3515-4ccc-8821-453ebdfb9779
title: 정답 길 대상 눌림 검사에 그림 잉크 몫(상자 안 멈춘 모습 불투명 픽셀 90% 이상)을 셋째 기준으로 더한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-13
owner: "@zaffrex"
topic: solution-target-clickable
scope: [tests/content/solution-target-clickable.test.ts]
related: [a08cb002-ade4-407a-bbff-0201b3dedfb1]
revisit_when: 대상 그림이 anim을 붙든 채(hold) 정답 행동을 받는 화면이 생겨 멈춘 모습 칸과 실제 그린 칸이 달라질 때, 또는 잉크 몫 때문에 화면 JSON PR이 막혀 상자를 키워 피하려는 일이 생길 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1538
  - pr: zaffrex/goblin-crew#1539
---
## 결정
- `tests/content/solution-target-clickable.test.ts`의 기존 두 기준(가운데 픽셀 정답, 상자 픽셀 90% 이상 정답, 결정 a08cb002)은 그대로 두고 셋째 기준을 더한다.
- 셋째: 대상 상자 안에서 그 대상 그림이 칠한 화면 픽셀(멈춘 모습 `pictureOf` 칸의 불투명 픽셀, 놓인 물건이면 핫스팟 상자가 옮겨진 만큼 같이 옮김)의 `MIN_SHARE`(90%) 이상이 정답 행동으로 눌려야 한다. 마우스 slop 0, 터치 slop 8 둘 다.
- 상자 안 잉크가 0px인 대상(시트 밖)은 이 기준을 건너뛴다.
- 정답 길만 재는 범위는 그대로다.

## 이유
- 상자가 그림보다 몇 배 큰 대상(화면 2 빵 둘·빨래방 틈·동전)은 동료 몸이 그림을 다 덮어도 상자 몫 90%는 통과할 수 있다(#1539 Luna 리뷰 우려). 사람이 누르는 곳은 그림이라 그림 픽셀로도 잰다.
- 12/13 main 실측: 세 화면 정답 길 21행동 중 그림 몫 최소는 화면 2 #5 `fountain` 96.8%(3648px 중 116px), 나머지 100%. 지금 데이터는 안 막는다.

## 검토했지만 택하지 않은 안
- 상자 대신 그림 사각형(`restingBox`)만 재기: 투명 여백이 섞여 작은 그림에서 다시 무뎌진다.
- 상자 몫 기준을 95%로 올리기: 그림 크기와 상관없는 숫자라 같은 구멍이 남고, 지금 #6 `crumbs_rim` 95.3%가 경계에 걸린다.