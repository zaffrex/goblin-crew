---
schema: 1
id: 7728145c-826d-428c-b6dd-00af1826ee57
title: 말풍선 자리 비용은 [화자 얼굴, 단서 + 동료 얼굴 × 0.5, 동료 몸, 장난감]이고, 처음 자리가 화자 얼굴을 덮어도 옆·후보 비교로 간다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: speech-bubble-placement
scope: [src/core/bubble.ts, src/core/scene.ts, src/main.ts]
supersedes: da8df8c3-9ecf-48ae-aeef-404708ddb733
related: [1fbc7010-e6a5-4bda-948a-227a5d317366, ec608a3d-2289-43a2-83cf-7a6466cc9857]
revisit_when: cover.ts 세 화면에서 단서 ❌가 새로 생기거나, 동료 얼굴 둘을 다 덮는 자리가 단서를 덮는 자리에 져서 Mia·진마씨가 "말풍선이 단서를 가려서 몰랐다"고 할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1318
---
## 결정
- `placeBubble`(`src/core/bubble.ts`)의 가장 덜 덮는 자리 비용(`coverCost`)은 **[화자 얼굴, 단서 + 0.5 × 동료 얼굴, 동료 몸, 장난감]** 순으로 앞 칸부터 비교한다(`COST_EPS` 0.1 그대로). 둘째 칸 = 단서(`toy` 아닌 keep) 가림 비율 합 + `MATE_FACE_WEIGHT`(0.5) × 동료 얼굴 가림 비율 합.
- 동료 얼굴 상자는 화자 아닌 사람마다 `headAnchor(...).face`(서 있기 얼굴 상자)다. `main.ts` `bubbleMateFaces`가 넘기고 `placeBubble`의 마지막 인자 `mateFaces`로 받는다. 물건 화자면 세 사람 다 들어간다.
- 동료 얼굴은 값 비교에만 들어간다. 처음 자리가 동료 얼굴만 덮을 때 후보 비교를 여는 조건, `slideAbove`·옆 자리 막기(동료 몸)는 그대로다.
- 이전 결정 da8df8c3의 나머지(화자 얼굴 맨 앞, 처음 자리가 화자 얼굴을 덮어도 옆 → 후보 비교, `speakerFaceBox`, 물건 화자 얼굴 없음)는 그대로 이어받는다. 동료 머리 위 칸(1fbc7010)은 keep에 1.0 그대로다.
- 팀 기록 `docs/decisions/2026-12-05-bubble-teammate-face-half-weight.md`, 설계 `docs/design/ui-interaction.md` 6-5절이 우선이다.

## 이유
Mia 묶음 4-1 실행 7(1280×720)에서 ズッシー 대사가 왼쪽 옆으로 가 プピ 얼굴을 통째로 덮었다(#1318). 왼쪽 옆은 단서 0, 위 자리는 자판기 윗부분 약 30%라 사전식 순서로는 옆이 이겼다. Luna 기준 "얼굴 하나 통째 = 단서 반"이면 위(0.3)가 옆(0.5)을 이긴다. 휴대폰 `t7-snub`은 다른 자리가 까치를 0.84·1.0 덮어서 얼굴 하나(최대 0.5)를 덮는 지금 자리가 그대로 이긴다.

## 검토했지만 택하지 않은 안
- A. 동료 얼굴을 단서 무게(1.0)로: r7은 고쳐지지만 휴대폰 `t7-snub`에서 까치를 84%·100% 덮는다.
- B. 순서에 칸 하나 [화자 얼굴, 단서, 동료 얼굴, 동료 몸, 장난감]: 단서가 같을 때만 갈라서 r7(단서 0 대 0.3)은 안 바뀐다.
- C. 그대로 두고 "알고 있는 것"에 한 줄: プピ 머리가 사라져 말풍선이 プピ 머리처럼 보이고 화자가 흔들린다(Luna).

## 당시 상황과 제약
0.5는 사진 두 장(r7·t7-snub)에 맞춘 값이다. 동료 얼굴 둘을 다 덮는 자리는 1.0이라 단서 0.84를 덮는 자리에 질 수 있다. 빨래방 묶음 4가 끝나 진마씨 답을 기다리는 동안이라 배포본을 바꾸는 머지는 PM 판단을 따른다.