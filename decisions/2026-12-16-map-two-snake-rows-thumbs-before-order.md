---
schema: 1
id: f2d28816-a290-4ab3-8925-7d02b749e8a9
title: 지도는 판이 4~6개면 같은 카드를 두 줄 뱀 모양(4번이 3번 밑)으로 놓고, 새 판 썸네일 자리는 order.json 요청 PR보다 먼저 map.json에 넣어도 된다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-16
owner: "@zaffrex"
topic: title-map
scope: [src/core/map.ts, src/engine/map.ts, src/core/map.test.ts, docs/design/title-and-map.md, docs/design/title-map-mock.mjs, content/map.json]
supersedes: c1a10863-4151-4643-ab9a-1001a9c229e7
related: [3db76b3e-4604-485a-bfeb-0e91e6725877, a0b16747-7c8c-486b-b766-59dbb7af5e3e]
revisit_when: 판이 7개 이상이 되거나(동네 지도 2단계), 실제 화면에서 3번 → 4번 세로 길(점 두 개)이 이어짐으로 안 읽히거나, 위로 옮긴 잠금 안내 줄을 플레이어가 못 본다는 보고가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1717
  - pr: zaffrex/goblin-crew#1718
  - pr: zaffrex/goblin-crew#1720
  - issue: zaffrex/goblin-crew#1716
---
## 결정
c1a10863과 같고, 썸네일 줄 하나만 바뀐다.
- 판이 1~3개면 지도는 지금 숫자 그대로다(카드 y 76, x 24·176·328, 길 y 126, 잠금 안내 줄 y 200).
- 판이 4~6개면 같은 카드(128×100, 썸네일 120×68, 이름 8자)를 두 줄로 놓는다. 1~3번은 (24/176/328, 44), 4~6번은 **(328/176/24, 158)**, 곧 둘째 줄은 오른쪽 → 왼쪽(뱀 모양)이다.
- 길 점은 이웃 카드 쌍 사이에만 둔다. 같은 줄이면 가로(카드 가운데 y, 6px 눈금, 카드 양옆 2px 비움), 3번 → 4번은 세로(x 391, y 147·153).
- 두 줄일 때 잠금 안내 줄은 y 15(돌아가기 버튼과 같은 높이, x 100~380)로 올린다. 판 수와 상관없이 위로 올리는 안은 안 살린다(Luna, #1719 닫을 때).
- 7개 이상은 자리가 없어 `mapReady` false 그대로다. 결정 3db76b3e의 규칙(판 수 ≤ 카드 자리)은 그대로이고 자리 수만 3 → 6이 된다.
- 스테이지 4·5 썸네일 자리: `rooftop_scarf` (64, 98), `shop_tree` (138, 84). **바뀐 줄**: 새 판의 `thumbOrigin`은 그 판을 `order.json`에 넣는 요청 PR을 기다리지 않고 `content/map.json`에 먼저 넣어도 된다. 4·5는 #1718로 이미 들어갔고, 요청 PR은 `map.json`을 안 건드린다.
- `src/core/map.test.ts`는 `thumbOrigin`의 판을 화면 매니페스트 `content/ids.json`(결정 a0b16747)으로 검사한다. 오타·지운 판은 그대로 잡는다.
- 설계 문서: `docs/design/title-and-map.md` 3-5절(PR #1717, 이 줄 고침은 #1716 문서 PR). 구현 #1720.

## 이유
- 옛 줄("요청 PR에서 넣는다")은 `map.test.ts`가 `thumbOrigin` 판이 다 `order.json`에 있어야 통과했기 때문이었다. #1718이 이 검사를 `ids.json` 기준으로 바꿔서 그 제약이 없어졌다. 요청 PR(ADR-1635, 요청하는 실행에서 `order.json` 한 줄)을 작게 두려면 그림 판단(자르는 자리)이 먼저 들어와 Luna 리뷰를 따로 받는 쪽이 낫다.
- `tests/content/map-thumb.test.ts`는 배포 순서의 판만 보니, 미리 넣은 숫자는 배포 화면에 영향 0이고 판이 순서에 들어오는 순간 검사된다.
- 나머지 줄의 이유는 c1a10863 그대로다(한 줄 축소안은 5판에서 이름 예산이 깨짐, 뱀 모양이면 3 → 4 길이 세로 두 점, y 200 잠금 줄은 둘째 줄 `？`를 덮음).

## 당시 상황과 제약
- 2026-12-16 오후: #1717(설계) → #1718(썸네일·plug 상자·map.test 기준 전환) → #1720(구현) 순으로 머지됐다. 설계 문장과 결정 기록이 머지 순서 때문에 실제와 어긋난 채 남았다.

## 검토했지만 택하지 않은 안
- 옛 줄대로 `map.json`에서 4·5를 빼고 요청 PR에서 다시 넣기: 이미 초록인 main을 되돌리고, 요청 PR에 그림 판단을 섞는다.