---
schema: 1
id: 8c75f12c-10c6-4531-b718-47e7129dda38
title: 든 물건 keep이 동료 얼굴을 새로 덮어도 단서 무게 그대로 두고, 동료 얼굴 순서는 플레이어가 못 봤다고 할 때 다시 본다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: speech-bubble-placement
scope: [src/core/sceneArt.ts, src/main.ts]
related: [9d92b8b7-ec89-4556-879c-f82bc35b30c1, 2a6853af-8d8f-43d6-80c9-e4601fc48ba4]
revisit_when: 빨래방 묶음 8이나 진마씨 플레이에서 "プピ가 안 보였다 / 누가 말했는지 헷갈렸다"가 나오면 동료 얼굴을 작은 단서보다 무겁게 하는 안을 Theo 엔진 비용과 함께 L1로 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
---
## 결정
- 결정 9d92b8b7의 다시 볼 조건(든 물건 keep 때문에 동료 얼굴 가림이 새로 생김)에 닿았지만, 쭉이가 든 물건 칸(`carriedKeepBox`)은 **단서 무게 그대로** 둔다. 장난감 무게로 내리지 않는다.
- 동료 얼굴 가림은 Mia 평소 규칙 5번 기록만 하고 묶음 판정에 넣지 않는다. 진마씨 요청 글 "알고 있는 것"에 장면 이름 없이 적는다.
- 팀 기록은 `docs/decisions/2026-11-16-scene-art-format-v1.md` 19-1절 "다시 본 결과"가 우선이다.

## 이유
- Luna가 Mia 7-3 실행 15 클릭 20개를 다시 돌렸다: `サオの先、満席や` 3.5초 동안 100엔 0/12장 덮음, 대신 プピ 얼굴 12/12장. keep 전(`1fd108f`)은 100엔 12/12장 덮음.
- 이 줄은 막힌 원인인 100엔을 가리키고, 다음 수는 쭉이가 놓는 것이라 プピ는 구경꾼이다. 장난감 무게로 내리면 7-3에서 못 깬 모양으로 돌아간다.
- 19절 첫 keep(낀 동전 ↔ プピ 얼굴)에서도 같은 거래를 받아들였다.

## 검토했지만 택하지 않은 안
- 장난감 무게로 내림: 얼굴은 0이 되지만 동전이 다시 덮인다.
- 동료 얼굴을 작은 단서보다 무겁게: 둘 다 살 수 있지만 엔진 PR·배포가 한 번 더 들고 세 화면 말풍선 자리가 바뀐다. 빨래방 마지막 묶음 앞이라 미룬다.