---
schema: 1
id: b0b51aff-3868-47d4-a123-6b5cfa9f3228
title: 빨래방 v3 T4 세모 걸림은 J2 한 칸(82,219, hold)으로 하고, 연출 순서는 pull_back 없이 stretch → triangle_jam → rattle → 대사로 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: laundromat-v3-r3
scope: [art/scenes/laundromat.mjs, content/screens/laundromat.json, tests/art/laundromat-timing.test.ts]
related: [b3b552df-9a5d-4b87-9b05-e8d80353ab32, b9a9270b-6b6f-450d-9e54-eee9ec141d9b, 6f4df84b-726c-46db-8f4c-f8ecec71a0c9, 3ffe0448-2edc-4123-9e37-3b5b0f563d6e]
revisit_when: Mia 묶음 7 이후 T4를 한 회차에서 "셔터가 그냥 흔들렸다"류로 적거나, 세모가 장대 끝에서 틈으로 "순간이동"했다고 적으면 (나) pull_back 앞붙이기 또는 J1을 다시 본다
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1344
  - pr: zaffrex/goblin-crew#1340
  - issue: zaffrex/goblin-crew#1243
---
## 결정
- 빨래방 v3 T4(`gap_hook_triangle`, ノビー 든 세모 × 틈)에 `gap.triangle_jam`을 넣는다. 칸은 J2 한 칸뿐이다: 깃털 없는 바닥 세모(40×26)를 틈 자리 **82,219**(밑변 외곽선 y 244 = 셔터 아래 끝 줄)에 길바닥 열쇠(O1)와 같이 그린다. `ms [60]`, `hold: true`. `inGap`으로 자르지 않는다(판 앞에 걸린 그림).
- show 순서는 Theo (가): `common.stretch` → `gap.triangle_jam`(stretch 칸 신호로 99틱) → `fx rattle shutter`(장대 연출 끝 138틱) → 대사. `pull_back`은 붙이지 않는다.
- 손그림 0, 시트 +1(R1 장부 95 → 96).

## 이유
- J1(4px 밀어 넣기, 120ms)은 장대 끝에서 틈 앞으로 크기까지 바뀌며 약 80px 넘어오는 순간에 묻혀 칸 값을 못 한다.
- x 82는 오른쪽 발 137에 선 쭉이 몸(≥ 122)을 안 덮는다(84면 2px 덮음).
- (나) `pull_back`을 앞에 붙이면 세모는 틈에 남는데 장대만 접혀 "당겨 뺐다"로 읽히고, 대사 뒤 세모가 장대 끝으로 돌아오는 순간과 뜻이 거꾸로 겹친다. 덜컹도 더 늦어진다(Theo 추측 약 +60틱).
- 로컬 `--no-bubble` 사진(D1)에서 (가)는 1600ms 세모 걸림 → 2300ms 셔터 덜컹 순서로 보였고, 매 틱 세모는 하나였다.

## 당시 상황과 제약
- R3 원인 낱말 "(틈보다) 높음"이 T4 대사에만 있어 다섯 회차 ○ 0이었다(묶음 6 불통과 고칠 안 ②, 설계 `docs/design/screens/laundromat-v3.md` 16-7).
- 칸 신호 하나가 이벤트 둘을 띄우는 건 바람만 되어서, 걸림과 덜컹을 같은 틱에 맞추려면 엔진 일이 든다.

## 검토했지만 택하지 않은 안
- (나) `stretch → pull_back → triangle_jam → rattle`: 위 이유.
- (다) rattle을 jam과 같은 신호에 띄우기: 엔진 변경 + 새 결정이 필요해서.
- J1 + J2 두 칸: J1이 안 보여서.

## 리스크
- 덜컹이 걸림보다 0.65초 늦어 "부딪혀서 덜컹"보다 "걸린 다음 흔들림"으로 읽힐 수 있고, 그동안 빈 장대가 셔터 가운데 높이에 떠 있다.
- T4를 안 하고 바로 밟는 길에서는 이 칸을 못 본다.