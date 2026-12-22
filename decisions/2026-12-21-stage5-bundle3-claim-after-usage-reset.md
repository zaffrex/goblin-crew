---
schema: 1
id: 8db99d00-3463-4bc7-8047-17c3ae38aadc
title: 스테이지 5 Mia 묶음 3은 12/24 04:00 리셋 뒤·스테이지 4 요청 PR 배포 다음에 claim하고, shop_tree 판 머지 멈춤은 12/21부터 건다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-21
owner: "@zaffrex"
topic: stage5-mia-qa
scope: [docs/team/status.md, content/screens/shop_tree.json, docs/design/screens/shop_tree.md, art/scenes/shop_tree*, public/scenes/shop_tree*]
related: [229a963f-ffe2-4ae2-baa4-1665ad165500]
revisit_when: 진마씨가 /usage 숫자를 주셔서 리셋 전 90%에 여유가 있으면 바로 claim. 12/24 안에 claim 못 하면 12/28~30 요청이 밀리는지 다시 센다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1835
  - issue: zaffrex/goblin-crew#1711
---
## 결정
- 스테이지 5 `shop_tree` Mia 묶음 3(#1711)은 **12/24(목) 04:00 KST 사용량 리셋 뒤, 스테이지 4 요청 PR이 머지·배포된 다음 첫 PM 실행**에서 claim한다. 4 요청 PR이 12/24 18시까지 안 들어가면 기다리지 않는다.
- claim 직전 `src/`·`content/`·`public/`가 `1d7b4a4` 뒤로 바뀌었으면 PM이 `solve.ts --order shop_tree --require-art`를 다시 돌린다. 정답지 5절 해시 기준은 #1767 다시 고정값 `d1a880145bd3030e`다(순서표의 `921aa4fd…`는 묶음 1 고정본).
- `shop_tree` 판 머지 멈춤(JSON·그림·`shop_tree.*` 글 키, 이 판에 닿는 엔진)은 12/21 23시부터 묶음 3 판정까지 건다. 다른 판·공용 PR은 그대로.
- 팀 기록: `docs/decisions/2026-12-21-stage5-bundle3-claim-after-reset.md`(PR #1835).

## 이유
H1~H4가 12/21 23:27에 다 머지되고 claim 조건 ②~④가 ✅라 순서표대로면 바로 claim이었다. 하지만 리셋 전 사용량이 약 100%(추측)라 Mia 2회차 + 판정(약 +2.5%p)이 한도에 닿으면 팀과 진마씨 Claude가 목 04시까지 멈춘다. 리셋 뒤로 미뤄도 12/28~30 요청은 안 밀린다. 12/15 스테이지 4 묶음 1(229a963f)과 같은 판단.

## 검토했지만 택하지 않은 안
- 지금(12/21 23시) claim: 하루 이상 빠르지만 리셋 전 한도 위험.
- 12/22~23 낮 claim: 같은 주라 비용은 같고 반나절만 얻음.