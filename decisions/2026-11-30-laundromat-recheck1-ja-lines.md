---
schema: 1
id: 191be682-eb9d-47af-b3fd-870f8630fcfa
title: 빨래방 C7 "왜" 줄은 그대로 잇되 ⑤ 줄은 `あっ！100円が\n途中で詰まってもうた`로, 짜기·틈 찌르기 줄은 주어를 넣어 고친다 (재확인 1 대사 감수)
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: laundromat-text
scope: [content/text/ja.json, content/screens/laundromat.json, docs/design/screens/laundromat-v2.md]
supersedes: ace0c07b-3ee4-4433-8d07-b02279e37fa9
related: [669d8e83-c6bd-49c2-8b7e-1eba4ba5fa27, ebed71b0-90a1-4a3e-8315-5d018e80f2d9]
revisit_when: 다음 Mia 회차나 진마씨 플레이에서 이 줄들이 또 어색하다고 나오거나, C7 ⑥ "왜"를 설계부터 다시 볼 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 결정 ace0c07b의 내용은 아래 한 줄만 빼고 그대로 이어받는다: 끝 카드 결과 줄 `laundromat.clear_card` = `すき間からカギが戻った！`(구조 `[<id>.clear_card, "ui.end"]` 그대로), 상태 라벨 `washer_coin` = `詰まった洗濯機`, `washer_poke_coin` = `あっ！詰まった100円、\n押しても戻ってくるやん`, `washer_rattle_go` = `ひゃっ、洗濯機が震えた！\n…100円、入りました！`, `coin_stomp` = `…踏んだら、\n100円が跳ねただけだ。`, `coin_squeak` = `ひゃっ…\nチャリンとも言いません`. 「押しても戻ってくる」의 위치는 Luna N5 3px 들썩임이 맡는다.
- 바뀌는 줄: ⑤ `laundromat.washer_coin_stick` = `あっ！100円が\n途中で詰まってもうた`(전 `あっ！100円、\n…`).
- 같이 고치는 줄: `laundromat.towel_wring` = `…踏んだら、水がジャーッ。\nちょうどいい重さだ。`, `laundromat.gap_poke` = `あっ！つついたら\nカギが逃げてくやん`.
- 설계 원본은 `docs/design/screens/laundromat-v2.md` 16-12-4절이다.

## 이유
- Mia 재확인 1(빌드 `8ac8632`) 어색한 대사: ⑤ 줄이 `100円、`에서 끊겨 읽기 불편, 짜기 줄은 무엇이 `ジャーッ`인지 모름. 두 줄 다 Mia가 준 예를 그대로 쓴다(원어민이 짚은 줄은 이유를 따지지 않고 먼저 고친다).
- 틈 찌르기 줄은 "무엇이 도망갔나 모름"이 다시 나와서 주어 `カギが`를 넣는다. "덮어 끌어라"는 두 번째 줄에 그대로 두어 뻔함 쪽으로 넘기지 않는다.

## 검토했지만 택하지 않은 안
- `あっ！\n100円、途中で詰まってもうた`: 둘째 줄이 14자를 넘는다.
- 짜기 줄을 `…水が出た。`로: 결정 669d8e83의 뻔함 쪽 뺄 순서 ②에 남겨 둔 안이라 지금 쓰지 않는다.