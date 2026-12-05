---
schema: 1
id: 56b9b717-b31a-42b5-8f9a-ff15d5a1b3ff
title: 빨래방 v3 새 R1은 결정 ab81d66f 그대로 가고, magpie_wake 대사만 휴대폰 단서 가림 때문에 9자 `ひゃっ！\nご、ごめんなさい！`로 줄인다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: laundromat-v3-r1
scope: [content/text/ja.json, docs/design/screens/laundromat-v3.md, docs/design/screens/laundromat-v3-story.md, art/scenes/laundromat.magpie-doze-hanger.mjs, art/scenes/laundromat.hanger.mjs, content/screens/laundromat.json]
supersedes: ab81d66f-964d-41fa-a06f-d832b0bff2e0
related: [85a437cc-bc7a-407c-b613-a9d68d8fa776, 3ffe0448-2edc-4123-9e37-3b5b0f563d6e, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: Mia·진마씨가 `ご、ごめんなさい！`를 어색하다고 짚거나, 말풍선 자리 규칙(#1318)이 바뀌어 10자 줄도 휴대폰에서 단서를 안 덮게 될 때. R1 동작 쪽은 ab81d66f의 다시 볼 조건(묶음 5에서도 R1 ×, 덕트 위 몸통 반 이상을 못 둠) 그대로
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1323
  - pr: zaffrex/goblin-crew#1326
  - issue: zaffrex/goblin-crew#1318
---
## 결정
- 결정 ab81d66f(빨래방 v3 새 R1, 진마씨 Ⓒ)의 내용은 대사 한 줄만 빼고 그대로 이어받는다.
  - R1 전 멈춘 모습: 둥지 위 자는 까치(상자 210,26, z dusk)가 세모 옷걸이의 아랫변 가운데를 물어, 옷걸이가 부리 밑에 거꾸로(갈고리가 아래로) 매달린다. 갈고리 머리는 덕트 윗면(y 52) 위에 두지 않는다. 깃털은 아직 없다.
  - R1(`magpie_wake`, 규칙·플래그·show 순서 그대로): `magpie.gya` 뒤 `fall_hook` = [부리에서 빠진 거꾸로 칸 40, 옆으로 누운 칸(90°) 60, H6 60, H6' 140, H6 120, H5 80]ms, 합 500ms라 H5 틱 변화 0. 끝 자세 H5·깃털(3ffe0448)·바구니 ギャッ 멈춤(K7) 그대로.
  - R2·T5·K1 `hanger_shake_dryer`·`dryer_stomp_doze`는 안 바뀐다.
  - 정답지 R1 줄(이야기 글 2절)·원인 낱말 **놀람 · 부리를 벌림**·읽기 85a437cc 그대로.
- **바뀐 것**: `laundromat.magpie_wake`(プピ) = `ひゃっ！\nご、ごめんなさい！`(4 / 9자). 전: `ひゃっ！\nご、ごめんなさーい！`(4 / 10자).
- 설계 원본 `docs/design/screens/laundromat-v3.md` 14-6절에 잰 표를 적었다.

## 이유
- 휴대폰 M3(`cover.ts --only aha-2-wake`, 로컬 빌드, CJK 글꼴 있음)에서 10자 말풍선이 바구니에 내려앉은 까치(단서 `magpie`) 상자를 6% 덮어 ❌가 났다. 옛 8자 줄은 0%였다.
- 9자는 `magpie` 0%, M1 셔터 가림도 10% → 5%로 줄었다. 단서 가림이 옛 줄과 같은 0으로 돌아간다.
- 웃음(새를 놀래 놓고 반사적으로 사과하는 겁쟁이 막내)은 더듬는 `ご、` + 사과에 있고, 늘인 `ー` 한 자는 웃음을 거의 안 바꾼다. 말투표 プピ "ひゃっ + 사과" 그대로다.

## 당시 상황과 제약
- 묶음 5 claim의 마지막 조건이 이 대사 배포였다(#1323 PM 2026-12-05). 말풍선 자리 규칙 #1318(Luna 판단 대기)은 안 건드린다.
- "왜" 판정 사진은 `--no-bubble` 칸이라(57978517) 말풍선 폭은 R1 판정에 안 들어간다.

## 검토했지만 택하지 않은 안
- 10자 그대로 두고 M3 6%를 "알고 있는 것"에 적기: 단서 가림이 새로 생기는 걸 알고 넣는 것이라 뺐다.
- 말풍선 자리 규칙을 고치기(#1318 B): 엔진 일이고 Luna 판단 대기라 묶음 5 날짜를 막는다.