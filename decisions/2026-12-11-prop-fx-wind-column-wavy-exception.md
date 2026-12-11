---
schema: 1
id: 5161087e-779d-4c96-ad7b-73a8a391bb02
title: 성질 효과는 공통 시트 prop-fx(pin 메타)·두 단 색으로 그리고, 바람은 곧은 선이되 분수 위로 서는 세로 기둥만 가는 줄 굽이로 그린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-11
owner: "@zaffrex"
topic: property-effects-art
scope: [art/ui/prop-fx.mjs, public/ui/prop-fx.*, tests/art/prop-fx.test.ts, art/scenes/park_fountain.wind.mjs]
supersedes: 682a4a40-c2ff-4c3a-9498-39993b155926
related: [fac85337-9fb2-4d67-8972-1c96dda314eb, 6182ce95-8bd8-4be7-b960-0f64e9a2021d, 93b91e9a-7e1f-4715-8539-5ccaab84c903, c1e980a8-784b-48f1-85fb-b89af9028f22]
revisit_when: "#1052 성질 표에서 성질 줄이 바뀌거나, 엔진에서 pin 네 개로 못 붙이는 물건이 나오거나, Mia·진마씨 기록에서 화면 2 세로 바람 기둥이 물줄기·김·번개로 읽히거나 젖음 방울과 반짝 별이 섞여 읽힐 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#802
  - pr: zaffrex/goblin-crew#1437
  - pr: zaffrex/goblin-crew#1059
---
## 결정
결정 682a4a40을 그대로 이어받고, 바람 모양 한 줄에만 예외를 둔다.
- (그대로) 성질(젖음·따뜻함·반짝)과 `sound.puff` 바람은 물건마다 상태 그림을 그리지 않고 공통 시트 `public/ui/prop-fx.png` + `prop-fx.json`의 효과를 얹는다. 효과마다 2칸, 메타는 `frames`·`ms`·`loop`·`anchor`·`pin`이다.
- (그대로) `pin`은 칸의 `anchor`를 맞출 물건 상자 자리다: `bottom`(젖음), `top`(따뜻함), `top-right`(반짝), `source`(바람, 부는 쪽 부리, 왼쪽이면 anchor x로 뒤집기).
- (그대로) 따뜻함 김은 pink·pinkL. 효과 색은 두 단 짝으로 짓고, `tests/art/prop-fx.test.ts`가 빨래방 띠 네 개(dusk/cotton/plum/woodL) 위에서 칸마다 효과 픽셀 40% 이상이 명도 차 30 이상인지 막는다. 외곽선(ink)은 없다.
- (그대로) 바람은 곧은 선(white+lint)으로 물결 김과 모양으로 가른다. 가로 `wind`, 빨래방 `wind_up`이 그렇다.
- **(예외, 새로)** 화면 2 `park_fountain` v2의 세로 바람 기둥 `wind_column`(설계 #1437 6절 N8·N9, 부리에서 위로 약 128px, `art/scenes/park_fountain.wind.mjs`)만 1px 가는 줄을 좌우 1~2px **사인 굽이**로 휘고 마디로 끊는다. 색(white + 오른쪽 lint), 두 단, `pin: source`, 2칸, 100·260ms는 그대로다. 따뜻함 김과는 색(pink 대 white·lint)으로 갈린다.

## 이유
- 분수 바로 위로 곧게 솟는 흰 줄 128px는 첫 그림에서 물줄기로 읽혔다(분수 물이 다시 켜진 것처럼). 이 화면은 "물을 끈 뒤"가 고리 5의 원인이라, 물줄기로 읽히면 6번 이유가 뒤틀린다.
- 삼각파로 꺾으면 모가 서서 번개로 읽혔다. 둥근 굽이 + 가는 줄이 "올라가는 바람"에 가장 가까웠다.
- 682a4a40의 곧은 선 규칙의 목적(김과 모양으로 가르기)은 이 화면에 따뜻함 김이 없고 색이 달라 그대로 지켜진다.

## 당시 상황과 제약
- 회고 #4 뒤 화면 2 v2 그림 9칸 중 봉지 줄 5칸(#1486)에 이어 N7·N8·N9를 그렸다. 빌드에는 아직 안 붙였다(화면 JSON PR에서 PROP_FX에 한 줄).

## 검토했지만 택하지 않은 안
- 곧은 굵은 줄(빨래방 ⑥ 이끄는 줄 lint·white·white·lint) 마디: 분수 물줄기로 읽힘.
- 삼각파 굽이: 번개로 읽힘.
- 기둥 대신 가로 `wind`를 위로 돌려 재사용(0칸): 128px를 못 채워 "꼭대기 높이까지"를 못 보여 준다.