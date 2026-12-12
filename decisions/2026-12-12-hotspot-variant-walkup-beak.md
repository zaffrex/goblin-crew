---
schema: 1
id: c6807fee-bbf0-4ac5-9e52-cd1f11304e5c
title: "원거리 동사가 자리가 바뀌는 대상으로 걸어갈 때는 핫스팟 변형 `walkUpBeak: true`로 부리 점을 대상 상자 가운데 x에 맞춰 선다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: walk-up-stand-point
scope: [src/core/scene.ts, src/core/interact.ts, src/core/sprite.ts, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, content/screens/*.json]
related: [25d5ac26-10ff-4528-9eae-7279549ba3df, 918736d7-6a84-41fc-86c5-a0360dd17af7, c1e980a8-784b-48f1-85fb-b89af9028f22]
revisit_when: 부리 점이 있는 연출이 시트에 둘 이상 생겨 칸마다 부리 거리가 다르거나, `walkUpBeak` 대상에서 プピ 몸이 대상 그림을 덮는다는 보고(placed-visible·Mia)가 나오면
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
  - issue: zaffrex/goblin-crew#802
---
## 결정
- `HotspotVariant.walkUpBeak?: true`를 더한다. 같은 첫 일치 변형의 `walkUp`에 있는 동사로 걸을 때 `approachPoint`(`src/core/scene.ts`)는 부리 점이 대상 상자 가운데 x에 오게 선다. 온 쪽에서 대상을 본다(오른쪽에서 오면 발 = 가운데 + 부리 거리, 왼쪽에서 오면 − 부리 거리).
- 부리 거리 = `spriteBeakReach(meta)`(`src/core/sprite.ts`): 시트에서 `beak`가 있는 첫 연출의 첫 칸 신호(`cue`) 칸 부리 점 x − `anchor` x. 바람이 그 칸 부리 점에서 시작하니(결정 c1e980a8) 그 칸이 부는 자리다. プピ 지금 시트는 19px.
- 시트가 없으면(`SceneData.sprites` 없음) 바닥/높은 대상 규칙 그대로다. `walkUpX`(결정 25d5ac26)는 그대로이고, 둘을 같이 쓰면 검사 오류다.
- 검사(`validate.ts`, `schema`): `true`만, `walkUp`에 `squeak`이 있는 변형에만, `walkUpX`와 같이 안 씀.
- `step`·BFS·세이브는 안 읽는다(UI 연출만).
- 첫 적용: 화면 2 v2 `crumbs` 변형 `{ when: { bag.burst: true }, walkUp: ["squeak"], walkUpBeak: true }`(T8). 놓인 자리로 옮겨도 그 상자 가운데에 맞춘다.

## 이유
T8에서 プピ가 바닥 대상 규칙(가장자리 옆 + `APPROACH_GAP`)으로 서니 바람 기둥과 빵이 가운데끼리 14px 떨어져 나란히 두 줄로 올라갔다(Luna #1499 사진). 6번 정답 그림(빵이 기둥 안에서 솟음)과 같은 모양이어야 예고가 된다. 빵은 내려놓을 수 있어 자리가 바뀌므로 `walkUpX` 고정 x는 못 쓴다.

## 당시 상황과 제약
- 발 413(오른쪽에서 옴)에서 プピ 불투명 픽셀은 x 389~399 안에서 y 209부터라, 바닥 빵 그림(y 196~201)과 겹치는 픽셀 0개다.
- 전체 테스트 실패 4개는 이 변경 전과 같은 목록이고 내용도 같다.

## 검토했지만 택하지 않은 안
- (나) 그대로 둠: 엔진 변화 0이지만 6번과 그림이 달라 예고 힘이 약하다.
- 부리 동사로 걷는 모든 `walkUp`의 기본값을 부리 맞추기로 바꿈: 빨래방 v2 `washer` 낀 동전(얼린 픽스처)·봉지 `walkUpX` 등 다른 화면 결과가 같이 바뀐다.
- anim으로 빵을 기둥 쪽으로 끌어 붙임: 왼쪽에서 오면 반대쪽으로 어긋나 안 된다(Luna).