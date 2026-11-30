---
schema: 1
id: 8125ed4a-8ec3-435a-975d-605db4fb477b
title: 빨래방 N11 얼굴 덮은 수건의 '덮은 채 멈춤'은 700ms로 하고, 수건 쿵 연출 합(fall+face+slide)은 H5 1.5초 안을 vitest로 막는다
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-v2-art
scope: [art/scenes/laundromat.mjs, art/scenes/laundromat.towel.mjs, content/screens/laundromat.json, docs/design/screens/laundromat-v2-face-preview.mjs, tests/art/laundromat-timing.test.ts]
supersedes: 04a66fb3-9458-4373-9e86-bafb92043dc8
related: [6182ce95-8bd8-4be7-b960-0f64e9a2021d, d86e6c85-476d-414c-a555-b682ce570ede]
revisit_when: "Mia #1093이나 진마씨 플레이에서 얼굴 덮은 수건이 '길다·답답하다'거나 여전히 '못 봤다'는 보고가 나오거나, 이 박자에 연출을 더해 합이 1.5초에 닿을 때, 또는 수건이 얼굴에서 더미로 순간이동처럼 보인다는 보고가 나올 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1067
  - pr: zaffrex/goblin-crew#1095
---
## 결정
- 결정 04a66fb3의 구조(`towel.fall` 화면 좌표 → `towel.face` 머리 위 anchor → `towel.slide` 화면 좌표 → 대사, N11 손그림 1칸, 화면 JSON `slide` 한 줄, 미리보기 검사)는 그대로 둔다.
- 바꾸는 것은 시간 하나다: `towel.face` ms를 60·520·120 → **60·700·120**으로 한다. 수건 연출 합은 1.25 → **1.43초**(ADR-0761 H5 1.5초 안).
- `tests/art/laundromat-timing.test.ts`에 `towel.fall + towel.face + towel.slide ≤ 1500ms` 검사를 둔다(그림 쪽 시간 상한은 vitest에 둔다는 결정 6182ce95).
- 정답 길(자판기에서 와서 x 132에 섬)에서 ズッシー는 **왼쪽**을 본다. 이 판에서 수건은 가슴 앞을 지나 등 쪽(오른쪽) 바닥 더미로 간다. 실제 빌드 프레임(`frames.ts --only aha-3-drop-from-coin`)에서 순간이동으로 안 보여서 더미 자리는 그대로 둔다. 미리보기에 왼쪽 봄 APNG(`laundromat-v2-face-anim-left-3x.png`)를 더한다.

## 이유
- 이 박자는 정답 길 웃긴 박자 자리다(설계 7절 3번). 진마씨 3화면 답이 "웃긴 곳 없음"이었고, 웃음은 "덮인 채 가만히 서 있음"이 한 박자로 읽혀야 생긴다. 520ms는 칸 흐름(fall 270ms) 바로 뒤라 눈이 수건 착지를 확인하는 동안 끝나 버린다.
- Mia #1093 블라인드 뒤에 바꾸면 그 회차 결과와 비교가 흐려진다(PM #1095 리뷰). 그래서 Mia 전에 정한다.

## 당시 상황과 제약
- H5 여유가 70ms만 남는다. 이 박자에 연출(소리 칸, 반응)을 더하려면 다른 칸을 줄여야 한다. 검사가 그걸 막는다.
- #1095 PR 본문은 "두 사례 모두 오른쪽을 봐요"라고 적었지만 틀렸다. 엔진과 실제 빌드 프레임 둘 다 왼쪽이다(PM 리뷰).

## 검토했지만 택하지 않은 안
- 520ms 그대로 두고 Mia가 못 보면 늘리기: 블라인드 비교가 흐려진다.
- 900ms 이상: H5 1.5초를 넘는다.
- 왼쪽 봄에서 더미를 왼쪽(얼굴 쪽)으로 옮기기: 더미 자리는 화면 데이터(핫스팟 상자)라 방향마다 둘 수 없고, 실제 프레임에서 등 쪽으로 흘러내리는 것이 자연스럽게 읽혔다.