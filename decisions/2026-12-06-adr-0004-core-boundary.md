---
schema: 1
id: 1f6a4f7b-2d18-4af1-aca7-ba34c4fbcb11
title: "ADR-0004 결정 2: src/core는 engine·ui·main·브라우저를 import하지 않고(public/ui/ 시트 포함), 시간은 step 틱, 상태는 JSON 왕복 가능하게 둔다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0004-core-boundary
scope: [src/core/**, eslint.config.js, tsconfig.core.json]
related: [8501c1d2-d107-43ec-a147-39f715b1923e, ec3915b4-7d2c-411c-8a71-a07426e62cf4]
revisit_when: ADR-0004 결정 2가 개정되거나 core 경계(eslint 패턴, tsconfig.core.json)가 바뀌면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - issue: zaffrex/goblin-crew#1357
  - pr: zaffrex/goblin-crew#14
  - pr: zaffrex/goblin-crew#1135
---
## 결정
**정식 = `docs/adr/0004-client-render-stack.md` 결정 2.** 아래는 그 결정과 **지금 eslint·tsconfig 동작(#1135에서 확인)**을 합친 것이다. 규칙의 뜻이 다르면 ADR이 이긴다.

- `src/core/**`(테스트 포함)는 `engine`·`ui`·`main`을 import하지 않는다. eslint 패턴 `**/ui/**`는 **`public/ui/`(예: `public/ui/prop-fx.json`)도 잡는다.** `public/scenes/`·`content/` JSON import는 된다.
- `window`·`document`·Canvas는 `tsconfig.core.json`(`lib: ES2022`, `types: []`)이 typecheck에서 막는다. 그래서 `node:fs`·`import.meta.glob`도 core에서 못 쓴다(결정 8501c1d2).
- UI 시트(`public/ui/**`)를 읽어야 하는 테스트는 `tests/art/`에 둔다. 시트 없는 순수 함수 테스트는 core에 남기고, 옮긴 자리를 주석으로 적는다.
- 시간은 고정 틱(60Hz). core는 `step()` 호출 횟수로만 시간을 안다(벽시계·`Date.now()` 안 씀. 도구로 안 막혀서 리뷰로 본다).
- core 상태는 JSON 왕복 가능: `Map`·`Set`·클래스 인스턴스·함수·`undefined`·순환 참조 금지, `JSON.parse(JSON.stringify(state))` 왕복 테스트로 확인한다. 세이브는 화면 진입 `checkpoint`만 저장하고 틱 카운터는 저장하지 않는다.

## 이유
- #89 놓침 K1(#1135): `src/core/propFx.test.ts`가 `public/ui/prop-fx.json`을 import해서 CI lint가 빨강이었다. 규칙은 ADR-0004 본문과 eslint 주석에만 있어서 도구(`check_paths`·훅)에 안 떴다. `public/ui/`가 `**/ui/**`에 걸리는 건 ADR에도 안 적혀 있어 고치는 사람이 모르기 쉽다.
- #1290 표에서 0004를 "옮길 것 적음(보류)"으로 뒀으나, 재생 테스트(#1357) 정답 K1이 이 결정이라 기록이 있어야 잴 수 있다(진마씨 12/6 결정, #1359).

## 검토했지만 택하지 않은 안
- 결정 1~9 전체 옮기기: 렌더러·호스팅·성능 예산은 고치는 파일이 다르고 놓친 일도 없다. 기록 하나에 규칙 10줄 이하(#1290 PM 우려).
- `public/ui/`를 eslint 패턴에서 빼기: core 테스트가 UI 시트에 묶이는 걸 막는 지금 동작이 맞다(#1135 리뷰에서 Luna·Theo 동의).

## 당시 상황과 제약
#89 숫자가 안 섞이게 **12/7 00:00 KST 뒤**에 #1296·#1300과 같은 묶음으로 머지한다. 머지 뒤 이 기록 id를 `scripts/metrics/replay-cases.json` K1 정답으로 고정한다(Beaket 패치 전).