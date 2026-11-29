---
schema: 1
id: ea0ec1ad-0cb2-4b97-a58f-adf79dca576a
title: 새 빨래방(v2)은 막히는 고리 C3(덕트 위 수건)를 설계부터 다시 짠 뒤 그림 → Mia 묶음 3 → 진마씨 요청 순으로 간다 (진마씨 C)
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-clue-chain
scope: [docs/design/screens/laundromat-v2.md, content/screens/laundromat.json, content/text/ja.json]
related: [498efd4d-7252-460c-b273-eb51b0fdee0e, d902eb01-f9b5-43fd-9279-d7a380d66aae, 1c2a84b9-2def-4a3b-aa8d-9b7d3d1a8f0d]
revisit_when: Kai 설계가 새 그림 칸을 많이 요구해 요청이 12/9를 넘길 것 같을 때, 또는 묶음 3이 새 C3에서 또 어려움이거나 뻔함일 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
  - pr: zaffrex/goblin-crew#1131
---
## 결정
- 새 빨래방(v2)은 Mia 묶음 1·2에서 다섯 회차 중 네 번 막힌 고리 C3(덕트 위 수건을 ズッシー 쿵으로 떨어뜨림)를 **설계부터 다시** 짠다(짧게 하거나 바꿈). 진마씨 L3 답 C(`#goblin-ceo` 2026-11-30).
- 바꾸는 범위는 C3 한 고리다. 전제(문 밖 열쇠를 안에서 되찾기, 결정 498efd4d)와 나머지 사슬은 되도록 그대로 둔다. ADR-1031 셈(변화 1 + 결합 1 + 물건 쓰기 3 이상, 물건 5~6개, 들 것 ≤4, 쭉이만 집기)은 지킨다.
- 설계 조건: 쓸 물건이 배경 부품으로 안 읽힘 / 동전을 먼저 들어 손이 찬 순서로 와도 막다른 길이 안 됨 / 첫 그럴듯한 시도가 정답을 바로 가리키지 않음. 새 고리의 단서 사슬 표를 같은 설계 PR에 넣는다.
- 머지한 p1(#1128)·입력 고침(#1126 #1129 #1130)·동료가 클릭 먹음 고침은 그대로 쓴다. 수건 골 T1·낀 동전 C7 다시 칠하기, 세탁기 2~4번 핫스팟 다시 재기(결정 1c2a84b9)는 설계 뒤로 미룬다.
- 순서: Kai 설계 PR(Luna 그림 비용 + Theo 엔진 리뷰) → 데이터 ∥ 그림 → Mia 묶음 3 → 적당이면 진마씨 요청(12/7 무렵, 추측).
- 원본 기록은 `docs/decisions/2026-11-30-laundromat-v2-c3-redesign-ceo-c.md`다.

## 이유
같은 고리에서 다섯 번 중 네 번 막혔고, 넘은 한 번(2-1)도 우연으로 봤다. 표시·대사만 고쳐 넘기면 공원 분수처럼 회차마다 땜질하는 반복이 될 수 있다(진마씨 11/23 방향).

## 검토했지만 택하지 않은 안
- A(팀 추천): 표시·말 쪽 p1을 한 번에 고친 뒤 묶음 3. 막힌 이유가 "안 보이고 안 말해 줌"이라 싸다고 봤지만 진마씨가 고르지 않았다.
- B: 고친 뒤 Mia 없이 바로 요청. "거의 완성된 판만" 방침의 예외라서 버렸다.