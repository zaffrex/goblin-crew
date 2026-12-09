---
schema: 1
id: 031ecf57-6e9f-4840-926e-de36e679c2c1
title: 화면 데이터에서 `with` 줄 바로 앞에 `@자리` 줄을 두지 않고, 이것은 검사(show-with)가 아니라 리뷰로 지킨다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-09
owner: "@zaffrex"
topic: show-line-with
scope: [content/screens/**, src/core/puzzle/validate.ts]
related: [fec93685-470e-4def-b3d6-cef66534aabe]
revisit_when: "`with` 줄 앞에 `@자리` 줄이 꼭 필요한 화면이 나오거나, 리뷰에서 이 배치를 놓쳐 박자가 당겨진 일이 한 번이라도 생기면 검사 추가를 다시 본다."
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1458
  - issue: zaffrex/goblin-crew#1456
  - pr: zaffrex/goblin-crew#1437
---
## 결정
- 화면 JSON `show`에서 `"with": true` 줄 **바로 앞에 `@자리` 대상 줄을 두지 않는다.**
- 이 규칙은 `validate.ts` `show-with` 검사로 막지 않는다. 화면 데이터 PR 리뷰에서 PM이 본다(첫 적용 #1437 JSON PR).
- 정식 동작은 ADR-0065 5절 "같이 시작 `with: true`"(#1456 개정)이 우선이다.

## 이유
- `@자리` 줄은 그 자리가 비면 `step`이 버린다. 버려진 줄 앞이 `say`·`walk`면 #1458 이후 `with` 줄은 묶이지 않고 제 차례에 돌지만, 앞이 `anim`·`fx`면 `with` 줄이 **그 전 줄**과 같은 틱에 떠서 박자가 당겨진다(PR #1458 Theo 우려).
- 자리가 비는지는 상태마다 달라서 정적 검사로 막으면 늘 차는 자리에도 거짓 경보가 난다.

## 당시 상황과 제약
- `with`를 쓰는 데이터는 아직 없다. 첫 사용이 #1437 ★ 순서(`common.stomp` → `bag.pop` → … → `duck.flap` `with`)이고, 여기에는 `@자리` 줄 뒤 `with`가 없다.

## 검토했지만 택하지 않은 안
- ② 검사 추가(`with` 줄 앞 `@자리` 금지를 `show-with` 오류로): #1455 리뷰에서 PM이 ADR 문장을 좁히는 쪽으로 빼 둔 안. 쓰는 곳이 0인데 검사 코드·테스트가 늘어난다.
- 규칙 없이 두기: 데이터 작가가 박자 당김을 모르고 쓸 수 있다.