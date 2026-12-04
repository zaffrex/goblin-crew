---
schema: 1
id: f7941a5a-5588-410a-b4cb-d702c954f74d
title: 빨래방 v3 묶음 3 전에 K3(hanger_reach 두 줄)를 설계 10-2 표 그대로 넣고, 뻔함이면 둘째 줄부터 뺀다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: laundromat-v3-bundle-fix
scope: [content/text/ja.json, docs/design/screens/laundromat-v3.md]
related: [a1bb218d-a9ca-4e06-b620-51d1b6bbcdd8, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: 묶음 3 R2 "예상했다" 2회 이상(뻔함)이면 둘째 줄 → 첫 줄 순으로 되돌리고, R2 앞 멈춤 2회 이상이면 글 대신 동작 모양으로 간다
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - pr: zaffrex/goblin-crew#1268
---
## 결정
- `laundromat.hanger_reach` = `あかん、届かへん！\nダクトごと揺れたらなあ`, `laundromat.hanger_reach_again` = `やっぱり届かへん。\nダクトの根元はどこや？` (둘 다 9 / 11자, 화자 ノビー).
- 규칙·플래그·그림 칸 변화 0. solution·정답지 그대로.
- 뻔함(묶음 3 R2 "예상했다" 2회 이상)이면 ⓪ 둘째 줄 → `やっぱり届かへん。\n高すぎるわ` ① 첫 줄 → 옛 줄. 덕트 먼지(#1268)는 마지막까지 둔다.

## 이유
진마씨 선택지 A(`#goblin-ceo` 2026-12-04)의 R2 단서 ②다. 첫 줄만 바꾸면 둘째 줄 옛 `揺らしたらどうや？`가 첫 줄과 같은 말을 반복한다. Mia 표본에서 둘째 줄은 0회라 일하는 줄은 첫 줄이고, 둘째 줄은 두 번 누른 사람에게 덕트 뿌리(3번 건조기, K1)로 한 걸음 더 줘야 쓸모가 있다.

## 당시 상황과 제약
결정 a1bb218d가 K3을 묶음 2 뒤로 미뤘고, 묶음 2 뒤 그 조건(R2 앞 멈춤)이 나와 진마씨 A로 넣는다. 먼지와 한 빌드라 통해도 어느 쪽 덕인지 못 가른다.

## 검토했지만 택하지 않은 안
- 첫 줄만 바꿈(10-2 "넣는다면 첫 줄이 먼저"): 둘째 줄이 같은 말 반복이 돼서 안 받음.