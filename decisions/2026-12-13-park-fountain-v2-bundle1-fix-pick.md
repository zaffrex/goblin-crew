---
schema: 1
id: 220f91c6-c496-4b2f-84af-df6e33e82886
title: 화면 2 v2 묶음 1 불통과 뒤 고칠 안은 K1 A(+bag standX.stretch)·K2 ①②·K3 T8 둘째 줄·K4 세 줄을 한 빌드에 넣는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-13
owner: "@zaffrex"
topic: park-fountain-v2-bundle-fix
scope: [content/screens/park_fountain.json, content/text/ja.json, art/scenes/park_fountain*.mjs, docs/design/screens/park_fountain-v2.md]
related: [125ab986-e0f2-4849-b535-8295e503e820, 87d2c405-e33e-4598-8139-8549e051bfa7, 22cc539f-b731-4024-b447-e1729f99d807, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: 데이터 PR 사진에서 A의 "물었다"가 안 읽히거나(→ B), 더미가 T8 뒤·바닥 걷기 뒤 반 넘게 가리거나(→ K2 ③), 묶음 2가 불통과일 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#802
  - issue: zaffrex/goblin-crew#1521
  - pr: zaffrex/goblin-crew#1552
  - url: https://github.com/zaffrex/goblin-crew/blob/main/docs/decisions/2026-12-13-park-fountain-v2-bundle1-fix-pick.md
---
## 결정
화면 2 `park_fountain` v2 묶음 1 불통과 뒤 고칠 안으로 K1 A(+ `bag` 변형 `standX.stretch`, 바닥 필수)·K2 ①색 ②자리·K3 T8 둘째 줄만·K4 세 줄을 한 빌드에 넣고 K2 ③은 사진 조건부로 둔다. 정식 기록은 `docs/decisions/2026-12-13-park-fountain-v2-bundle1-fix-pick.md`다.

## 이유
See `docs/decisions/2026-12-13-park-fountain-v2-bundle1-fix-pick.md`.