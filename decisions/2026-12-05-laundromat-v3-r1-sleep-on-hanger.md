---
schema: 1
id: c8f0a1d4-7fbb-45aa-ba3b-ba42467da20d
title: 빨래방 v3 새 R1 ②는 까치가 옷걸이를 깔고 자다 놀라 펄쩍 떠오르는 순간 옷걸이가 미끄러져 덕트에 걸리게 하고, 세로 덕트 쿵도 R2로 받는다 (진마씨 Ⓒ 12/5 15:16)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: laundromat-v3-r1
scope: [docs/design/screens/laundromat-v3.md, docs/design/screens/laundromat-v3-story.md, content/screens/laundromat.json, content/text/ja.json]
supersedes: 56b9b717-b31a-42b5-8f9a-ff15d5a1b3ff
related: [af6f5a30-69d7-4890-b5a7-020c0bf8525c, b936a462-846c-4a21-a2e2-2cd433cb403f, ff3c61eb-a9bb-4c5a-80ee-e8f6aac10e13, 90a1246f-e268-4206-9b83-1a2354735a5a, 2a0a6beb-0795-49fd-ac7e-133ef407d2d6]
conflicts: [85a437cc-bc7a-407c-b613-a9d68d8fa776, bbefaf3c-e3b3-4167-940e-eff82828bae4]
revisit_when: 다음 Mia 묶음에서 R1이 또 ×·△이거나(진마씨께 선택지), R6이 ×로 떨어지거나(복선 뺀 탓인지), R2 "예상했다"가 2회 이상일 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1323
  - issue: zaffrex/goblin-crew#1243
---
## 결정
- 빨래방 v3 R1의 원인을 "놀라 부리를 벌려 놓침"에서 **"까치가 깔고 있던 옷걸이가, 까치가 놀라 펄쩍 비키자 미끄러져 떨어짐"**으로 바꾼다. 설계 원본은 `docs/design/screens/laundromat-v3.md` 15절이다.
  - 행동 전 그림은 14절(거꾸로 세모 + 엎드린 까치) 그대로 쓰고, "깔고 잔다"로 읽는다.
  - `magpie_wake` show 순서는 그대로 두고, `magpie.gya`(= `fly_shelf` 칸 0) 칸을 8px 위로 옮겨 까치가 펄쩍 떠오른 채 옷걸이가 떨어지게 한다. R1 틱 변화 0.
  - 원인 낱말 안: **놀람 · 비킴(날아감)**. 읽기 판정은 PM이 다음 묶음 첫 플레이 전에 고정한다.
  - T3 줄: `…踏んでも、\nどかないな。` / `…もう一度踏んだ。\n…寝たまま、乗っかってる。`. `magpie_wake` 9자 줄은 그대로다.
- Ⓑ 몫(같은 빌드): 세로 덕트 핫스팟 `duct`(`乾燥機のダクト`)를 두고 ズッシー stomp를 R2로 받는다(`duct_stomp_doze`·`duct_shake`·`duct_stomp`). R4' 도둑질 `snatch` 뒤에 ノビー `あっ、カギ！`(`gap_hook_steal`, 한 줄)를 넣는다.
- 새 손그림 0, 새 시트 칸 1(`duct` 핫스팟 기본 칸). `duct` 상자 폭은 24px 이상(ADR-0007).

## 이유
- 묶음 4·5에서 Mia는 세 번 다 "놀라 비켰다 → 옷걸이가 움직였다"로 읽었다. 5-1에서는 누르기 전부터 `ハンガーの上の鳥`라고 불렀다. 30px 까치가 누워서 무언가를 무는 모습은 1배 정지 화면으로 보여 주기 어렵다(Luna). 그래서 그림 쪽을 원인에 맞추지 않고, 그림이 이미 말하는 쪽으로 원인을 옮긴다.
- 진마씨 Ⓒ: "Mia가 읽은 모양에 맞춰 다시 그림 + Ⓑ의 고침".
- 세로 덕트: K3 `ダクトの根元はどこや？`가 가리키는 곳인데 지금은 눌러도 말이 없다. 회고 #3 문제 "정답 동작을 하나만 받아 줬다"와 같다.

## 검토했지만 택하지 않은 안
- 까치를 덕트 끝에 앉혀 부리에서 세모를 매달기(Luna, 새 칸 1~2): "문 상태"를 보여 주려는 안인데, 정지 화면에서 보인다는 보장이 없다.
- 옷걸이가 처음부터 덕트에 걸려 있고 그 위에 까치가 앉은 그네 안: R1에서 옷걸이가 "떨어지는" 변화가 없어지고 그림 자리를 바꿔야 한다.
- 세탁기 줄 핫스팟: 배경으로 둔다(1c2a84b9와 같은 생각).
- show 순서 바꾸기(날기 → 떨어짐): 떠난 뒤 약 680ms(41틱) 비어 원인이 끊기고, 순서만 바꾸면 날기 0.88초 동안 옷걸이가 안 그려진다(Luna·Theo 실측). 옷걸이만 있는 칸을 `hold`로 두는 ⓐ'(시트 +1)는 그려짐은 고치지만 0.68초는 남는다. 펄쩍이 이상해 보이면 다음 후보다.
- 도둑질 줄 두 줄(`あっ、カギ！\n持ってかれた！`): +164틱이고 둘째 줄이 "가져갔다"를 말로 보충해 R4' 그림 확인을 흐린다(Theo).

## 당시 상황과 제약
- R1을 고치면서 "부리를 벌리면 놓는다"(R6 복선, b936a462)가 빠진다. R6은 4-2·5-1에서 Mia가 "반짝이를 좋아해서"로 스스로 읽었다.
- 도둑질 줄(+108틱, Theo 실측)이 R4' 결과 줄로 H5(ff3c61eb) 담백한 판에 드는지는 PM이 판단한다. R4 덧붙임에 합쳐 세면 186틱이라 줄을 뺀다.