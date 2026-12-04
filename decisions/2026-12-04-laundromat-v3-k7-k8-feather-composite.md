---
schema: 1
id: 3ffe0448-2edc-4123-9e37-3b5b0f563d6e
title: "빨래방 v3 K7·K8 그림: 깃털은 옷걸이 세모 꼭짓점 바로 밑에 매달고, ギャッ 멈춤 keep 폭은 4, 집은 뒤 바닥 옷걸이는 hanger.picked로 깃털을 뺀다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [art/scenes/laundromat.mjs, art/scenes/laundromat.hanger.mjs, content/screens/laundromat.json, docs/design/screens/laundromat-v3-story.md]
supersedes: d59ca7d5-186e-45a3-8133-7c5ce7d207c9
related: [58832d3a-ff5e-4ddd-b942-f9586b9fbc64, fda406f4-5ccb-4b79-a5be-9b2f707dc593, a2ad6f01-f1cc-4f22-80c3-7cfe8a95eb30, f72b0302-b1bc-43cc-a7cb-360434d4eb1b, 2a6853af-8d8f-43d6-80c9-e4601fc48ba4]
revisit_when: 묶음 4에서 "R6 예상함"과 "까치가 화남·지키는 중"을 합쳐 2회 이상이면 K7-1을 R2 전까지만 ギャッ으로 줄인다. Mia가 K1 길에서 "ノビー가 미리 피했다"류를 적으면 hold를 다시 본다. 그림만을 위한 퍼즐 플래그가 한 화면에 둘 이상 필요해지면 엔진 "놓인 물건 칸" 키로 옮긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - pr: zaffrex/goblin-crew#1310
  - pr: zaffrex/goblin-crew#1311
---
## 결정
결정 d59ca7d5(K7·K8 확정: ギャッ 멈춤, 깃털 옷걸이 칸 합성, 같이 떨어짐, 집은 뒤 ⓑ, 흔들림 자국 뺌, `HANGER_DROP` `hold: true`)는 **그대로 이어받는다.** 그림으로 칠하면서 바뀐 것 셋:
1. **깃털 자리**: "목 꼬임(229, 64~66) 바로 밑, 깃대 끝 (230,63)"이 아니라 **세모 꼭짓점 바로 밑**(깃대 229 × 68~71, 깃 226~230 × 72~78). O8 `HEAD_FEATHER` 5×10을 위아래로 뒤집고 깃대를 3 → 4줄로 늘려, 철사 심과 같은 판에 찍어 외곽선을 한 번에 두른다. 자리만 몸과 같이 돌리고 깃털은 늘 아래로 처진다. 바닥 세모·납작도 옷걸이에 대한 같은 상대 자리(납작은 대각선 뒤집어 누임). 자는 까치가 문 칸(`magpieDozeHanger`)은 기본값 `feather: false`라 그림 변화 0.
2. **`keep` 폭**: `[[246, 134, 4, 7]]`. 폭 5는 칸 상자(19폭) 밖으로 1px 나가 빌드가 막는다.
3. **집은 뒤**: `hanger_pick`이 화면 JSON 플래그 `hanger.picked`를 켜고, 집었다 내려놓은 바닥 세모·납작은 깃털 없는 칸을 그린다(그림 모습 줄 2줄). 이 플래그는 어떤 규칙 조건도 안 읽는다.

## 이유
- 1: 목 꼬임 밑은 1배에서 꼭짓점에 붙은 "철사 매듭 혹"으로 읽혔다. 꼭짓점 밑 빈 곳이면 깃털 실루엣이 떨어져 보인다.
- 3: 깃털이 있으면 내려놓은 옷걸이 가운데 픽셀이 약 57px 늘어, 동료가 섰을 때 보이는 비율이 96/197로 `placed-visible` 50% 규칙(a2ad6f01·f72b0302)에 걸린다(252건). 플래그는 엔진 0으로 가장 싸다. BFS 150 → 190 상태, 정답·최단 10클릭 그대로. 단서 일(R1·R2 정지 사진)은 집기 전에 끝난다.

## 검토했지만 택하지 않은 안
- 엔진 "놓인 물건 칸" 키: 코드·형식 개정이 든다. 그림 전용 플래그가 또 필요해지면 그쪽으로.
- 바닥 깃털 4×4: 먼지 한 점으로 읽혀 같은 물건 이음이 약하다.

팀 기록: `docs/decisions/2026-12-05-laundromat-v3-k7-k8-feather-composite.md`(확정 기록 `docs/decisions/2026-12-05-laundromat-v3-k7-k8-composite-feather.md`의 그림 PR 보충).
