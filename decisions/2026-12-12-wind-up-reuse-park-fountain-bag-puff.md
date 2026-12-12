---
schema: 1
id: 88992705-7c37-44c4-b6c1-fc08bd0994fa
title: 위로 부는 바람 wind_up은 빨래방 washer_go에 더해 화면 2 park_fountain v2 1번(bag_puff)에도 쓰고, 모양은 93b91e9a 그대로 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: laundromat-c7-wind
scope: [art/ui/prop-fx.mjs, public/ui/prop-fx.json, public/ui/prop-fx.png, content/screens/laundromat.json, content/screens/park_fountain.json, docs/design/screens/park_fountain-v2.md]
supersedes: 93b91e9a-7e1f-4715-8539-5ccaab84c903
related: [c1e980a8-784b-48f1-85fb-b89af9028f22, 918736d7-6a84-41fc-86c5-a0360dd17af7, eadfaf00-9646-41a1-b64c-e4fd81ef79fe, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: '#1499 JSON PR 말풍선 끈 사진에서 wind_up 줄 끝이 봉지에 안 닿아 보이거나(1번 "왜" 관문 원인 낱말 "바람"이 그림으로 안 보임), 공원 배경 위 명도 차 검사가 떨어질 때'
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1437
  - pr: zaffrex/goblin-crew#1504
  - pr: zaffrex/goblin-crew#1508
  - issue: zaffrex/goblin-crew#802
---
## 결정
- 결정 93b91e9a의 `wind_up` 모양(이름·`pin: source`·2칸·100·260ms·30×40·anchor [0, 36]·칸 1 가운데 줄 lint·white·white·lint·엔진 코드 0)은 그대로 이어받는다.
- 바뀌는 곳은 사용처 한 줄이다: "`washer_go` 한 줄만 사용"을 **빨래방 `washer_go` + 화면 2 `park_fountain` v2 1번 `bag_puff`**로 넓힌다. 새 칸 0.
- 1번에서 プピ는 봉지 오른쪽(발 x 433, 왼쪽 보기)으로 걸어가 분다. 데이터는 `bag` 등받이 변형 `{ when: { bag.down: false }, walkUp: ["squeak"], walkUpX: 433 }`(#1508 `walkUpX` 코어 PR 머지 뒤).
- 설계 원본: `docs/design/screens/park_fountain-v2.md` 고침 5(1절·3절·6절).

## 이유
- 가로 `wind`는 시작 자리 プピ 부리(397, 214)에서 y 209~218로 나가, 등받이 봉지(y 164~177)보다 31px 아래 ズッシー 가슴에 꽂힌다(Luna, #1437 코멘트 12/12, 사진 #1504). 말풍선을 끄면 "바람이 봉지를 쳤다"가 안 보여서, 1번 원인 낱말 "바람"이 그림 줄에서 ○가 될 수 없었다.
- `wind_up`(위로 36px)을 433에서 쏘면 줄 끝이 봉지 밑 5px에 닿고 ズッシー 머리띠를 안 지난다(#1504 C칸, Theo 확인: 엔진 기본 자리 427은 머리띠를 지나서 433).
- 새로 그리는 칸이 0이라 화면 2 그림 상한(9/10칸)을 안 건드린다.

## 당시 상황과 제약
- 화면 2 v2는 회고 #4 B'(말풍선 끈 사진에서 원인·반전이 그림)를 처음 적용하는 판이다.
- `walkUpX`는 코어 PR #1508(Luna ✅, Ben 리뷰 대기)이다. 머지 전에는 JSON에 못 쓴다.

## 검토했지만 택하지 않은 안
- 같은 `walkUp`에 가로 `wind` 그대로: 여전히 31px 아래라 안 닿는다.
- 1번 전용 비스듬 바람 2칸 새로 그림: 칸 2개가 들고(9 → 11, 상한 10 넘음) `wind_up` 재사용과 보이는 것이 같다.
- 대사로 "봉지를 쳤다"를 말함: B'·"왜" 관문 둘 다 말로는 ○가 안 된다.