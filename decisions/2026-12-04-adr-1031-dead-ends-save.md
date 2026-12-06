---
schema: 1
id: 0d995a4a-8660-4e30-8782-167ccc114f3a
title: ADR-1031 막다른 상태·세이브 규칙(S3에 물건 소모 포함, 노드 5만, 화면 안 상태 저장 안 함, 화면 사이 물건 금지)을 코어·세이브·화면 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: adr-1031-item-chain
scope: [src/core/save/**, src/core/progress.ts, src/core/puzzle/bfs.ts, src/core/puzzle/check.ts, content/screens/**, docs/design/screens/**]
related: [042fb914-74fd-4b79-8f2d-40dc15f5ddcc, 0b1c0b8a-7743-4189-997b-28e0ad1ca8ac]
revisit_when: ADR-1031 3절이 개정되거나, 화면 사이로 물건을 넘기거나 화면 안 상태를 저장하고 싶어지면(새 ADR + 세이브 v2). 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - pr: zaffrex/goblin-crew#1037
---
## 결정
**정식 = `docs/adr/1031-item-chain-puzzle-body.md` 3절. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.

- **S3는 그대로이고 물건 소모를 포함한다.** `bfs.ts` `deadEnds`가 모든 도달 상태에서 클리어에 닿나를 보고 `check.ts` `reportErrors`에서 실패다. 재료를 넣어 없앤 뒤·틀린 결합이 재료를 먹은 뒤 막히는 상태도 여기서 잡힌다.
- **노드 수를 화면 리포트에 늘 적는다.** 화면 JSON PR 본문에 노드 수를 적고, **5만**(`maxStates` 100,000의 절반)을 넘으면 설계를 줄일지 Theo와 본다. 한도에 걸리면 S3 판정 불가 = 실패(ADR-0096 7).
- **화면 안 사슬 상태, 쭉이 손, 내려놓은 물건 위치는 저장하지 않는다.** 이어 하면 그 화면 입구에서 다시 시작한다. 세이브 스키마(`src/core/save/schema.ts`)는 바꾸지 않는다.
- 새로고침 게이지 환불(입구 `checkpoint.gauge`)은 지금 의도로 허용한다.
- **`checkpoint.carriedItems`는 늘 `[]`.** v1 필드라 지우지 않고(지우면 v2), 쭉이 손(`hands`)을 쓰지 않는다. 로드 때 비어 있지 않은 값이 오면 무시하고 `[]`(코어 구현 전: 지금 `validateSave`는 그대로 통과시킨다. 손 1칸 코어 PR 몫). `hands`와 `items`를 섞지 않는다.
- **화면 사이로 물건을 넘기지 않는다**(한 화면 완결). 앞 화면 물건이 다음 화면 재료가 되는 설계는 금지. 넣고 싶어지면 새 ADR + 세이브 v2.

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A. 세이브·코어 파일이나 설계 글을 고칠 때 이 규칙이 `check_paths`에 안 떴다.
- 화면 사이 물건 금지를 설계 글 범위에 넣는다. 이야기 글이 먼저 어기면 세이브 v2까지 끌려가서다.

## 당시 상황과 제약
#89 12/6 판정 숫자가 안 섞이게 **12/7 00:00 KST 뒤에 머지**한다. 손 데이터 모양은 결정 042fb914(세이브 안 함 포함)에 이미 있다.