---
schema: 1
id: d85f170a-751a-46e1-b7e2-e39ecc9b59cb
title: 시작 연출(onEnter) 맨 앞에 이어진 hold 물건 anim은 판을 만들 때부터 첫 칸(ms 0)을 붙든다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: scene-object-anim-hold
scope: [src/core/scene.ts]
revisit_when: 퍼즐 상태와 다른 시작 모습이 캐릭터 자세나 fx 뒤 물건에도 필요해지거나, 다시 하기·재진입 때 시작 연출을 건너뛰게 바꿀 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - pr: zaffrex/goblin-crew#1209
---
## 결정
- `scene.ts` `preHoldIntro`: `createScene`이 `onEnter` 맨 앞에 이어진 물건 anim 중 `hold`인 것을 `heldArt`에 `still: true`로 넣는다. `heldArtView`는 `still`이면 ms 0(첫 칸)을 준다.
- 캐릭터 anim·fx·say·`hold` 없는 물건 anim을 만나면 멈춘다. 같은 물건이 또 나오면 앞의 것을 둔다.
- 대기열은 그대로다. 차례가 오면 `begin`이 그 칸을 지우고 anim이 처음부터 재생, 끝나면 기존 hold 규칙. 건너뛰면 `settle`이 비운다.
- 팀 기록: `docs/decisions/2026-11-16-scene-art-format-v1.md` 13절 개정 17.

## 이유
빨래방 v3 첫 장면은 셔터 열림·장대 끝 열쇠로 시작해 셔터가 내려온다. 퍼즐 상태는 처음부터 셔터 닫힘이라, 밝아짐·시작 카드 동안 장면 시간이 안 흘러 닫힌 셔터가 보이다가 연출 첫 틱에 열린 셔터로 튄다. 두 번째 hold anim도 앞 anim이 도는 동안 옛 모습이다.

## 검토했지만 택하지 않은 안
- 셔터가 닫힌 채 시작(엔진 0): 셔터가 내려오는 장면이 빠진다.
- 미리 붙든 칸의 시간을 흐르게 함: 여러 칸 anim이 차례 전에 재생돼 버리고, 차례가 오면 첫 칸으로 튄다.