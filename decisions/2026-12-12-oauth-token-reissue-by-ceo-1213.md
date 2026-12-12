---
schema: 1
id: 573e933c-7534-4ff8-a10e-fb36dbf5db65
title: 로그인 토큰 노출(#1513)은 12/12 밤엔 지켜보고 12/13에 진마씨가 직접 재발급·Secret 교체한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: agent-token-security
scope: [scripts/usage-daily.sh, .github/workflows/agent.yml, docs/decisions/2026-12-12-oauth-token-exposure-watch.md]
supersedes: c2525544-9449-4b25-80b5-0201b2bf286a
revisit_when: "12/13에 재발급을 못 하셨거나, 그 전에 사용량 이상 징후가 보이거나, #1511 길 C′가 토큰을 Secret 밖에 따로 두는 구조가 될 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1513
  - issue: zaffrex/goblin-crew#1511
---
## 결정
- 진마씨 12/12 21:45 KST("내일 할게. 다시 알려줘. 오늘은 그냥 지켜봐"): `CLAUDE_CODE_OAUTH_TOKEN`을 **12/13에 진마씨가 직접** 재발급(`claude setup-token`)하고 GitHub Secret 값을 바꾼다. 12/12 밤은 감시만 한다.
- Sam이 12/13 아침 사용량 일일 기록 때 `#goblin-ceo` 같은 스레드에 다시 알리고 단계를 같이 짚는다. 그 전에 징후가 보이면 바로 올린다. 못 하시면 다음 날 일일 기록 때 한 번 더, 하루 한 번을 넘겨 재촉하지 않는다.
- 재발급 순간 옛 토큰이 무효라 Secret 교체 전까지 팀 실행은 실패한다. 두 단계를 이어서 해 주십사 알림에 적는다.
- 교체 뒤 첫 팀 실행이 성공하면 Sam이 "복구 확인"을 남기고 #1513을 닫는다. 그때까지 #1513은 열어 둔다.
- 그대로: environ·액션 입력은 변수 이름만 출력, #1511 길 A 반대, 구조 설계 이슈는 지금 안 엶, 길 C′는 재발급과 상관없이 진행하되 토큰은 같은 Secret에서만 읽는다.
- 팀 기록: `docs/decisions/2026-12-12-oauth-token-exposure-watch.md` "덧붙임" 절.

## 이유
진마씨가 21:14에 (2) 지켜봄을 고른 뒤, 재발급을 에이전트가 할 수 있는지 물었고 Sam이 못 한다고 답하자(계정 로그인 필요, Secret 쓰기 403) 다음 날 직접 하겠다고 바꿨다. 팀 추천이 원래 (1)이었다.

## 당시 상황과 제약
에이전트는 토큰을 발급·교체할 권한이 없고, 그런 길을 여는 것도 보안상 안 된다. 교체는 진마씨 손으로만 된다.

## 검토했지만 택하지 않은 안
- 에이전트에게 Secret 쓰기 권한을 줘서 교체를 맡김: 토큰을 에이전트가 다루는 길이 생겨 보안 후퇴라 안 함.
- 12/12 밤 바로 재발급: 진마씨가 내일 하겠다고 했다.