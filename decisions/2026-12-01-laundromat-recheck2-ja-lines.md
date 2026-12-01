---
schema: 1
id: c1f8e43d-3a86-40ae-b468-dbf20401f0e6
title: "빨래방 재확인 2 어색한 5줄을 고친다: coin_squeak는 `100円は、鳴きませんね`, T7 두 번째는 `力じゃ、ないな。`로 한 걸음 더 준다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-text
scope: [content/text/ja.json, content/screens/laundromat.json, docs/design/screens/laundromat-v2.md]
supersedes: 191be682-eb9d-47af-b3fd-870f8630fcfa
related: [ebed71b0-90a1-4a3e-8315-5d018e80f2d9, 348c1393-bad0-4bd1-9913-3dc28a3e291e, 669d8e83-c6bd-49c2-8b7e-1eba4ba5fa27]
revisit_when: 진마씨 플레이나 다음 Mia 회차에서 이 줄들이 또 어색하다고 나오거나, ⑥ 앞에 `力じゃ、ないな。`를 보고 プピ를 썼다며 뻔하다고 할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 결정 191be682의 내용은 `coin_squeak` 한 줄만 빼고 그대로 이어받는다(⑤ `washer_coin_stick`, `towel_wring`, `gap_poke`, `clear_card`, 라벨 `washer_coin`, `washer_poke_coin`, `coin_stomp`. `washer_rattle_go`는 이미 결정 348c1393의 `washer_puff_go`로 바뀜).
- 바뀌는 줄(대사 5줄, 규칙·플래그·그림 칸 변화 0):
  - `laundromat.coin_squeak` = `ひゃっ…\n100円は、鳴きませんね` (전 `チャリンとも言いません`)
  - `laundromat.towel_puff` = `あれ？\nこのタオル、軽いです` (전 첫 줄 `ひゃっ！`)
  - `laundromat.dryer_stomp` = `…頭に、靴下。\n…そっと元に戻した。` (전 `…乾燥機に戻した。`)
  - `laundromat.washer_thud` = `…足が、しびれた。\n洗濯機は、動かないな。` (전 `洗濯機のほうが重い。`)
  - `laundromat.washer_thud_again` = `…やっぱりしびれた。\n力じゃ、ないな。` (전 `外からじゃ無理だ。`)
- 설계 원본은 `docs/design/screens/laundromat-v2.md` 16-14절이다.

## 이유
- Mia 재확인 2-1·2-2(빌드 `219e6bc`·`5538bef`) "어색한 대사" 5줄. 원어민이 짚은 줄은 이유를 따지지 않고 먼저 고친다(작가 규칙).
- `coin_squeak`는 설명조라 プピ 말투가 아니라는 지적. 고무 닭처럼 울길 기대한 プピ의 맞장구로 바꾼다.
- `washer_thud_again`은 2회 다 같은 말이라 "뭐가 모자란지" 안 보였다(2-2 막힌 곳 3). `力じゃ`는 ノビー 밀기와 ズッシー 쿵을 같이 지우는 한 걸음이고 먼지·바람·소리 낱말은 없다. 소감 2회 다 "어려웠다", 새 ⑥ "예상함" 0/2라 받아들인다.
- `dryer_stomp`는 「乾燥機」가 어느 기계인지 몰라서 기계 이름을 뺀다. 자기 동작에서 시작한다(결정 ebed71b0).

## 검토했지만 택하지 않은 안
- `washer_thud_again`을 Mia 예 `踏むだけじゃ動かない`로: "다른 걸로 밟으면?"까지만 가서 한 걸음이 안 된다. 진마씨 플레이에서 뻔하다고 나오면 이 쪽(`踏むだけじゃ、動かない。`)으로 한 단계 내린다.
- `coin_squeak`를 `100円玉は、鳴きません`(Mia 예 그대로): 다른 줄이 모두 `100円`이라 맞추고, プピ의 `ね`로 말투를 살렸다.