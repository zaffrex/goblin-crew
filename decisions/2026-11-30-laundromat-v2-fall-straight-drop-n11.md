---
schema: 1
id: a8b6768c-811e-4615-a1e3-9c29153871ed
title: 빨래방 v2 ① 수건은 덕트에서 바닥 더미로 한 갈래(N7 뒤집음 5자리, 330ms)로 떨어지고, N11 얼굴·머리 덮기는 시트에서 지운다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: laundromat-v2-towel-art
scope: [art/scenes/laundromat.mjs, art/scenes/laundromat.towel.mjs, tests/art/laundromat-timing.test.ts]
supersedes: 8125ed4a-8ec3-435a-975d-605db4fb477b
related: [3ddae7d2-c9f0-4560-9b41-bc7c12852ce7, 87e298d6-7538-490b-8995-97abf8c9b2a1, 3a41f633-62b4-4ba8-a13a-a4439d312248]
revisit_when: プピッ이 대상 앞까지 걸어가게 바뀌거나, 묶음 3에서 ① 박자가 밋밋하다는 보고가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1136
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 빨래방 v2 ①(까치 깨우기)에서 수건은 `towel.fall` 한 anim으로 덕트 위(119,47)에서 바닥 더미(156,232)까지 떨어진다. N7을 뒤집어(오른쪽 아래로 감, 결정 87e298d6) 5자리에 두고, ms는 80·60·60·60·90 = 330ms, `layer: front`다.
- N11(얼굴 덮은 수건) `towel.face`, `towel.slide`, 덕트 위 늘어짐 `towel.loosen`과 `magpie.gone` 덕트 줄은 시트에서 지운다. N11 칸 코드와 미리보기(`laundromat-v2-face-preview.mjs`)도 지운다.
- `tests/art/laundromat-timing.test.ts`의 H5 검사는 ① `towel.fall`(face·slide가 다시 생기면 그것도 더함) ≤ 1500ms로 바꾼다.
- 흠뻑 수건(`towel.soaked`)은 결정 3a41f633대로 `soakedPile`을 `towel.wet` 줄 앞에 두고 `prop: 'wet'`을 단다. `towel.burst_out` 마지막 칸도 같은 그림이다.

## 이유
- 설계 16-6은 N11을 プピ 머리로 옮겨 쓰자고 했지만, プピッ은 대상까지 걸어가지 않고 제자리에서 울린다(정답 길 처음 상태에서 プピ x 320, 엔진 틱 기록으로 확인). 떨어짐·미끄러짐은 화면 좌표 길이라 プピ가 어디 서 있든 머리에 닿게 그릴 수 없다. 설계가 이 박자를 "뺄 수 있음"으로 둔 자리다.
- 까치가 간 뒤에는 덕트 위에 수건이 남는 상태가 없어서, 늘어짐 칸은 닿지 않는 그림이다.

## 검토했지만 택하지 않은 안
- プピ 자리별 떨어짐 두 갈래(x 86·132): プピ가 걸어가지 않으니 두 자리 모두 실제 자리가 아니다.
- 머리 위 anchor로 떨어짐까지 그리기: 덕트 시작점이 화면 좌표라서 머리 기준 길로는 출발 자리가 プピ 자리에 따라 달라진다.