---
schema: 1
id: 680c27fe-a481-4a2a-a754-4529bf681f23
title: 옥상 스카프 R2는 대야 자기 anim basin.fill을 pipe.pop_fill에 with로 붙이고, T7 뒤 바닥 웅덩이·공은 관 멈춘 모습 줄과 똑똑 반복 칸으로 그린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: rooftop-scarf-water
scope: [art/scenes/rooftop_scarf.water-anims.mjs, art/scenes/rooftop_scarf.water.mjs, art/scenes/rooftop_scarf.objects.mjs, content/screens/rooftop_scarf.json, tests/art/rooftop-water-timing.test.ts]
related: [525029e6-ecc9-4988-a32f-76546663e1f1, 9b7e43c7-0a55-4ca6-9cd2-b08628daca8f, fec93685-470e-4def-b3d6-cef66534aabe, 7475f7ce-dc91-4088-9aac-256dca05cdf7]
revisit_when: 엔진 4-2절(보이는 플래그 바뀌는 시점)이 바뀌거나, 관 prop `wet`의 pin을 그린 칸 상자가 아닌 점으로 고를 수 있게 되면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- 스테이지 4 `rooftop_scarf` R2 `pipe_spill_fill` show에 `{ "anim": ["basin", "fill"], "with": true }`를 `pipe.pop_fill` 바로 뒤에 둔다. `basin.fill`은 빈 대야 → 공 퐁당(빈 입구 + 물방울) → 물 참 + 뜬 공 → 둥 뜬 칸, 150ms × 4 = `pipe.pop_fill`과 같은 600ms.
- T7(대야가 탱크 위일 때 관을 울림) 뒤 바닥 웅덩이 15×3 + 공은 `pipe` 멈춘 모습 줄 `{ pipe.open: true, basin.down: false }`가 그린다. 웅덩이·공은 떨어진 대야 몸 안(x 227~241, y 215~221)에 둬서 대야가 떨어지면 다 덮인다(미리보기 검사 2).
- 그 줄은 그린 칸 상자 아래가 웅덩이라 prop `wet`이 바닥 밑에 붙는다. 그래서 prop 대신 관 끝 → 웅덩이 똑똑을 반복 칸 [900, 80, 80]ms로 직접 그린다.
- `basin.drop_fill`은 첫 칸들에 웅덩이 + 공을 깔고 떨어진다. 관은 이 규칙에 자기 anim이 없어 쿵 끝에 웅덩이 줄을 끄는데, 그 틱이 `basin.drop_fill` 시작 틱과 같다.
- `tests/art/rooftop-water-timing.test.ts`가 두 길에서 매 틱 관·대야 보이는 플래그가 같이 바뀌는지 막는다.

## 이유
- 형식 4-2절: 자기 anim이 없는 물건은 첫 anim(プピ 쥐어짜기) 끝에 모습이 바뀐다. 실측으로 R2에서 대야가 t61에 물 찬 모습이 되고, 관 공은 rattle 30틱 뒤 t91에 빠졌다. 정답 길 R2 원인("떨림 → 공 빠짐 → 물")이 거꾸로 보였다. 테스트는 이 줄을 빼면 t61~t90을 잡는다.
- 웅덩이를 대야 모습 줄에 두면 T7에서 같은 이유로 공이 빠지기 30틱 전에 웅덩이가 먼저 보인다. 관 줄에 두면 T7은 관 자기 anim 시작에, `basin_drop_fill`은 대야 떨어짐 시작에 같이 바뀐다.

## 검토했지만 택하지 않은 안
- `pipe.pop_fill`을 `object: 'basin'`으로: 그러면 관이 쥐어짜기 끝에 열려 rattle 동안 공 없는 관이 떨린다.
- 웅덩이를 장식 물건으로 따로: 그 물건도 자기 anim이 없으면 같은 시점 문제가 생기고, 줄이 하나 더 는다.
- 관 T7 줄에 prop `wet` 그대로: 물방울이 웅덩이 밑 바닥에서 떨어진다.