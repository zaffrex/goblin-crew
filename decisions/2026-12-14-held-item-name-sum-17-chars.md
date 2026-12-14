---
schema: 1
id: 523bb651-8e62-4be1-ba18-f181bd57973a
title: 쭉이가 드는 물건 이름은 8자 이하이면서 같은 화면 가장 긴 대상 이름과 합쳐 17자 이하로 쓴다(짝 10+7 또는 9+8)
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: ja-label-width
scope: [docs/design/ja-text.md, content/text/ja.json, tests/content/ja-text-rules.test.ts]
supersedes: ea707a33-1fb6-43ac-ac39-07f862c4022e
related: [042fb914-74fd-4b79-8f2d-40dc15f5ddcc, cb3d5e86-6a61-4fa4-8e4a-c7ba070d90ab]
revisit_when: 대상 라벨 패턴(`ui.label.item`)이나 터치 꼬리 `ui.touch.tap_again` 글이 바뀔 때, 또는 게임 폭 480 CSS px·글자 14px 셈이 바뀔 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1630
  - issue: zaffrex/goblin-crew#1586
  - pr: zaffrex/goblin-crew#1063
---
## 결정
- `ja-text.md` 2절: 쭉이가 드는 물건(`pick` 규칙 대상, 상태별 `variants[].name` 포함)의 화면 이름은 **8자 이하**이고, **같은 화면 가장 긴 대상 이름과 합쳐 17자 이하**로 쓴다. 작가 안내 짝은 **대상 10자 + 든 물건 7자** 또는 **대상 9자 + 든 물건 8자**다.
- 셈: `<대상>に<든 물건>を使う（もう一度タップで決定）`에서 이름 밖 글자는 `に` 1 + `を使う` 3 + 꼬리 12 = 16자. 합 17자면 33자 = 14 × 33 + 16.8 = 478.8px(480 안), 18자면 34자 = 492.8px(넘음).
- 테스트(`tests/content/ja-text-rules.test.ts` "대상 라벨 폭")는 그대로다. 실제로 채워 재므로 이 합 17자와 같은 선이다.
- ea707a33의 나머지(검사는 `pick` 대상 × 같은 화면 모든 대상만 짝지음, 숫자 상한 대신 셈)는 그대로 이어받는다.

## 이유
- ea707a33의 "대상 10자 + 든 물건 8자 = 33자 = 478.8px"는 1자 틀린 셈이었다. 꼬리까지 넣으면 34자 = 492.8px로 넘는다(Theo가 PR #1630 리뷰에서 찾음, Kai가 `#goblin-dev` 2026-12-15에 물음). 테스트는 실측이라 통과했지만 작가 안내 숫자가 틀려 있었다.
- 한 숫자만 줄이면 지금·곧 나올 판 하나씩이 안내를 넘는다: "대상 9자"는 스테이지 5 `shop_tree` `靴下のかかったツリー`(10자, 든 물건 7자)를, "든 물건 7자"는 빨래방 `ダクトのハンガー`·`つぶれたハンガー`(8자)와 스테이지 6 `ずぶぬれジーンズ`(8자)를 어긴다. 셋 다 실제 합은 17자라 테스트는 통과한다. 그래서 안내를 테스트와 같은 "합 17자"로 쓴다.

## 검토했지만 택하지 않은 안
- 대상 9자로 일괄: `shop_tree` 트리 이름을 줄여야 하고, 든 물건이 없는 화면까지 10자 안내(2절 앞 줄)와 어긋난다.
- 든 물건 7자로 일괄: 머지된 빨래방 이름 두 개와 스테이지 6 초안이 안내를 넘는다. 성질 낱말 + 이름(`ずぶぬれ`+`ジーンズ`)이 7자에 잘 안 들어간다.