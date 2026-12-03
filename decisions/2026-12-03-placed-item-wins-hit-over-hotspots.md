---
schema: 1
id: 66fc03e1-31cd-4a85-87bf-ecd49f6a8500
title: 내려놓은 물건은 클릭 판정에서도 겹친 다른 핫스팟·자리를 이긴다(z 1, 사람보다는 아래)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: held-item-draw
scope: [src/core/interact.ts, src/core/placed.test.ts]
related: [9b21b80c-504a-4b1a-a1f2-8160e0ad76d8]
revisit_when: 놓인 물건이 퍼즐에 꼭 필요한 다른 핫스팟을 거의 다 덮어 그 핫스팟을 못 누르는 판이 생기거나, 핫스팟마다 그리는 순서를 클릭 순서로 쓰게 될 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1259
  - pr: zaffrex/goblin-crew#1264
---
## 결정
- `worldTargets`(`src/core/interact.ts`)에서 놓인 자리(`ctx.placed`)가 있는 핫스팟은 `z: 1`(`PLACED_Z`), 나머지 핫스팟·자리는 그대로 `z: 0`이다.
- `hitTest`는 거리 → z → id 순이라, 같은 거리(상자 안)로 겹치면 놓인 물건이 이긴다. 캐릭터(`CHAR_Z_BASE` 10,000)보다는 아래 그대로다.
- 결정 9b21b80c(놓인 물건 그림을 물건 뒤층 맨 끝에 그림)를 클릭 판정에도 맞춘 것이다. 그 결정 내용은 바꾸지 않는다.

## 이유
- 전에는 핫스팟이 다 z 0이라 겹치면 id 사전순이었다. 빨래방에서 셔터 앞(쭉이 x 150, 왼쪽 봄)에 내려놓은 세모 옷걸이 상자 x 85~133 중 x 85~120이 `gap`으로 잡혔다(폭 48px 중 36px). 그림은 옷걸이가 위에 보이는데 누르면 틈 반응이 나온다(#1264 Luna 리뷰).
- R3(밟아 납작)는 놓인 옷걸이를 ズッシー로 누르는 고리라, 왼쪽을 누르면 엉뚱한 반응으로 막힌다.

## 당시 상황과 제약
- 진마씨 선택지(A/B/C) 답 전이다. R3 조작 구멍은 A·B 공통이라 먼저 고친다.

## 검토했지만 택하지 않은 안
- 시트 그리는 순서를 그대로 클릭 순서로 쓰기: 모든 핫스팟에 그림 순서를 넘겨야 해서 바뀌는 곳이 크다. 지금 엇갈리는 건 놓인 물건뿐이다.
- 빨래방 `gap` 상자를 줄이기: 옷걸이를 어디 놓느냐에 따라 또 생긴다.