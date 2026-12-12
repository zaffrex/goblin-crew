---
schema: 1
id: 372d0fcd-8caa-4eee-bc46-765ed675e7b5
title: "#89 재생 후보는 사례 당시 있던 결정만 두되, ADR 옮겨 적기 기록은 원래 ADR이 들어온 시각으로 친다(Ⓐ)"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: decision-tool-trial-metrics
scope: [scripts/metrics/replay-misses.ts, scripts/metrics/replay-cases.json, docs/decisions/2026-12-06-89-extension-replay-metric.md]
related: [8a4cf3c9-257c-493c-9c52-8c0bd39ef4a2, cf8eceb3-e765-4137-9b28-ffc196895c79]
revisit_when: Ⓐ로 잰 점수가 나와 판정할 때, 또는 ADR 옮겨 적기가 아닌 다른 이유로 정답 기록이 사례 뒤에 생긴 경우가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1501
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#1500
---
## 결정
- #89 놓침 재생(`replay-misses.ts`)에 `--as-of case`를 두고, 사례마다 **그 결정이 생긴 시각 > 사례 🔁 시각**인 기록을 후보에서 뺀다.
- 결정이 생긴 시각 = 기록 파일이 main에 처음 들어온 커밋 시각. 단 제목이 `ADR-NNNN`으로 시작하는 기록(ADR 옮겨 적기)은 `docs/adr/NNNN-*.md`가 main에 처음 들어온 시각으로 친다.
- 기대(정답) 결정을 따로 봐주지 않는다. 규칙에 걸려 빠지면 표에 `기록 없음(당시)`로 찍는다.
- 결과 표에 진마씨가 잰 3/4(Ⓑ류: 사례 전 기록 + 정답, Haiku 아닌 모델 1회)를 비교 줄로 같이 둔다. 통과선 4/4는 바꾸지 않는다.

## 이유
- 재생은 "그때 놓친 걸 그때 잡았을까"를 묻는 시험이라 후보도 그때 있던 결정이어야 한다. 지금 main 기록으로 돌리면 사례 뒤에 생긴 결정이 끼어 정답을 밀어낸다(진마씨 측정 1/4).
- 정답 중 `a58e9802`(ADR-1031)·`d63ac681`(ADR-0761)은 12/6에 ADR을 옮겨 적은 기록이라 파일 날짜로만 자르면 사례 때 아예 없다. 규칙 자체는 ADR로 그 전부터 있었으니 ADR 시각으로 친다.
- 진마씨 답(#goblin-ceo #89 스레드, 2026-12-12 12시대): "Ⓐ로 가 주세요."

## 당시 상황과 제약
- 고친 Beaket 빌드는 #1500으로 들어오는 중(진마씨 Approve 대기). 1주 셈은 그 머지 시각부터.
- 구현은 Sam(#1501).

## 검토했지만 택하지 않은 안
- Ⓑ 사례 뒤 기록은 다 빼고 정답만 남김: 간단하지만 정답을 따로 봐줘서 점수가 부푼다. 진마씨 3/4가 이 쪽에 가까운 방식이었다.
- 날짜 그대로 자르기: ADR 옮겨 적기 정답 둘이 사례 때 없는 기록이 되어 시험이 성립하지 않는다.