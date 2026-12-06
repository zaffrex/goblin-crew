---
schema: 1
id: b67bcbbb-f9ca-456d-9f34-6e61a327e051
title: ADR-0065 퍼즐 상태와 step 계약(처리 순서 1~7, 닫힌 조건·효과, 게이지 조건 금지, show·이벤트만으로 연출)을 코어·엔진·화면 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0065-puzzle-data-model
scope: [src/core/puzzle/step.ts, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, src/core/scene.ts, src/main.ts, content/screens/**, content/characters.json, docs/design/screens/**]
related: [1f6a4f7b-2d18-4af1-aca7-ba34c4fbcb11, 69cfa33c-745e-4771-a0d5-349b123b0d3b, 042fb914-74fd-4b79-8f2d-40dc15f5ddcc, 0d995a4a-8660-4e30-8782-167ccc114f3a]
revisit_when: ADR-0065 4·5절이 개정되거나, 조건·효과 종류를 더하거나(코어 PR + ADR 개정), 효과를 가진 이벤트 트리거(onFlag 등)·화면 중간 세이브가 필요할 때. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - pr: zaffrex/goblin-crew#87
  - pr: zaffrex/goblin-crew#245
  - pr: zaffrex/goblin-crew#434
---
## 결정
**정식 = `docs/adr/0065-puzzle-data-model.md` 4·5절(2026-11-17 #206 `{ "do": "here" }`·11-19 #380 핫스팟 화자·11-22 #688 개정 포함). 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다. 손(`hands`)·`present` 등 뒤에 더한 상태·조건은 각 결정 기록에 있다.

- **`PuzzleState`(`screen`·`at`·`flags`·`items`·`gauge`)가 퍼즐 상태의 전부다.** 조작 중인 캐릭터, 걷기 좌표, 힌트 ② 카운터, 대사 진행은 UI 상태라 **여기에 넣지 않는다**(캐릭터 전환은 행동이 아니다).
- **코어는 난수·시각·틱을 쓰지 않는다**(ADR-0018 S1). 같은 상태 + 같은 행동 = 같은 결과. `step`은 새 객체를 돌려주고 **입력 state는 바꾸지 않는다.** 세이브는 화면 진입 `checkpoint`만.
- **입력 1번 = `step` 1번 = 1행동.** 동사는 `move`·`look`·`hand`·능력 3개·`item`. 남의 능력이나 없는 아이템은 `invalid`, 상태 그대로.
- **처리 순서**: (1) `hold` 자리에서 `look` 아닌 행동이면 `when.at`에 그 자리가 든 맞는 규칙만 그 자리에서. 없으면 손을 놓고 끝(`release`, 자리만 바뀜, **시킨 행동은 하지 않는다**). `look`은 자리를 바꾸지 않고 손도 놓지 않는다. (2) `goTo`: `(T, move)` 규칙이 맞으면 적용, 없으면 기본 이동이고 **폴백 ①로 가지 않는다**. 다른 동사는 `approach`로 먼저 걷고(`look`·`stay`·이미 도착이면 걷지 않는다), 그 이동에 규칙이 걸렸거나 막혔으면 거기서 끝. (3) 같은 `(target, verb)` 규칙 중 파일 순서 첫 일치 하나, `when.at`은 이동 뒤 자리. (4) 폴백 ① `fallbacks[target][verb]`. (5) 폴백 ② `characters.json` 공통 반응. (6) 게이지 0이면 `faint`, `at = start.at`, `gauge = 5`, 플래그·아이템 그대로. (7) `exitFlag`가 이번에 true면 `clear`.
- **폴백은 상태를 바꾸지 않는다**(`gauge`만 예외).
- **조건 `when`은 `who`·`at`·`flags`·`has`/`lacks`·`item`·`occupied`뿐(AND).** **게이지는 조건에 쓸 수 없다**("게이지가 1이면 다른 반응" 규칙 금지).
- **효과 `do` 적용 순서**: `set` → `give`/`take` → `move`(`{who, to}` 또는 `{from, to}`, 선택 `via`) → `gauge`. 정원을 넘기는 `move`는 콘텐츠 오류.
- **`show`는 상태를 바꾸지 않는다.** 엔진은 `step`이 낸 **이벤트로만** 반응하고, **상태를 들여다보고 연출을 추측하지 않는다.** 화자/대상에 `self`·`@<자리>`(효과 전 그 자리 사람)·그 화면 핫스팟 ID(`say`, #380). 서는 자리 맨 이름은 화자가 아니다. `say` 배열의 몇 번째 횟수는 UI 상태라 **세이브·BFS에 들어가지 않는다.**
- **`{ "do": "here" }`**(#206): `rules[].show`에서만, 한 번만, `do`가 있는 규칙에만. `onEnter`·폴백 ①·②·`releaseShow`·`takenShow`에 있으면 콘텐츠 오류. 바뀌는 건 이벤트 순서뿐이고 `faint`·`clear`는 늘 맨 뒤.
- **힌트 ② 카운터**는 UI가 센다. `hotspotFallback`만 세고 `characterFallback`은 **세지 않는다.**
- **`onEnter`는 연출만, 상태를 바꾸지 않는다**(효과 있는 트리거는 **두지 않는다**).

## 이유
- 진마씨 12/4 제안 1, #1290 방법 A. 게임·자동 플레이·BFS가 `step` 하나를 공유해야 "CI는 풀린다는데 게임에서는 안 풀린다"가 안 생긴다(PM, #65).
- 엔진이 상태로 연출을 추측하면 #206처럼 숨은 규칙이 생긴다(PM이 #206에서 거부).

## 당시 상황과 제약
코어 경계(DOM 금지·JSON 왕복)는 ADR-0004 결정 2(기록 1f6a4f7b), 게이지 G1~G3은 기록 69cfa33c에 있다. 쭉이 손은 기록 042fb914가 이 계약 위에 더했다.