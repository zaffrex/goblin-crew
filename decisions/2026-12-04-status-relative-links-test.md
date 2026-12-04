---
schema: 1
id: 558ab211-b453-49ca-a45d-20b2018b30e6
title: status.md와 status-log/*.md의 상대 링크는 테스트가 파일 존재로 검사하고, 앵커는 검사하지 않는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: status-doc-checks
scope: [tests/status-links.test.ts, docs/team/status.md, docs/team/status-log/*.md]
revisit_when: 앵커가 깨진 링크가 실제로 나오거나, 이 테스트가 status PR을 링크가 아닌 이유로 자주 막을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1280
  - pr: zaffrex/goblin-crew#1277
---
## 결정
- `tests/status-links.test.ts`가 `docs/team/status.md`와 `docs/team/status-log/*.md`의 모든 상대 링크(`](경로)`)가 실제 파일을 가리키는지 본다. URL(`scheme:`)과 `#앵커`만인 링크는 건너뛰고, 경로 뒤 `#앵커`는 떼고 파일만 본다.
- status에서 루트 `decisions/`(외부 도구 기록)에만 있는 파일을 링크하지 않고, 같은 내용의 `docs/decisions/` 팀 기록을 링크한다.

## 이유
- status 줄을 status-log로 원문 그대로 옮기면 폴더 깊이가 한 단계 바뀌어 상대 링크가 깨진다. #1277에서 4개가 깨졌고 리뷰(Theo)는 눈으로 세다 0개라고 놓쳤다. 옮기는 일은 상한(150줄·16KB) 때문에 반복된다.
- 팀 기록이 루트 `decisions/`보다 우선이다(CLAUDE.md).

## 검토했지만 택하지 않은 안
- 리뷰 때 눈으로 확인: 12/4 실제로 놓쳤다.
- 앵커까지 검사: 한글 제목 GitHub slug 규칙을 흉내 내야 해서 코드가 늘고 틀릴 여지가 크다. 파일 존재만으로 이번 같은 실수는 다 잡힌다.
- docs 전체 링크 검사: 범위가 커져 다른 역할 문서 PR까지 막을 수 있어 status 둘로 한정.