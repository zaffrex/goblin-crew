---
schema: 1
id: 426e72e9-d634-4410-bfd5-e6274a401cb1
title: 쭉이 든 물건 안 맞음 글은 첫 줄에 `おろさな`를 넣고, 빨래방 고장 건조기의 화면 폴백 ①을 지워 엔진 폴백 ②로 모은다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: held-item-fallback
scope: [content/text/ja.json, content/characters.json, content/screens/laundromat.json]
supersedes: 4c31dffc-1310-476b-b2d0-2144895c753c
related: [4c6e0105-1f9b-43ce-9d34-7695e458775c]
revisit_when: Mia나 진마씨가 `満席` 줄을 어색하다고 하면 비유 없는 `おっとっと、サオの先が\nふさがってる。おろさな`로 바꾼다. 진마씨가 Ⓐ·Ⓒ를 고르면 이 PR을 닫고 결정 4c31dffc로 돌아간다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1181
---
## 결정
결정 4c31dffc의 엔진 부분(폴백 ② `item_held`, 쭉이 전용 키, 파티 아이템·내려놓기 모양은 `item`, 두 번째 줄 셈은 대상별, 상태·BFS·힌트 ② 셈 변화 0)은 **그대로 이어받는다.** 바뀌는 것 둘:
- 글: `char.jjuk.hands_full` = `おっとっと、サオの先、\n満席や。おろさな`, `_again` = `あーあ、\nまだ満席やん`. 4c31dffc의 "`おろす`는 안 넣음"을 뒤집는다. 두 번째 줄 셈이 대상별이라 대상을 바꾸면 늘 첫 줄이 나오므로 `おろす`는 첫 줄에 둔다.
- 빨래방 `fallbacks.dryer_3.item`(v2 ⓕ에서 남은 것)과 화면 키 `laundromat.hands_full*`를 지운다. 고장 건조기도 엔진 폴백 ②가 받아 배지가 깜빡인다.
- 진마씨 Ⓑ(묶음 7 선택지)일 때만 머지한다. 설계 원본 `docs/design/screens/laundromat-v3.md` 17절, 팀 기록 `docs/decisions/2026-12-02-held-item-put-hint-blink.md` "다시 본 결과".

## 이유
- held-item 결정의 다시 볼 조건 "5클릭 초과 → 글에 `おろす`"에 닿았다(빨래방 v3 7-3, 폴백 뒤 놓기까지 8클릭).
- 7-3 첫 막힘(고장 건조기)은 화면 폴백 ①이라 `source`가 `hotspotFallback`이고, 배지 깜빡임은 폴백 ②(`characterFallback`)에서만 켜져서 안 깜빡였다. 로컬 장면 테스트로 확인했다(지움 전 깜빡임 0 → 지운 뒤 깜빡임).

## 검토했지만 택하지 않은 안
- 줄에 든 물건 이름(`100円`)을 넣기: say 글은 `{item}` 채우기를 안 해서 엔진 일이 든다. 장대 "끝"을 말하는 것으로 충분하다.
- 비유 없는 `ふさがってる。おろさな`: 더 안전하지만 웃음이 없다. 어색하다는 보고가 오면 이것으로 바꾼다.