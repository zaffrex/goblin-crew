---
schema: 1
id: cf8eceb3-e765-4137-9b28-ffc196895c79
title: "#89 재생 diff 입력은 squash 머지 커밋이 아니라 🔁 받은 그 순간의 PR 머리(reviewedCommit) 기준으로 뜬다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-07
owner: "@zaffrex"
topic: decision-tool-trial-metrics
scope: [scripts/metrics/replay-misses.ts, scripts/metrics/replay-cases.json]
related: [5b5de8b7-a917-4ee7-857c-9a0a1ac93e23]
revisit_when: "고침 훅이 실제로 받는 입력 모양(Edit/Write payload)을 #1359에서 정할 때, 또는 PR 머리 커밋을 pull/<n>/head로 못 받는 사례가 생길 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1407
  - pr: zaffrex/goblin-crew#1409
  - pr: zaffrex/goblin-crew#1411
---
## 결정
- `replay-cases.json` 사례마다 `reviewedCommit`(🔁 받은 그 순간의 PR 머리, 전체 SHA)을 적는다. 새로 더하는 사례(`origin: "added"`)도 같다.
- `--input diff` 재생은 `merge-base(mergeCommit^, reviewedCommit)..reviewedCommit` diff를 쓴다. 커밋이 로컬에 없으면 `pull/<n>/head`를 받아 온다. 그래도 못 받으면 squash(`mergeCommit^..mergeCommit`)로 떨어지고, 표 입력 칸에 출처(`🔁커밋`/`squash`/`범위 없음`)를 적는다.
- 기본 입력은 `path` 그대로다(결정 5b5de8b7의 경로 Read 기준은 안 바뀐다).

## 이유
재생은 "놓친 그 순간에 본 글"을 훅에 다시 넣는 시험이다. squash diff는 리뷰를 반영한 뒤의 글이라 K1(#1135, 뒤 커밋이 위반을 고침)은 띄울 근거가 없어지고 K2(#1189, 리뷰 반영 커밋 3개)는 정답 결정의 낱말이 들어가 점수가 부풀 수 있다. K3·K4는 🔁 커밋과 squash가 같다.

## 당시 상황과 제약
#1409(Sam)가 squash 기준으로 머지된 뒤 PM 🔁가 24초 늦게 달려 반영되지 않았다. 고침 머지 전에 입력을 고정해야 "맞춤 재생"이 안 된다(5b5de8b7의 결과 보기 전 고정 원칙).

## 검토했지만 택하지 않은 안
- squash 머지 커밋 그대로: 받기 쉽고 얕은 클론에서도 되지만 놓친 순간의 입력이 아니다.
- 결정 상태 ref도 🔁 시각의 main으로 바꾸기: 5b5de8b7 문장(머지 직전 main) 범위라 이번엔 안 바꿨다.