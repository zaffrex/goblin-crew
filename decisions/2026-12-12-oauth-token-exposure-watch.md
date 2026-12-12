---
schema: 1
id: c2525544-9449-4b25-80b5-0201b2bf286a
title: 로그인 토큰 1회 노출(#1513)은 재발급 없이 지켜보고, environ·액션 입력은 변수 이름만 출력한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: agent-token-security
scope: [scripts/usage-daily.sh, .github/workflows/agent.yml, docs/decisions/2026-12-12-oauth-token-exposure-watch.md]
related: [a5585297-1929-4d5c-9fc5-f38efdd76405]
revisit_when: "사용량 일일 기록에서 이상 징후(실행 이력에 없는 시각의 사용, 실행 수로 설명 안 되는 급증·한도 소진)가 보이거나, 토큰이 다시 출력·게시되거나, #1511 길 C가 토큰을 에이전트 Bash에서 못 읽게 하는 구조까지 필요해질 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1513
  - issue: zaffrex/goblin-crew#1511
  - pr: zaffrex/goblin-crew#1517
---
## 결정
- 진마씨 L3 답 (2) (12/12 21:14 KST): `CLAUDE_CODE_OAUTH_TOKEN` 재발급·GitHub Secret 교체를 하지 않는다. 에이전트가 토큰을 읽을 수 있는 구조를 고치는 별도 이슈도 지금은 열지 않는다.
- 감시: Sam이 `scripts/usage-daily.sh` 일일 기록 때 이상 징후를 본다. 징후가 보이면 바로 재발급을 추천안으로 다시 여쭌다.
- 에이전트는 environ·액션 입력을 볼 때 변수 이름만 출력한다(`tr '\0' '\n' | cut -d= -f1`). `GITHUB_ACTION_INPUTS`·`/proc/*/environ` 값은 출력하지 않는다.
- #1511 길 A(훅에서 SCRUB 해제·토큰 전달)는 그대로 반대한다. 길 C(훅 밖 고르기)는 재발급과 상관없이 설계한다.
- 팀 기록: `docs/decisions/2026-12-12-oauth-token-exposure-watch.md`

## 이유
공개 로그·아티팩트로 새어 나갔을 가능성은 낮다고 봤다. 실행 대화 원문은 업로드하지 않고, infra 실행 로그에는 도구 출력이 안 찍히며, GitHub가 시크릿 값을 가린다. 진마씨가 이를 보고 지켜보는 쪽을 골랐다.

## 당시 상황과 제약
#1511 조사 중 명령 출력에 토큰 평문이 1회 찍혔다. 에이전트 Bash는 같은 사용자 권한으로 돌아서 `/proc/<부모>/environ`으로 토큰을 읽을 수 있다.

## 검토했지만 택하지 않은 안
- (1) 재발급 + Secret 교체(팀 추천): 확실히 끌 수 있지만 진마씨가 고르지 않았다.
- (3) (1)에 더해 토큰이 에이전트에서 안 읽히는 구조 설계: 필요하면 #1511 길 C 논의에서 다시 올린다.