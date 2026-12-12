---
schema: 1
id: e99018f8-b262-4f1b-af00-f1fa09749f12
title: 핫스팟 라벨 이름 글 키는 validate.ts가 아니라 tests/content에서 BFS로 닿는 모든 상태마다 검사한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: hotspot-label-name
scope: [tests/content/screen-text.test.ts, content/screens/*.json, content/text/ja.json, src/core/puzzle/validate.ts]
related: [cb3d5e86-6a61-4fa4-8e4a-c7ba070d90ab, 68f9936f-5dbc-4a73-ad20-684674b59411, 8501c1d2-d107-43ec-a147-39f715b1923e]
revisit_when: 클리어 컷에만 나오는 장식 핫스팟처럼 라벨이 안 뜨는데 검사에 걸리는 핫스팟이 생기거나, 화면 BFS가 커져 이 테스트가 CI 시간을 눈에 띄게 늘릴 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
---
## 결정
- `tests/content/screen-text.test.ts`가 모든 화면에서 BFS로 닿는 모든 상태(클리어 상태 포함)를 돌고, 있는(`present`) 핫스팟과 쭉이가 든 물건(`hands`)의 라벨 이름 키 `<화면>.name.<hotspotNameId>`가 `content/text/ja.json`에 있는지 본다. 없으면 실패한다.
- `validate.ts` `ref-text`는 지금처럼 변형 `name`의 글만 본다. 핫스팟 기본 이름 키는 정적으로 요구하지 않는다.
- 첫 적용: 화면 2 `crumbs_rim`의 `crumbs.on_rim` 변형에 `"name": "crumbs"`(결정 cb3d5e86 방식). 라벨은 `パンくず`이고 새 글은 0줄이다.

## 이유
- PR #1499에서 Luna가 찾았다. `crumbs_rim`은 기본 이름 글도 변형 `name`도 없어서 라벨에 글 키가 그대로 떴고, CI가 못 잡았다.
- 기본 이름 키는 변형 `name`이 덮는 상태에서는 없어도 된다. 그래서 파일만 읽는 정적 검사로는 필요 여부를 가를 수 없고, 실제 닿는 상태로 봐야 한다.
- BFS 상태 순회는 핫스팟 변형 가림 검사(68f9936f)와 클릭 행동 검사(0b1c0b8a)가 이미 쓰는 방식이다. 화면 전체를 도는 검사는 `tests/content`에 둔다(8501c1d2).

## 검토했지만 택하지 않은 안
- `validate.ts`에서 기본 이름 키를 늘 요구: 변형 이름만 쓰는 핫스팟까지 쓸데없는 글 줄을 강제해 Kai 몫이 는다.
- `park_fountain.name.crumbs_rim` 새 글 줄: 같은 빵인데 글 줄이 늘고, 글은 Kai 몫이 된다.

## 당시 상황과 제약
- 고치기 전 데이터에서 이 테스트는 `crumbs_rim → park_fountain.name.crumbs_rim` 한 줄로 실패하고, 고친 뒤 통과한다. 다른 화면에서 빠진 키는 0개다.