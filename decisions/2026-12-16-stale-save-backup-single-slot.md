---
schema: 1
id: f396d305-b974-4002-b8ec-4c4684b749e1
title: stale로 버리는 세이브는 backup 키 한 칸에 원문으로 옮기고, 가장 최근에 버린 것이 손상·상위 버전 백업을 덮는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-16
owner: "@zaffrex"
topic: save-store
scope: [src/core/save/store.ts, src/main.ts]
related: [13d50386-25d1-4423-b252-9b9c6e32f2d0, cbb86177-250a-424b-86f5-83ca77b4f4df]
revisit_when: 백업을 되살리는 UI가 생기거나, 롤백으로 backup 키가 덮여 진행을 잃은 사례가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1704
  - pr: zaffrex/goblin-crew#1706
---
## 결정
- `startFromSave`가 'stale'로 버리기로 한 세이브는 `LocalSaveStore.backupStale()`이 마지막 `load()`가 읽은 **원문**을 `goblincrew.save.backup`에 옮긴다. `src/main.ts`가 부팅 때 한 번 부른다.
- 백업은 **한 칸**이고 가장 최근에 버린 것이 이긴다. 손상·상위 버전 백업과 겹치면 stale이 덮고, 반대도 같다.
- 13d50386의 "새로 쓴다"와 `SaveStore` 인터페이스, 세이브 v1 형식은 그대로다. 합산 용량은 원본 ≤50KB + 백업 ≤50KB.

## 이유
- 롤백으로 깬 판 기록이 사라지는 경우(#1704)에는 직전 세이브 하나면 충분하다.
- 칸을 늘리면 키, 비우기 규칙, UI가 함께 늘어난다.
- 원문을 옮기면 재직렬화로 모르는 필드를 잃지 않는다.

## 검토했지만 택하지 않은 안
- 백업 여러 칸 / 종류별 칸: 복잡도 대비 이득이 작다.
- 기존 백업이 있으면 stale은 건너뜀: 가장 최근 진행을 잃는다.