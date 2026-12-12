---
schema: 1
id: 22cc539f-b731-4024-b447-e1729f99d807
title: "원래 걷는 동사가 설 발 x는 핫스팟 변형 `standX: { 동사: x }`(UI 전용)로 적고, walkUpX와 같은 자리에서 먼저 쓴다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: approach-walk
scope: [src/core/puzzle/types.ts, src/core/puzzle/validate.ts, src/core/scene.ts, src/core/interact.ts, content/screens/*.json]
related: [25d5ac26-10ff-4528-9eae-7279549ba3df, 918736d7-6a84-41fc-86c5-a0360dd17af7, c6807fee-bbf0-4ac5-9e52-cd1f11304e5c]
revisit_when: walkUpX·standX 손 숫자를 쓰는 화면이 셋을 넘을 때, 또는 화면 2 rim-stomp 사진에서 비둘기 셋이 다 안 보일 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
  - issue: zaffrex/goblin-crew#802
---
## 결정
- `HotspotVariant.standX?: Partial<Record<Verb, number>>`를 더한다. 키는 원래 걷는 동사 `APPROACH_VERBS`(`stretch`·`stomp`·`hand`·`item`, `types.ts`로 옮겨 엔진·검사가 같은 목록을 읽음)만, 값은 정수 발 x.
- 상자·이름과 같은 첫 일치 변형에서 읽는다(`hotspotStandX`, `src/core/interact.ts`). `approachPoint`(`src/core/scene.ts`)는 `walkUpX`와 같은 자리(바닥/높은 대상 규칙·`reachPoint`보다 먼저)에서 쓴다. 볼 방향·높은 대상 내려서기 y·걷기 영역 자르기는 그대로다.
- 검사(`validate.ts`): 빈 맵·맵 아님·걷는 동사 아닌 키·정수 아님 → `schema`, 걷기 영역 x 밖 → `spot-area`.
- `step`·BFS·세이브는 안 읽는다(UI 연출만).
- 첫 적용: 화면 2 `crumbs_rim`의 `crumbs.on_rim` 변형 `standX: { "stomp": 219 }`. 결정 25d5ac26(`walkUpX`는 원래 걷는 동사를 안 읽음)은 그대로다.
- 팀 기록: `docs/decisions/2026-12-12-hotspot-variant-walkup-x.md` 개정 2026-12-13.

## 이유
테두리 빵(높은 대상)을 ズッシー로 쿵 하면 상자 가운데 밑(발 x 211)에 서서 흙길 비둘기 첫째가 몸 뒤에 숨었다. Luna가 시트 알파로 재 보니 발 x 217~221·왼쪽 보기면 비둘기 셋이 다 보인다(#1499). 같은 변형에 プピ 6번 `walkUpX: 220`이 이미 있어 `walkUpX`를 넓히면 두 값을 따로 못 맞춘다.

## 검토했지만 택하지 않은 안
- `walkUpX`를 원래 걷는 동사에도 읽게: 같은 변형의 원거리·걷는 동사 x가 하나로 묶인다.
- `approach`에 새 서는 자리: `step`이 `at`을 바꿔 퍼즐 상태·BFS 노드가 는다.