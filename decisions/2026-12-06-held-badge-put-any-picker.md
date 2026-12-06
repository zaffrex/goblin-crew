---
schema: 1
id: 48b13c56-cf35-46cc-a9b3-c1943c63e4bf
title: 든 물건 배지 자리를 누르면 쭉이·heldReact 아닌 사람도 쭉이 내려놓기이고, act는 ui.active를 행동한 사람으로 바꾼다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: jjuk-hands-input
scope: [src/core/interact.ts, src/core/puzzle/step.ts, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, src/core/scene.ts, content/characters.json]
supersedes: 771d45fe-c393-4e2e-8932-75834935b8ad
related: [aedaf395-529e-4733-a10d-193abc1ac60a, a0cedad7-ef73-4111-8609-2ae3a3f55616]
revisit_when: 빨래방 v3 Ⓑ 묶음에서 배지 내려놓기 뒤 "누가 놓았는지 몰랐다"류가 나오거나, ズッシー를 고른 채 배지로 놓으려는 시도가 2번 넘게 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1196
  - issue: zaffrex/goblin-crew#1243
---
## 결정
- `resolveTap` 1-1(`src/core/interact.ts`): 쭉이가 든 동안 배지 자리(`HELD_BADGE_ZONE` + 여유)를 누르면 쭉이는 내려놓기(free 자리만), `heldReact`에 있는 사람(지금 ズッシー)은 든 물건에 자기 능력(그대로), **그 밖의 사람(지금 プピ)은 쭉이가 free 자리면 쭉이 내려놓기**(`{item}をおろす`), free가 아니면 쭉이로 전환.
- `tap`: `act` 결과는 `ui.active`를 `action.char`로 둔다(터치 첫 탭 선택 포함). 다른 행동은 늘 고른 사람이 행동해서 바뀌는 것 0.
- 결정 771d45fe의 나머지는 그대로 이어받는다: 코어 `step.ts`에서 쭉이 아닌 캐릭터가 쭉이가 든 물건에 자기 능력을 쓰면 규칙 없이 폴백 ② `characters.fallbacks.<char>.on_held`로만 반응(상태·게이지 변화 0), `validate.ts`는 쭉이의 `on_held`를 `schema` 오류로, `scene.ts` `tapContext`가 `heldReact`를 `on_held` 키 있는 캐릭터로 채움, 데이터 `mukjik.on_held` = `char.mukjik.held_stomp`.
- 진마씨가 빨래방 v3 묶음 7 뒤 선택지에서 Ⓑ를 고를 때만 머지한다(묶음 동안 화면 머지 멈춤, a0cedad7).
- 팀 기록 `docs/decisions/2026-12-06-held-badge-put-any-picker.md`가 우선이다.

## 이유
Mia 묶음 7-3 #16: 100엔이 장대 끝에 붙은 채 プピ를 고르고 배지를 눌렀는데 ノビー 전환만 돼서 놓기까지 8클릭이 들었다(#1196 판정 줄 "5클릭 초과 → 다시 봄"). 결정 aedaf395가 이 안을 뺀 이유(고른 사람과 다른 사람이 움직임, 터치 선택 라벨 어긋남)는 `tap`이 행동과 함께 쭉이로 전환해서 푼다.

## 검토했지만 택하지 않은 안
- (다) 배지 두 번 연달아면 내려놓기: 첫 탭이 여전히 말 없는 전환이라 7-3 #16 같은 클릭이 그대로 남는다.
- 글(`おろす` 안내)만: 쭉이 대사라 プピ를 고른 채 배지를 누르는 경우는 못 줄인다.