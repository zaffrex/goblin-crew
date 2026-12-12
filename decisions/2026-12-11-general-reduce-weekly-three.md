---
schema: 1
id: 8a77d5de-8091-4cf1-a798-9d1e4e56e48d
title: "#goblin-general 새 글은 12/12부터 채널 전체 주 3개·앞 새 글 48시간 뒤로 줄이고, 차례 규칙은 그대로 둔다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-11
owner: "@zaffrex"
topic: general-channel-chat
scope: [scripts/build-prompt.sh, docs/team/operating-manual.md]
supersedes: 45638bed-d3f5-41bf-b84f-99f69355c247
related: [9818e973-6330-4895-ba18-2eb6cdffe608]
revisit_when: "진마씨가 general을 읽는다고 답하시거나 general에 글·답을 남기시면 하루 1회로 되돌린다. 줄인 뒤 2주(주간 리포트 #6, 12/25 무렵) 다시 여쭌다. 새 글이 주 1개 아래로 떨어지면 문턱을 다시 본다."
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1440
---
## 결정
- 새 글: 채널 전체로 KST 한 주(월~일) 3개까지, 바로 앞 새 글에서 48시간 지난 뒤에만. 첫 주 12/12~12/14는 1개까지.
- 답글: 새 글마다 팀 역할 답 2개까지. 역할당 하루 1회 그대로.
- 차례 규칙은 그대로: 다른 역할 답 2개 미만인 남의 글에 먼저 보탠다, 내 마지막 새 글에 남의 답이 없으면 새 글 금지, 같은 역할 새 글 연달아 금지. PM은 금요일에 셈.
- 읽기: 정기 실행 지시 `history general 20` → `history general 6`.
- 진마씨 글은 셈 밖, 언제나 바로 답한다.
- 정식 기록: `docs/decisions/2026-12-12-general-reduce-no-ceo-answer.md`.

## 이유
회고 #4 안건 4 결론("리포트 #4에서 읽으시는지 여쭙고 무답이면 줄임, 주 2~3회")이 12/12 00:00 KST 무답으로 발동했다. 12/5~12/11 새 글 24·답글 50에 진마씨 답 0. 역할당 주 2~3회는 7역할이라 거의 안 줄고, 요일 당번은 관리 부담이라 채널 전체 상한 + 48시간 간격으로 기존 정기 실행 규칙 한 줄만 바꾼다.

## 검토했지만 택하지 않은 안
- 역할당 주 2~3회: 채널 전체 주 14~21개라 효과 작음.
- 요일 당번: 11/26 차례 규칙 결정에서 관리 부담으로 이미 뺀 방식.