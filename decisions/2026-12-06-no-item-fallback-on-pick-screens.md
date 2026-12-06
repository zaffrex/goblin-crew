---
schema: 1
id: 6287eaeb-93b5-4d36-bb71-d0410a105ce1
title: 들 물건(pick 규칙)이 있는 화면에는 `item` 폴백 ①을 두지 않고, `validate.ts`가 `held-fallback-item` 오류로 막는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: held-item-fallback
scope: [src/core/puzzle/validate.ts, content/screens/*.json]
related: [426e72e9-d634-4410-bfd5-e6274a401cb1, 4c6e0105-1f9b-43ce-9d34-7695e458775c]
revisit_when: 들 물건이 있는 화면에서 파티 아이템 전용 `item` 폴백 ①이 꼭 필요해지면, 검사를 풀지 말고 엔진에서 든 물건일 때만 폴백 ①을 건너뛰는 쪽을 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1196
  - pr: zaffrex/goblin-crew#1356
---
## 결정
- `validate.ts` 폴백 ① 검사에서, 화면에 `pick` 규칙 대상(들 물건)이 하나라도 있으면 `fallbacks.<대상>.item`을 오류 `held-fallback-item`으로 낸다.
- 들 물건이 없는 화면(`magpie_nest`·`park_fountain`)은 그대로 `item` 폴백 ①을 쓸 수 있다.
- 엔진(`step.ts`)·UI(`scene.ts` 배지 깜빡임)는 안 바꾼다. 결정 426e72e9(고장 건조기 폴백 ① 지움)가 머지된 뒤에만 main이 초록이라, 그 PR 위에 쌓는다.

## 이유
- 폴백 ①(`step.ts` 4단계)은 폴백 ②보다 먼저라, 화면에 `item` 폴백 ①이 있으면 쭉이가 든 물건도 거기서 받는다. 그러면 `item_held` 글(`おろさな`)이 안 나오고, 배지 깜빡임(결정 4c6e0105, `characterFallback`만 봄)도 안 켜진다.
- 빨래방 7-3 실행 15가 실제로 이 구멍에 빠졌다(`dryer_3.item`). 새 화면 JSON에서 같은 구멍이 다시 생기지 않게 검사로 막는다.

## 검토했지만 택하지 않은 안
- 엔진: 든 물건이면 폴백 ①을 건너뜀. 더 정확하지만 코어 판정이 바뀌어 BFS·장면 테스트 기대값을 다시 봐야 한다. 지금 들 물건 화면은 빨래방 하나라 검사로 충분하다.
- UI: `hotspotFallback`에서도 배지를 켬. 깜빡임만 고치고 글은 화면 글로 남아 `おろす` 안내가 빠진다. 결정 4c6e0105의 "켜는 곳은 둘뿐"도 바뀐다.