---
schema: 1
id: 7b2d3b0e-a1b4-44f0-ac8a-418b03a44c70
title: ADR-0006 세이브 v1 형식(checkpoint 하나·계산되는 값 저장 안 함·version 마이그레이션·손상은 백업·가져오기 검증·50KB)을 세이브 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0006-save
scope: [src/core/save/**, src/core/progress.ts, tests/fixtures/saves/**]
related: [0d995a4a-8660-4e30-8782-167ccc114f3a, a0b16747-7c8c-486b-b766-59dbb7af5e3e, 62749acf-4155-4a09-bd80-a8c05f7abd13, 69cfa33c-745e-4771-a0d5-349b123b0d3b, 13d50386-25d1-4423-b252-9b9c6e32f2d0]
revisit_when: ADR-0006이 개정되거나(새 ADR), 세이브 version 2가 필요해질 때(화면 안 상태 저장 등), 플레이테스트에서 화면 하나 중앙값 클리어 시간이 5분을 넘거나 진행 소실 불만이 2건 이상 나올 때(screenState 재검토 조건). 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - issue: zaffrex/goblin-crew#6
---
## 결정
**정식 = `docs/adr/0006-no-server-for-mvp.md` "결정" 절 "세이브 데이터"와 "결과" 절 `screenState` 재검토 조건. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.

- **키 `goblincrew.save.v1`, JSON.** 필드: `version`, `contentVersion`, `updatedAt`(ISO-8601), `progress.solvedScreens`, `checkpoint`(`screenId`, `gauge`, `activeCharacter`, `carriedItems`).
- **`checkpoint` 하나만 저장한다(화면 입장 시점 기준).** 화면 내부 플래그·캐릭터 위치는 **저장하지 않고**, 화면에 다시 들어가면 화면 데이터로 초기화한다. 퍼즐 설계가 바뀌어도 세이브가 깨지지 않게 하려는 것이다. 중간 상태 저장이 필요해지면 `checkpoint.screenState`를 더한다(= `version` 2). 화면 안 사슬 상태·쭉이 손·놓인 물건, `carriedItems`는 늘 `[]`, 화면 사이 물건 금지는 ADR-1031 기록 0d995a4a가 이 선을 이어받았다.
- `gauge`·`activeCharacter`·`carriedItems`는 최상위 자리만 잡아 둔다. 게이지가 화면 입장 때 리셋되는지 이어지는지 등 의미는 디자인 결정을 따른다(지금은 ADR-0018 G1~G3, 기록 69cfa33c).
- **`unlockedScreens`는 저장하지 않는다.** `solvedScreens`와 화면 연결 데이터로 계산한다(같은 사실을 두 곳에 저장하면 어긋난다). 같은 이유로 현재 화면은 `checkpoint.screenId` 하나만 저장한다(**`progress.currentScreen` 없음**).
- `contentVersion`: 스키마 `version`과 별개로, 화면 ID 변경·삭제 때 콘텐츠 마이그레이션 판단에 쓴다(지금 값은 `src/core/progress.ts`, 개명 검사는 매니페스트 기록 a0b16747).
- **설정은 별도 키** `goblincrew.settings.v1`(`volume`, `textSpeed`). 새 게임 시작이나 손상 세이브 백업 때도 설정이 유지된다.
- **`version` 필수.** 로드 때 버전별 마이그레이션 함수 체인(`v1→v2…`)을 적용한다. 알 수 없는 상위 버전·파싱 실패면 **덮어쓰지 않고** 백업 키에 보관한 뒤 새 세이브로 시작한다.
- **개인정보 없음.** 크기 목표 < 50KB.
- **가져오기 파일은 신뢰할 수 없는 입력이다**: 크기 상한, 스키마 검증, 알 수 없는 키(`__proto__` 등) 제거, 실패 시 기존 세이브 유지. 이 검증 테스트를 CI에서 돌린다.
- 버전별 픽스처 `tests/fixtures/saves/v1.json`, CI에서 "구버전 → 최신 로드 성공"을 검사한다.
- `screenState`(v2) 재검토 조건(Ben 우려, Theo 제안): 플레이테스트에서 화면 하나의 중앙값 클리어 시간이 5분을 넘거나, 진행 소실 불만이 2건 이상 나올 때.

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A, 담당 표 ADR-0006(PM). 세이브 스키마·체크포인트를 쓰는 파일을 고칠 때 ADR-0006의 형식 규칙(계산되는 값 저장 안 함, 손상은 백업, 설정 별도 키, 가져오기 검증)이 `check_paths`에 안 떴다.
- 범위: 스키마·검증·저장소·테스트(`src/core/save/**`), 체크포인트를 만드는 곳(`src/core/progress.ts` `saveOnCard`), 버전별 픽스처(`tests/fixtures/saves/**`).

## 검토했지만 택하지 않은 안
- 화면 안 상태·`carriedItems` 줄을 여기서 다시 자세히 쓰기: ADR-1031 기록 0d995a4a가 더 자세히 갖고 있어 두 번 뜨면 묻힌다. 원래 선(화면 내부 상태 저장 안 함)만 남기고 id를 적었다.

## 당시 상황과 제약
ADR 예시 JSON의 값(`"s01"`, `gauge: 100`, `"c1"`, `"m2-1"`)은 화면·캐릭터 ID가 정해지기 전 자리값이다. 지금 ID는 ADR-0018 I1·I2(기록 62749acf)와 매니페스트(a0b16747)가 정한다. 지금 main(b2d9d7e)에서 아직 없는 것: 설정 키 `goblincrew.settings.v1` 코드, 가져오기 경로(내보내기/가져오기는 M2b, `docs/team/m2-plan-draft.md` Q3). 가져오기 검증(`parseSave`·`validateSave` 크기 상한·`__proto__` 거부·알 수 없는 키 버림)과 손상 백업은 `src/core/save/save.test.ts`가 이미 돌린다. 스키마 검증은 `gauge` 0~100을 받고 지금 입구 게이지(`CHECKPOINT_GAUGE`)는 5다. 이 범위를 맞출지는 이 기록이 정하지 않는다.