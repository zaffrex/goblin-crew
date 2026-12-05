---
schema: 1
id: f1c17bdb-4c20-47e5-b280-45d455f091dd
title: 빨래방 v3 자는 까치가 문 옷걸이는 갈고리 머리(말림)를 안 그려 부리에서 목 철사만 내려오게 하고, 자리·12px·z dusk는 그대로 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: laundromat-v3-art
scope: [art/scenes/laundromat.magpie-doze-hanger.mjs, art/scenes/laundromat.hanger.mjs, docs/design/screens/laundromat-v3-doze-hanger-preview.mjs, docs/design/screens/laundromat-v3-story.md, content/screens/laundromat.json]
supersedes: 5be7be0e-f23f-4829-aae3-c3f6865d20ed
related: [58832d3a-ff5e-4ddd-b942-f9586b9fbc64, 3ffe0448-2edc-4123-9e37-3b5b0f563d6e, 57978517-f9a2-45ed-b5f0-5a51da84d413]
revisit_when: Ⓑ 묶음에서도 Mia가 R1을 "원래 덕트에 걸려 있던 옷걸이"로 읽거나, 진마씨 답이 Ⓐ·Ⓒ라 이 칸을 안 쓰게 될 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 결정 5be7be0e의 내용은 **그대로 이어받는다**: 자는 까치 210,26, 부리 끝 (229,36), 문 옷걸이 = H5를 `HELD_LIFT` 12px 위로 옮겨 찍음, `fall_hook` 같은 x로 12px, z dusk, 덕트 앞 변 white.
- **바뀐 것 하나**: 문 칸(`magpieDozeHanger`)에서만 갈고리 머리(`HOOK_HEAD` 말림 심 4×4 + 외곽선)를 그리지 않는다. `hookedHanger(img, x, y, tilt, { head: false })`. 기본값 `head: true`라 걸린 칸 H5·H6, `fall_hook`, 흔들림 반복은 픽셀 변화 0이다.
  - 그래서 부리에서 목 철사 한 줄만 곧게 내려온다. 말림은 부리 속에 문 것으로 본다.
  - `fall_hook` 첫 칸(반쯤 떨어짐)부터 말림이 덕트 윗면 위에 처음 보인다. 앞뒤 차이가 "12px"에서 "말림 없음 → 덕트에 걸린 말림 + 12px"가 된다.
- 새 손그림 0칸(지우기만). 미리보기 검사에 "보이는 옷걸이 픽셀이 부리 끝 줄 위로 솟음 0px"을 더한다.

## 이유
- Mia 묶음 4 두 회차(4-1·4-2) 모두 R1을 "걸이(옷걸이 위)에서 날아갔다"로 적고, 옷걸이가 부리에서 빠진 일은 안 적었다(관문 R1 × 두 번, #1243). 사진으로 보면 말림이 부리 끝 오른쪽 위로 솟아 까치가 "갈고리에 걸터앉은" 모양이었다. 5be7be0e의 다시 볼 조건("까치가 옷걸이에 매달린 걸로 읽히면")이 그대로 일어났다.
- 진마씨께 올린 선택지 Ⓑ(R1 그림만 고침, 새 칸 0~1)의 고침 모양이다. 진마씨 답이 Ⓑ일 때만 머지한다.

## 검토했지만 택하지 않은 안
- 문 옷걸이를 9° 기울이기(H6 각도 재사용, 0칸): 멈춘 그림에서 중력을 거슬러 보이고, 걸린 뒤 흔들림 반복과도 구별이 안 된다.
- 까치를 더 올리거나 떨어지는 거리를 늘리기: 둥지·덕트·ギャッ 칸 자리가 같이 움직여 Ⓑ 범위(그림만)를 넘는다. Ⓒ 쪽이다.

## 당시 상황과 제약
- 세모 윗부분은 떨어지기 전에도 덕트 띠(y 52~63) 앞을 지난다. "원래 덕트에 걸려 있었다" 읽기가 반쯤 남을 수 있다. 그것까지 고치려면 동작부터 바꿔야 한다(Ⓒ).