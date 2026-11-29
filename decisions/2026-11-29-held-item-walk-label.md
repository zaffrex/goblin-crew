---
schema: 1
id: c7e4b9b9-fc14-42f3-b641-1a0672d43c95
title: 쭉이가 든 물건은 바닥 걷기 라벨 `{item}を持ってあるく`(ui.verb.walk_held)로 보여 주고, 글이 없으면 `あるく`로 돌아간다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: held-item-feedback
scope: [src/core/interact.ts, content/text/ja.json, tests/content/ja-text-rules.test.ts]
related: [73250029-c752-4d16-b5b6-edb224d29073, 042fb914-74fd-4b79-8f2d-40dc15f5ddcc]
revisit_when: Mia 1-2나 진마씨 플레이에서도 집기를 놓치면, 또는 휴대폰 회차를 다시 열면(터치에는 호버가 없어 이 라벨이 안 보임)
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1099
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- `interact.ts` `floorIntent`: 쭉이가 물건을 들고 있으면 바닥 걷기 라벨(엔진 걷기와 서는 자리에서 내려오는 `move floor`)에 `item`·`held`를 붙인다. `release`는 그대로다.
- `labelText`: `walk` + `held`이면 `ui.verb.walk_held`(`{item}を持ってあるく`)를 쓴다. 글 키가 없으면(t가 ID를 돌려주면) 그냥 `あるく`다.
- 라벨 폭 테스트(`ja-text-rules`)가 `pick` 대상마다 든 채로 걷기 라벨도 잰다.

## 이유
Mia #1093 묶음 1-1 #9: 쭉이가 동전을 집었는데 `coin_pick`에 대사가 없고 장대 끝 동전은 5×3이다. 게다가 연출이 끝나면 같은 커서 자리로 호버 라벨을 다시 재는데(`main.ts`), 그 자리가 바닥이 되어 `あるく`가 떴다. 그래서 "걷기만 했다"로 읽혔고, 그 뒤 동전을 든 줄 모르고 플레이했다. 라벨을 고치면 바로 그 순간 같은 자리에 든 물건 이름이 뜬다. 그림은 0칸, 화면 데이터는 0줄이다.

## 검토했지만 택하지 않은 안
- 집기 규칙에 대사 붙이기(Kai 데이터): 집기가 정답 길에 3번 있어서 대사가 길어지고, 화면마다 넣어야 한다.
- HUD 쭉이 얼굴 칸 옆에 든 물건 배지: 그림 칸과 UI 자리가 새로 들고, ADR-1031 "새 버튼 0, 든 물건은 장대 끝 표시"와 부딪힐 수 있다.
- 집기 직후 라벨 자리에 0.6초 알림(`noteWalkTap` 방식): 터치에도 통하지만 한 번 지나가면 끝이다. 휴대폰 회차 때 보탠다.