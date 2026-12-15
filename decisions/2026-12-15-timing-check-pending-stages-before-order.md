---
schema: 1
id: b607426f-a069-431d-a7e9-80c63b427a32
title: order.json에 아직 없는 새 판도 Mia 묶음 전에 adr0761-timing PENDING 목록으로 H5·H6를 재고, order에 넣는 요청 PR에서 뺀다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: adr0761-length-check
scope: [tests/art/adr0761-timing.test.ts]
related: [b6775f73-9969-4989-9d14-ff9e3ae119ff, 4e07988f-2082-4f3b-a6fd-fad28861eadf, 229a963f-ffe2-4ae2-baa4-1665ad165500]
revisit_when: 새 판을 order.json에 넣는 시점이 Mia 묶음보다 앞으로 바뀌거나(ADR-1635 개정), H5_PLAIN 표가 설계 문서로 옮겨질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1677
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- `tests/art/adr0761-timing.test.ts`에 `PENDING` 목록을 둔다. 여기 적은 판은 `order.json`에 없어도 H5·H6 검사와 `H5_PLAIN` 표 검사를 같이 받는다. `order.json`은 건드리지 않는다(ADR-1635: order 줄은 진마씨 요청 실행에서만).
- 새 판은 Mia 묶음 claim 전에 `PENDING`에 넣고, 그 판의 `H5_PLAIN` 줄을 같은 PR에 적는다(초안은 누구나, 담백한 판 정의 확인은 설계자 Kai).
- 요청 PR에서 `order.json`에 넣을 때 `PENDING`에서 뺀다. 안 빼면 "PENDING 판이 order.json에 들어갔으면 PENDING에서 뺀다" 검사가 실패한다.
- 첫 적용: 스테이지 4 `rooftop_scarf`(PR #1677). 스테이지 5 `shop_tree`는 물건 시트가 붙은 뒤 같은 방식으로 넣는다.

## 이유
- 검사가 `order.json` 판만 재면 새 판은 요청 실행(12/24)에서야 H5·H6가 처음 걸린다. 그런데 Mia 묶음 claim(12/17) 뒤엔 화면 머지가 멈춰서(결정 a0cedad7·229a963f), 그때 넘는 게 나오면 묶음 판정을 버리고 다시 돌려야 한다.
- `PENDING`에 판을 넣는 것 자체는 테스트 파일만 바뀌어 번들 변화가 0이라 머지 멈춤에 안 걸린다. 표를 맞추다 데이터가 한도를 넘는 게 나오면 그 고침은 claim 전에 같이 머지한다(아래 첫 적용).

## 당시 상황과 제약
- 12/15 main `98399b0` 기준 옥상: H6 217틱, H5 최대 88틱(`scarf_dodge` ×3), R7 ★ 78틱.
- Kai 확인(12/15): `common.wet`은 위에 물을 받을 게 없을 때(T5·T6)만 담백한 판이다. `mat_wring_wet_scarf`는 스카프가 물을 받고 R7 ★ 뒤에만 닿아 늘 두 번째 판이라, 설계 3-3절·ADR-0761 H5 "두 번째부터는 짧은 판"대로 화면 JSON에서 `mukjik common.wet` 줄을 뺐다(126틱 → 48틱). #1677의 번들 변화는 이 한 줄뿐이다.

## 검토했지만 택하지 않은 안
- 숫자만 재서 이슈 코멘트로 남기기: 묶음 동안이나 그 뒤 대사·연출이 바뀌어도 다시 안 잡힌다.
- `order.json`에 미리 넣기: ADR-1635와 기본 링크 결정에 어긋나 진마씨 플레이 판이 바뀐다.
- 모든 `content/screens/*.json`을 재기: 설계 중인 판(6 `fish_alley` 등)까지 표를 요구해 너무 이르다.