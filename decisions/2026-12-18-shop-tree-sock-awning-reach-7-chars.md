---
schema: 1
id: baa9c8d9-697a-408d-9084-0bef8d4f1bc0
title: 스테이지 5 G5 대사 6줄은 그대로 두되, sock_awning_reach 둘째 줄만 M1 말풍선 예산(줄마다 7자)에 맞춰 `サオやとあかん`으로 줄인다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-18
owner: "@zaffrex"
topic: shop-tree-mia-bundle1
scope: [content/text/ja.json, docs/design/screens/shop_tree.md, scripts/playtest/cases/shop_tree.ts]
supersedes: 70fc8d46-49de-4de7-b478-9b13358ccd09
related: [57978517-f9a2-45ed-b5f0-5a51da84d413, a0cedad7-ef73-4111-8609-2ae3a3f55616, db0d1ea5-18ee-4409-88aa-662ec2a99f78]
revisit_when: 묶음 2나 진마씨 플레이에서 T6 뒤 "장대 말고 다른 사람" 쪽으로 눈이 안 가면(`あかん`이 막연하게 읽히면) 7자 안에서 수단 낱말을 다시 고른다. 묶음 2에서 R3 "누르기 전 예상"이 두 회차 다 "맞음"이면 `bucket_tie_floor` 첫 줄부터 되돌리고, M3이 두 회차 다 넘으면 M3 ① `tree_pull` 첫 탭을 넣는다(70fc8d46에서 이어받음).
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1761
  - issue: zaffrex/goblin-crew#1711
  - pr: zaffrex/goblin-crew#1760
---
## 결정
결정 70fc8d46(G5 어색한 6줄)의 내용은 `sock_awning_reach` 한 줄만 빼고 그대로 이어받는다. `bucket_tie_floor`·`tree_reach_again`·`bucket_reach`·`tree_stomp_again`·`sock_awning_squeak` 다섯 줄, `tree_stomp` 안 고침, M3 ① 안 넣음, 다시 볼 조건 모두 그대로다.
- `shop_tree.sock_awning_reach` = `靴下が跳ねた！\nサオやとあかん` (7 / 7자, 전 `サオやと取れへん` 7 / 8).
- 이 키는 **줄마다 7자 이하**다(Luna 글자 수 예산, #1761). 2절 일반 규칙(목표 12·한계 14자)은 안 바뀐다.
- 규칙·플래그·그림 칸·정답 길·정답지 변화 0. 원인 낱말 없음.
- `scripts/playtest/cases/shop_tree.ts`에 `try-t6-sock-awning-reach`(`pre: upTo(4)`) 사례를 더해 다음에도 같은 자리를 잰다.

## 이유
- M1(667×375)에서는 말풍선 글자가 최소 16px라 8자 줄이면 말풍선 폭이 152px다. ノビー 오른쪽 옆 자리가 화면 끝을 3.25px 넘어 못 쓰고, 왼쪽으로 가서 R5가 받는 물통을 40% 덮었다(Theo 계측, #1761). 7자면 136px로 오른쪽 옆에 들어간다.
- `cover.ts --only try-t6`(CJK 글꼴 있음, 로컬 빌드)로 D1·D4·M3·M1 네 크기 다 ✅, M1 사진에서도 말풍선이 ノビー 오른쪽에 뜬다.
- `サオやと`(수단: 장대로는)를 남겨 "다른 사람 쪽" 다리를 지킨다. `あかん`은 말투표 ノビー "막혔을 때" 말이라 `やと`와 합쳐 사투리 표지 2개로 3-3절 상한 안이다.

## 검토했지만 택하지 않은 안
- `サオやと無理や`(7): 뜻은 같지만 `無理`가 표준어 낱말이라 `あかん`보다 ノビー 말로 덜 들린다.
- `サオで取れへん`(7, Theo 폭 시험 줄): `〜で取れへん`이 "장대로 잡을 수 없다"로는 어색하다(`取られへん`이면 8자).
- ノビー 서는 자리 옮기기, 옆 자리 margin 규칙 바꾸기: Luna·Theo가 몸이 물통을 가리거나 끝낸 판이 같이 움직여 반대(#1761).