---
schema: 1
id: bad49999-9849-4684-ae09-ffcce9c34eab
title: 깬 판 맵은 판 4~6개면 카드 128×100을 두 줄 뱀 배치로 놓고, マップ 버튼은 판이 카드 6자리에 들어갈 때 띄운다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-16
owner: "@zaffrex"
topic: title-map
scope: [content/map.json, src/core/map.ts, src/engine/map.ts, src/main.ts, docs/design/title-and-map.md, docs/design/map-rows-mock.mjs]
supersedes: 3db76b3e-4604-485a-bfeb-0e91e6725877
related: [4e07988f-2082-4f3b-a6fd-fad28861eadf]
revisit_when: 배포 순서 판이 7개 이상이 되거나(ADR-1635 장 고르기), Mia·진마씨가 맵 아래 줄 순서를 헷갈렸다고 할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1716
  - issue: zaffrex/goblin-crew#792
  - pr: zaffrex/goblin-crew#1637
---
## 결정
결정 3db76b3e를 이어받되 카드 자리 수만 3 → 6으로 바꾼다. 정식 설계는 `docs/design/title-and-map.md` 3-5절이다.

- 썸네일 왼쪽 위는 지금처럼 `content/map.json` `thumbOrigin.<screenId>: [x, y]`에만 둔다. 없거나 틀리면 dusk 한 색 + 콘솔 경고(`core/map.ts` `thumbOrigin`). 스테이지 4 `rooftop_scarf` [52, 96], 5 `shop_tree` [136, 82]를 더한다.
- 판 1~3개: 지금 한 줄 배치 그대로(y 76, x 24·176·328, 길 y 126).
- 판 4~6개: 카드 128×100·썸네일 120×68·이름 8자를 그대로 두고 두 줄로 접는다. 위 줄 y 44에 k0~k2를 왼쪽 → 오른쪽(x 24·176·328), 아래 줄 y 156에 k3~k5를 **오른쪽 → 왼쪽**(x 328·176·24). 길 점은 이웃한 두 카드 사이만, 같은 줄이면 가로(y 94 / 206), k2 → k3은 세로(x 391).
- 잠금 안내 줄은 판 수와 상관없이 위 띠 (100, 15, 280, 14)로 옮긴다(처음 값 y 200).
- 타이틀 `マップ` 버튼은 `mapReady(text, order)`가 참일 때만 둔다: `ui.map.back`·`ui.map.locked`·`ui.title.map`과 배포 순서 모든 판의 `<id>.map.name`이 있고, **판 수가 카드 자리(6) 이하**. 아니면 `withoutMap`.
- 새 그림 칸 0. 구현은 Theo(`map.ts` 자리 표·`mapPathDots`·`mapReady`, 테스트).

## 이유
ADR-1635 결정 4번이 스테이지 4를 `order.json`에 넣기 전에 지도 카드 4장 이상 자리를 요구하고, 그 자리는 디자이너가 정하게 했다. 두 줄은 카드·썸네일·이름 예산·기존 썸네일 자리를 하나도 안 바꿔 새 칸 0이고, 6판까지 한 번에 끝나 ADR-1635 다시 볼 조건(판 6개 넘으면 장 고르기)과 끝이 같다. 아래 줄을 오른쪽 → 왼쪽으로 두면 k2 → k3 길이 한 번만 꺾이고 카드 위를 안 지난다. 잠금 줄은 y 200이 아래 줄 카드 위라 옮겼고, 휴대폰에서 손가락이 카드 아래를 가려서 위 띠가 더 잘 보인다.

## 당시 상황과 제약
#1716: 스테이지 4·5를 배포 순서에 넣으면 `map.test.ts` `mapReady`가 빨개진다(판 5개 > 카드 자리 3). 12/22까지 없으면 대비책 (ㄱ)(앞 3장만)로 간다. 그림 줄은 6(1월) 그림과 겹치지 않게 0칸 안이어야 했다.

## 검토했지만 택하지 않은 안
- 한 줄 축소(카드 110px·썸네일 102px, Theo #1637 리뷰 3번): 이름 8자 96px가 빠듯하고, 썸네일 세 판 자리를 다시 재야 하며, 6판이면 카드가 70px대로 줄어 또 바꿔야 한다.
- 아래 줄도 왼쪽 → 오른쪽(글 읽는 순서): k2 → k3 길이 화면을 대각선으로 가로질러 이름 줄을 지난다.
- 대비책 (ㄱ) 앞 3장만: 스테이지 4 이후를 맵에서 다시 할 수 없다.