---
schema: 1
id: a60566e4-3d26-4db0-9e20-6bfeadacf802
title: 새 빨래방(v2)은 "왜 풀렸나"를 못 읽는 고리 C7(낀 동전) 하나만 설계부터 다시 짠 뒤 Mia 재확인 → 진마씨 요청 순으로 간다 (진마씨 B)
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: laundromat-clue-chain
scope: [docs/design/screens/laundromat-v2.md, content/screens/laundromat.json, content/text/ja.json, art/scenes/laundromat*.mjs]
related: [ea0ec1ad-0cb2-4b97-a58f-adf79dca576a, 191be682-eb9d-47af-b3fd-870f8630fcfa]
revisit_when: 새 C7에서 Mia가 또 "왜"를 설명 못 하면(그때는 C7 빼기를 추천으로 다시 올림), 또는 요청이 12/4 주간 리포트를 넘길 것 같을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
  - pr: zaffrex/goblin-crew#1155
---
## 결정
- 빨래방 v2의 C7(세탁기에 낀 100엔을 プピ 소리로 밀어 넣는 고리) **한 고리만** 설계부터 다시 짠다. 전제·나머지 사슬(새 C3 포함)·머지된 대사 #1147은 그대로, ADR-1031 셈은 지킨다. 진마씨 L3 답 B(`#goblin-ceo` 2026-12-01).
- 설계는 Kai 안 1(보풀 + 바람): ⑥에서 プピ가 세탁기 오른쪽 옆(발 x 236)까지 걸어가 불고, 바람 → 보풀 → 동전이 한 사건으로 보이게 한다. 조건 ① ⑥ 순간 부리와 동전 사이에 아무도 없고 약 55px 안, ② 새 ⑥ "예상함" 2회 이상이면 뻔함 신호로 기록.
- 엔진: 원거리 동사가 이 상태에서만 걸어가는 필드(가칭 `walkUp: ["squeak"]`, 빈 배열 오류)를 `washer` `coin.stuck` 변형에만 쓴다. T8 `washer_hum`은 원거리 그대로.
- 순서: Kai 설계 PR → Theo 코어 PR ∥ Luna 보풀 2칸(#1154) → 화면 JSON → Mia 재확인 → 진마씨 요청. 팀 기록: `docs/decisions/2026-12-01-laundromat-v2-c7-redesign-ceo-b.md`.

## 이유
Mia가 ⑥ 뒤 "왜 그게 됐나"를 네 번 연속 설명 못 했고, 대사 고침으로 뒤 절반은 안 풀렸다. 글을 더 세게 하면 답을 말해 주게 된다. 같은 방식으로 다시 짠 C3는 바로 통했다(세 번 연속 막힘 0).

## 검토했지만 택하지 않은 안
- A. 지금 판으로 바로 요청: 진마씨도 같은 고리에서 "왜?"가 나올 수 있음(11/28 "왜 도는지 모르겠다"와 같은 종류).
- C. C7을 빼서 판을 짧게: 쉬워지고 웃긴 반응 하나가 빠짐. 새 C7이 또 실패하면 이 안을 추천한다.