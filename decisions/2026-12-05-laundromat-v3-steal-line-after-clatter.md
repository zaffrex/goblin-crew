---
schema: 1
id: f817dacd-faa6-4103-ac15-9837a2dba504
title: 빨래방 v3 R4' 도둑질 줄 `あっ、カギ！`은 snatch 바로 뒤가 아니라 옷걸이 쓰러짐·カシャン 뒤, 까치 바구니로 날기 앞에 두고, H5 셈 밖 판정은 그대로다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: laundromat-v3-h5
scope: [content/screens/laundromat.json, content/text/ja.json, docs/design/screens/laundromat-v3.md]
supersedes: ffe1b4c0-42e8-4007-98d8-92edcb57e335
related: [ff3c61eb-a9bb-4c5a-80ee-e8f6aac10e13, 82501dad-ad0c-45a2-bc9c-bf10f36bb666, c8f0a1d4-7fbb-45aa-ba3b-ba42467da20d, a7c048fc-f1f5-4c8b-af45-19ccb484776b, 902de2e3-7ae0-49cf-81f6-ac6ac7829951]
revisit_when: Mia가 채 가는 순간을 또 무언으로 적거나(외침이 0.5초 늦은 탓인지 본다), 이 줄에 둘째 줄·글자 fx를 붙이거나, Mia가 R4 뒤 "기다림이 길다"를 적을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1323
  - pr: zaffrex/goblin-crew#1333
  - pr: zaffrex/goblin-crew#1336
---
## 결정
- `gap_hook` show에서 ノビー `laundromat.gap_hook_steal` = `あっ、カギ！`(6자)의 자리는 `magpie.snatch` → `gap.lean_fall` → `clatter_text`(カシャン) **뒤**, `magpie.fly_basket` **앞**이다. 열쇠를 문 까치가 쓰러진 옷걸이 위에 멈춘 동안 외치고, 그다음 날아간다.
- 나머지는 ffe1b4c0 그대로다: R4' 결과를 알리는 가장 짧은 줄이라 ADR-0761 H5 담백한 판(ff3c61eb), 1.5초 셈 밖, R4 덧붙임과 합치지 않음. 줄은 하나만, 글자 fx 없음, 원인 낱말 없음, `gap_hook_keep`(선제 길)에는 안 넣는다.
- 길이: R4 탭 → 대기열 빔 504 → 612틱(+108, 마우스·터치 같음), 선제 길 404틱 그대로.

## 이유
- `snatch` 바로 뒤에 두면 줄이 도는 108틱 동안 `snatch` hold 마지막 칸(부리에 열쇠)과 `gap.lean` hold 칸(옷걸이에 열쇠)이 둘 다 남아 화면에 열쇠가 2개다. 82501dad가 봐준 겹침은 1틱뿐이고, `tests/art/laundromat-timing.test.ts` "열쇠는 매 틱 딱 하나"가 109틱으로 실패한다.
- `lean_fall` 뒤면 옷걸이 칸에 열쇠가 없어 열쇠는 부리의 1개뿐이다. c8f0a1d4의 "도둑질 `snatch` 뒤"와도 맞는다.

## 당시 상황과 제약
PM 판정 #1333(ffe1b4c0)이 머지된 뒤 Theo가 JSON PR #1336에서 줄을 넣다가 열쇠 2개를 테스트로 찾았다. 설계 15-8 ②의 "snatch 바로 뒤"는 그림 겹침을 재기 전에 적은 자리였다.

## 검토했지만 택하지 않은 안
- `snatch` 바로 뒤 + `gap.lean`을 줄 앞에서 풀기: `lean_fall`(옷걸이 쓰러짐 + カシャン)을 줄 앞으로 당기는 것과 같아져 결국 이 안이다.
- `lean_fall` 바로 뒤, カシャン 앞: カシャン 글자가 쓰러짐보다 108틱 늦게 떠서 소리와 그림이 끊긴다.

## 리스크
채 가는 순간보다 カシャン 30틱(0.5초) 늦게 외친다.