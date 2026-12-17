---
schema: 1
id: 87c8b948-57e8-4889-8aa7-1c4554c3b3c3
title: 옥상 관 떨림은 R2·T7 둘 다 공용 fx 대신 시트 칸 ±2px 4칸(200ms)으로 빠짐 앞에 두고, 막힌 공은 솔기·반짝 + 1px 기울임으로 칠한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-16
owner: "@zaffrex"
topic: rooftop-pipe-rattle
scope: [art/scenes/rooftop_scarf.water.mjs, art/scenes/rooftop_scarf.water-anims.mjs, content/screens/rooftop_scarf.json, docs/design/screens/rooftop_scarf-water-preview.mjs]
related: [3b6235be-34d9-4211-9e5d-b22a265f2fa3, 680c27fe-a481-4a2a-a754-4529bf681f23, 9b7e43c7-0a55-4ca6-9cd2-b08628daca8f]
revisit_when: Mia 묶음 2에서 R2 "왜 됐나" 줄에 떨림·막힘 낱말이 여전히 안 나오거나, 공이 얼굴·병아리 등 생물로 읽힐 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1584
  - issue: zaffrex/goblin-crew#1673
---
## 결정
- 스테이지 4 `rooftop_scarf` `pipe.pop_fill`(R2)과 `pipe.pop_spill`(T7) 앞에 막힌 관을 `PIPE_RATTLE_DX = [2, -2, 2, -2]`, 50ms × 4 = 200ms로 떠는 칸을 붙인다. 화면 JSON `pipe_spill_fill`·`pipe_spill` show에서 `fx rattle@pipe` 줄은 뺀다. 이미 열린 관 울림(`pipe_squeak_open`)과 장대 찌르기(`pipe_poke`)는 공용 fx 그대로.
- `basin.fill`(R2 with 짝)은 앞에 빈 대야 200ms 칸을 붙여 `pop_fill`과 같은 800ms로 맞춘다.
- 공은 ink 솔기(S자 3px)와 white 반짝 1점을 넣고(모든 공 그림), 막힌 공만 아래 두 줄을 1px 오른쪽으로 밀어 비스듬히 낀 모양으로 둔다. 관 끝 테가 공 맨 윗줄을 무는 건 그대로.
- R1 칸 장부 73 → 75(떨림 ±2 두 장), 손으로 새로 그린 칸 0. R2 307 → 289틱, T7 331 → 313틱.

## 이유
- Mia 묶음 1(#1673) 두 회차 다 R2 ×, 공을 공으로 못 읽음(「黄色い光・しずく」, 「水の出どころが分からない」). PM 판정 8-1절 M3 ①②·X3.
- T7도 같은 プピ × 막힌 관이라, 한쪽만 바꾸면 "울려서 떤다"가 판 안에서 두 가지 그림이 된다. 스테이지 5 우체통(3b6235be)과 같은 폭·박자.
- fx는 쥐어짜기가 끝난 뒤 30틱이었고, 시트 칸은 12틱이라 빠짐이 18틱 빨라져 H5가 준다.

## 검토했지만 택하지 않은 안
- 공 둘레에 물이 배어 나온 점(Luna (ㄱ)안): 정답 예고 쪽으로 기울 수 있어 PM이 X3(솔기·반짝)만 골랐다.
- R2만 바꾸고 T7은 fx 그대로: 같은 원인이 두 그림이 된다.