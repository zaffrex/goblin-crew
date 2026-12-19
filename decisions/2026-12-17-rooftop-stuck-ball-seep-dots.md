---
schema: 1
id: 8435c144-ed58-4b15-9ec9-926ff601a854
title: 옥상 막힌 공은 솔기·반짝·1px 기울임에 더해, 관 끝 테와 공 이음매 바로 밖에 물 3점(외곽선에 붙음, 떨어지는 방울 0)을 칠한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-17
owner: "@zaffrex"
topic: rooftop-pipe-rattle
scope: [art/scenes/rooftop_scarf.water.mjs, art/scenes/rooftop_scarf.water-anims.mjs, content/screens/rooftop_scarf.json, docs/design/screens/rooftop_scarf-water-preview.mjs]
supersedes: 87c8b948-57e8-4889-8aa7-1c4554c3b3c3
related: [3b6235be-34d9-4211-9e5d-b22a265f2fa3, 9b7e43c7-0a55-4ca6-9cd2-b08628daca8f, 229a963f-ffe2-4ae2-baa4-1665ad165500]
revisit_when: Mia 묶음 2에서 R2 "왜 됐나" 줄에 떨림·막힘·물 낱말이 여전히 안 나오거나, 공이 얼굴·병아리 등 생물로 읽히거나, 물 점이 「しずく」·「ポタポタ」(떨어지는 물)로 읽히거나, 진마씨·Mia가 R2를 뻔하다(M4)고 할 때(그때는 PM 덧붙임대로 X5부터 뺄 후보)
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1584
  - issue: zaffrex/goblin-crew#1673
  - pr: zaffrex/goblin-crew#1738
---
## 결정
결정 87c8b948의 내용은 그대로 두고, 그 기록의 "택하지 않은 안" 줄(Luna (ㄱ) 물 자국)만 뒤집는다.
- 관 떨림: `pipe.pop_fill`(R2)·`pipe.pop_spill`(T7) 앞에 막힌 관 `PIPE_RATTLE_DX = [2, -2, 2, -2]`, 50ms × 4 = 200ms. 화면 JSON 두 규칙의 `fx rattle@pipe` 줄은 뺀 채로. `basin.fill`은 빈 대야 200ms를 앞에 붙여 800ms. (87c8b948 그대로)
- 공: ink 솔기(S자 3px) + white 반짝 1점, 막힌 공만 아래 두 줄 1px 오른쪽. (87c8b948 그대로)
- **새로 (#1584 8-1절 X5)**: 막힌 관(`pipeStuck`, 떨림 칸도 같은 그림)에 물 3점 `PIPE_SEEP`을 칠한다. 오른쪽 구석(테 외곽선 밑·공 외곽선 옆, x 238) aqua 위 + teal 아래 2점, 왼쪽 이음매 바깥(x 229, y 206) teal 1점. 세 점 다 관·공 외곽선(ink)에 붙고, 떨어지는 방울은 0이다. 외곽선 안(공 yel 옆)에는 두지 않는다.
- 미리보기 검사(`rooftop_scarf-water-preview.mjs`)가 2~3점, 떨어진 점 0, y ≤ 관 끝 + 1, 뒤 배경 명도 차 ≥ 30을 막는다. 새 칸 0, 시간 +0, R1 장부 그대로(75).

## 이유
- PM 묶음 1 판정 덧붙임(#1584, 12/17 07시대)이 X5 = (ㄱ)를 **넣음**으로 정했다: 두 회차 다 공을 마개로 못 읽었고 1-2는 「水の出どころが分からない」였다. (ㄱ)는 "뒤에 물이 있다"까지만 말하고 "울려서 뺀다"는 안 말한다.
- #1738(87c8b948)은 덧붙임과 같은 시각에 올라가 X5를 놓쳤고, 그 기록에 "(ㄱ)는 PM이 안 골랐다"로 잘못 적혔다.
- 처음엔 외곽선 자리에 aqua를 찍었는데 공 yel(Y208)과 25 차라 녹았다. 외곽선 밖 바닥 lint(Y178) 위로 옮기면 teal 92·aqua 55 차로 1배에서 점이 보인다. 왼쪽 x 229는 S4 튀는 물방울 자리와 같아 "배어 나던 물이 쏴"로 이어진다.

## 검토했지만 택하지 않은 안
- 관 끝 테(dusk) 안쪽 줄에 물 점: 테 왼쪽 위 lav 빛과 붙어 테의 반짝으로 읽힐 수 있다.
- 공 아래로 떨어지는 방울: 1-1 「しずく」 읽기를 키운다(PM 판정 "떨어지는 방울은 0").