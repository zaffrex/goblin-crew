---
schema: 1
id: 4031f4f8-b951-4568-8fc0-b8f5183a04f8
title: 빨래방 v2 클리어는 젖은 수건으로 틈 밖 열쇠를 덮어 끌어오고 ノビー `取ったで！\n店のカギや！` 한 줄 뒤 셔터 roll_up으로 끝낸다
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-clear
scope: [content/screens/laundromat.json, content/text/ja.json]
supersedes: 14d7ce03-1173-40c1-9a9b-4d06247f4972
related: [498efd4d-7252-460c-b273-eb51b0fdee0e]
revisit_when: 시트 PR에서 gap.towel_cover + gap.towel_drag + 대사 + roll_up 합이 H6 8초(480틱)를 넘거나, Mia·진마씨가 클리어에서 열쇠가 돌아온 걸 못 읽을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1031
---
## 결정
- `laundromat` 클리어 규칙은 `gap_drag`(쭉이가 젖은 수건을 든 채 `gap`에 `item`, `chain: use`)다. 연출은 `common.stretch` → `gap.towel_cover`(N8 젖은 색, 열쇠를 덮음) → `gap.towel_drag`(N9, 패가 수건 끝에 대롱) → ノビー `laundromat.clear_key` = `取ったで！\n店のカギや！` → `shutter.roll_up`.
- 이전 클리어(`duct_unstick`: 둥지 모자·까치 앉기, プピ `clear_magpie` `先輩、住みつかれてます！`)는 쓰지 않는다. `laundromat.clear_magpie` 키를 지운다.
- `clear_card`(`今度こそカギが戻った！`)는 그대로다.

## 이유
- 설계 `docs/design/screens/laundromat-v2.md` 7-1절: 정답 길에서 덕트·둥지 줄이 빠져(9-3) 옛 클리어 그림의 전제가 없다. 사슬 마지막 고리(⑧ 젖은 수건 × 열쇠)가 그대로 클리어가 되어야 "알고 나면 당연"이 닫힌다.
- 대사는 화면 1 열쇠 줄(`magpie_nest.key_got`)과 같은 틀이라 "또 되찾았다"를 기억으로 잇는다.

## 당시 상황과 제약
- 새 anim 2개는 #1067 남은 칸(N9)·시트 PR 전이라 시트에 없다. 길이는 추측 5~6초이고 `tests/art/laundromat-timing.test.ts` 480틱 잠금은 시트 PR에서 다시 잰다.