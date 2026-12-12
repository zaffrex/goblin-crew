---
schema: 1
id: b0160f9f-75df-4a52-a610-36c5d5cb1258
title: 효과 없는 stepOffCover(hintAbility도 chain·pick 규칙도 없는 핫스팟)는 validate.ts 정적 경고로만 알리고 오류로 막지 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: step-off-cover
scope: [src/core/puzzle/validate.ts, tests/content/validate.test.ts, content/screens/*.json]
related: [f5d1e50f-3104-4d36-a167-cea31f22cf3f, 490c1064-25d8-47e2-9a36-448c6a4a07f7]
revisit_when: stepOffCover를 hintAbility·chain·pick 대상이 아닌 핫스팟에 일부러 달아야 하는 화면이 생기거나, lowPuzzleTargets 기준(scene.ts)이 바뀔 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1533
  - pr: zaffrex/goblin-crew#1535
  - pr: zaffrex/goblin-crew#1499
---
## 결정
- `validate.ts`가 `stepOffCover`를 단 핫스팟 중 `hintAbility`가 없고 `chain`·`do.pick` 규칙 대상도 아닌 것에 경고 `step-off-cover-unused`를 낸다. 오류(CI 실패)가 아니다.
- 기준은 정적이다: `scene.ts` `lowPuzzleTargets`가 피할 목록에 넣는 조건(`hintAbility` 또는 `chainTargets`)과 같다. 상자가 `HIGH_TARGET_LINE` 위라 효과가 없는 경우는 상태마다 상자가 바뀌어 여기서 보지 않는다.

## 이유
- `stepOffCover`는 비켜 서기가 원래 피하는 대상에서만 뜻이 있다(결정 f5d1e50f, 490c1064). 그 밖에 달면 아무 일도 없어서 데이터 작성자가 헛수고를 알아채게 한다.
- UI 연출 전용 필드라 `step`·BFS·세이브를 안 건드린다. 효과가 없을 뿐 판이 깨지지 않으니 오류로 막을 이유가 없다(Ben #1499 리뷰 메모 "경고 후보").

## 검토했지만 택하지 않은 안
- 오류로 막기: 해가 없는 데이터를 CI 실패로 만든다.
- 상자 높이까지 상태별로 보기: BFS 상태마다 `variants` 상자를 봐야 해서 정적 검사 범위를 넘는다. 지금 쓰는 곳은 공원 `fountain` 하나뿐이다.