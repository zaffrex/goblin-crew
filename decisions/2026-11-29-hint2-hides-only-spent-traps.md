---
schema: 1
id: d04f613c-2f9e-4901-af99-557fa5203ef0
title: 힌트 ②는 가리키는 행동이 "다 쓴 덫"(지금 벌점이고 닿는 어느 상태에서도 벌점 아닌 쪽으로 안 돌아옴)일 때만 띄우지도 세지도 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: hint-two-policy
scope: [src/core/hintSpent.ts, src/core/scene.ts, src/main.ts, src/core/sceneHintPenalty.test.ts]
revisit_when: 새 화면에서 게이지 깎는 길로만 다시 쓸 수 있게 되는 덫이 생겨 다 쓴 상태 수가 갈릴 때, 저사양 기기에서 화면 들어갈 때 표 만들기가 100ms를 넘을 때, 진마씨나 Mia가 "힌트가 안 나온다"를 짚을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1107
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 벌점 = `hintIsPenalty`(`src/core/hintSpent.ts`): 그 능력 캐릭터로 그 대상을 `step`했을 때 게이지가 줄거나 `faint`가 있고 퍼즐 플래그가 하나도 안 바뀐다. `invalid`·헛행동(게이지 0)은 벌점 아님.
- 다 썼음 = `spentTable`: 화면마다 한 번 BFS(`screenHost` 행동, `stateKey` 게이지 포함)로 상태와 간선을 모으고, 벌점 아닌 상태에서 거꾸로 닿는 곳을 지운 나머지. 화면 객체별 `WeakMap` 캐시.
- `scene.ts` `hintEvent`는 횟수 세기 전에 `hintSpent`를 본다. 참이면 안 띄우고 `hint:<대상>`도 안 센다.
- 판정 못 하면 띄운다: 20,000상태(`HINT_SPENT_MAX_STATES`)를 넘어 잘렸거나 지금 상태가 표에 없을 때.
- `main.ts` `enterScreen`에서 표를 미리 만든다(21 / 61 / 32ms, 빨래방 / 튜토리얼 / 공원).
- 팀 기록은 `docs/decisions/2026-11-29-hint2-skips-penalty-target.md`가 우선이다.

## 이유
빨래방 동전 뒤 자판기 힌트가 `vend_empty`(−1)를 가리켜 Mia가 속았다(#1093). 하지만 "지금 벌점이면 숨김"은 튜토리얼 시소·공원 재킷 시작 힌트까지 지웠다. 그 −1 실패는 다음 단서인 "아직 이른 덫"이라 남겨야 한다(Kai 리뷰). "다 썼음" 기준은 빨래방 65/65를 그대로 숨기고 시소 195→25, 재킷 60→20만 숨긴다.

## 검토했지만 택하지 않은 안
- 지금 벌점이면 숨김: 아직 이른 덫의 힌트도 지운다.
- 데이터로 `hintAbility`에 `when` 조건 목록: 형식·검사·세 화면 손질, 덫을 화면마다 사람이 찾아야 한다.
- 대사로만 풀기: 힌트가 −1을 가리키는 건 그대로다.