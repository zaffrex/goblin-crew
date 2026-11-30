---
schema: 1
id: cc464616-0b15-4041-b0a8-aa2e8c5768a6
title: 성질 효과(prop-fx)는 물건 그림 모습 줄의 `prop` 이름으로 고르고, 엔진이 그린 칸 상자의 pin 자리에 얹는다(든 물건은 장대 끝 칸)
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: property-effects-art
scope: [src/core/propFx.ts, src/engine/propFx.ts, src/core/sceneArt.ts, art/scene-build.mjs, art/scenes/**, public/scenes/*-objects.json, tests/art/prop-fx.test.ts]
related: [682a4a40-c2ff-4c3a-9498-39993b155926, 5ee059e4-d2c2-4c1a-8bfb-cfe70391f210, 3a41f633-62b4-4ba8-a13a-a4439d312248]
revisit_when: 효과를 물건 상자 밖(바닥 그림자 등)에 둬야 하는 그림이 나오거나, 같은 성질인데 한 화면에서만 효과가 빠지는 일이 생기거나, 바람(source) 효과를 모습 줄에 붙여야 할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1031
  - pr: zaffrex/goblin-crew#1059
---
## 결정
- 물건 시트 모습 줄(`default`/`states[]`)에 `prop: '<prop-fx anims 키>'`를 적으면 엔진이 그 효과를 얹는다. 형식 기록 `docs/decisions/2026-11-16-scene-art-format-v1.md` 18절(개정 15)이 팀 기록이다.
- 이름은 반복(`loop: true`)이고 `pin`이 `bottom`·`top`·`top-right`인 효과만(지금 `wet`·`warm`·`shine`). 바람 `wind`(`pin: source`)는 안 된다. 안 그리는 줄(`draw: null`)에는 못 둔다.
- 자리: 그 물건이 지금 그린 칸 상자(옮김 반영)의 pin 점에 효과 칸 `anchor`를 맞춘다(`propPlace`). 칸 시간은 그 모습이 된 뒤 지난 시간. 같은 층 그림 다음에 그린다. anim 재생·붙듦·`absent` 중이면 안 얹는다.
- 든 물건은 같은 모습 줄의 `prop`(`carriedProp`)을 장대 끝 칸 상자에 얹는다.
- 빌드는 문자열인지만 보고, 이름 확인은 `tests/art/prop-fx.test.ts`가 배포 시트 전부에서 한다.
- 첫 적용: 빨래방 `towel` 젖은 더미 줄에 `wet`.

## 이유
- ADR-1031 5절·결정 682a4a40은 성질을 공통 효과로 얹기로 했지만 엔진이 시트를 안 읽었다(Luna N12 실측 11/30). 흠뻑 ↔ 짠 뒤, 마름 ↔ 젖음을 가르는 그림이 색과 웅덩이뿐이었다.
- 성질 효과는 그림이라 그림 메타에 두면 자리 기준(그린 칸 상자)이 하나다. 모습 고르기는 이미 있는 `when` 줄을 쓴다(`carry`와 같은 이유).

## 당시 상황과 제약
- `src/core/puzzle/`를 안 건드려 코어 PR이 아니다. 시트·메타는 Luna(#1059), 엔진은 Theo 몫(ADR-1031 4/4).

## 검토했지만 택하지 않은 안
- 화면 JSON 핫스팟 `variants[].fx`: 코어 타입 변경(리뷰 2명)이고, 그림 없는 임시 상자에도 얹어야 해서 자리 기준이 둘이 된다.
- 라벨 이름(`ぬれた…`)으로 효과를 추측: 글 수정이 그림을 바꾼다.