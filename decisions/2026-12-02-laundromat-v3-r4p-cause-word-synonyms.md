---
schema: 1
id: 18751bd7-5026-45d9-a6d1-dae86ad2f0b7
title: 빨래방 v3 R4' 원인 낱말 "반짝이 좋아함"은 반짝이·예쁜 것·모으는 새를 같은 뜻으로 보고, "빨간 것"만이면 △로 판정한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: mia-why-gate
scope: [docs/design/screens/laundromat-v3-story.md]
related: [57978517-f9a2-45ed-b5f0-5a51da84d413, 469011b2-0602-4d2f-973b-23d9bd27c33e]
revisit_when: Mia 첫 회차에서 R4' "왜" 줄이 이 목록 밖의 말로 원인을 잡았거나, 둥지 병뚜껑 색·별 주기를 다시 바꿀 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1229
  - pr: zaffrex/goblin-crew#1227
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- Mia "왜" 관문에서 빨래방 v3 R4'(깬 까치가 열쇠를 채 감)의 원인 낱말 **반짝이 좋아함**과 맞댈 때:
  - "반짝이는 것·빛나는 것·예쁜 것을 좋아해서", "(둥지에) 물건을 모으는 새라서"는 **같은 뜻**으로 본다.
  - "빨간 것을 좋아해서"만이면 **△**다(색만 잡았고, 모으는 뜻이나 반짝이 뜻은 없음).
  - 둘째 낱말 "깨어 있음"은 따로 본다.
- Mia 첫 플레이 전에 고정하고 그 뒤에는 바꾸지 않는다(결정 57978517). 적은 곳은 `docs/design/screens/laundromat-v3-story.md` 2절 표 아래 줄이다.

## 이유
- #1227에서 둥지 병뚜껑이 빨간 왕관 색이 됐다(결정 469011b2). 회색 돌로 읽히던 문제는 풀렸지만, 별은 3초 중 0.4초만 떠서 그 밖의 시간에는 "빨간 것"으로 보인다.
- 까치가 둥지에 물건을 모으는 새라는 뜻을 잡았으면 원인은 잡은 것이다. 색만 말한 줄은 원인을 반만 잡은 것이라 △로 둔다.

## 검토했지만 택하지 않은 안
- "빨간 것"도 ○로 보기: 그러면 원인을 반짝이가 아니라 색으로 읽어도 통과해서, 관문이 너그러워진다.
- 판정을 Mia 회차 뒤로 미루기: 정답지는 플레이 전에 고정한다는 셈법에 어긋난다.