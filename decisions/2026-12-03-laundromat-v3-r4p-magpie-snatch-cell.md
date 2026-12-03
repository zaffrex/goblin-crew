---
schema: 1
id: 74ccae8b-39dd-406d-baad-047ae95c2ee9
title: 빨래방 v3 R4' 낚아채기 칸은 날기 포즈 up에 부리 열쇠 BEAK_KEY를 합성하고, 바구니 내려다보기는 뒤집어 열쇠 쪽을 보게 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: laundromat-v3-r4p-snatch
scope: [art/scenes/laundromat.magpie-snatch.mjs, docs/design/screens/laundromat-v3-snatch-preview.mjs]
related: [662ad87a-beb8-452a-b482-7b605395bd36, 82501dad-ad0c-45a2-bc9c-bf10f36bb666, 7eddc391-f989-4471-b51f-56dce76c3a3f, 58832d3a-ff5e-4ddd-b942-f9586b9fbc64, 5e098725-562c-41a9-94fe-902143035bd3]
revisit_when: v3 anim 시트 replay에서 돌아가는 날기가 미끄러지듯 보이거나, 채 가는 틱에 열쇠가 두 개로 읽히거나, Mia "왜" 기록 R4' 줄에 까치가 가져갔다는 뜻이 빠지면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 빨래방 v3 R4' "낚아채기(날며 무는 칸)"(7-1, 15칸 중 15칸째)는 `art/scenes/laundromat.magpie-snatch.mjs` `magpieFlyKey(img, x, y, { flip })`로 그린다. 화면 1 날기 포즈 `MAGPIE_FLY.up` + 바구니 열쇠와 같은 부리 열쇠 `BEAK_KEY`(금색 27px)를 고리 윗테가 부리 끝 (23,7) 바로 밑에 오게 합성한다(판 26×19). 손그림 픽셀 0, 합성 1칸.
- `magpie` anim 셋(키는 v3 JSON 그대로, 최종 ms는 anim 시트 PR replay에서 Theo):
  - `peek`: smug 80 → 내려다보기를 **좌우 뒤집어** 900(왼쪽 아래 = 벽에 기댄 열쇠 쪽). smug로 안 돌아가고 바로 snatch.
  - `snatch`: 뒤집은 날기 down·up·down 세 자리(219,146 → 205,166 → 192,186) 70ms씩 → 이 칸(뒤집음)을 185,197에 16ms(1틱), hold. 부리 고리 가운데 (188,208)는 기댄 고리 가운데에서 2.5px 위.
  - `fly_basket`: 이 칸(오른쪽 봄)을 192,186 → 204,165 → 216,146에 70ms씩 → 바구니 열쇠 문 앉은 까치 100ms(멈춘 모습 sitShelfKey와 픽셀까지 같음).
- 뒤집기는 그림 코드 flipAx(결정 7eddc391).

## 이유
- 7-1 표가 정한 그대로(`MAGPIE_FLY` + `BEAK_KEY`)라 새 손그림 없이 "같은 열쇠가 부리로 옮겨 갔다"가 바구니 칸까지 이어진다.
- v2 내려다보기는 오른쪽 아래를 본다. 바구니(231,134)에서 열쇠는 왼쪽 아래(184,207)라 그대로 쓰면 반대쪽을 봐서 R4' 원인 "반짝이를 봤다"가 끊긴다.
- 채 가는 자리를 1px 오른쪽에 둔 것: 고리 아래 이 yelD 1px가 세탁기 테 lint 위(차 29)에 오지 않게(결정 fac85337 30 기준).

## 검토했지만 택하지 않은 안
- 돌아가는 날기에 down 포즈 + 열쇠 칸을 하나 더: 16칸이 되어 상한 15를 넘는다. 날개 든 채 내려앉는 활공으로 둔다.
- 기댄 열쇠(O1 세운 8×17)를 그대로 부리에: 까치 20px 몸에 비해 너무 크고 바구니 열쇠(BEAK_KEY)와 크기가 달라진다.
