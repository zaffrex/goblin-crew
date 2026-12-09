---
schema: 1
id: 2de40f9d-6845-4f28-b93c-d9a9fc9866bb
title: 규칙이 없애는 핫스팟을 대상으로 하는 fx는 FX_TEXT_SPOT 고정 점을 두고, tests/content 검사로 막는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-09
owner: "@zaffrex"
topic: fx-text-spot
scope: [src/core/fx.ts, content/screens/**, tests/content/fx-anchor-present.test.ts, src/main.ts]
related: [1630320c-069b-4c82-9e6e-0c64f99753fe]
revisit_when: 엔진이 사라진 대상의 상자(present 무시한 원래 상자나 그 물건의 anim 칸 상자)로 fx 자리를 잡게 바뀌거나, 고정 점이 대상 그림과 어긋나는(같은 규칙이 여러 자리에서 쓰이는) 화면이 나오면 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1460
  - pr: zaffrex/goblin-crew#1461
  - pr: zaffrex/goblin-crew#1437
---
## 결정
- 규칙 `do.set`이 대상 핫스팟의 `present.flags`를 다른 값으로 두면(`step` 직후 그 핫스팟이 반드시 없음), 같은 규칙 `show`에서 그 대상에 띄우는 fx는 `FX_TEXT_SPOT`에 `'<화면>:<효과>@<대상>': { x, y }` 고정 점을 둔다. `'actor'`·`'feet'`·기본 자리(대상 그림 위 끝 가운데)는 상자를 봐서 안 된다.
- `tests/content/fx-anchor-present.test.ts`가 모든 화면에서 이걸 막는다. 다른 규칙이 미리 꺼 둔 경우, `take`로 사라지는 물건은 검사 밖이다.
- 첫 적용: 빨래방 `laundromat:snap_text@gap` (185, 205), `laundromat:clatter_text@gap` (178, 240) (#1460, PR #1461). 다음은 `park_fountain` v2 `pan_text@bag`(#1437 JSON PR).

## 이유
- `main.ts`는 fx 자리를 `fxTextSpotAt(...) || anchorOf(target, sceneLayout(...))`로 고르고, `sceneLayout`은 `step` 뒤 상태로 핫스팟 상자를 만든다. 대상이 없어지면 자리가 null이라 글자도 임시 별도 안 그린다. 대기열은 그대로 기다려 조용한 반 박자가 된다. 빨래방 R4 `ピシッ`·`カシャン`이 v3(#1233)부터 이렇게 한 번도 안 떴다.
- 고정 점은 상자를 안 봐서 바로 고쳐지고, 자리는 그림 쪽(Luna)이 칸 상자를 보고 정하는 기존 방식(`nest`, `gon_text@fountain`)과 같다.

## 당시 상황과 제약
- 회고 #4(#1440) 직전, #1437 `パン！`이 같은 모양(대상 `bag`이 `bag.burst`로 사라짐)으로 설계돼 있었다.

## 검토했지만 택하지 않은 안
- 엔진 일반 대책(`anchorOf`가 `present`를 무시한 원래 상자나 그 물건의 anim 칸 상자를 씀): 더 일반적이지만 `main.ts`·장면 코드 변경이고 어떤 상자를 쓸지 정해야 한다. 원래 상자는 `gap`처럼 그림과 멀 수 있다. Theo 리뷰(#1461)에서 더 낫다고 보면 다시 본다.
- 화면 데이터에서 fx 대상을 남아 있는 핫스팟으로 바꾸기: 소리 낸 물건과 다른 대상 이름이 되고, 화면마다 그런 대상이 있다는 보장이 없다.