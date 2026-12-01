---
schema: 1
id: 86b14ba0-a112-41fb-be10-d40598b83be0
title: 빨래방 v3 벽에 기댄 열쇠의 반짝임은 착지 정지 별이 아니라 까치 peek 바로 앞 hanger_used.glint 한 줄로 한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [docs/design/screens/laundromat-v3-story.md, art/scenes/laundromat*.mjs, content/screens/laundromat.json]
related: [ea3021a6-795c-44de-84cf-04c27d01ae72, 584e8abb-7501-4de4-b714-ffd0ea9ed554]
revisit_when: Mia "왜" 관문에서 R4' 원인(반짝여서 채 갔다)이 △·×로 나오거나, 「釣れた!」 동안 열쇠가 갈고리 끝에 있다는 게 안 보인다는 기록이 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1190
  - issue: zaffrex/goblin-crew#1181
---
## 결정
`hanger_used.lean`은 별 없는 기댄 칸으로 끝낸다(`hold`). R4_steal에서 「釣れた!」 뒤, 까치 `peek` 바로 앞에 `hanger_used.glint` 한 줄을 둔다: [기댄 칸 + 작은 별 100ms, 기댄 칸 + 큰 별 200ms, 기댄 칸 17ms], `hold: true`. 별은 기존 `sparkStar`(`gap.glint`와 같은 별)를 열쇠 고리 자리에 합성한 것이라 0칸이다. R4_keep에는 넣지 않는다.

## 당시 상황과 제약
- 이야기 글 7-2 조건 2(PR #1190)는 "착지 뒤 hold 칸 둘에 sparkStar"였는데, `hold`는 마지막 칸 하나만 붙든다(Theo PR #1190 재리뷰, `sceneArt.ts`). 그대로면 작은 별은 착지 직후 한 번 지나가고 큰 별이 「釣れた!」 내내 멈춰 남는다.
- Theo가 두 안(정지 별로 충분 / `peek` 앞 glint 한 줄)을 내고 판단을 Luna에게 넘겼다.

## 검토했지만 택하지 않은 안
- 정지 큰 별 그대로: 움직이지 않는 별은 반짝임이 아니라 벽에 붙은 스티커로 읽히고, 까치가 고개를 돌리는 순간과 시간이 떨어져 원인 → 결과가 이어지지 않는다.

## 이유
반짝 → 까치 고개 돌림이 끊김 없이 붙어서 R4' 원인 낱말 "반짝이"가 결과 바로 앞에 보인다(그림 줄 G3). 새 칸 0, 엔진 0. 리스크: 「釣れた!」 동안에는 별이 없어서 열쇠가 갈고리 끝에 있다는 건 열쇠 그림(plum 앞 명도 차 154)만으로 보여야 한다.