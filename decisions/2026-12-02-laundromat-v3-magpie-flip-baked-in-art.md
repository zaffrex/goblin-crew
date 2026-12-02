---
schema: 1
id: 7eddc391-f989-4471-b51f-56dce76c3a3f
title: 빨래방 v3 까치 좌우 뒤집기(V7 snub 등)는 엔진이 아니라 그림 코드가 시트 칸을 구울 때 flipAx로 뒤집는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-art
scope: [art/scenes/laundromat*.mjs, content/screens/laundromat.json]
related: [c21eff40-e994-4ef6-9278-522aa9e240d1, 87e298d6-7538-490b-8995-97abf8c9b2a1, efe78680-a897-41c6-9ad7-d2e10bbd48b2]
revisit_when: 뒤집은 칸이 시트 용량(load-budget)을 눈에 띄게 늘리거나, 같은 칸을 뒤집어 쓰는 곳이 화면마다 여러 개 생겨 엔진 뒤집기 플래그가 더 싸질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1218
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 빨래방 v3에서 까치 칸을 좌우로 뒤집어야 하는 곳(V7 `magpie.snub` 열쇠 문 채 홱 등 돌림, ギャッ 칸 뒤집기 등)은 엔진에 뒤집기 플래그를 더하지 않는다. 그림 코드가 물건 시트 칸을 구울 때 `art/lib/pixel.mjs` `blit(..., { flipAx })`로 뒤집은 칸을 따로 굽는다. 손그림 칸 수는 그대로(0칸)이고, 시트 칸만 하나 는다.
- 축은 20×18 앉은 까치 상자 가운데 세로줄(상자 x + 10)이다. `magpieGya(img, x, y, { flip })`(PR #1218)가 이 모양이다.
- 열쇠 문 앉은 까치 `magpieSitKey`는 지금 v2 둥지 자리(60,27) 고정에 flip이 없다. 100엔 문 까치 칸 PR에서 `{ x, y, flip }`로 넓히고, 까치 + 열쇠를 한 장에 찍은 뒤 함께 뒤집는다. v2 열쇠 자리 비움(결정 c21eff40)은 v2 둥지에만 건다.
- JSON(Theo)은 `magpie.snub` = [열쇠 문 칸, 뒤집은 열쇠 문 칸] 시트 칸 둘을 이어 붙인다.

## 이유
- 그림 쪽 뒤집기는 이미 있다: v2 `snub`(`magpieSit` flip), 수건 N7(결정 87e298d6), PR #1216 덕트 옷걸이 반대 기움이 다 이걸로 0칸이었다. 같은 방식이면 엔진 코드·테스트가 0이다.
- Theo가 `#goblin-dev` 2026-12-02에 "V7 뒤집기는 빌드에 도우미가 없어서(grep 0)"라고 짚었다. 엔진에서 찾으면 없지만 그림 빌드에는 있다.

## 검토했지만 택하지 않은 안
- 엔진 anim 칸에 `flip` 플래그를 더하기: 한 화면에서 두세 곳 쓰자고 코어·렌더 코드와 테스트를 늘린다. 시트 칸 하나(20×18)가 더 싸다.
