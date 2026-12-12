---
schema: 1
id: fec93685-470e-4def-b3d6-cef66534aabe
title: "show 물건 줄 `with: true`는 앞 줄과 같은 틱에 시작하고, current 뒤 묶음은 가장 긴 줄까지 다음 줄을 막으며 겹쳐 뜬 줄 뒤 묶음은 안 막는다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-09
owner: "@zaffrex"
topic: scene-cue-overlays
scope: [src/core/scene.ts, src/core/puzzle/types.ts, src/core/puzzle/step.ts, src/core/puzzle/validate.ts, content/screens/*.json, docs/adr/0065-puzzle-data-model.md]
related: [5b68be9e-cfa7-4789-9fab-2b1c13a451b1, e40ab869-d0e5-45d3-a50b-c51ac962c468, c1e980a8-784b-48f1-85fb-b89af9028f22]
revisit_when: "줄마다 늦추는 값(delay)이 필요한 화면이 나오거나, 캐릭터 연출 뒤 묶음 때문에 ADR-0761 H5 길이 검사가 자주 걸릴 때. ADR-0065 개정 PR #1455가 리뷰에서 바뀌면 이 기록도 맞춘다."
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1455
  - issue: zaffrex/goblin-crew#1454
  - pr: zaffrex/goblin-crew#1437
  - issue: zaffrex/goblin-crew#1440
  - issue: zaffrex/goblin-crew#1456
---
## 결정
**정식 = `docs/adr/0065-puzzle-data-model.md` 5절 "같이 시작 `with: true`"(2026-12-09 개정, PR #1455). 이 기록과 다르면 ADR이 이긴다.**
- `show`의 `anim`·`fx` 줄에 `"with": true`를 달면 바로 앞 줄과 같은 틱에 시작한다. 이어진 `with` 줄들이 한 묶음이다. `step`은 이벤트에 `with: true`만 넘기고 상태·BFS·세이브는 그대로다.
- 앞 줄이 `current`면 묶음 줄(`blocks`)은 가장 긴 줄이 끝날 때까지 다음 대기열 줄을 막는다. 앞 줄이 칸 신호·같은 물건 이어 붙이기로 겹쳐 뜬 줄이면 묶음도 같이 겹쳐 뜨고 막지 않는다(`scene.ts` `startWith`).
- `with` 줄은 칸 신호를 쓰지 않는다. k번째 신호가 꺼낸 줄 뒤 `with` 줄은 같이 따라오고, 다음 신호는 묶음 다음 줄을 꺼낸다(#1456).
- 앞 `@자리` 줄이 빈 자리라 `step`에서 버려져 `with` 줄 바로 앞이 `say`·`walk`가 되면 묶지 않고 제 차례에 돈다. 묶는 건 방금 시작한 줄이 `anim`·`fx`일 때뿐이다(#1456).
- `validate.ts` `show-with`: 값은 `true`만, 물건 대상만(캐릭터·`self`·`@자리` 금지), 앞 줄이 `anim`·`fx`일 때만(첫 줄·`say`·`do: here` 뒤 금지), 한 묶음에 같은 물건 두 번 금지. 앞 줄이 캐릭터 연출인 것은 허용.

## 이유
공원 분수 v2(#1437) ★ "봉지 터지자 주변이 다 같이 들썩"은 물건 셋이 한 박자에 움직여야 한다. 차례로 두면 덧붙임 148틱으로 ADR-0761 H5(90틱)를 넘고, `with` 묶음이면 66틱, 칸 신호 줄에 붙이면 23틱이다(#1440·#1437 실측). 겹칠지는 박자라 퍼즐 문서를 쓰는 사람이 데이터에서 정하는 게 맞다(효과 위치 표시 #206과 같은 이유). 안 쓴 데이터는 이벤트가 바이트까지 같다.

## 당시 상황과 제약
회고 #4(12/11) A/B'/C 결론 전이지만 `pan_text` `with`는 세 안 모두에 들어가서(PM #1437 정리 근거 3) `startle`과 떼어 먼저 코어 PR로 올렸다.

## 검토했지만 택하지 않은 안
- 줄 묶음 `{ "together": [...] }`: 한 단계 중첩이 생겨 `do: here`·`@자리` 풀기·검사가 중첩을 따라가야 한다.
- 칸 신호 하나로 줄 여럿 띄우기: 시트는 fx 이름을 모른다는 원칙이 깨지고, 칸 신호 없는 `current` 줄(★의 탁 뒤)에는 못 쓴다.
- 줄마다 늦추는 값 `delay`: 지금 쓸 곳이 없다.