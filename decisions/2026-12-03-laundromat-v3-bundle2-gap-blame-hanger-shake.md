---
schema: 1
id: 45437cc6-db16-4e8d-bc38-53bb05ace7e5
title: 빨래방 v3 묶음 2 뒤 gap_blame은 `…踏んだけど、置いたのは、ノビー。`, hanger_shake는 `…踏んだら、ハンガーだ。`로 고친다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: laundromat-text
scope: [content/text/ja.json, docs/design/screens/laundromat-v3.md]
related: [a1bb218d-a9ca-4e06-b620-51d1b6bbcdd8, ebed71b0-90a1-4a3e-8315-5d018e80f2d9, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: 묶음 3에서 T1 화자를 또 모르거나, R2 "왜" 칸이 hanger_shake 대사만 근거로 ○를 받으려 하면(대사 땜질) 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1181
  - issue: zaffrex/goblin-crew#1243
---
## 결정
- `laundromat.gap_blame`(ズッシー, T1 받아치기) = `…踏んだけど、\n置いたのは、ノビー。`(7 / 10). 결정 a1bb218d K4의 `…リモコンを置いたのは、\nノビー。` 한 줄만 바꾸고 K1·K2·나머지 K4 줄은 그대로다.
- `laundromat.hanger_shake`(ズッシー, R2 결과, K1 `hanger_shake_dryer`도 같이 씀) = `…踏んだら、\nハンガーだ。`(6 / 6). 가장 긴 줄을 6자로 둬 말풍선 폭을 전 줄과 같게 한다.
- 규칙·플래그·그림 칸 변화 0. 진마씨 선택지 A·B 공통이라 답 전에 넣는다. 설계 원본은 `docs/design/screens/laundromat-v3.md` 11절.

## 이유
- Mia 묶음 2-1 다시(#1243)에서 T1 화자를 모름 2회. 바로 앞 ノビー 줄 `リモコン踏んだん誰や`를 "밟은 건 나"로 받으면 자기 동작에서 시작해 화자가 보인다(결정 ebed71b0). `リモコン`은 앞 줄이 이미 말한다.
- R2에서 "무엇이 떨어졌나" 1회. 결과 물건만 더하고 원인 낱말(걸쳐짐·흔들림)은 안 더한다. 대사로 △ → ○ 땜질 금지(결정 57978517)를 지킨다.

## 검토했지만 택하지 않은 안
- `hanger_shake`에 `揺れて` 같은 원인 낱말 넣기: 관문 땜질이라 안 함.
- `magpie_wake` 같이 고치기: 2-2에서 1회뿐이라 보류.
- `hanger_shake` = `…踏んだら、\n上からハンガー。`(6 / 8): 말풍선이 2자 넓어져 휴대폰 가로(M3)에서 깬 까치(단서)를 8% 가렸다(PR #1269 Luna 리뷰, `cover.ts aha-3-shake`). 7자 `上からハンガー`(。 뺌)는 0%지만 여유 약 3 CSS px라 6자로 했다.
- 단서 옆에 서는 줄을 늘릴 때는 `textFits`·12자 목표만으로는 안 잡히므로 `cover.ts --only=<사례>`를 같이 돌린다.