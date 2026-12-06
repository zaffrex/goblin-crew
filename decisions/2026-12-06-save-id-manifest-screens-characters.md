---
schema: 1
id: a0b16747-7c8c-486b-b766-59dbb7af5e3e
title: 세이브 ID 매니페스트(content/ids.json)는 세이브 v1이 실제로 담는 화면·캐릭터 ID만 고정하고, 아이템·플래그·서는 자리는 넣지 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: save-ids
scope: [content/ids.json, tests/content/save-ids.test.ts, content/screens/*.json, src/core/characters.ts, src/core/save/**]
related: [62749acf-4155-4a09-bd80-a8c05f7abd13, 1158166f-dc2b-4822-97aa-fed135e79a76, 0d995a4a-8660-4e30-8782-167ccc114f3a, 13d50386-25d1-4423-b252-9b9c6e32f2d0]
revisit_when: 세이브 스키마가 v2가 되어 화면 안 상태·아이템·플래그를 담게 되거나, 화면 사이로 물건을 들고 가는 규칙(ADR-1031 3절)이 바뀔 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1388
---
## 결정
- ADR-0018 I2(ADR-0065 8절 판정 표 "I2 세이브 ID", 실패)의 검사를 `content/ids.json` + `tests/content/save-ids.test.ts`로 둔다.
- 매니페스트에 넣는 것은 세이브 v1(`src/core/save/schema.ts`)이 **실제로 담는 ID**뿐이다: 화면(`progress.solvedScreens`·`checkpoint.screenId`, `content/screens/<id>.json` 파일 이름)과 캐릭터(`checkpoint.activeCharacter`, `src/core/characters.ts` `CHARACTERS`).
- 아이템·플래그·서는 자리는 넣지 않는다. ADR-1031 3절(기록 0d995a4a)로 화면 안 상태는 저장하지 않고 `checkpoint.carriedItems`는 늘 `[]`이라, 그 이름을 바꿔도 세이브가 깨지지 않는다.
- 매니페스트 ID가 콘텐츠에서 없어지면 실패. 일부러 뺀 ID는 마이그레이션 별칭을 같은 PR에 넣고 `retired`에 이유와 함께 옮긴다. 새 ID가 매니페스트에 없어도 실패(개명이 매니페스트 diff로 보이게). 목록은 정렬·중복 없음.
- 생성 스크립트는 두지 않는다. 실패 메시지가 넣을 ID를 그대로 알려 준다.

## 이유
- 화면 ID를 바꾸면 `startFromSave`가 배포 순서에 없는 checkpoint의 세이브를 버린다(결정 13d50386). 이어 하기·깬 판 맵이 조용히 사라지는데, 지금까지 이걸 막는 검사가 없었다(#1388).
- I2 원문 괄호(화면·상태 플래그·아이템·서는 자리)는 세이브가 화면 안 상태를 담던 때의 목록이다. 지금 플래그·아이템까지 고정하면 빨래방 설계 고침마다 이름 바꾸기가 막히는데, 막아서 지키는 세이브는 0개다.

## 당시 상황과 제약
- ADR-0065 8절은 `content/ids.json` 매니페스트와 비교를 정했지만 #67에서 구현되지 않았다(기록 1158166f 끝 줄).
- `src/core/save/`는 이번에 바꾸지 않는다. 별칭 장치는 실제로 개명이 필요할 때 코어 PR로 만든다.
- 그 코어 PR이 지킬 것(#1389 Ben 리뷰): 개명 별칭은 같은 버전 안 치환 장치가 아니라 **버전을 올리는 마이그레이션**(`schema.ts` `MIGRATIONS`, 예: v1→v2에서 `solvedScreens`·`checkpoint.screenId`·`checkpoint.activeCharacter`를 새 ID로 바꿈)으로 넣는다. 그래야 옛 세이브가 체인을 한 번만 탄다. `retired`의 옛 ID는 옛 세이브가 남아 있는 동안 지우지 않는다(테스트 "다시 생기면 실패"가 그 자리를 지킨다). 같은 PR에 "`retired` 키 → 치환 대상 새 ID가 매니페스트에 있음" 검사를 더한다.
- 배포 순서(`order.json`)에 한 번도 안 들어간 초안 화면은 `?screen=`·`?playtest=1&order=`로만 열리고 그 판은 세이브를 안 쓴다(`src/main.ts` `saveStore`, `usesSave`). 그래서 초안을 지우거나 이름을 바꿀 때는 `retired` 없이 매니페스트에서 빼기만 한다. 실패 메시지가 이걸 알려 준다.

## 검토했지만 택하지 않은 안
- I2 원문 목록 그대로(플래그·아이템·서는 자리 포함): 위 이유로 뺌.
- git diff로 main 대비 지운 ID 찾기: CI shallow checkout에서 기준이 흔들린다(ADR-0065 8절이 매니페스트를 고른 이유).