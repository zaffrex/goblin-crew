---
schema: 1
id: 4c31dffc-1310-476b-b2d0-2144895c753c
title: 쭉이가 든 물건이 안 맞으면 화면마다 규칙을 쓰지 않고 엔진 폴백 ② `item_held`(쭉이 전용 키)로 반응한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: item-chain-hands
scope: [src/core/puzzle/step.ts, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, content/characters.json]
related: [042fb914-74fd-4b79-8f2d-40dc15f5ddcc, 273fa50d-6b4b-45ae-9eb7-8f6098e8606f]
revisit_when: Mia v3 첫 회차에서 든 채로 막혀 헛클릭이 다시 10번 넘게 나오거나, 대상마다 다른 "손이 찼다" 대사가 필요해질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1196
  - pr: zaffrex/goblin-crew#1197
---
## 결정
- 폴백 ②(`step.ts` 5단계)에서 쭉이(`PICKER`)가 **손에 든 물건**(`action.item === s.hands`)을 다른 대상(`target !== s.hands`)에 썼는데 규칙·폴백 ①이 없으면 `characters.fallbacks.jjuk.item_held`를 쓴다. 키가 없으면 지금처럼 `item`.
- 파티 아이템(`items`)과 내려놓기 모양(item = target, free 아닌 자리)은 `item` 그대로다.
- `HELD_FALLBACK = 'item_held'`(`types.ts`). `validate.ts`는 이 키를 쭉이에게만 허용하고 다른 캐릭터면 `schema` 오류다.
- 글은 `char.jjuk.hands_full` / `_again`(Kai, "손이 찼다" 상태만 말하고 `おろす`는 안 넣음). 두 번째 줄 셈은 대상별(`variantKey`).
- 상태·BFS·힌트 ② 셈 변화 0.

## 이유
- v2는 대상마다 `hands_full_*` 규칙 6개를 박았고, v3와 다음 화면마다 다시 써야 했다. 엔진 기본값이면 화면 JSON 0줄이다.
- 폴백 ②는 `hintEvent`가 세지 않아 "폴백이면 힌트가 샌다" 걱정이 없다.

## 검토했지만 택하지 않은 안
- A. 화면 JSON에 대상마다 규칙(엔진 0): 화면마다 반복, 빠진 대상은 `item_miss`로 새어 나감.
- 글에 `おろす`까지 말하기: 줍는 물건이 아닌 대상(셔터 등)에서도 떠서 "내려놓으면 된다"가 거짓 약속이 된다(Kai).

## 당시 상황과 제약
- 이슈 #1196, PR #1197. v2 Mia 2-1·2-3에서 든 채로 헛클릭 12번·20번. 누를 곳 표시(배지 깜빡임)는 별도 UI PR이고 Luna 확인 대기.