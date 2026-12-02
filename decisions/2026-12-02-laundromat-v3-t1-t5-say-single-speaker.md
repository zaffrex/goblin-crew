---
schema: 1
id: 0170c4d1-597d-41d2-8e61-38b7753c0d92
title: 빨래방 v3 T1·T5 두 번째 줄은 엔진 say 모양(화자 하나)에 맞춰, T1은 ズッシー가 같은 탓을 다시 우기고 T5는 プピ가 말한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-dialogue
scope: [docs/design/screens/laundromat-v3.md, content/screens/laundromat.json, content/text/ja.json]
related: [b936a462-846c-4a21-a2e2-2cd433cb403f]
revisit_when: 엔진 say에 횟수별 화자 바꾸기가 생기거나, Mia·진마씨가 T1 두 번째 ズッシー 줄을 "말이 많다"·"어색하다"로 짚을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1228
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 빨래방 v3 T1(ノビー × 틈, `gap_poke`)은 매번 ノビー 줄 → ズッシー 줄 두 말풍선을 낸다. 두 번째 판의 ズッシー 줄은 `laundromat.gap_blame_again` = `…やっぱり、\nノビー。`로, 같은 탓을 또 우기는 웃음으로 쓴다.
- T5(プピ × 깬 까치, `magpie_squeak_awake`) 두 번째 줄은 이야기 글의 ノビー 대신 プピ가 말한다: `laundromat.magpie_squeak_again` = `さっきは口を開けて\n落としましたよね…`.
- 설계 원본은 `docs/design/screens/laundromat-v3.md` 7절(PR #1228)이다.

## 이유
- `say`는 화자 하나에 횟수별 글 배열(`src/core/puzzle/types.ts`)이라, 두 번째 판에만 다른 화자 줄을 넣거나 한 화자 줄을 빼는 모양이 없다.
- T5 줄은 "R1 그림 뒤에 짚는 추론"(결정 b936a462)이면 되고 화자가 누구냐는 정답지에 안 걸린다. ノビー 추론 줄은 T7 두 번째(`タダやと無理か…`)가 맡는다.

## 검토했지만 택하지 않은 안
- 대사 전용 플래그로 T1 첫 판만 가르기: 퍼즐 상태가 늘고 BFS 노드가 는다.
- 엔진에 횟수별 화자를 더하기: 코어 PR이라 v3 JSON 일정에 비해 크다.