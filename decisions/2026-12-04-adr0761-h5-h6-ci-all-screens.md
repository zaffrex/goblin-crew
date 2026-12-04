---
schema: 1
id: b6775f73-9969-4989-9d14-ff9e3ae119ff
title: ADR-0761 H5·H6를 모든 화면 CI 검사로 막고, 담백한 판은 테스트 옆 표 H5_PLAIN에 적어 원래 규칙과 두 번 돌린 틱 차이로 잰다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: adr0761-length-check
scope: [tests/art/adr0761-timing.test.ts, content/screens/*.json, content/text/ja.json, docs/adr/0761-funny-beats-on-solution-path.md, docs/design/screens/*.md]
supersedes: ff3c61eb-a9bb-4c5a-80ee-e8f6aac10e13
related: [a7c048fc-f1f5-4c8b-af45-19ccb484776b, 6182ce95-8bd8-4be7-b960-0f64e9a2021d, 5b68be9e-cfa7-4789-9fab-2b1c13a451b1, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: KNOWN_OVER에 새 줄을 넣어야 하는 PR이 나오거나, Mia 관문에서 표의 담백한 판에 넣은 줄이 원인이 아니라는 판정이 나오거나, 검사가 2분을 넘을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1294
  - issue: zaffrex/goblin-crew#1209
---
## 결정
- 결정 ff3c61eb(빨래방 v3 범위의 "담백한 판 = 가장 짧은 성공 줄 포함, 덧붙인 농담 줄·글자 fx는 90틱 안")을 **배포 순서 화면 전부**로 넓히고, 찾아보기 대신 CI 검사로 막는다. `tests/art/adr0761-timing.test.ts`.
- **잴 규칙**: `solution` 리플레이에서 맞은 규칙 + 플래그·물건·손을 바꾸는 규칙(`set`·`give`·`take`·`pick`·`put`). 클리어 규칙(`exitFlag`를 켬)·`decoy.`·게이지만 바꾸는 규칙은 뺀다. 정답 밖 규칙(빨래방 선제 길)은 BFS 최단 길로 간다.
- **담백한 판**은 화면 JSON이 아니라 테스트 옆 표 `H5_PLAIN`(`화면/규칙` → 남길 show 줄 `anim:대상.이름`·`fx:효과@대상`·`say:글키#줄`)에 적는다. 표에 없는 줄은 전부 덧붙임이다. 표에 없는 잴 규칙이 생기면 실패한다. 되돌리는 규칙은 `skip: 이유`.
- **재는 법**: 같은 길을 실제 탭으로 두 번 돌려(원래 규칙 / show를 표 줄로 줄이고 말풍선을 그 줄만 남긴 규칙) 마지막 탭 → 대기열 빔 틱 차이 ≤ 90. 처음 볼 때만.
- **H6**: `solution` 마지막 탭 → 카드 ≤ 480틱(`park_fountain` 720틱). 마우스·터치.
- 지금 넘는 곳은 `KNOWN_OVER`로 지금 값에 잠근다(같으면 통과, 늘면 실패, 줄면 값을 고치라고 실패): `magpie_nest/magpie_squeak_down` 122, `park_fountain/duck_alarm` 330, `laundromat/gap_hook` 97.
- 표를 바꾸는 PR은 Luna나 Theo가 "이 줄을 빼도 원인이 보이나"를 리뷰한다(Mia 관문 원인 낱말 칸 기준).

## 이유
진마씨 12/4 제안 4 "H5·H6 길이는 이미 두 번 넘었으니, 찾아보길 기다리지 말고 검사로 막자". ADR-0761 5절 다시 볼 조건(같은 숫자를 두 번 넘김)에 닿았다. 줄 길이 합 셈은 칸 신호·이어 시작 겹침을 못 본다. 실제로 R4 `gap_hook`은 셈 78틱(a7c048fc)인데 실측 97틱이다. `ピシッ`이 대기열에 끼면 `gap.lean_glint`가 말풍선과 겹쳐 이어 시작하지 못해(5b68be9e) 19틱이 더 붙는다.

## 검토했지만 택하지 않은 안
- JSON show 줄에 `extra: true` 표시: `ShowItem` 타입이 바뀌어 코어 PR이 되고, 표시를 빼먹으면 덧붙임이 조용히 담백한 판으로 통과한다(Kai).
- 줄 종류로 자동 가르기(verb 글자 fx·물건 anim은 담백): 비둘기 앉기처럼 물건 anim이 원인일 때도, 건조기 burst처럼 농담일 때도 있어 못 가른다(Kai).
- 줄 길이 더하기 셈: 겹침을 못 봐서 R4를 78로 잘못 센다.

## 당시 상황과 제약
Kai 정의는 #1294 2026-12-04 코멘트. #89 숫자에 안 섞이게 12/7 00:00 KST 뒤 머지한다. JSON 단계 검사라 설계·이야기 글 단계(#1209)는 못 잡는다(#1290이 맡음).