---
schema: 1
id: 2a6853af-8d8f-43d6-80c9-e4601fc48ba4
title: 그림 모습 줄 `keep` 상자로 큰 핫스팟 속 작은 단서(낀 동전)를 말풍선이 단서 무게로 피하게 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: bubble-placement
scope: [src/core/sceneArt.ts, src/main.ts, art/scene-build.mjs, art/scenes/laundromat.mjs, scripts/playtest/cover.ts]
related: [da8df8c3-9ecf-48ae-aeef-404708ddb733, 1fbc7010-e6a5-4bda-948a-227a5d317366, cc464616-0b15-4041-b0a8-aa2e8c5768a6]
revisit_when: 재확인에서 말풍선이 동료(プピ) 얼굴을 가려 막혔다는 기록이 나오면, 또는 keep을 둘 작은 단서가 화면마다 늘어 손으로 적기 힘들어지면
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1142
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 물건 시트 모습 줄(`default`/`states[]`)에 `keep: [[x, y, w, h], ...]`(화면 좌표)를 둔다. 형식 기록 `docs/decisions/2026-11-16-scene-art-format-v1.md` 19절(개정 16)이 팀 기록이다.
- 그 모습을 그리는 동안(`prop`과 같은 조건) `sceneDraws.keeps` → `pictureKeepBoxes`가 화자 물건을 빼고 옮김을 더해 `bubbleKeepBoxes`에 단서 무게로 넣는다. 핫스팟 상자는 그대로 남는다.
- 빌드는 상자가 그 줄 칸 상자 안인지 본다. 첫 적용: 빨래방 `washer` 낀 동전 `[178, 173, 12, 8]`(`SLOT_COIN_BOX` + 떨림 1px).
- `cover.ts`는 `?playtest=1` 훅 `__gcPictureKeeps`로 `<물건>:keep` 줄을 잰다.

## 이유
`coverCost`는 keep 상자마다 가려진 비율을 더하고 10% 미만 차이는 같다고 본다. 낀 동전은 세탁기 38×64 안의 12×8이라, 동전 5/8줄을 덮어도 세탁기 비율이 4~8%였고 처음 자리가 이겼다(3-1 #17, PR #1142 Luna). 작은 상자를 따로 세면 덮는 비율이 50%를 넘어서 다른 자리가 이긴다.

## 검토했지만 택하지 않은 안
- 화면 JSON `variants[]`에 keep 상자: 코어 PR이 되고, 그림 상수를 손으로 옮겨 적어야 해서 그림이 바뀌면 어긋난다.
- `coverCost`를 넓이로: #598의 "작은 물건 통째로 덮기가 가장 비쌈"이 깨진다.
- `COST_EPS` 낮추기: 걷는 중 자리가 프레임마다 뒤바뀐다.