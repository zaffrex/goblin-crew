---
schema: 1
id: 8086013c-5994-47df-9bc3-6a54313c6b46
title: '화면 속 동료 몸 호버 라벨은 `{name}に交代`로 하고, QA 기록기는 게임이 #label에 단 `data-note="1"` 표시가 있을 때만 교대 알림으로 적는다'
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-13
owner: "@zaffrex"
topic: qa-seen-log
scope: [src/core/interact.ts, src/core/scene.ts, src/main.ts, scripts/qa/seen.ts, docs/design/ui-interaction.md]
supersedes: 9ac8dd92-b942-4f5e-a66f-d68d663a0561
related: [b4051d24-dc47-4f9d-8ed3-3c50d926e026, 810f81a2-0c60-4847-a627-e2b1fe14311c]
revisit_when: "교대 알림·호버 라벨 글이 `に交代`을 안 쓰게 바뀌거나, 알림이 #label 밖 요소로 옮겨지거나, QA가 집기·놓기 알림을 놓쳐 보고가 틀릴 때. 또는 진마씨·Mia가 호버 `に交代` → 클릭 → 같은 글 알림이 두 번 보여 헷갈린다고 할 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1561
  - issue: zaffrex/goblin-crew#1521
---
## 결정
- 화면 속 동료 몸(월드 `char` 히트, 연출 중 예외 다섯 `busyMateAt` 포함)의 라벨은 `{ verb: 'switch', target }`이고 글은 `ui.switch` = `{name}に交代`이다. 글이 없으면 이름만. HUD 얼굴(호버는 능력 칸 설명)과 `hold` 자리에 매달린 내 몸(이름만)은 그대로다. 새 글 키 0.
- 게임(`src/main.ts`)은 `#label`에 지금 뜬 글이 잠깐 뜨는 알림(`currentNote`, 처음부터 확인 글이 아닐 때)이면 `data-note="1"`, 아니면 `""`를 단다.
- `scripts/qa/seen.ts` `SEEN_SOURCES`의 `switchNote`는 `has: 'に交代'`에 더해 `note: true`이다. 기록기는 `dataset.note === '1'`일 때만 교대 알림으로 적는다. 게이지 안내(`only`)는 전과 같다.
- 9ac8dd92의 나머지(호버 라벨은 안 적음, 교대 알림엔 앞 클릭 후보 안 붙임 `INSTANT`, `seen.test.ts`의 ja.json 낱말 검사)는 그대로 이어받는다.

## 이유
- #1521 묶음 1-1 #15·#18, 2-2 #17: 동료 몸을 눌러 "둘이 같이 하기"·"건네기"를 노렸는데 말없이 교대만 됐다. 누르기 전 호버에 `に交代`가 보이면 기대를 클릭 전에 꺾는다(#1561 B).
- 그런데 호버도 알림과 같은 글이 되면 9ac8dd92의 `has` 규칙만으로는 호버를 알림으로 적는다. 호버는 마우스가 멈춰 있어도 매 프레임 다시 정해져서(`src/main.ts` 프레임 끝 `updateHover(lastMouse)`), 비켜 서기로 동료가 멈춘 커서 밑에 오면 교대가 없었는데 "교대 알림"이 적힌다. Mia 보고가 틀린다.
- 9ac8dd92가 `data-note`를 버린 이유는 "번들이 바뀌어 판정 빌드와 섞인다"였다. B가 어차피 번들을 바꾸므로 그 이유가 사라졌다.

## 당시 상황과 제약
- 로컬 빌드 headless Chrome에서 확인: `magpie_nest` 동료 몸 호버 `ズッシーに交代`(note ""), 클릭 직후 같은 글 note "1", 1.2초 뒤 `あるく`(note "").
- 번들 268,094 → 268,320 B(+226 B). 화면 2 판 머지 멈춤 중이라 진마씨 Ⓑ 답 + Luna L1 확인 뒤 머지한다.

## 검토했지만 택하지 않은 안
- 기록기만 고침(클릭 뒤 300ms 안에 뜬 것만 적기): 호버로 먼저 뜬 같은 글이 이어서 알림이 되면 시작 시각이 클릭 앞이라 진짜 교대를 버린다.
- 호버용 새 글(`{name}とかわる` 등): 새 글 키(Kai)와 폭 검사가 늘고, 알림과 다른 말이 오히려 헷갈린다.