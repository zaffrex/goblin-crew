---
schema: 1
id: 4042ebbb-009b-4a7f-8dd6-3fb35643c028
title: 스테이지 5 묶음 3 머지 멈춤은 claim 전엔 shop_tree에 닿는 것만(시트 출력·줄 선 엔진 포함), claim부터 두 회차 보고까지는 배포 번들 전부로 넓힌다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-22
owner: "@zaffrex"
topic: stage5-mia-qa
scope: [docs/team/status.md, content/screens/shop_tree.json, docs/design/screens/shop_tree.md, art/scenes/shop_tree*, public/scenes/shop_tree*, src/core/sceneArt.ts, src/engine/sceneArt.ts]
supersedes: 8db99d00-3463-4bc7-8047-17c3ae38aadc
related: [c4f64bb3-0c27-44a6-8a43-2b19f771bf94, 229a963f-ffe2-4ae2-baa4-1665ad165500]
revisit_when: 두 회차가 하루를 넘겨 이어지면 번들 전부 멈춤을 그날 밤 풀고 다시 정한다. 12/24 18시 뒤 claim이 스테이지 4 요청 PR보다 먼저 가면 4 요청 PR을 두 회차 보고 뒤로 민다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1711
  - pr: zaffrex/goblin-crew#1835
---
## 결정
결정 8db99d00(묶음 3 claim은 리셋 뒤)의 내용을 그대로 옮기고 멈춤 범위만 시기로 나눈다.
- claim 시점: 12/24(목) 04:00 KST 리셋 뒤, 스테이지 4 요청 PR이 머지·배포된 다음 첫 PM 실행. 12/24 18시까지 안 들어가면 안 기다린다. claim 직전 `1d7b4a4` 뒤로 `src/`·`content/`·`public/`가 바뀌었으면 `solve.ts --order shop_tree --require-art`를 다시 돌리고, 정답지 5절 해시 기준은 `d1a880145bd3030e`.
- 지금 ~ claim: `shop_tree` 판 멈춤만. ① `shop_tree.json`·`shop_tree.*` 글 키·`art/scenes/shop_tree*` ② `public/scenes/shop_tree*` 출력(공용 그림 PR도 `art/build.mjs --check`에서 이 출력이 달라지면 포함) ③ 지금 `shop_tree`만 쓰는 엔진(줄 선 `tether`: `src/core/sceneArt.ts`의 `tetherLines`·`tether` 검사, `src/engine/sceneArt.ts`의 `drawTether`, `src/main.ts`의 줄 선 그리는 줄. 그 부분을 바꾸는 PR만). 사람이 diff를 읽고 가르며 경로 자동 감시는 안 한다. 이걸 바꾸는 PR은 draft·자동 머지 없음. 공용 UI·공용 글 키·다른 판 PR은 머지. claim 직전 `src/`·`public/`가 바뀌었으면 Luna가 그림 변화 있음/없음 한 줄.
- claim ~ 두 회차 최종 보고 + PM `--steps` 상태 검사: 배포 번들 전부(`src/**` 테스트 제외, `content/**`, `art/**`, `public/**`, `index.html`) 멈춤(c4f64bb3과 같은 범위). 스테이지 4 요청 뒤 고침도 draft. 진마씨가 "바로 고쳐 달라"고 짚은 고침(대사 포함)만 예외로 넣고 그 회차를 다시 돈다.
- 두 회차 보고 뒤 ~ 판정: 공용은 풀고 ①~③만 판정까지.
- 팀 기록: `docs/decisions/2026-12-22-stage5-bundle3-freeze-scope.md`.

## 이유
Mia 회차 지시가 "claim 해시 이후의 최신 배포본"이라, 회차 도중 공용 PR이 배포되면 두 회차가 다른 빌드가 된다(Theo). 회차를 버리면 다시 돌리는 사용량이 공용 PR 몇 시간 붙잡는 손해보다 크다. 사흘 내내 번들 전부를 막을 이유는 없다: claim 전 공용 변화는 claim 직전 `solve.ts` 한 번으로 잡힌다. "이 판에 닿는 엔진"이 흐리다는 지적(Luna)은 ②·③으로 파일을 박아 풀었다.

## 검토했지만 택하지 않은 안
- 그대로(`shop_tree` 파일만): 회차 도중 배포가 바뀔 수 있다.
- 지금부터 판정까지 번들 전부: 12/24 스테이지 4 요청 앞뒤 사흘 공용 고침이 다 막힌다.