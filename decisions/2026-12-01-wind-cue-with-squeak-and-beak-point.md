---
schema: 1
id: c1e980a8-784b-48f1-85fb-b89af9028f22
title: "바람(pin: source)은 squeak_text와 같은 칸 신호에 뜨고, 바람 칸 1 틱에 다음 물건 줄을 겹쳐 시작하며, 부리 점 beak 메타에 시작 칸 기준으로 그린다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: scene-cue-overlays
scope: [src/core/scene.ts, src/core/propFx.ts, src/core/sprite.ts, src/engine/propFx.ts, src/main.ts, art/build.mjs, art/sprites/ppik.mjs, public/sprites/ppik-base.json, content/screens/*.json, tests/content/source-fx-lines.test.ts]
related: [5b68be9e-cfa7-4789-9fab-2b1c13a451b1, 682a4a40-c2ff-4c3a-9498-39993b155926, 348c1393-bad0-4bd1-9913-3dc28a3e291e, 614886db-75d6-47f5-b09e-0daadd8f41a6]
revisit_when: "바람 말고 다른 pin: source 효과가 생기거나, 캐릭터 연출 하나에 두 신호·두 fx를 다른 칸에 띄워야 할 때(이름 붙은 신호로 넓힐 때)"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1157
  - pr: zaffrex/goblin-crew#1156
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 장면 코어(`scene.ts`)는 `SceneData.propFx`(prop-fx 메타)로 `pin: source` 효과(바람 `wind`)를 안다. 메타가 없으면 바람은 보통 fx(30틱, 차례대로)다.
- 캐릭터 연출의 칸 신호가 fx를 띄울 때, 그 바로 뒤가 바람이면 **같은 신호에 같이** 띄운다(`プピッ` + 바람이 꽉 쥔 칸 200ms에 함께).
- 바람은 시트 길이(360ms = 22틱)만큼 돈다. **바람 칸 1(퍼짐, +100ms = 6틱)** 이 시작될 때 대기열 맨 앞이 물건 anim 또는 물건 대상 fx면 겹쳐 시작한다(⑥ `washer.lint_blow`, 수건 `hop`·`rattle`). 캐릭터 연출·캐릭터 대상 fx·말풍선은 기다린다. 칸 번호 1은 코드 상수 `SOURCE_CUE_FRAME`이다.
- 그림: 캐릭터 시트 자세 정의에 `beak: true`면 칸마다 부리 점 `beak: [x, y]`(부리 외곽선 바로 오른쪽 픽셀 경계)를 메타에 적는다. 엔진은 바람이 **시작된 틱의 칸** 부리 점에 바람 칸 `anchor`를 맞추고, 왼쪽이면 `w − anchor x`로 뒤집는다. 점이 없으면 안 그린다(임시 별도 없음).
- 자리 검사: show에서 바람은 대상 `ppik` + 바로 앞 줄 `{ fx: [squeak_text, ppik] }`일 때만(`tests/content/source-fx-lines.test.ts`).
- 팀 기록은 `docs/decisions/2026-11-15-sprite-asset-pipeline.md` 5-2절 개정 2026-12-01이다.

## 이유
- 신호 하나 = fx 하나 그대로면 바람이 꽉 쥔 칸이 아니라 닭 연출이 끝난 1000ms 뒤, 닭을 놓은 자세에서 나온다(#1156 Theo 리뷰).
- Luna 그림 조건(#1156): 보풀은 바람 퍼짐 칸이 뜨는 틱에 같이 날아야 원인과 결과가 시간에서 안 떨어진다. 그래서 "바람 끝"이 아니라 "칸 1 시작".
- 바람·날림이 닭 연출 1000ms 안에 겹쳐 ⑥ 길이에 0초를 더한다(실측 ⑥ 약 7.8초).
- 부리 점을 칸마다 두되 시작 칸 기준으로 그리는 이유: 바람 끝 1틱(550ms)이 쥐기 칸 2로 넘어가 부리가 몇 px 움직여도 바람이 튀지 않게.

## 검토했지만 택하지 않은 안
- 칸 1 번호를 prop-fx 메타 `cue`로 두기: Luna 시트 형식(그림 결정 682a4a40)을 바꿔야 해서, 효과가 바람 하나뿐인 지금은 코드 상수로 둔다. 두 번째 부는 효과가 생기면 메타로 옮긴다.
- 새 show 타입(`wind`)을 만들기: 기존 `fx: [effect, target]`로 충분하고 `src/core/puzzle/`(코어 PR)를 안 건드린다.
- 바람 다음 줄을 바람이 끝나는 틱에 시작: Luna 조건과 어긋나 버림(#1156 정정 코멘트).