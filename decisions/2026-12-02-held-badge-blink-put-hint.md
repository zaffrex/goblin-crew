---
schema: 1
id: 4c6e0105-1f9b-43ce-9d34-7695e458775c
title: "든 물건 배지 깜빡임은 폴백 ② item_held면 엔진이 켜고, 자기 규칙은 putHint: true를 단 것만 켠다(결과로 추측하지 않음)"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: item-chain-hands
scope: [src/engine/hud.ts, src/main.ts, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, docs/design/ui-interaction.md]
related: [4c31dffc-1310-476b-b2d0-2144895c753c, 042fb914-74fd-4b79-8f2d-40dc15f5ddcc]
revisit_when: v3 Mia 첫 회차에서 폴백 ②·T4 반응 뒤 배지/쭉이 얼굴 칸을 누르기까지 3클릭을 넘거나(→ 화살표 1칸, 5클릭 초과면 글에 おろす도 다시 봄), putHint를 빠뜨려 안 깜빡인 자리가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1196
  - pr: zaffrex/goblin-crew#1197
---
## 결정
- 든 물건 배지 깜빡임을 켜는 곳은 둘뿐이다.
  - 엔진: 폴백 ②에서 쭉이가 든 물건을 다른 대상에 쓴 경우(코어 `held` 조건과 같은 판정, `item_held` 키 유무와 무관).
  - 규칙: 맞은 규칙(`StepResult.ruleId`)에 `RuleDef.putHint: true`가 있을 때. `step`·BFS·세이브는 안 읽는다. 검사: 값 `true`만, `verb: "item"` + `when.item`(들 물건) 규칙에만, `pick`·`put`·든 물건 `take` 규칙과 `show`에 `say`가 없는 규칙에는 오류.
- 표시 없는 자기 규칙은 안 깜빡인다. v3 T6(100엔 든 채 × 자는 까치)은 안 단다. T4에는 단다.
- 모양(Luna): 배지만, 켜진 틱엔 테두리+안쪽 여백 2px hint(31), 상자 크기 그대로. 첫 말풍선 틱부터 hint 12 → 평소 12 → hint 12틱, 그 뒤 반응의 마지막 말풍선이 닫힐 때까지 hint. 쭉이 얼굴 칸은 안 깜빡인다.
- 팀 기록은 `docs/decisions/2026-12-02-held-item-put-hint-blink.md`가 우선이다.

## 이유
결과(손 그대로 + 플래그 변화 0)로 잡으면 T6처럼 "물건은 맞는데 때가 틀린" 규칙도 깜빡여서 "정답 물건을 내려놔라"라는 틀린 단서가 된다. 켜는 표시(opt-in)는 빠뜨려도 신호가 안 뜰 뿐이라 Mia 회차에서 잡힌다(Kai 지적).

## 검토했지만 택하지 않은 안
- 결과로 잡기(화면 JSON 0): T6이 걸린다.
- 결과로 잡고 끄는 표시(`blink: false`): 빠뜨리면 틀린 신호가 뜬다.