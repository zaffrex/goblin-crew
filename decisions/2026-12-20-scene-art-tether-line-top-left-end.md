---
schema: 1
id: 08162a98-6d13-444f-b186-09c6647fa6a8
title: 줄 선은 모습 줄 `tether` 고정점에서 그린 칸 왼쪽 위 픽셀까지 긋고, 든 동안·놓인 동안만 그린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-20
owner: "@zaffrex"
topic: scene-art-format
scope: [src/core/sceneArt.ts, src/engine/sceneArt.ts, src/main.ts, art/scene-build.mjs, art/scenes/shop_tree.objects.mjs]
related: [5ee059e4-d2c2-4c1a-8bfb-cfe70391f210, c3bb479f-86df-4e11-bc0e-512524ccfbcf, 493b31bd-59b0-4cc0-b598-e470f87ff7be]
revisit_when: 줄 꼬리 첫 점이 칸 왼쪽 위가 아닌 물건이 나오거나, H1-b 사진에서 Luna가 긴 선·R3 묶는 틱 시작점 점프가 단서를 흐린다고 보거나, 줄이 말풍선에 덮여 단서를 놓쳤다는 플레이 기록이 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1822
  - issue: zaffrex/goblin-crew#1711
---
## 결정
- 그림 모습 줄(`default`/`states[]`)에 `tether: [x, y]`(화면 좌표)를 둔다. 그림 형식 기록 `docs/decisions/2026-11-16-scene-art-format-v1.md` 20절(개정 19)이 팀 기록이다.
- 쭉이가 든 동안(줄 끝 = `carriedPlace` 왼쪽 위)과 내려놓은 동안(줄 끝 = 멈춘 모습 칸 `at` + `placedShifts` 옮김)만 `tetherLines`가 선을 낸다. 제자리이거나 줄 끝이 고정점 1px 안이면 안 긋는다.
- **줄 끝은 그린 칸의 왼쪽 위 픽셀**이다. 빌드(`art/scene-build.mjs`)가 그 줄 칸·든 칸 왼쪽 위 픽셀이 잉크인지, 제자리 칸 왼쪽 위가 고정점 1px 안인지 본다.
- 그리기는 브레젠험 1px 선, 굵기 2(위 `yelL` 16 · 아래 `yel` 15), 물건 `back` 층·효과 다음, 캐릭터·앞판 앞. 클릭·외곽선·말풍선 keep·`cover.ts`·퍼즐 상태에는 안 들어간다.
- 첫 적용은 스테이지 5 `shop_tree` `plug`에 `tether: CORD_FOOT`(H1-b, #1773 뒤). 형식·엔진은 PR #1822(H1-a, 그림 변화 0).

## 이유
- 스테이지 5 Mia 묶음 1·2에서 세 회차가 바닥 플러그를 "콘센트에 꽂을 물건"으로 읽었다(#1711). 든 손·놓인 자리는 플래그가 아니라서 `when` 줄로 줄 그림을 고를 수 없어, 엔진이 그때그때 선을 그어야 한다.
- 지금 플러그는 바닥 칸·든 칸 모두 꼬리 첫 점이 칸 왼쪽 위라서, 끝점 메타를 따로 두지 않고 빌드 검사 하나로 약속을 지킬 수 있다.

## 검토했지만 택하지 않은 안
- 고정점을 트리 밑(줄 처음)으로: 든 동안 바닥 토막(트리 → 우체통 발치)을 지워야 하는데 든 손은 플래그가 아니라 `cord` 줄 `when`으로 못 고르고 형식 필드가 하나 더 는다.
- 줄 끝 점을 메타에 따로(`tetherEnd`): 더 일반적이지만 지금 물건 하나에는 필요 없다. 꼬리가 왼쪽 위가 아닌 물건이 나오면 그때 더한다.
- 처진 곡선: 묶인 N4가 처짐 0 곧은 줄이라 같은 그림 말로 곧은 선을 쓴다.