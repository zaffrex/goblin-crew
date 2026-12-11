---
schema: 1
id: eadfaf00-9646-41a1-b64c-e4fd81ef79fe
title: "웃긴 박자 판정 B': 말풍선 끈 사진에서 셋업·반전 둘 다 그림인 자리 ≥1, `startle`은 화살표로만 세지 않는다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-11
owner: "@zaffrex"
topic: funny-beats-judging
scope: [content/screens/*.json, docs/design/screens/**, docs/adr/0761-funny-beats-on-solution-path.md, scripts/playtest/frames.ts]
related: [57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: "#1437 화면 JSON 실측이 H5를 넘을 때, 화면 2를 B' 통과로 올렸는데 진마씨가 또 웃긴 곳 0이고 \"봤는데 안 웃김\"이라 할 때, 진마씨가 소리 글자 장면을 꼽거나 ⓧ를 고를 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - url: https://github.com/zaffrex/goblin-crew/blob/main/docs/decisions/2026-12-11-b-prime-picture-gag-gate.md
  - issue: zaffrex/goblin-crew#1440
---
## 결정
회고 #4 안건 1 결론 B'을 `docs/decisions/2026-12-11-b-prime-picture-gag-gate.md`에 기록했다: 말풍선 끈 사진에서 셋업·반전이 둘 다 그림(소리 글자 fx 제외)인 웃음 자리가 화면마다 1개 이상이어야 통과, `startle`은 웃긴 칸으로 안 세고, 당한 사람 얼굴 칸은 당한 사람이 있을 때만 본다.

## 이유
See `docs/decisions/2026-12-11-b-prime-picture-gag-gate.md`.