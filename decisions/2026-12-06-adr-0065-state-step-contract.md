---
schema: 1
id: e40ab869-d0e5-45d3-a50b-c51ac962c468
title: ADR-0065 퍼즐 상태와 step 계약(처리 순서 1~7, when·do 종류, show·이벤트)을 코어·엔진·화면 데이터 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0065-puzzle-data-model
scope: [src/core/puzzle/step.ts, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, src/core/scene.ts, src/engine/**, content/screens/**, content/characters.json, docs/design/screens/**]
related: [042fb914-74fd-4b79-8f2d-40dc15f5ddcc, 69cfa33c-745e-4771-a0d5-349b123b0d3b, 1f6a4f7b-2d18-4af1-aca7-ba34c4fbcb11, 3652cc6f-8376-42f6-bd64-2f68c20f4d7d, e2a52a6c-8e82-4c74-876b-41282094eaeb]
revisit_when: ADR-0065 4·5절이 개정되거나 새 ADR이 이 절을 대체하면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#87
  - pr: zaffrex/goblin-crew#245
  - pr: zaffrex/goblin-crew#434
  - pr: zaffrex/goblin-crew#698
---
## 결정
**정식 = `docs/adr/0065-puzzle-data-model.md` 4·5절(개정 포함). 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다. ADR-1031이 `PuzzleState.hands`·효과 `pick`/`put`·조건 `holds`·`chain` 태그를 더했다(결정 042fb914·e2a52a6c).

- **상태(4절)**: `PuzzleState` = `screen`·`at`·`flags`(선언 순서)·`items`(정렬)·`gauge`(0..5)가 퍼즐 상태의 전부. 조작 중인 캐릭터·걷기 좌표·힌트 ② 카운터·대사 진행은 UI 상태라 **넣지 않는다**(캐릭터 전환은 행동이 아니다). 코어는 **난수·시각·틱을 쓰지 않는다**(같은 상태 + 같은 행동 = 같은 결과). 세이브는 화면 진입 `checkpoint`만.
- **계약(5절)**: `step(screen, state, action)`은 새 상태를 돌려주고 **입력 state를 바꾸지 않는다.** 입력 1번 = `step` 1번 = 1행동. 남의 능력·없는 아이템은 `invalid`, 상태 그대로.
- **처리 순서**: 1 유지 상태 — `hold` 자리 H에서 `look` 아닌 행동은 `when.at`에 H가 든 맞는 첫 규칙을 **걷지 않고** 그 자리에서 적용하고 6·7단계로, 없으면 손을 놓고 끝(`at = releaseTo`, 게이지 변화 없음, **시킨 행동은 하지 않는다**). `look`은 **자리·손을 바꾸지 않는다.** 2 이동 `goTo(T)` — `(T, move)` 맞는 규칙, 없으면 기본 이동이고 **폴백 ①로 가지 않는다**(`hold`면 `invalid`, 정원 차면 `blocked`). `move` 행동은 `goTo(대상)`으로 끝(적용된 규칙은 6·7단계를 거친다). 다른 동사는 `approach` 자리로 걷되(`look`·`stay`·이미 그 자리면 **걷지 않는다**. 내려놓기 `put`도 걷지 않는다, 결정 042fb914) `(A, move)` 규칙이 적용됐거나 막혔으면 거기서 끝(적용된 규칙은 6·7단계를 거친다). **기본 이동으로 A에 도착했을 때만 3단계로 간다**(**자동 걷기로 `move` 규칙을 건너뛸 수 없다**). 3 규칙 — `(target, verb)` 같은 규칙 중 파일 순서 첫 일치 하나, `when.at`은 이동 뒤 자리. 4 폴백 ① — **상태를 바꾸지 않는다**(`gauge`만 예외). 5 폴백 ② `characters.json` — 상태 그대로. 6 게이지 0 — `faint`, `at = start.at`, `gauge = 5`, 플래그·아이템 그대로. 7 `exitFlag`가 이번에 true → `clear`.
- **`when`(AND)**: `who`·`at`·`flags`·`has`/`lacks`·`item`·`occupied`(+ADR-1031 `holds`, 결정 3652cc6f `present`는 핫스팟 쪽). **게이지는 조건에 쓸 수 없다.** **`do` 순서**: `set` → `give`/`take` → `move`(`self`·캐릭터·`from` 자리, `via` 연출) → `gauge`. 정원을 넘기는 `move`는 콘텐츠 오류.
- **`show`·이벤트**: `show`는 **상태를 바꾸지 않는다.** `step`이 `walk`·`release`·`place`·`anim`·`say`·`fx`·`gauge`·`item`·`faint`·`clear` 이벤트로 바꿔 주고, 엔진은 이벤트로만 반응하며 **상태를 들여다보고 연출을 추측하지 않는다.** 화자·대상: 캐릭터 ID·`self`·`@자리`(효과 적용 전 그 자리 사람, 비면 건너뜀). `say` 화자는 핫스팟 ID도 되고(#380), `@` 없는 자리 이름은 **화자가 아니다.** `say` 배열 변형 횟수는 UI 상태라 **세이브·BFS에 넣지 않는다.**
- **`{ "do": "here" }`**(#206): `rules[].show`에서만, 한 번만, `do`가 있을 때만. **`onEnter`·폴백 ①②·`releaseShow`·`takenShow`에 두면 오류.** 바뀌는 건 이벤트 순서뿐, `faint`·`clear`는 늘 맨 뒤. 힌트 ②는 `hotspotFallback`만 세고 **`characterFallback`은 세지 않는다.** `onEnter`는 **상태를 바꾸지 않는다.**

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A. 코어·장면·화면 JSON을 고칠 때 `step` 계약(특히 폴백은 상태를 안 바꿈, 게이지 조건 금지)이 `check_paths`에 안 떴다.
- 엔진(`src/engine/**`)·`scene.ts`를 넣는다: "이벤트로만 반응" 규칙을 어길 수 있는 곳이 코어 밖이다.

## 당시 상황과 제약
ADR-0065 원문 금지 문장 중 4·5절 몫 19개를 모두 남겼다. 화면 1 13~15번 `do: here` 예시는 규칙이 아니라 옮기지 않았다.