---
schema: 1
id: 7eb793aa-7a4c-46c8-a3d4-da947a617c30
title: 옥상 스카프 T7 뒤 바닥 웅덩이는 19×4 밝은 물(tealM 몸 + aqua 줄 + white 반짝)에 공 아래 두 줄을 잠그고, 그 상태 관 클릭 상자를 웅덩이까지 늘린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-18
owner: "@zaffrex"
topic: rooftop-scarf-water
scope: [art/scenes/rooftop_scarf.water.mjs, art/scenes/rooftop_scarf.water-anims.mjs, content/screens/rooftop_scarf.json, tests/content/rooftop-floor-puddle-box.test.ts]
related: [680c27fe-a481-4a2a-a754-4529bf681f23, 9b7e43c7-0a55-4ca6-9cd2-b08628daca8f, cb3d5e86-6a61-4fa4-8e4a-c7ba070d90ab, 68f9936f-5dbc-4a73-ad20-684674b59411]
revisit_when: Ⓑ 묶음(묶음 3)에서 T7 뒤 바닥 것을 다시 병아리·달걀로 적거나, 바닥으로 수건을 가져가 막히면(F8-c 글 맞추기 후보)
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- **F8-a 그림**: T7(대야가 탱크 위일 때 관을 울림) 뒤 바닥 웅덩이를 15×3 → **19×4**(x 225~243, y 218~221)로 키운다. 몸은 tealM, 테는 teal·tealD, 가운데 aqua 줄 두 쌍, white 반짝 2점. 공은 위 3줄만 물 위(y 216~218), 아래 두 줄은 물속이고 물속 그늘은 공 밑 4px teal 한 줄이다. 물 닿는 줄 양옆은 white 잔물결, 공 외곽선은 물 위로 안 그린다(웅덩이 자리로 가름). 대야에 뜬 공(9b7e43c7)과 같은 그림 말이다.
- 결정 680c27fe의 뼈대(관 멈춘 모습 줄이 그림, 떨어진 대야 몸 안이라 다 덮임, 똑똑 반복 칸)는 그대로다. 숫자(15×3, x 227~241, y 215~221)만 위로 바뀐다. 미리보기 검사 2(대야 밖 0px)는 그대로 통과해야 한다.
- **F8-b 상자**: `pipe` 변형 맨 앞에 `{ when: { pipe.open: true, basin.down: false }, box: [222,184,24,38], name: "pipe_open" }`을 둔다(아래 끝 222). 대야가 떨어지면 다음 줄(`pipe.open`만)로 원래 상자 `[222,184,24,24]`라 바닥 대야 상자와 안 겹친다. `name`을 빼면 라벨이 `つまったパイプ`로 돌아가므로 꼭 같이 적는다(Kai).
- `tests/content/rooftop-floor-puddle-box.test.ts`가 웅덩이·공 픽셀이 관 상자 안인지, 그 상태 라벨이 `pipe_open`인지, 대야가 떨어지면 상자가 돌아가 안 겹치는지 막는다.
- **F8-c 글**(「床がびしょびしょです」 맞추기)은 이번에 안 바꾼다(PM).

## 이유
- 묶음 2(#1673) 두 회차가 T7 뒤 바닥 것을 「노란 물방울」「병아리」로 적었다. 옛 웅덩이는 공이 가운데를 덮어 보이는 물이 양옆 어두운 teal 20px뿐이라, 노란 몸 + 솔기 눈 + 어두운 발 모양이었다.
- 그 공은 외곽선(ADR-0007 3-1 "눌러 볼 수 있다")이 있는데 어느 상자에도 안 들어가, 2-2가 세 번 눌러 세 번 다 침묵(걷기만)이었다. 늘린 상자로 세 클릭은 `towel_pipe_drip`·`basin_shake_pipe_fill`·`pipe_squeak_open`으로 간다.
- 밝은 웅덩이는 "여기서 적신다"로 끌 수 있어서, 그 끌림을 `towel_pipe_drip`이 받아 대야 쪽으로 돌려보내게 a·b를 같이만 넣는다(PM 조건 1).

## 검토했지만 택하지 않은 안
- aqua로 가운데를 꽉 채운 웅덩이: 1배에서 흰자 위 노른자, 곧 달걀부침으로 읽혀서 몸을 tealM으로 내리고 aqua는 줄로만 뒀다.
- 잠긴 공 두 줄을 다 teal: 어두운 6×2 덩이가 다시 "발"로 읽혀서 공 밑 4px 한 줄만 그늘로 뒀다.
- b만(상자만): 침묵은 없어지지만 병아리 읽기는 남는다. a만: 물로 읽혀도 테두리가 누르라고 해 놓고 대답이 없다.