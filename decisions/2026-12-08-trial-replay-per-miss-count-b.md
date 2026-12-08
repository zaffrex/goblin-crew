---
schema: 1
id: 8a4cf3c9-257c-493c-9c52-8c0bd39ef4a2
title: '#89 재생은 놓침마다 따로 세고(K3는 정답 둘 중 하나) 4/4, 고침 뒤엔 사례마다 처음 3개 안 + M2-다 1주 \"예\" 0회, 둘 다 통과해야 출시 근거다'
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-08
owner: "@zaffrex"
topic: decision-tool-trial-metrics
scope: [scripts/metrics/replay-misses.ts, scripts/metrics/replay-cases.json, scripts/metrics/README.md, docs/decisions/2026-12-06-89-extension-replay-metric.md, docs/decisions/2026-11-22-external-decision-tool-trial.md]
supersedes: 5b5de8b7-a917-4ee7-857c-9a0a1ac93e23
related: [cf8eceb3-e765-4137-9b28-ffc196895c79]
revisit_when: 진마씨가 ② 선(0회)을 바꾸거나, Beaket 고침이 12/13까지 안 오거나, 재생 도구가 실제 실행과 다르게 나오거나, 고침 뒤 고르기 결과가 같은 입력에 세 번 다 다르게 나오면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#1359
  - pr: zaffrex/goblin-crew#1358
---
## 결정
- #89 판정은 M2-다(고침+1주). 지표 둘 다 통과해야 출시 근거로 쓴다(진마씨 12/6).
- ① 재생: M2-나 3-판정 "예" 4건(K1 #1135, K2·K3 #1189, K4 #1209, `replay-cases.json` `origin: "original"`). 잡기 = 훅이 그 파일에 **처음 띄운 3개 안**에 정답 결정이 있음. **놓침마다 따로 센다**(입력이 같아도 한 건씩, 진마씨 Ⓑ 12/8). 기대가 여럿이면 다 떠야 잡음이고, K3만 `match: "any"`(`a58e9802` ADR-1031 5절 또는 `d86e6c85` 장대 끝 carry, 둘 중 하나). 통과 = 원래 4건 4/4.
- Beaket 고침(고른 뒤 보이기) 뒤엔 사례마다 🔁 받은 커밋 diff를 입력으로(결정 cf8eceb3), 사례마다 처음 3개 안. 고르기는 고칠 때만 불리므로 재생 payload는 Edit/Write로 보내고, 로그인이 없어 안 고른 줄은 재생 무효로 다시 돌린다.
- ② M2-다 1주 3-판정 "예" 0회. 1주는 **Beaket 고침 머지 시각부터**, 12/7 00:00~머지 사이는 "M2-다 앞"으로 따로. 판정자 Ben 먼저·PM 따로, 갈리면 "예". 머지 PR 150개 미만이면 표본 부족으로 여쭌다.
- 진마씨 357건 숫자(지금 118 → 고침 208)는 참고 칸만, 판정선이 아니다.
- 팀 정식 기록: `docs/decisions/2026-12-06-89-extension-replay-metric.md` "고침 (12/8, 진마씨 Ⓑ)".

## 이유
- 경로만 넣는 재생에서 K2·K3·K4는 훅 입력이 같아, 옛 셈(K3 둘 다)으로는 정답 4개를 3칸에 넣어야 해서 어떤 정렬로도 넘을 수 없었다. 기록 표(K3 하나)와 사례 파일(K3 둘 다)도 어긋나 있었다.
- 결과를 본 뒤의 변경이지만 이유는 점수가 아니라 구조다. main `ef6a2d6`에서 옛 셈·Ⓑ 셈 둘 다 0/4로 같다.

## 검토했지만 택하지 않은 안
- Ⓐ 같은 입력은 한 건, 정답 넷 중 하나만 떠도 잡음: K2~K4 중 둘이 다시 놓쳐도 통과해서 안 씀.
- Ⓒ 묶음 안 셋 중 둘: Ⓑ보다 느슨한데 이유가 없어서 안 씀.
- 357건을 판정선으로: 고침을 만들 때 본 데이터이고 PR 전체 diff라 높게 나와서 안 씀.