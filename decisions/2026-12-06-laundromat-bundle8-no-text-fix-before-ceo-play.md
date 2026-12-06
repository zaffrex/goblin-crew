---
schema: 1
id: 16fe1370-72a9-43e3-b318-25ac5ada38f1
title: 빨래방 묶음 8 불통과 뒤 12/8 요청 전에는 어색한 글(#1376)과 열린 다시 볼 조건(48b13c56·8c75f12c)을 안 고치고, 진마씨 플레이 뒤 한 고침 묶음으로 넣는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: laundromat-v3-qa
scope: [content/text/ja.json, content/screens/laundromat.json, src/core/interact.ts]
related: [3711c5e0-945b-47ae-a26c-346998b8b215, 48b13c56-cf35-46cc-a9b3-c1943c63e4bf, 8c75f12c-10c6-4531-b718-47e7129dda38, a0cedad7-ef73-4111-8609-2ae3a3f55616]
revisit_when: 진마씨 12/8 플레이 답이 오면(고침 묶음을 정할 때), 또는 진마씨가 요청 전에 글을 고쳐 달라고 하면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - pr: zaffrex/goblin-crew#1376
  - pr: zaffrex/goblin-crew#1377
---
## 결정
- 빨래방 v3 묶음 8이 1/3로 불통과(8-3 못 깸 39클릭, #1243 PM 판정 12/6)라, 진마씨 Ⓑ(3711c5e0)대로 12/8에 지금 판 그대로 요청한다.
- Kai 어색한 글 드래프트 #1376(`ui.label.stretch` 세 화면 공용, `magpie_squeak`, `held_stomp`)은 요청 전에 머지하지 않고, 닫지도 않는다. 8-3에서 더 나온 `gap_blame_again`·`gap_stomp`도 같은 묶음에 더한다.
- 묶음 8에서 열린 다시 볼 조건 둘(48b13c56 ズッシー 고른 채 배지 놓기 시도 3번, 8c75f12c 화자 헷갈림: ノビー `gap_poke_again`을 プピ 줄로 읽음)은 요청 글 "알고 있는 것"에 적고, 진마씨 플레이 결과와 같이 L1로 본다(Theo 엔진 비용 포함).
- 진마씨 플레이 뒤 고침은 글·배지·말풍선을 한 묶음으로 넣는다.

## 이유
- Ⓑ 다시 볼 조건이 "묶음 8이 못 깸·어려움이면 더 안 돌리고 다시 고치지 않는다"다. 글 고침도 화면을 바꾸는 머지다(a0cedad7).
- #1376은 라벨이 M1 통과 화면 1·2까지 바뀌는데, Mia 묶음이 더 없으니 진마씨 플레이가 첫 확인이 된다(Kai 우려).
- 열린 조건 둘은 진마씨도 같은 자리에서 걸리는지 보고 한 번에 고치는 게 싸다.

## 검토했지만 택하지 않은 안
- #1376을 지금 넣음: 원어민이 짚은 어색함은 줄지만 Ⓑ와 어긋나고 확인 없는 화면 변경이 된다.
- #1376을 닫고 "알고 있는 것"으로만: 이미 감수한 줄을 다시 써야 해서 버리는 일이 생긴다.