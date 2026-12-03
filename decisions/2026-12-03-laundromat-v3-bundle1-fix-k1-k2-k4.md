---
schema: 1
id: a1bb218d-a9ca-4e06-b620-51d1b6bbcdd8
title: 빨래방 v3 묶음 1 불통과 뒤 K1(R1 뒤 건조기 쿵도 R2)·K2(선제 길 T5 새 줄)·K4(어색한 4줄)를 넣고 K3은 묶음 2까지 미룬다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: laundromat-v3-bundle-fix
scope: [docs/design/screens/laundromat-v3.md, docs/design/screens/laundromat-v3-story.md, content/screens/laundromat.json, content/text/ja.json]
related: [57978517-f9a2-45ed-b5f0-5a51da84d413, 902de2e3-7ae0-49cf-81f6-ac6ac7829951, 0170c4d1-597d-41d2-8e61-38b7753c0d92, 3d67e6ea-3650-455e-a7b2-a8e60474d17b, 273fa50d-6b4b-45ae-9eb7-8f6098e8606f]
revisit_when: 묶음 2에서 R2 앞 15클릭 넘게 머물면 K3을 넣는다. R2 "예상함"이 2회 이상이면 뻔함 신호로 적고 K3은 넣지 않는다. 묶음 2도 관문 불통과면 결정 3d67e6ea대로 진마씨께 선택지를 올린다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - issue: zaffrex/goblin-crew#1243
  - pr: zaffrex/goblin-crew#1251
---
## 결정
- Mia 묶음 1(#1243 1-1·1-2, 빌드 `de30dd2`)이 두 번 다 못 풂이라 관문 불통과다. 결정 57978517대로 설계부터 고친다. 설계 문서 `docs/design/screens/laundromat-v3.md` 10절을 확정으로 바꾼다(PM 선택).
  - **K1 넣음**: 규칙 `hanger_shake_dryer` = ズッシー stomp `dryer_3`, 조건 `magpie.awake: true`·`hanger.down: false`, `set hanger.down`, 연출·대사는 `hanger_shake`와 같다. R1 전·R2 뒤 건조기는 양말 개그 그대로다. **조건**: Luna 덕트 세로→가로 흔들림(손그림 0칸)과 같은 빌드에 넣는다.
  - **K2 넣음**: 규칙 `magpie_squeak_coin`(プピ squeak `magpie`, `magpie.coin: true`), 둘째 줄 `laundromat.magpie_squeak_coin_again` = `ごきげんですね…\n今のうちです`. 선제 길의 100엔 되찾기 헛걸음을 끊는다.
  - **K4 넣음**: `gap_blame`·`enter_remote`·`hanger_squeak`·`magpie_squeak` 4줄(`magpie_squeak` 13자, 한계 14 안).
  - **K3 대기**: `hanger_reach` 두 줄은 묶음 2에서도 R2 앞 15클릭 넘게 머물 때만.
- 정답지(이야기 글 2절 R2): 원인 낱말 **걸쳐짐 · 흔들림** 그대로, "누가 × 무엇" 칸에 "또는 3번 건조기(K1)"를 더한다. 새 판이라 결정 57978517의 "첫 플레이 전 고정"을 묶음 2 첫 플레이 전에 다시 적용하고, 묶음 2 claim 뒤에는 바꾸지 않는다.
- PM 선호(Luna 판단): R1 전 건조기 양말 개그에서도 덕트가 덜컹이게 한다(새 칸 0·대사 변화 0일 때만). 이때 둥지의 자는 까치가 무반응이면 T3(`magpie_stomp`)와 어긋나므로, 덜컹을 둥지·옷걸이 자리 앞에서 멈추거나 T3 "더 꽉 묾" 칸을 같이 낸다.
- 이번 고침은 결정 3d67e6ea "같은 판에서 두 번 못 넘음"의 첫 번째로 센다.

## 이유
- 두 회차 다 R2 앞에서 막혔고(ズッシー × 걸린 옷걸이 0번), Mia는 "쿵 하면 흔들려 위에 걸린 게 떨어진다"는 맞는 생각을 바닥 기계(세탁기·건조기)에 썼다. 그림은 "건조기 → 덕트 → 옷걸이"라고 말하는데 누를 곳이 옷걸이뿐이라 그림 인과와 누를 곳을 맞춘다(1-2 #35가 바로 이 길).
- K3을 같이 넣으면 묶음 2가 통했을 때 K1 덕인지 낱말 덕인지 못 가르고 R2가 뻔해질 수 있다.
- 원어민 지적 대사는 이유를 따지지 않고 먼저 고친다.

## 당시 상황과 제약
- 두 회차 다 선제 길이라 거래 길 표본 0. 묶음 2는 2회차, 거래 길 표본이 계속 0이면 3회차(결정 902de2e3).
- K1은 1-2형만 덮는다(1-1은 R1 뒤 건조기를 안 밟음). PM 선호(R1 전 덕트 덜컹)는 그걸 덮으려는 것이다.

## 검토했지만 택하지 않은 안
- 대사 낱말만 고치기(K3만): 결정 57978517이 낱말 땜질로 △ → ○를 금지한다.
- R1에서 옷걸이가 바로 바닥으로(R2 빼기): 9클릭·쭉이 67%로 C4(a)를 깬다(결정 273fa50d).