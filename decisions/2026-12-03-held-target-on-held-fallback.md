---
schema: 1
id: 771d45fe-c393-4e2e-8932-75834935b8ad
title: 쭉이가 든 물건에 남이 자기 능력을 쓰면 규칙 없이 폴백 ② on_held로 반응하고, 그 키가 있는 사람은 배지 탭이 전환 대신 그 행동이다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: jjuk-hands-input
scope: [src/core/puzzle/step.ts, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, src/core/interact.ts, src/core/scene.ts, content/characters.json]
supersedes: aedaf395-529e-4733-a10d-193abc1ac60a
related: [4c31dffc-1310-476b-b2d0-2144895c753c, 0b1c0b8a-7743-4189-997b-28e0ad1ca8ac, 042fb914-74fd-4b79-8f2d-40dc15f5ddcc]
revisit_when: 묶음 3에서 ズッシー로 배지·ノビー 몸을 눌러 밟으려는 시도가 또 2번 넘게 나오거나, プピ에게도 on_held 줄이 필요해질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 코어 `step.ts`: 쭉이 아닌 캐릭터가 쭉이가 든 물건(`target === hands`)에 자기 능력을 쓰면 유효한 행동이다(`isHeldAbility`). 걷지 않고, hold 자리도 안 놓고, 규칙·폴백 ①을 안 보고 폴백 ② `characters.fallbacks.<char>.on_held`(`HELD_TARGET_FALLBACK`)로만 반응한다. 키가 없으면 그 능력 키. 상태·게이지 변화 0. 다른 동사는 그대로 `invalid`.
- `validate.ts`: `on_held`는 쭉이 말고만(쭉이면 `schema`).
- 입력 `interact.ts` `resolveTap` 1-1: 쭉이가 든 동안 배지 자리(`HELD_BADGE_ZONE`)를 누르면 쭉이는 내려놓기(그대로), `TapContext.heldReact`에 있는 사람은 든 물건에 자기 능력(라벨 `{target}をドスン`), 그 밖의 사람은 쭉이로 전환(결정 aedaf395 그대로). `heldReact`는 `scene.ts` `tapContext`가 `on_held` 키 있는 캐릭터로 채운다.
- 데이터: `mukjik.on_held` = `char.mukjik.held_stomp`.
- BFS `clickActions`는 이미 이 행동을 내서 바뀌는 줄 0, 제자리 간선이라 닿는 상태 변화 0.
- 팀 기록 `docs/decisions/2026-12-04-held-target-on-held-fallback.md`가 우선이다.

## 이유
Mia 빨래방 v3 묶음 2-1 다시 #21: ズッシー로 ノビー가 든 세모 옷걸이(배지)를 밟으려 했는데 말없이 ノビー로 전환됐다. 코어가 든 물건 대상은 내려놓기 모양만 받아 데이터로 한 줄을 낼 수 없었다. 진마씨 선택지 A의 "든 채 밟으려 하면 '내려놔야 밟지'까지만 말하기"를 엔진이 받게 한다.

## 검토했지만 택하지 않은 안
- 장면이 말풍선만 띄우기(코어 밖): 힌트 ②·반응 셈·BFS 밖이 된다.
- 쭉이 몸 탭도 같은 행동: 든 동안 몸 눌러도 전환이 안 되는 예외가 생긴다. 묶음 3에서 또 나오면 그때.
- 키 없으면 invalid: 유효성이 characters 데이터에 기대면 characters 없이 도는 BFS와 어긋난다. 그래서 코어는 늘 받고, 입력이 키 있는 사람만 낸다.