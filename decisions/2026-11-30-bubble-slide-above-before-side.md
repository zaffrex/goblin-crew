---
schema: 1
id: ec608a3d-2289-43a2-83cf-7a6466cc9857
title: 말풍선 위 자리가 단서·화자 얼굴을 덮으면 옆 자리보다 먼저, 같은 높이에서 좌우로 밀어 비우는 후보를 본다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-30
owner: "@zaffrex"
topic: speech-bubble-placement
scope: [src/core/bubble.ts]
related: [da8df8c3-9ecf-48ae-aeef-404708ddb733, 172c8490-3fdc-45eb-9cda-dfd368a826f2, 2a6853af-8d8f-43d6-80c9-e4601fc48ba4]
revisit_when: 민 말풍선의 꼬리가 화자에서 멀어 보여 화자를 헷갈린다는 QA·진마씨 보고가 나오거나, 밀린 자리가 다른 화면에서 이전보다 단서를 더 덮는 사례가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1145
  - issue: zaffrex/goblin-crew#1093
---
## 당시 상황과 제약
#1144로 빨래방 낀 동전(그림 keep 상자 약 12×8)을 말풍선이 단서 무게로 피하게 됐다. 그 결과 ⑤ 줄 동안 말풍선이 ノビー 오른쪽 옆으로 가서 D1·D4·M3에서 바로 옆 プピ 머리를 덮었다(#1145, 재확인 1에서 ズッシー 머리 사례 추가). 위 자리는 약 10px만 밀어도 동전을 비운다. 기존 `pushRight`는 피할 상자(`avoid`, 목표 줄·HUD 이름표)만 보고 단서는 안 봤다.

## 결정
- `placeBubble`(`src/core/bubble.ts`)에서 처음 자리가 **위**이고 단서(`toy` 아닌 keep) 또는 화자 얼굴을 덮으면, 옆 자리보다 먼저 `slideAbove` 후보를 본다.
- `slideAbove`: 같은 높이에서 오른쪽·왼쪽으로 밀어 단서·화자 얼굴·동료 몸(`bodies`)을 비우고 `avoid`와는 `avoidGap`을 지킨다. 장난감은 처음 자리처럼 덮어도 된다. 화면 안이고 꼬리가 `tailInset` 안에서 화자를 가리켜야 한다. 정수 CSS px로 민다. 덜 미는 쪽, 같으면 오른쪽.
- 처음 자리보다 `coverCost`가 `COST_EPS`(0.1) 넘게 싸야만 쓴다. 큰 핫스팟 끝을 몇 % 스치는 자리는 예전처럼 가운데다.
- 못 비우면 예전 순서(옆 → 가장 덜 덮는 자리 비교) 그대로. 발 아래로 뒤집힌 자리는 밀지 않는다. 비용 순서 [화자 얼굴, 단서, 동료 몸, 장난감]은 그대로다.

## 이유
옆 자리는 화자 몸에 바로 붙어서 바닥에 나란히 선 동료 얼굴을 덮기 쉽다. 위 자리를 조금 미는 쪽은 꼬리가 여전히 화자 머리를 가리키고 읽는 눈 위치도 그대로다. `COST_EPS` 문턱은 `pictureKeep.test.ts` 세탁기 9% 사례처럼 기존 "비슷하면 처음 자리" 원칙을 지키고 다른 화면 자리를 덜 흔든다.

## 검토했지만 택하지 않은 안
- 장난감까지 다 비우는 밀기: 빨래방 세탁기 2·3 위 끝(장난감)에 걸려 대부분 실패한다. 처음 자리도 장난감은 덮으므로 기준이 어긋난다.
- 문턱 없이 단서를 1px이라도 덮으면 밀기: 큰 핫스팟 스침에도 움직여 다른 화면 말풍선이 흔들린다(`pictureKeep.test.ts` 실패로 확인).
- 비용 순서를 바꿔 동료 몸을 단서보다 앞에: 결정 da8df8c3 순서를 뒤집는 L1이라 범위 밖이다.