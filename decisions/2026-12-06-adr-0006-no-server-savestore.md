---
schema: 1
id: 51f225c7-1a80-4660-b08d-c22450fa0eff
title: ADR-0006 서버 없음·localStorage 세이브·SaveStore 인터페이스·저장소 못 쓰면 메모리 대체를 세이브·부팅 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0006-save
scope: [src/core/save/**, src/main.ts, package.json, vite.config.ts]
related: [0d995a4a-8660-4e30-8782-167ccc114f3a, a0b16747-7c8c-486b-b766-59dbb7af5e3e, 13d50386-25d1-4423-b252-9b9c6e32f2d0, 1f6a4f7b-2d18-4af1-aca7-ba34c4fbcb11]
revisit_when: ADR-0006이 개정되거나(새 ADR), 플레이테스트에서 기기 간 이동·통계 요구가 반복되거나 리더보드가 기획될 때(ADR-0006 재검토 조건), 서버·원격 저장소를 붙이는 PR(비용 가능성이 있으면 L3). 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - issue: zaffrex/goblin-crew#6
---
## 결정
**정식 = `docs/adr/0006-no-server-for-mvp.md` "고려한 선택지" A'·"결정"·"결과" 절. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.

- **MVP는 서버 없이 간다(선택지 A).** 세이브는 브라우저 `localStorage`에 둔다. **IndexedDB는 채택하지 않는다**(50KB 미만이면 localStorage로 충분하고, 비동기 API·트랜잭션으로 복잡도만 늘며 축출 정책은 같다).
- 서버가 가치를 주는 기능(기기 간 동기화, 통계)은 MVP 성공 조건이 아니다. 서버리스(B)·자체 서버(C)는 비용 가능성이 있으면 L3로 올린다.
- **저장 접근은 `SaveStore`(`load`/`save`/`clear`) 뒤에 둔다.** 처음부터 async다(나중에 원격 구현으로 바꿔도 호출부가 안 바뀐다). `Storage`를 주입받아 Node에서 DOM 없이 테스트한다.
- 나중에 서버를 붙일 때 바뀌는 범위: `SaveStore` 원격 구현체, 익명 ID 발급 엔드포인트, 로컬↔원격 병합(`updatedAt` 최신 우선, 충돌 시 사용자 선택). 세이브 JSON 형식은 그대로 올릴 수 있어 데이터 마이그레이션은 필요 없다.
- **저장소를 못 쓰는 환경**: 쿠키 차단이면 `localStorage` 접근이 `SecurityError`, 용량 초과면 `setItem`이 `QuotaExceededError`를 던진다. `SaveStore`를 만들 때 쓰기를 한 번 시험(probe)하고, 실패하면 메모리 저장소로 대체하며 "이 브라우저에서는 진행 상황이 저장되지 않습니다" 안내를 띄운다. **예외로 부팅이 죽지 않아야 한다.**
- 멀티 탭: 나중에 쓴 쪽이 이긴다(last-write-wins). MVP에서 감수한다.
- 오리진 공유(Sam 지적): 프리뷰가 main과 같은 오리진이면 키 접두사에 빌드 ID를 붙이거나 다른 오리진을 쓴다. 확정은 ADR-0005 4절: main은 `goblincrew.save.v1` 그대로, 오리진을 공유하는 프리뷰·개발 빌드는 `VITE_SAVE_NS`로 접두사.
- 완화: 지원 브라우저에서 `navigator.storage.persist()`를 요청한다(효과는 브라우저별, **내보내기를 대체하지 않는다**).
- 역할: Ben = `SaveStore`·마이그레이션·검증 모듈과 테스트·픽스처, Theo = 게임 상태 연결·체크포인트 저장 시점·내보내기/가져오기 UI.

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A, 담당 표 ADR-0006(PM). 세이브·부팅 파일을 고칠 때 `check_paths`에는 ADR-1031·0018·0065에서 옮긴 세이브 일부 줄만 뜨고 ADR-0006 본문(서버 없음, 저장소 대체, 부팅이 안 죽기)은 안 떴다.
- 범위: 저장소 구현(`src/core/save/**`), 저장소를 만들고 안내를 띄우는 부팅(`src/main.ts`), 서버 SDK·원격 저장소가 들어올 수 있는 의존성(`package.json`)과 빌드 변수(`vite.config.ts`, `VITE_SAVE_NS`).

## 검토했지만 택하지 않은 안
- ADR-0006 전체를 기록 하나로: "어디에 저장하나(서버·저장소)"와 "무엇을 저장하나(세이브 v1 형식)"는 고치는 파일이 달라 둘로 나눴다(`adr-0006-save-v1-format`).

## 당시 상황과 제약
ADR 규칙이고 지금 main(b2d9d7e)의 상태는 아래와 같다. 규칙이 바뀐 게 아니라 아직 안 만든 것이다.
- 안내 문구: `src/main.ts`는 `probeStorage(...).storage`만 쓰고 `persistent`를 읽지 않아 메모리 대체 때 안내가 안 뜬다.
- `navigator.storage.persist()` 호출이 없다.
- `VITE_SAVE_NS` 코드는 없다(ADR-0005 4절 "코드는 필요해질 때").
- 내보내기/가져오기 UI는 없다. M2 플래닝 Q3에서 M2b로 미뤘다(`docs/team/m2-plan-draft.md` Q3, Ben 11/17). 시기를 옮긴 팀 기록은 `docs/decisions/2026-12-07-save-export-deferred-to-m2b.md`(12/7)다.
반대 의견 절·선택지 B/C의 장단점·작업량 줄(약 3일)은 옮기지 않았다(파일 규칙이 아님).