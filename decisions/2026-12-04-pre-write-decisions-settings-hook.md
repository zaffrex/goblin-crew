---
schema: 1
id: 0c276619-d7ed-4456-b838-63f51922e669
title: 쓰기 전 결정 노출은 플러그인을 안 고치고 --settings PreToolUse 훅 래퍼로 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: beaket-pre-write
scope: [scripts/beaket-pre-write.sh, .claude/beaket-pre-write.settings.json, .github/workflows/agent.yml]
revisit_when: 플러그인이 PreToolUse 경로 검사를 직접 제공하거나, --settings 훅이 실제 실행에서 안 붙는 것이 로그로 확인될 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1292
  - pr: zaffrex/goblin-crew#1301
---
## 결정
새 파일 Write 전에 결정을 띄우는 일은 `scripts/beaket-pre-write.sh` 래퍼로 한다. 래퍼가 플러그인의 `hook post-tool-use` 경로 검사를 불러 출력의 이벤트 이름만 PreToolUse로 바꾼다. 훅 설정은 `.claude/beaket-pre-write.settings.json`에 두고, `agent.yml`이 `BEAKET_ENABLED`이고 QA가 아닐 때만 `--settings`로 붙인다. 12/7 00:00 KST 전, QA, 이미 있는 파일, 실패는 모두 무출력 exit 0이다.

## 이유
플러그인 코드를 안 고치면 진마씨 Approve와 보안 검토 없이 플러그인 갱신을 따라갈 수 있다. `--settings`는 플러그인을 켜는 조건과 같은 줄에 걸려 꺼진 실행에는 훅 자체가 없다.

## 검토했지만 택하지 않은 안
- 플러그인에 쓰기 전 노출 요청(B): 패치·검토·Approve가 필요하고 12/7 전에 못 끝난다.
- `.claude/settings.json`에 훅을 두는 안: 플러그인이 꺼진 실행과 로컬 세션, QA 체크아웃에도 붙어 env로 다시 걸러야 한다.