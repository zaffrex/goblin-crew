---
schema: 1
id: 190e5686-206d-48e7-a463-5bd9af646461
title: ズッシー 대사 첫머리를 한 화면에서 `…踏んだら、` 한 말로 몰지 않고, 스테이지 5는 정답 밖 5줄만 몸 쪽 말로 돌리며 스테이지 4는 Mia 묶음 1 뒤에 본다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: ja-text-speaker-voice
scope: [content/text/ja.json, docs/design/ja-text.md, docs/design/screens/*.md]
related: [ebed71b0-90a1-4a3e-8315-5d018e80f2d9, 229a963f-ffe2-4ae2-baa4-1665ad165500]
revisit_when: "스테이지 4 Mia 묶음 1(#1673) 판정 뒤: Mia가 ズッシー 반복을 짚으면 4의 정답 밖 줄도 같은 식으로 맞추고, 몸 쪽 말 줄이 어색하다고 짚히면 그 줄부터 되돌린다"
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1679
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- ズッシー가 물건 변화를 말하는 줄은 결정 ebed71b0대로 자기 몸·동작에서 시작하되, 한 화면에서 그 첫머리를 `…踏んだら、` 한 말로 몰지 않는다. 몸 쪽 말(`…四股を踏んだら、` `…足を下ろしたら、` `…体重をかけたら、` `…足の横で、` `…腹まで響いた。`)로 돌린다. `docs/design/ja-text.md` 3절 ズッシー 규칙 아래 한 줄로 적었다(성격 칸 그대로, 작가 L0).
- 첫 적용은 스테이지 5 `shop_tree` 정답 밖 5줄(`tree_stomp`·`tree_stomp_bare`·`mailbox_stomp`·`plug_stomp`·`bucket_drop`, PR #1679). 정답 길 줄(`sock_awning_stomp`)은 글자 수가 틱이라 그대로 두고, 바꿀 때는 H5 표를 같이 본다.
- 스테이지 4 `rooftop_scarf`는 Mia 묶음 1(#1673) 비교 표본이라 지금 안 바꾼다.

## 이유
- 12/15 셈: 스테이지 4 ズッシー 15줄 중 10줄, 5는 11줄 중 7줄이 `…踏んだら、`로 시작해 4 → 5를 이어 하면 같은 첫머리를 17번 본다. 화자는 보이지만 보고서처럼 들려 옛 판(`…尻が冷たい。` 등)보다 성격이 준다.
- 5는 아직 Mia가 안 봐서 바꿔도 표본을 흐리지 않고, 4는 묶음 claim(12/17) 직전이라 건드리면 비교도 잃고 판 확인도 다시 해야 한다.

## 검토했지만 택하지 않은 안
- 4·5 둘 다 Mia 기록을 본 뒤 고침: 5 묶음 전에 고칠 수 있는 걸 미뤄 같은 반복을 두 번 재게 된다.
- 4·5 둘 다 지금 고침: 4 묶음 claim 직전 `content/` 변경이 늘고, 반복이 실제로 거슬리는지 볼 표본이 없어진다.
- 숫자 상한(한 화면 N줄 이하): 줄 수가 화면마다 달라 기준이 흔들려 글 규칙으로만 둔다.