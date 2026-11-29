---
schema: 1
id: 2ee89c9e-25b2-46c9-bb49-a94370ec7c47
title: 빨래방 v1 문서 laundromat.md는 지우거나 덮지 않고 '대체됨' 안내만 달고, v2 문서는 laundromat-v2.md 이름 그대로 진실로 둔다
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-design-doc
scope: [docs/design/screens/laundromat.md, docs/design/screens/laundromat-v2.md]
related: [498efd4d-7252-460c-b273-eb51b0fdee0e]
revisit_when: v2가 그대로 쓰는 그림(방 껍데기·덕트·셔터·자판기)의 치수·규칙을 v2 문서로 옮기거나, 옛 판 그림 칸 코드·미리보기(laundromat-*-preview.mjs)를 지워서 laundromat.md 절 번호를 가리키는 곳이 없어질 때, 또는 화면 문서 이름 규칙을 정할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1086
  - issue: zaffrex/goblin-crew#1031
---
## 결정
- 화면 JSON v2(#1086)가 머지된 2026-11-29부터 빨래방의 진실은 `docs/design/screens/laundromat-v2.md`와 `content/screens/laundromat.json`이다.
- `laundromat.md`는 지우지도, v2 본문으로 덮지도 않는다. 제목에 "v1, 대체됨"을 달고, 맨 위에 "지금 진실은 v2 문서 + 화면 JSON" 안내를 넣는다. 본문은 옛 판 기록으로 그대로 둔다.
- **그림은 예외다.** v2 9-1절이 그대로 쓰는 방 껍데기·덕트·들창·셔터·길바닥 열쇠·자판기의 치수·규칙은 계속 `laundromat.md` 2-1절·9-1절·9-2절 R1~R3과 그 결정 기록이 근거다. 그 그림 코드(`laundromat.room.mjs`·`shutter.mjs`·`dryer.mjs`·`vending.mjs`·`objects.mjs` 일부)가 v2 시트에서 그대로 돈다. v2 9-3절이 지운 그림의 절만 옛 판 기록이다 (Luna #1087 리뷰).
- `laundromat-v2.md`는 이름을 바꾸지 않는다. 상태는 "배포본 설명"으로 바꾼다.
- 결정 498efd4d의 "laundromat.md를 대체한다"는 이렇게 이행한다. `park_fountain.md` ↔ `park_fountain-s2.md`처럼 두 파일을 다 둔다.

## 이유
- 그림 칸 코드(`art/scenes/laundromat.objects.mjs` 등, v2 시트도 그대로 부른다, `art/sprites/mukjik.mjs`), 미리보기 `.mjs` 5개, 옛 결정 기록, `ja-text.md`, ADR-0905가 `laundromat.md`의 절 번호를 가리킨다. 본문을 v2로 덮으면 그 참조가 엉뚱한 절을 가리키게 된다.
- `laundromat-v2.md`는 24곳이 가리킨다. 그중에 `src/core/puzzle/types.ts`·`variants.test.ts`가 있어서, 이름을 바꾸면 문서 정리가 코어 PR(다른 역할 리뷰 2개)이 된다.

## 검토했지만 택하지 않은 안
- v2 본문을 `laundromat.md`로 옮기고 `laundromat-v2.md`를 지우기: 위 두 이유로 참조가 깨진다.
- `laundromat.md`를 `laundromat-v1.md`로 이름 바꾸기: 옛 참조를 전부 고쳐야 하는데, 그중 다수가 Luna의 그림 코드 주석이다. 얻는 게 적다.