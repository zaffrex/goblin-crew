---
schema: 1
id: c4f64bb3-0c27-44a6-8a43-2b19f771bf94
title: "빨래방 판 머지 멈춤은 배포 번들에 들어가는 파일 전부로 넓히고, #1397은 동작이 같아 판 변경으로 보지 않는다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-07
owner: "@zaffrex"
topic: laundromat-v3-qa
scope: [src/**, content/**, art/**, public/**, index.html]
related: [09dbb926-1aa4-401a-a6a2-90e3854691aa, 16fe1370-72a9-43e3-b318-25ac5ada38f1, a0cedad7-ef73-4111-8609-2ae3a3f55616]
revisit_when: 진마씨가 빨래방 v3 플레이 답을 주면 09dbb926과 같이 끝난다. 답 전에 보안 고침처럼 번들 코드를 꼭 바꿔야 하면 PM이 그 건만 예외로 정하고 요청 글 스레드에 알린다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1379
  - pr: zaffrex/goblin-crew#1397
---
## 당시 상황과 제약
PM이 12/7 08:55 KST에 12/8 요청 조건을 미리 확인했다(근거 줄 "번들 바이트 같음"). 09:45에 #1397(`src/core/save/store.ts`·`src/core/progress.ts`)이 머지돼 번들이 +191 B 바뀌었다. 09dbb926 `scope`는 화면·엔진·HUD 파일만 적어서 세이브 코드는 범위 밖이었고, PM 확인 명령(`git diff --stat b2d9d7e..main -- src content public art`)과 어긋났다(Theo, #1243).

## 결정
- #1397은 판 변경이 아니다. 번들에서 달라진 곳은 세이브 코드 3곳이고 main에서 `dropped`를 읽는 곳은 0이다. 요청 글 근거 줄은 "게임 코드 변경 0, 세이브에 안 쓰는 필드 하나 추가(#1397)"로 쓴다.
- 12/8 요청 전부터 진마씨 답까지 배포 번들에 들어가는 파일 전부(`src/**` 테스트 제외, `content/**`, `art/**`, `public/**`, `index.html`)를 멈춤 범위로 본다. 이 파일을 바꾸는 PR은 드래프트, 자동 머지 없음.
- 문서·테스트·번들에 안 들어가는 검사는 막지 않는다. 헷갈리면 로컬 빌드 번들 바이트가 같은지로 가른다. `src/core/puzzle/check.ts`는 번들 밖이 아니다: `screenHost`·`clickActions`가 `hintSpent.ts`(힌트 ②, d04f613c)로 `main.ts`·`scene.ts`에서 불린다. 이 둘을 바꾸면 멈춤 범위이고, 리포트·사슬 검사 함수만 바꾸면 바이트 비교로 가른다.
- 팀 기록: `docs/decisions/2026-12-07-freeze-covers-whole-bundle.md`.

## 이유
진마씨 판정은 Mia가 잰 판과 같은 판이어야 비교된다. 범위를 화면 파일로만 두면 확인 뒤에 판이 바뀌는 일이 또 생긴다. 묶이는 PR(#1399 #1402)은 이미 드래프트라 비용이 작다.

## 검토했지만 택하지 않은 안
- #1397을 판 변경으로 보고 Mia 묶음 다시: 동작이 같은데 회차 하나를 쓴다.
- 범위 그대로, 건마다 PM 판단: 이번 같은 어긋남이 반복된다.