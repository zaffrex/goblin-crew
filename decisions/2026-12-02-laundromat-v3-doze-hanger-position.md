---
schema: 1
id: 5be7be0e-f23f-4829-aae3-c3f6865d20ed
title: 빨래방 v3 자는 까치는 둥지 위 210,26에 앉히고, 문 세모 옷걸이는 걸린 H5를 12px 위로 옮겨 찍으며, z는 dusk로 칠한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-02
owner: "@zaffrex"
topic: laundromat-v3-art
scope: [art/scenes/laundromat.magpie-doze-hanger.mjs, art/scenes/laundromat.hanger.mjs, docs/design/screens/laundromat-v3-doze-hanger-preview.mjs, docs/design/screens/laundromat-v3-story.md, content/screens/laundromat.json]
related: [58832d3a-ff5e-4ddd-b942-f9586b9fbc64, fac85337-9fb2-4d67-8972-1c96dda314eb, 90a1246f-e268-4206-9b83-1a2354735a5a]
revisit_when: v3 화면 JSON replay 1배 스크린샷에서 옷걸이가 부리에 문 게 아니라 까치가 옷걸이에 매달린 걸로 읽히거나, 둥지 칸을 그릴 때 배 아래 끝 y 43이 둥지 그림과 안 맞을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1220
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- R1 전 `magpie` 멈춘 모습 "자는 까치 + 문 세모 옷걸이"(7-1 첫 줄, 1칸)는 새 손그림 없이 합성한다.
  - 몸: v2 조는 까치 `MAGPIE_DOZE`를 상자 **210,26 20×18**에 둔다. 부리 끝 (229,36), 배 아래 끝 y 43이 둥지 계획(196,41 29×12) 윗줄 안이고, 머리는 둥지 오른쪽 밖으로 나온다.
  - 옷걸이: 걸린 세모 H5(`hookedHanger` 똑바름)를 `HELD_LIFT` **12px** 위로 옮겨 찍는다(상자 204,35 51×41). 목 철사가 부리 끝 바로 밑(229,37)에서 나온다. 옷걸이 → 까치 순서로 찍는다.
  - R1 `fall_hook`은 같은 x로 12px 곧장 떨어져 H5 자리에 걸린다(설계 문서 옛 값 "약 17px"를 고침).
- z는 white 대신 **dusk**로 칠한다(`magpieDoze`의 `zColor` 옵션, 기본은 white라 v2 그림 변화 0).
- `hookedBody`는 세모 변도 덕트 앞(y 52~63)이면 white로 칠한다. 걸린 칸 H5·H6은 꼭짓점이 y 67이라 픽셀 변화 0이고, 문 칸에서만 덕트 앞 변 51px가 white가 된다.

## 이유
- 목 x를 H5와 같게 두면 떨어짐이 곧은 한 줄이라 R1 원인 "부리를 벌려서 떨어뜨렸다"가 끊김 없이 보인다(G3). 12px는 부리 끝 높이에서 정해진다.
- v3 둥지 뒤는 형광등 밑 벽 cotton(Y222)이라 white z(Y249)와 차가 27로 결정 fac85337의 30에 못 미친다. dusk는 135 차다.
- 덕트(lint) 앞을 지나는 lint 철사는 심이 덕트와 같은 색이라 외곽선만 남아 흐릿했다. white는 71 차다.
- ギャッ 칸(PR #1218)도 같은 상자 210,26을 가정해서 두 칸이 같은 자리에서 바뀐다.

## 검토했지만 택하지 않은 안
- 갈고리를 부리에 건 모양(옷걸이를 더 내림): 부리가 걸이대처럼 보이고, 4배에서 "문다"가 아니라 "걸어 뒀다"로 읽힌다. T3 "자면서 더 꽉 묾"과 안 맞는다.
- z를 white로 두고 외곽선을 둘러 띄우기: z는 효과라 외곽선을 안 두는 약속(N2)을 깨고 칸이 무거워진다.
- 까치를 둥지 가운데에 앉히기: 부리 끝이 갈고리 목 x 229에서 멀어져 옷걸이가 비스듬히 떨어지거나 새 칸이 필요하다.

## 당시 상황과 제약
- v3 그림 상한 15칸에 딱 붙어 있어 이 칸은 재사용 합성(0 새 픽셀)이어야 했다. 빌드에는 v3 화면 JSON 뒤에 붙인다(결정 90a1246f). 검사: `node docs/design/screens/laundromat-v3-doze-hanger-preview.mjs` 20줄.