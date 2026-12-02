---
schema: 1
id: 5e098725-562c-41a9-94fe-902143035bd3
title: 빨래방 v3는 화면 JSON·글·정적 시트 모습을 한 PR로 먼저 갈고, v3 새 anim은 다음 시트 PR이 붙인다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [content/screens/laundromat.json, content/text/ja.json, art/scenes/laundromat.mjs, tests/art/screen-poses.test.ts, tests/art/pop-in.test.ts, tests/art/r1-cells.test.ts]
revisit_when: v3 anim 시트 PR이 머지되어 MISSING_OBJECT_ANIMS·pop-in ALLOWED의 laundromat 줄이 비면 이 결정은 끝난다. 새 화면을 갈아엎을 때 같은 방식을 쓸지 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 빨래방 v3(#1181)는 `content/screens/laundromat.json`(규칙·핫스팟·정답), `content/text/ja.json`의 v3 줄, 물건 시트 정적 모습(멈춘 모습·states·carry·keep)을 한 PR로 같이 바꾼다.
- v3에서 새로 생긴 물건 anim 21개(`gap.hook_drag`, `magpie.fall_hook`, `magpie.key_drop` 등)는 다음 시트 PR이 붙인다. 그 사이는 `tests/art/screen-poses.test.ts` `MISSING_OBJECT_ANIMS.laundromat`, `tests/art/pop-in.test.ts` `ALLOWED.laundromat`(3줄), `r1-cells` 장부(36/31)에 적어 둔다. 다음 시트 PR이 지운다.
- v2 물건(수건·1번 세탁기)과 그 anim은 시트에서 빼고, 세탁기 넷은 배경에 그린다.

## 이유
- hotspot-coverage·held-badge·pick-item-hitbox 테스트가 화면의 새 핫스팟을 시트 그림이 덮기를 요구한다. 그래서 JSON과 정적 시트를 따로 넣을 수 없다.
- 엔진은 시트에 없는 anim을 조용히 건너뛰어서 anim이 없는 동안에도 정답 길이 돈다(BFS 150상태·최단 10·막다른 곳 0). v2 PR #1086이 같은 순서였다.

## 검토했지만 택하지 않은 안
- `laundromat_v3` 화면 id를 따로 두고 나란히 키우기: 공유 글 키(`laundromat.*`)가 두 벌이 되어 지저분하고, 배포 순서(order.json)도 따로 갈아야 한다.
- anim까지 한 PR에: 21개 anim + 틱 테스트까지 합치면 리뷰가 너무 크다.