---
schema: 1
id: 67b5955e-3efa-4f94-9ec2-da30d648e30b
title: 화면 2 v2 N6 부스러기는 종이 조각을 tan·cotton으로 칠하고, 바닥 더미는 맨 흙 (389,205)에 두며 bag.pop에 50ms 쏟아짐 칸을 끼운다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-13
owner: "@zaffrex"
topic: park-fountain-v2-bag-art
scope: [art/scenes/park_fountain.bag.mjs, art/scenes/park_fountain.objects.mjs, content/screens/park_fountain.json, docs/design/screens/park_fountain-bag-preview.mjs]
supersedes: 76465f66-6a0c-4db2-8e63-df8a468b207a
related: [8378859a-7319-498c-919a-5f22c5a3b2be, 75248335-4d99-4be5-adbe-99862655bbba]
revisit_when: 'Mia 묶음 2에서 바닥 부스러기가 또 "안 보임"으로 나오면(예비: 크기 키우기 1칸), 또는 데이터 PR 사진에서 더미가 T8 뒤·바닥 걷기 뒤 몸에 반 넘게 가리면(K2 ③ 엔진 비켜 서기)'
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#802
  - pr: zaffrex/goblin-crew#1553
---
## 결정
- 76465f66(크라프트 종이 봉지, パン！ 고정 점 (394, 188))은 그대로 두고, **N6 자리와 색만** 바꾼다.
- N6 색: 종이 조각·아랫줄의 woodL·wood를 tan·cotton으로 칠한다. wood는 노란 속살 사이의 껍질 점 4px만 남긴다. 한 줌 `crumbsHandful`은 종이가 없어서 그대로 둔다.
- 바닥 더미 `CRUMBS_FLOOR_AT` (389,196) → **(389,205)**(아래 끝 210). `crumbs` 상자는 [382,196,24,24]로 하고, 아래 끝 220은 그림 + 10이다(8378859a).
- `bag.pop` = N4 200ms → N6 (389,200) 50ms → N6 바닥 200ms(합 450ms, +3틱). `crumbs.toss`는 여덟 높이(19~20px씩, 맨 위 49), `crumbs.head` 길은 [26,21]·[20,3]·[8,−13]·[−4,−1]이다. R1 장부는 77 → 79이고, 손으로 새로 그린 칸은 0이다.

## 이유
- Mia 묶음 1에서 두 회차 다 ノビー × 부스러기를 0번 눌렀다. 몸 26px 중 38%가 흙길과 같은 색(woodL·wood)이었고, 더미가 풀·흙 경계선(197~198) 위에 걸쳐 있었다. tan과 흙의 명도 차는 46, cotton과 흙은 73이다(ADR-0007 3-4).
- 9px 순간이동은 튀어 보여서, 사이 칸 하나로 "터져서 앞으로 쏟아짐"으로 읽게 했다.

## 당시 상황과 제약
PM 결정 기록 `docs/decisions/2026-12-13-park-fountain-v2-bundle1-fix-pick.md`(#1553) K2 ①②. 사슬·클릭·solution은 바뀌지 않는다.

## 검토했지만 택하지 않은 안
- 크기 키우기(N4 16×9를 바닥 모습으로, 새 칸 1): 묶음 2에서 또 안 보일 때 쓸 예비로 둔다.
- 엔진 비켜 서기가 pick 물건도 피하게 하는 안(K2 ③): 사진 조건부이고 Theo 판단이다.