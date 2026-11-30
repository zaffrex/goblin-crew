---
schema: 1
id: ace0c07b-3ee4-4433-8d07-b02279e37fa9
title: 빨래방 C7 낀 동전의 "왜"는 ⑤ 줄·상태 라벨 `詰まった洗濯機`·⑥ 결과 줄 `震えた`로 잇고, 마지막 판 결과 줄은 `すき間からカギが戻った！`로 바꾼다
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: laundromat-text
scope: [content/text/ja.json, content/screens/laundromat.json, docs/design/screens/laundromat-v2.md]
supersedes: 72bb7b22-1990-4407-ba2b-3bd07c7e1440
revisit_when: 재확인 회차에서 ⑤·⑥ "왜"가 또 "모름"이거나, 아니오 0(뻔함)이거나, 끝 카드 결과 줄이 또 "뜻 모름"일 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 마지막 판 끝 카드 구조는 그대로다: `cardLines` 마지막 판 = `[<id>.clear_card(있으면), "ui.end"]`, `ui.end` = `おしまい！\n遊んでくれてありがとう`. **바뀌는 것은 `laundromat.clear_card` 문구만**: `今度こそカギが戻った！` → `すき間からカギが戻った！`(12자).
- C7(낀 동전): `laundromat.washer_coin_stick` = `あっ！100円、\n途中で詰まってもうた`, `washer` `variants` `coin.stuck` 줄 이름 `washer_coin` = `詰まった洗濯機`(결정 N5 ③의 상태 라벨), `washer_poke_coin` = `あっ！詰まった100円、\n押しても戻ってくるやん`, `washer_rattle_go` = `ひゃっ、洗濯機が震えた！\n…100円、入りました！`. 어색 보고 줄: `coin_stomp` = `…踏んだら、\n100円が跳ねただけだ。`, `coin_squeak` = `ひゃっ…\nチャリンとも言いません`.
- 「押しても戻ってくる」의 위치는 Luna N5 3px 들썩임(새 칸 0)이 맡는다.
- 팀 기록은 `docs/decisions/2026-11-30-laundromat-c7-why-lines.md`, 설계 `docs/design/screens/laundromat-v2.md` 16-12절이 우선이다.

## 이유
- 「今度こそ」가 받던 시작 카드 `カギがまた外へ`가 v2에서 `カギがすき間から外へ！`로 바뀌어 받을 말이 없어졌다. Mia 2-1·3-1·3-2 세 번 연속 "뜻 모름". 새 줄은 시작 카드를 되받는다.
- C7 "왜"가 세 번 연속 비었다. 글은 PM 뻔함 가드대로 "왜 안 되나 / 무엇이 일어났나"까지만 말하고 누가·어떻게는 말하지 않는다.

## 검토했지만 택하지 않은 안
- 글만(위치를 못 보임), 그림만(⑤·⑥ 이유가 빔).
- `店のカギが戻った！`: 더 짧지만 시작 카드와 안 이어진다. 또 뜻 모름이면 이쪽으로.