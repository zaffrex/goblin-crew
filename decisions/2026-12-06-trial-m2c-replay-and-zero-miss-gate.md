---
schema: 1
id: 5b5de8b7-a917-4ee7-857c-9a0a1ac93e23
title: '#89 연장(M2-다) 판정은 과거 놓침 4건 재생 4/4(훅이 처음 띄운 3개 안) + M2-다 1주 3-판정 "예" 0회, 둘 다 통과해야 출시 근거다'
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: decision-tool-trial-metrics
scope: [scripts/metrics/replay-misses.ts, scripts/metrics/replay-cases.json, scripts/metrics/README.md, docs/decisions/2026-12-06-89-extension-replay-metric.md, docs/decisions/2026-11-22-external-decision-tool-trial.md]
revisit_when: 진마씨가 ② 선(0회)을 바꾸거나, Beaket 정렬 패치가 12/13까지 안 오거나, 재생 도구가 실제 실행과 다르게 나오는 게 확인되면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#89
  - issue: zaffrex/goblin-crew#1357
  - pr: zaffrex/goblin-crew#1359
  - pr: zaffrex/goblin-crew#1358
---
## 결정
- #89 12/6 판정은 고쳐서 1주 연장(M2-다). 판정 지표는 두 개이고 **둘 다 통과해야** 출시 근거로 쓴다(진마씨 12/6, 결과 보기 전에 고정).
- ① 재생: M2-나 3-판정 "예" 4건(K1 #1135, K2·K3 #1189, K4 #1209)을 `replay-cases.json`의 `origin: "original"`로 고정. 잡기 = 새 세션에서 재생 입력 파일을 Read했을 때 훅이 **그 파일에 처음 띄운 3개 안**에 정답 결정이 있음(4번째 뒤 = 묻힘). 통과 = 4/4. `check_paths` 순위는 참고, CI 검사로 막힘은 따로 적고 잡기에 안 넣는다. 정답 id는 Beaket 패치 전에 고정한다.
- ② M2-다 1주(12/7 00:00 KST부터, Beaket 패치가 늦으면 패치 머지부터) 3-판정 "예" 0회. 1회 이상 불통과. 판정자는 Ben이 PM 표 없이 먼저, PM 따로, 갈리면 "예". 머지 PR 150개 미만이면 표본 부족으로 여쭌다.
- 팀 정식 기록: `docs/decisions/2026-12-06-89-extension-replay-metric.md`.

## 이유
- 놓침 4건이 다 "결정이 안 보였거나 묻힌" 경우라 노출을 기계로 재는 게 맞고, 훅 출력에 있기만 하면 통과로 치면 "묻힘"을 못 가린다.
- 한 주 PR 230~290개면 M1 비율(1.1/100)이어도 1회 이하가 17~28% 나온다. "확실히 낮다"고 쓸 수 있는 선은 0회뿐이다(추정).

## 검토했지만 택하지 않은 안
- ① 잡기 = 훅 출력에 있기만 하면(#1358 처음 정의): 묻힘을 못 가려서 안 씀.
- ② 1회 이하 통과: M1과 같은 비율에서도 자주 나와서 안 씀(진마씨가 원하면 고침).
- 판정자 PM 혼자/PM 표를 본 다시 읽기: 독립이 아니라서 안 씀.