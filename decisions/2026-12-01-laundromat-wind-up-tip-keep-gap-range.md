---
schema: 1
id: 617767ec-1a5f-4316-9e4f-15aa73f58571
title: 빨래방 ⑥ wind_up 칸 1 줄 끝은 낀 동전 keep 상자를 덮지 않고 빈 줄 1~5px 안에 둔다(고정값이 아닌 범위로 CI가 막는다)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-c7-wind
scope: [tests/art/laundromat-timing.test.ts, public/ui/prop-fx.json, public/ui/prop-fx.png, art/ui/prop-fx.mjs, public/scenes/laundromat-objects.json]
related: [93b91e9a-7e1f-4715-8539-5ccaab84c903, 2a6853af-8d8f-43d6-80c9-e4601fc48ba4, c1e980a8-784b-48f1-85fb-b89af9028f22, 6182ce95-8bd8-4be7-b960-0f64e9a2021d]
revisit_when: wind_up을 ⑥ 말고 다른 곳에 쓰거나, 낀 동전 keep 상자·プピ 설 곳(walkUp)이 바뀌어 1~5px 범위가 그림 의도와 안 맞을 때, 또는 beakAt을 코어로 옮길 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1175
  - pr: zaffrex/goblin-crew#1172
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- `tests/art/laundromat-timing.test.ts`가 ⑥(`aha-7-go`)에서 `wind_up`이 도는 매 틱 화면 바람 픽셀(엔진과 같은 식: `charPose` → 시작 틱 칸 → `spriteBeak` + `boardDrop`, `sourcePlace`, `prop-fx.png` 알파·뒤집기)을 구해 두 가지를 막는다.
  1. 낀 동전 모습 줄 `keep` 상자(지금 `[178, 173, 23, 8]`) 안 바람 픽셀 0개.
  2. 칸 1(퍼짐) 줄 끝과 상자 사이 빈 줄(가로·세로 중 큰 쪽) 1~5px.
- 정확한 값(지금 세로 2px)으로 잠그지 않고 범위로 둔다.
- 부는 점 식은 `main.ts` `beakAt`을 테스트에 복사해 쓴다(코어로 옮기는 건 진마씨 요청 뒤 따로).

## 이유
- 바람은 보풀을 "가리켜야" 하지만 동전·보풀 띠를 덮으면 ⑥ 원인이 묻힌다(#1172 리뷰 우려). 그림·부리 점·설 곳 어느 쪽이 바뀌어도 한 곳에서 잡힌다(anchor y +4 → 겹침, −8 → 빈 줄 10px로 확인).
- 값 2로 잠그면 Luna가 범위 안에서 칸을 다듬을 때마다 테스트를 고쳐야 한다. 그림 의도("바로 밑에서 위를 가리킴")는 범위로 충분하다.
- `beakAt`을 코어로 옮기면 게임 번들이 바뀌어 진마씨 요청 빌드가 흔들린다.

## 검토했지만 택하지 않은 안
- 빈 줄 2px 고정 잠금: 그림 다듬기를 불필요하게 막음.
- 겹침 0만 검사: 바람이 보풀에서 멀어져도(가리키지 않아도) 통과함.
- `beakAt`을 지금 코어로 옮기기: 번들 변경, 요청 직전이라 미룸.