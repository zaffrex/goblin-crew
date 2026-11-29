---
schema: 1
id: 9d6d46cd-7e58-47dc-b6ea-8754d5646630
title: 빨래방 v2가 그대로 쓰는 그림의 현역 규칙은 docs/design/art/laundromat-room.md 한 곳에 두고, laundromat.md는 그림까지 포함해 옛 판 기록으로만 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-design-doc
scope: [docs/design/art/laundromat-room.md, docs/design/screens/laundromat.md, docs/design/screens/laundromat-v2.md, art/scenes/laundromat.room.mjs, art/scenes/laundromat.shutter.mjs, art/scenes/laundromat.dryer.mjs, art/scenes/laundromat.vending.mjs]
supersedes: 2ee89c9e-25b2-46c9-bb49-a94370ec7c47
related: [498efd4d-7252-460c-b273-eb51b0fdee0e, fac85337-9fb2-4d67-8972-1c96dda314eb, 1f3f1475-3336-45ce-9cd0-aeaa6c5a1597]
revisit_when: 빨래방 방 껍데기·셔터·덕트를 다시 그리거나, v2 9-3절이 지운 옛 칸(O3·O4·O6·O7) 코드를 다시 쓰거나 지울 때, 또는 화면 문서 이름 규칙을 정할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1088
  - issue: zaffrex/goblin-crew#1031
---
## 결정
- 빨래방 v2가 그대로 쓰는 그림(방 껍데기·명도 띠·덕트·들창·후드·셔터 띄움·찌그러진 틈·길바닥 열쇠·빈 둥지·앉은 까치 자리·자판기·건조기·세탁기)의 **현역 치수·규칙은 `docs/design/art/laundromat-room.md`에 둔다.** 옛 초안의 빨강 규칙 X4도 이 문서 6절로 옮긴다.
- 그 그림 코드 주석(`laundromat.room.mjs`·`shutter.mjs`·`dryer.mjs`·`vending.mjs`, `objects.mjs`의 둥지·열쇠 줄)은 새 문서 절 번호를 가리킨다.
- `laundromat.md`는 퍼즐·대사뿐 아니라 그림까지 옛 판 기록이다. 결정 2ee89c9e의 "그림은 예외다" 줄만 이걸로 바뀐다. 나머지(파일을 지우거나 덮지 않음, `laundromat-v2.md` 이름 그대로)는 그대로다.
- v2 9-3절이 지운 옛 칸(O3 틈 속 머리, O4 드럼, O6 혹, O7 둥지 모자)의 코드 주석은 옛 `laundromat.md` 절을 그대로 가리킨다. 다시 쓸 때 새 문서로 옮긴다.
- 숫자의 진실은 코드 상수이고, 문서와 다르면 문서를 고친다.

## 이유
- 2ee89c9e 뒤로 "끝난 문서"의 절마다 아직 현역인지 따져야 했다(Kai #1087 우려, Luna #1088). 방 그림을 고치는 사람이 볼 곳을 하나로 줄인다.
- 2ee89c9e의 `revisit_when`("그림 치수·규칙을 옮길 때")이 이 작업이다.
- 그림은 0칸, 문서·주석만 바뀐다.

## 검토했지만 택하지 않은 안
- v2 문서 9-1절에 규칙을 넣기: v2 문서는 퍼즐 설계 문서(작가 Kai)라 그림 치수가 섞이면 다음 다시 짜기 때 같은 문제가 반복된다.
- 옛 칸 코드 주석까지 다 옮기기: 시트에서 빠진 그림이라 옮길 규칙이 없다.