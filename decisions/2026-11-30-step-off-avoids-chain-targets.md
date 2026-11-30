---
schema: 1
id: 490c1064-25d8-47e2-9a36-448c6a4a07f7
title: 비켜 서기·자리 비켜 주기의 낮은 퍼즐 대상에 물건 사슬 대상(chain·pick 규칙 대상)을 넣는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: floor-walk-positioning
scope: [src/core/scene.ts, docs/design/ui-interaction.md]
supersedes: cafff8b5-39b6-4500-a6eb-dd2068bff753
related: [609befad-d76c-446a-9d23-9e5a540cfedb]
revisit_when: 묶음 3에서 "캐릭터가 혼자 걸어감"이 어색하다는 보고가 나오거나, 사슬 대상이 늘 높은 대상 바로 밑에 놓여 비킬 곳이 없는 화면이 생기면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
  - pr: zaffrex/goblin-crew#1134
---
## 결정
- `scene.ts` `chainTargets(screen)`: `rules` 중 `chain`이 있거나 `do.pick === true`인 규칙의 `target` 집합(화면 객체별 캐시).
- `lowPuzzleTargets`(낮은 퍼즐 대상)는 `hintAbility` 있는 핫스팟·자리 **또는** `chainTargets`에 있는 것이다. 높은 대상 뒤 비켜 서기(`stepOffPoint`)와 자리 비켜 주기(`makeRoom`)가 같이 피한다. 낮은 대상 뒤 비켜 서기는 원래 모든 낮은 핫스팟을 피해서 그대로다.
- 지금 켜지는 화면은 빨래방뿐이고(`gap`·`coin`), 튜토리얼·공원은 `chain`·`pick` 규칙이 0이라 그대로다.
- 결정 cafff8b5의 "높은 대상: 낮은 퍼즐 대상(`hintAbility`)만 피함"을 바꾼다. 퍼즐 상태·BFS·세이브·`approachPoint`는 그대로다.
- 팀 기록은 `docs/decisions/2026-11-30-step-off-avoids-chain-targets.md`가 우선이다.

## 이유
빨래방 v2 `gap`(든 물건 대상, 클리어 대상)·`coin`(집는 물건)은 정답이 능력이 아니라 `hintAbility`가 없다. ズッシー × 까치(높은 대상) 뒤 설 곳 x 86이 `gap` 상자 약 50%를 덮은 채 남았다. 무작위 1500상태에서 쭉이로 `gap`을 누를 때 상자 일부가 전환으로 먹힌 상태 24.2% → 1.8%, 가운데 전환 3.0% → 0.0%.

## 검토했지만 택하지 않은 안
- `gap`에 `hintAbility`를 단다: 힌트 ②가 켜진다.
- 높은 대상도 모든 낮은 핫스팟을 피한다: 분수 테두리처럼 높은 대상 밑에 늘 있는 장난감 때문에 공원에서 비킬 곳이 없다(#862 때 버린 이유).