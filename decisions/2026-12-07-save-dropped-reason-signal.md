---
schema: 1
id: cbb86177-250a-424b-86f5-83ca77b4f4df
title: 버린 세이브 사유는 SaveStore 인터페이스를 안 바꾸고 LocalSaveStore.dropped와 startFromSave().dropped로 알린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-07
owner: "@zaffrex"
topic: save-store
scope: [src/core/save/store.ts, src/core/progress.ts]
related: [51f225c7-1a80-4660-b08d-c22450fa0eff, 13d50386-25d1-4423-b252-9b9c6e32f2d0]
revisit_when: 원격 SaveStore 구현체를 붙일 때, 또는 사유별로 다른 글을 띄우자는 요구가 생길 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1395
  - pr: zaffrex/goblin-crew#1397
---
## 결정
- `LocalSaveStore.dropped: 'corrupt' | 'version' | null`이 가장 최근 `load()`가 버린 사유를 든다. 다음 `load()` 때 null로 초기화한다. 빈 세이브(키 없음)는 버린 게 아니다.
- `startFromSave(...)`는 `dropped: 'stale' | null`을 더 돌려준다. 읽은 세이브의 checkpoint 화면이 배포 순서에 없어 버렸을 때 `'stale'`.
- UI는 `store.dropped ?? start.dropped` 한 값만 보면 된다(Theo 안, #1395).
- `SaveStore` 인터페이스(`load`/`save`/`clear`)와 세이브 v1 형식은 바꾸지 않는다.

## 이유
- ADR-0006이 인터페이스를 `load`/`save`/`clear`로 고정해 원격 구현체로 바꿔도 호출부가 안 바뀌게 했다. 사유를 반환 타입에 넣으면 그 계약이 깨진다.
- 사유는 로컬 저장소에서만 의미 있는 부가 정보라 구현체 속성으로 둔다.

## 검토했지만 택하지 않은 안
- `load()`가 `{ data, dropped }`를 반환: 인터페이스 변경, 호출부·테스트 전부 수정.
- 사유를 세이브 안 백업 키에 적고 UI가 읽기: 저장소 형식이 늘고 단순 신호에 과함.