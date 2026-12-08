---
schema: 1
id: 3dc85a6d-edec-4a42-8e1c-367d99aea5db
title: 걷기 띠 위에만 있는 핫스팟은 클릭 상자 아래 끝을 띠 위 끝 − 9 이하로 두어 터치 여유가 바닥 걷기를 안 먹게 한다(엔진 규칙은 그대로)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-08
owner: "@zaffrex"
topic: hit-box
scope: [content/screens/*.json, tests/content/touch-floor-band.test.ts, src/core/sceneWalkArea.test.ts]
related: [5049a733-d362-4ddf-a49b-95e211309ff3, 9ef2b3f2-f406-42f6-8847-1360be747b93]
revisit_when: 걷기 띠 높이가 터치 여유(8px) 이하인 화면에서 띠 위 대상의 아래 끝을 그림보다 크게 올려야 해서 "그림을 눌렀는데 걸었다"는 지적이 나오면, 엔진 쪽 예외(안 B)를 다시 본다. TOUCH_SLOP이 바뀌어도 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1432
  - pr: zaffrex/goblin-crew#1433
---
## 결정
- 배포 순서 화면에서 클릭 상자(variants 포함) 아래 끝이 걷기 영역 위 끝 이하인 핫스팟(= 걷기 띠 위에만 있는 대상)은 아래 끝을 `walkArea.top − TOUCH_SLOP − 1` 이하로 둔다(지금 8px이면 띠 위 끝 − 9). 엔진 `hitTest`가 상자 아래 끝 줄까지 거리 0으로 보기 때문이다.
- 상자가 띠 안으로 내려오는 바닥 대상(틈·동전 등)은 일부러 띠를 덮으니 이 규칙에서 뺀다.
- 그림·걷기 띠(결정 5049a733)·ADR-0007 터치 여유 8px(결정 9ef2b3f2)는 바꾸지 않는다. 클릭 상자만 그림보다 위로 올라갈 수 있다.
- 검사: `tests/content/touch-floor-band.test.ts`. 첫 적용: 빨래방 `shutter` 104→95, `dryer_3` 72→71, `soap_vending` 88→87(아래 끝 235).
- `src/core/sceneWalkArea.test.ts`는 빨래방 `walkArea.top`을 셔터 클릭 상자가 아니라 셔터 그림 칸 아래 끝(244)과 맞댄다.

## 이유
빨래방 걷기 띠는 y 244~252(8px)인데 셔터 클릭 상자 아래 끝이 244라, 터치 여유 8px로 셔터 앞 바닥(x 16~160)이 전부 셔터 판정이었다. 휴대폰에서는 쭉이를 그쪽으로 걷게 할 수 없었다(M3 `frames.ts put-coin-edge`, #1432). 시작 판 띠 4032점 중 터치로 바닥 걷기가 안 되는 점이 1336 → 496, 셔터 몫 840 → 0이 됐고 `gap`은 그대로 눌린다. 데이터 세 줄이라 다른 화면 입력이 안 바뀐다.

## 당시 상황과 제약
빨래방은 셔터 그림 아래 끝에 발을 맞추려고 걷기 띠 위 끝을 244로 줄였다(5049a733). 다른 두 화면은 띠가 52px라 같은 문제가 0점이었다.

## 검토했지만 택하지 않은 안
- B 엔진 예외("띠 위에만 있는 대상은 터치 여유를 띠 안으로 안 넓힘"): ADR-0007 6절 예외라 L1이 필요하고 세 화면 입력이 다 바뀐다.
- C 도구 사례 탭 점만 옮기기: 게임 쪽 문제가 남는다.
- 셔터 그림 맨 아래 9줄을 마우스로 눌러도 바닥 걷기가 되는 대가는 받았다(셔터 판은 128×95로 충분히 크다).