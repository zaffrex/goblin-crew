---
schema: 1
id: 04a66fb3-9458-4373-9e86-bafb92043dc8
title: 빨래방 N11 얼굴 덮은 수건은 머리 위 anchor 칸(towel.face)으로 그리고, 바닥까지 미끄러지는 건 화면 좌표 anim(towel.slide)으로 나눈다
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-v2-art
scope: [art/scenes/laundromat.mjs, art/scenes/laundromat.towel.mjs, content/screens/laundromat.json, docs/design/screens/laundromat-v2-face-preview.mjs]
related: [87e298d6-7538-490b-8995-97abf8c9b2a1, 1184dab2-feed-43b8-bd14-22427baed537]
revisit_when: "Mia #1093이나 진마씨 플레이에서 수건이 얼굴에서 더미로 '순간이동'처럼 보인다는 보고가 나오거나, ズッシー가 수건 상자 가운데(x 132) 말고 다른 자리에서 쿵하게 되면(더미 자리와 거리가 21px 넘게 벌어짐)"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1067
  - issue: zaffrex/goblin-crew#1031
---
## 결정
- `laundromat` `towel_drop` show: `towel.fall`(N7 뒤집음 3칸, 머리 위에서 멈춤, 270ms) → `towel.face`(N11, 머리 위 `anchor: mukjik head`, 60·520·120ms) → `towel.slide`(N7 뒤집음 3칸, 가슴 앞 → 바닥 더미, 280ms) → 대사. 합 1.25초(전 0.51초).
- N11은 손그림 1칸(채움 35×25, 서 있기 칸 (4,4)부터)이다. 머리 모양대로 눌리고 앞(얼굴)·뒤로 두 끝이 늘어진다. 눈·코·입은 덮고, 두 자락 사이로 볼·턱 수염이 보인다. 두 끝에 단 띠·술. 늘 마른 색.
- `towel.face` 세 칸은 같은 칸을 dy −6 / 0 / +2로 옮긴 것이다.
- 화면 JSON에 `{ "anim": ["towel", "slide"] }` 한 줄을 더했다.
- 검사: `docs/design/screens/laundromat-v2-face-preview.mjs`(눈·코·입 가림 0px, 턱 ≥20px, 두 끝 단 띠·술, 흘러내림→slide→더미 가운데 이동 21px 안을 발 y 244·252 × 두 방향).

## 이유
- 그림 형식 16절은 한 anim 안에 머리 기준 칸과 화면 좌표 칸을 못 섞는다. 얼굴에 정확히 맞춰야 하는 덮기는 발 y(244~252)가 달라도 맞는 `anchor`가 필요하고, 더미(156,232)까지 가는 미끄러짐은 화면 좌표여야 끝이 더미와 이어진다.
- 웃음 자리는 '덮은 채 가만히 서 있는' 520ms다. 대사 「…踏んだら、顔にタオル。」는 미끄러진 뒤 뜬다.

## 검토했지만 택하지 않은 안
- 덮기부터 더미까지 전부 `anchor`: 끝 칸이 머리 기준이라 더미와 어긋나고, 왼쪽을 보면 뒤집혀 반대쪽으로 흘러내린다.
- 전부 화면 좌표(발 132,244 가정): 발 y가 252면 수건이 얼굴 8px 위에 뜬다.
- 시안: 둘레를 고르게 둥글린 반구는 헬멧, 아랫단을 곧게 자른 반구는 버섯·해파리로 읽혀서 버렸다.