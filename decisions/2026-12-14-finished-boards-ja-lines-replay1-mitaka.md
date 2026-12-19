---
schema: 1
id: e927611c-a12d-44e0-b9c7-50fe6edbbf77
title: 끝낸 두 판 대사 8줄을 고치고, 빨래방 R4 ノビー 줄은 허세 `わざとや` 대신 뽐내기 `釣れた！\n見たか！`(4/4자, H5 그대로)로 쓴다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: laundromat-text
scope: [content/text/ja.json, docs/design/screens/laundromat-v3.md]
supersedes: 1630320c-069b-4c82-9e6e-0c64f99753fe
related: [6c40f89c-7a49-4fa2-b764-f09488286319, 176cbb05-e598-4f09-855f-fce87df2c316, a7c048fc-f1f5-4c8b-af45-19ccb484776b, a0cedad7-ef73-4111-8609-2ae3a3f55616, ebed71b0-90a1-4a3e-8315-5d018e80f2d9]
revisit_when: 재플레이 2나 진마씨 플레이에서 바꾼 줄이 또 어색하다고 적히거나, `見たか！`가 "밋밋하다"로 적힐 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1574
  - issue: zaffrex/goblin-crew#1614
---
## 결정
#1574 Kai 점검 p2 3줄과 #1614 재플레이 1 Mia 어색한 대사 4줄을 한 대사 PR로 고친다. 규칙·플래그·그림 칸·정답 길 변화 0. 팀 기록은 `docs/decisions/2026-12-14-finished-boards-ja-lines-replay1.md`, 설계는 `laundromat-v3.md` 20절.
- `laundromat.gap_hook` = `釣れた！\n見たか！` (전 `わざとや`, 1630320c를 대체). 글자 수 같아 H5 실측 81틱 그대로. 1630320c의 나머지(`ピシッ` 유지, 움직임·자리·칸, 다시 넘으면 `ピシッ`부터 뺌)는 이어받는다.
- `laundromat.magpie_wake` = `ひゃっ！\n起こしてごめんなさい！`
- `laundromat.magpie_stomp_awake` = `…四股踏んだら、\nにらまれた。`
- `laundromat.magpie_squeak` = `あれ？あの子、\nもう慣れちゃいました` (6c40f89c의 이 줄을 바꿈)
- `laundromat.gap_squeak` = `…外には、\n誰もいないみたいです` (176cbb05 줄의 한자만)
- `laundromat.magpie_poke` = `あっ、\nそっぽ向かれた`
- 새 키 `magpie_nest.spot_taken.ppik` = `先客がいます…`
- `magpie_nest.nest_no_answer` = `あれれ？巣は返事しません…\nカササギさんかな？` (재플레이 2 PM 표 2번, プピ 소리를 둥지에 낸 시도의 대상을 까치로 돌림. `hook_pecked`는 둔다)
- `現金なやつや`(a7c048fc)는 일부러 건 말장난이라 둔다.
- Mia 회차 중 머지 멈춤(a0cedad7)대로 드래프트로 두고 재플레이 2 판정 뒤 머지한다.

## 이유
팀 규칙은 Mia·진마씨가 어색하다고 짚은 줄을 먼저 고치는 것이다. `わざとや`는 옷걸이가 벽에 선 우연을 본 사람만 알아듣는 농담이라 Mia가 "누구의 무엇인지 모름"으로 적었다. 뽐내기로 바꾸면 바로 뒤 도둑맞는 낙차는 남고 H5도 같다.

## 검토했지만 택하지 않은 안
- Mia의 "자연스러운 예"를 그대로 넣기: `釣れた！…あっ、待てや！`는 까치가 채 가기 전에 나오는 줄이라 순서가 안 맞고, `近づいたら`는 ズッシー가 다가가지 않는다.
- `magpie_squeak`을 `もう驚いてくれません`으로: 6-2에서 `〜てくれません`이 "부탁처럼 들림"으로 걸렸던 꼴이다.
- `magpie_stomp_awake`를 `…踏んだら、`로 되돌리기: 18절에서 "무엇을 밟았나"로 걸렸던 줄이다.