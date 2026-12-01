---
schema: 1
id: 56f61512-15fd-4744-a477-4c925b8e6f4a
title: 빨래방 ⑥ washer_go 바람은 위로 부는 새 효과 wind_up(2칸)으로 그리고, 나머지 바람 줄 4개는 가로 wind 그대로 둔다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-c7-wind
scope: [art/ui/prop-fx.mjs, public/ui/prop-fx.json, content/screens/laundromat.json]
related: [c1e980a8-784b-48f1-85fb-b89af9028f22, 682a4a40-c2ff-4c3a-9498-39993b155926, a60566e4-3d26-4db0-9e20-6bfeadacf802]
revisit_when: Mia 재확인 2에서 ⑥ 바람이 보풀로 안 이어져 보인다는 보고가 오거나, 위로 부는 바람이 필요한 다른 자리가 생길 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1165
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 공통 prop-fx 시트에 `wind_up`(`pin: source`, 2칸, 100·260ms, 30×40, anchor [0, 36])을 더한다. 오른쪽 위로 부는 비스듬한 줄(white + 오른쪽 1px lint)이고, 왼쪽으로 불면 `wind`와 같이 뒤집는다.
- 빨래방 `washer_go`(⑥) 한 줄만 `{ "fx": ["wind_up", "ppik"] }`를 쓴다. T8 `washer_puff_empty`와 수건 세 줄은 가로 `wind` 그대로다.
- 엔진 코드는 바꾸지 않는다. `pin: source`면 이름과 상관없이 `squeak_text`와 같은 신호에 뜨고 칸 1에 다음 물건 줄이 겹친다(결정 c1e980a8).

## 이유
- #1165 로컬 프레임에서 가로 `wind`(긴 선 17px)는 끝이 부리 높이에서 멈춰 열린 문 안 수건을 가리켰다. 보풀(낀 동전 홈)은 부리에서 옆 약 30px·위 약 38px이라 바람 끝과 약 37px 떨어져, "바람 → 보풀 → 동전이 한 사건"(결정 a60566e4 조건)으로 안 읽혔다.
- `wind_up` 가운데 줄은 기울기 약 4:3으로 보풀 바로 앞(약 6px)에서 멈춘다. 아래 줄은 ⑥에서 통 테두리 앞에서 멈추게 줄였다.

## 검토했지만 택하지 않은 안
- 지금 `wind` 칸을 위로 휘기: 바닥 수건 세 줄이 같이 틀어져 수건을 빗나간다.
- 엔진이 대상 쪽으로 칸을 돌리기: 픽셀 선이 깨지고 엔진 일이 는다.