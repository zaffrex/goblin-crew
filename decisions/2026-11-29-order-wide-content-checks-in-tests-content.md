---
schema: 1
id: 8501c1d2-d107-43ec-a147-39f715b1923e
title: 배포 순서(order.json) 전체 화면을 도는 콘텐츠 검사는 src/core 테스트가 아니라 tests/content에서 node:fs로 읽는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: test-placement
scope: [src/core/**/*.test.ts, tests/content/**]
revisit_when: 코어 tsconfig에 vite 타입을 넣기로 하거나, 화면 목록을 코어 쪽에서 타입 있게 읽는 모듈이 생길 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1110
  - issue: zaffrex/goblin-crew#1098
---
## 결정
- `content/screens/order.json`의 화면 전체를 도는 검사(예: 든 물건 배지 최대 자리 겹침)는 `tests/content/`에 두고 `node:fs`로 화면 JSON을 읽는다. 화면마다 `it.each` 하나.
- `src/core/**/*.test.ts`는 `import.meta.glob`·`node:fs`를 쓰지 않는다. 화면 하나만 보는 검사는 그 화면 JSON을 `import`로 가져온다.
- 검사를 밖으로 옮긴 경우, 원래 코어 테스트 자리에 새 파일 경로를 주석으로 남긴다.

## 이유
- `tsconfig.core.json`은 `types: []`(ADR-0004 결정 2, 코어는 순수 로직)라서 `import.meta.glob`이 TS2339로 떨어진다. PR #1110 CI가 이걸로 빨강이었다.
- 화면을 하나씩 `import`하면 배포 순서에 화면이 붙을 때 검사가 그 화면을 못 본다. `order.json`을 읽으면 손대지 않아도 같이 검사된다.

## 당시 상황과 제약
- `tests/`는 `tsconfig.node.json`(types: node)이 맡는다. `screens-check`·`click-actions`·`ja-text-rules`가 이미 같은 방식으로 화면을 읽는다.

## 검토했지만 택하지 않은 안
- 코어 테스트에서 세 화면 JSON을 각각 `import`: 새 화면이 빠진다.
- 코어 tsconfig에 `vite/client` 타입 추가: 코어 순수성 규칙(ADR-0004)을 흐린다.
- 리스크: 코어 코드(`HELD_BADGE_ZONE` 등)를 고치는 사람이 코어 테스트만 보면 바깥 검사를 놓칠 수 있다. 주석으로 덮는다.