---
schema: 1
id: 82501dad-ad0c-45a2-bc9c-bf10f36bb666
title: 빨래방 v3 벽에 기댄 열쇠의 반짝임은 까치 peek 바로 앞 gap.lean_glint 한 줄(object hanger_used)로 하고, 쓰러짐은 gap.lean_fall이다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [docs/design/screens/laundromat-v3-story.md, art/scenes/laundromat*.mjs, content/screens/laundromat.json]
supersedes: 86b14ba0-a112-41fb-be10-d40598b83be0
related: [ea3021a6-795c-44de-84cf-04c27d01ae72, 584e8abb-7501-4de4-b714-ffd0ea9ed554, 0d74c83f-dc3c-4979-bfa9-bd0ba63ff173]
revisit_when: Mia "왜" 관문에서 R4' 원인(반짝여서 채 갔다)이 △·×로 나오거나, 「釣れた!」 동안 열쇠가 갈고리 끝에 있다는 게 안 보인다는 기록이 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1191
  - issue: zaffrex/goblin-crew#1181
---
## 결정
결정 86b14ba0의 내용(반짝임은 착지 정지 별이 아니라 `peek` 바로 앞 한 줄, 별은 `sparkStar` 합성 0칸, R4_keep에는 안 넣음)은 그대로다. 이름과 한 틱 칸만 고친다.
- 장식 물건 `hanger_used`의 anim 키는 `gap.<이름>` + `object: "hanger_used"`다: `gap.lean`(챔질·기댐, hold) / `gap.lean_glint`(반짝임) / `gap.lean_fall`(쓰러짐).
- `gap.lean_glint`: [기댄 칸 + 작은 별 100ms, 기댄 칸 + 큰 별 200ms, 기댄 칸 **16ms**], `hold: true`, 합 316ms = 19틱.
- R4_steal 순서: `gap` 끌어오기 → `gap.lean`(hold) → 「釣れた!」 → `gap.lean_glint`(hold) → 까치 `peek` → `snatch`(hold, 마지막 칸 16ms) → `gap.lean_fall` → 까치 바구니로 날기.

## 당시 상황과 제약
- Theo PR #1191 리뷰 3: `ids: []` 장식 물건은 anim 키 앞자리가 될 수 없다(결정 0d74c83f). 문서의 `hanger_used.glint`를 키로 옮기면 `gap.glint`가 되는데, 진입 반짝 `gap.glint`가 `art/scenes/laundromat.mjs`에 이미 있다.
- Theo PR #1191 리뷰 2: `animTicks`가 합을 올림해서 17ms 한 칸은 2틱이다.

## 이유
이름이 겹치면 진입 반짝과 R4' 반짝 중 하나가 덮여 R4' 원인 낱말 "반짝이"가 화면에서 빠진다. 칸 0·엔진 0. 리스크는 86b14ba0과 같다: 「釣れた!」 동안엔 별이 없어 열쇠가 갈고리 끝에 있다는 건 열쇠 그림(명도 차 154)만으로 보여야 한다.