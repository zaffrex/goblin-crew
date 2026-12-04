---
schema: 1
id: 176cbb05-e598-4f09-855f-fce87df2c316
title: 빨래방 v3 묶음 3 뒤 어색한 8줄을 고치고, gap_poke는 サオ·닫힌 셔터 탓, gap_blame은 `…リモコン、踏んだ。置いたのは、ノビー。`로 받는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: laundromat-text
scope: [content/text/ja.json, docs/design/screens/laundromat-v3.md]
supersedes: 45437cc6-db16-4e8d-bc38-53bb05ace7e5
related: [0170c4d1-597d-41d2-8e61-38b7753c0d92, 57978517-f9a2-45ed-b5f0-5a51da84d413, ebed71b0-90a1-4a3e-8315-5d018e80f2d9]
revisit_when: 묶음 4 Mia가 바뀐 줄 중 하나를 다시 어색하다고 적거나, hanger_shake 8자 줄이 휴대폰 가로에서 깬 까치(단서)를 가린다고 Luna가 잴 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1181
---
## 결정
Mia 묶음 3(#1243 3-1·3-2)이 짚은 줄과 PM 판정 4절 목록을 고친다. 규칙·플래그·그림 칸 변화 0, 원인 낱말 없는 줄만이다. 설계 원본은 `docs/design/screens/laundromat-v3.md` 13-7절.
- `magpie_squeak_again`(プピ) = `音じゃ、\nもうダメみたいです…` (전: `さっきは口を開けて\n落としましたよね…`. R1 원인 낱말이 든 줄이라 뺌. 화자 プピ는 결정 0170c4d1 그대로)
- `hanger_shake`(ズッシー, K1도 같이 씀) = `…踏んだら、\nハンガーが落ちた。` (결과만 더함)
- `gap_poke`(ノビー) = `あかん、サオが入らへん！\nシャッター閉めたん誰や`
- `gap_blame`(ズッシー) = `…リモコン、踏んだ。\n置いたのは、ノビー。` (결정 45437cc6의 `…踏んだけど、置いたのは、ノビー。`를 바꿈)
- `soap_squeak` = `うわわわ！\n自販機がブーンって…`, `gap_squeak` = `…外には、\nだれもいないみたいです`, `shutter_stomp` = `…持ち上がらない。\n顔から転んで、痛い。`, 라벨 `name.magpie_coin` = `ごきげんなカササギ`

## 이유
- Mia(일본어 첫 플레이어)가 짚은 줄은 이유를 따지지 않고 먼저 고친다(퍼즐 역할 규칙).
- `gap_poke`의 `リモコン踏んだん誰や`가 열쇠 얘기 중 갑자기 리모컨으로 들려 3-1·3-2 둘 다 헷갈렸다. 탓을 눈앞의 닫힌 셔터로 옮기고, 리모컨은 ズッシー 받아치기에서 "셔터를 닫은 건 내가 밟은 리모컨"으로 잇는다. 그래서 `gap_blame`도 같이 바꾼다.
- `magpie_squeak_again`·`hanger_shake`는 R1·R2 줄 근처라 원인 낱말(부리를 벌림·걸쳐짐·흔들림)을 넣지 않는다(결정 57978517, 대사 땜질 금지).

## 검토했지만 택하지 않은 안
- `hanger_shake`를 Mia 예 `ハンガーが落ちてきた`(10자)로: `てきた`가 출처(위)를 대사로 말해 원인 쪽으로 한 걸음 가고, 말풍선도 더 넓어진다. 출처는 K8 그림(깃털 달린 옷걸이)이 맡는다.
- T5 둘째를 `プピッじゃ、…`로: 이름 `プピ`로 읽힐 수 있다(ja-text 3절 `ui.faint` 메모).
- `gap_poke`를 Mia 예 `あかん、届かへん！`로: T1의 "안 들어감(얇아야 함)" 단서가 사라진다.