---
schema: 1
id: 5ee059e4-d2c2-4c1a-8bfb-cfe70391f210
title: 쭉이가 든 물건 그림은 그림 모습 줄(default/states[])마다 둔 `carry` 칸으로 고르고, 엔진 플래그 `<id>.held`는 쓰지 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-28
owner: "@zaffrex"
topic: held-item-art
scope: [src/core/sceneArt.ts, art/scene-build.mjs, art/scene-build.d.mts, art/scenes/*.mjs]
related: [614886db-75d6-47f5-b09e-0daadd8f41a6, d86e6c85-476d-414c-a555-b682ce570ede]
revisit_when: 든 물건 그림이 쭉이 방향을 따라 뒤집혀야 하거나, 든 동안에만 모습이 바뀌는 물건(플래그로 못 고르는 경우)이 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - url: https://github.com/zaffrex/goblin-crew/blob/main/docs/decisions/2026-11-16-scene-art-format-v1.md
  - pr: zaffrex/goblin-crew#1079
  - issue: zaffrex/goblin-crew#1078
---
## 결정
그림 모습 줄(`default`/`states[]`)마다 `carry` 칸을 두고, `carriedPlace`가 `carry ?? frame`을 쓴다(형식 기록 17절, 개정 14). 내용은 `docs/decisions/2026-11-16-scene-art-format-v1.md` 17절에 있다.

## 이유
See `docs/decisions/2026-11-16-scene-art-format-v1.md`.