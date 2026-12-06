---
schema: 1
id: 9d92b8b7-ec89-4556-879c-f82bc35b30c1
title: 말풍선은 hold anim에 적은 keep 상자를 붙든 동안 단서로 피하고, 쭉이가 든 물건 칸은 화자가 쭉이여도 단서로 피한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: speech-bubble-placement
scope: [src/core/sceneArt.ts, src/main.ts, art/scene-build.mjs, art/scenes/**]
related: [2a6853af-8d8f-43d6-80c9-e4601fc48ba4, 1fbc7010-e6a5-4bda-948a-227a5d317366, a0cedad7-ef73-4111-8609-2ae3a3f55616, d86e6c85-476d-414c-a555-b682ce570ede]
revisit_when: Luna cover.ts 측정에서 든 물건 keep 때문에 동료 얼굴 가림이 새로 생기면, 든 물건을 장난감 무게로 내릴지 L1로 다시 본다. 재생 중(붙들기 전)에 뜨는 대사가 단서 칸을 덮는 사례가 나오면 칸별 keep을 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1353
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1323
---
## 결정
- 그림 anim 정의에 `keep: [[x, y, w, h], ...]`(화면 좌표)를 둘 수 있다. `hold: true` 그림 anim만, 머리 위(`anchor`)·효과 anim은 안 된다. 갈래에는 안 적고 물려받는다(`animOf`).
- `sceneDraws`는 그 물건이 anim을 **붙든 동안**(`view.held`)만 그 상자를 `SceneDraws.keeps`로 낸다. 재생·겹침 중에는 안 낸다. 화자 물건 빼기·옮김은 형식 19절 그대로.
- 빌드(`art/scene-build.mjs`)는 상자가 마지막 칸 상자(갈래마다) 안인지 본다.
- 쭉이가 든 물건 칸(`carriedPlace`)을 `carriedKeepBox`로 단서 무게 keep 상자에 더한다. 화자가 쭉이여도 넣는다.
- 팀 기록은 `docs/decisions/2026-11-16-scene-art-format-v1.md` 19-1절(개정 18)이 우선이다.

## 이유
- 대사는 대개 물건 anim이 끝나 붙든 동안 뜨는데 19절 keep은 멈춘 모습 줄에만 있었다. 빨래방 v3 묶음 7-1 R4 `釣れた！`가 `gap.lean` 붙든 칸의 갈고리 끝을 2.4초, 묶음 6 휴대폰 `あっ、カギ！`가 `magpie.snatch` 까치 머리를 1.8초 덮었다.
- 7-3에서 `サオがふさがってる` 말풍선이 장대 끝 100엔을 덮었다. 막힌 원인이 그 물건이라 화자 몸으로 치면 안 된다. 화자 자기 머리 위 칸을 안 넣는 1fbc7010과는 대상이 달라 그 결정을 바꾸지 않는다.

## 검토했지만 택하지 않은 안
- 붙든 칸 그림 상자 전체를 keep: 큰 칸은 비율이 작아 COST_EPS에 묻힌다(19절 문제 그대로).
- anim 칸마다 keep: 재생 중 대사 사례가 아직 없고 그림 숫자 비용만 는다.

## 당시 상황과 제약
- 빨래방 v3 묶음 7 불통과 뒤 진마씨 선택지 Ⓑ ②의 엔진 몫(#1353). 결정 a0cedad7대로 진마씨 답 전에는 머지하지 않는다. 상자 숫자는 Luna가 따로 넣는다.