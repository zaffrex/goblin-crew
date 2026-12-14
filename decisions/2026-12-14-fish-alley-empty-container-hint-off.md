---
schema: 1
id: 52abd173-94fb-41f0-a622-46ac10e77f11
title: 스테이지 6 fish_alley는 빈 냉동고·빈 배수관 변형의 힌트 ②를 끄고, 도랑 쿵 두 줄은 세 대상이 같은 차례로 쓴다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: fish-alley-design
scope: [docs/design/screens/fish_alley.md, content/screens/fish_alley.json]
related: [7ceb1b95-498a-4627-9b16-3e4d96ad211a, d04f613c-2f9e-4901-af99-557fa5203ef0, 3e151320-b464-41c3-b942-0e42cc1501ec]
revisit_when: 종이 시험 2나 Mia에서 R4(낀 냉동고 울리기)가 또 우연으로만 풀리거나, 빈 냉동고 울림을 아무도 안 해 R4 다리가 안 생기면(그때도 힌트 재켜기보다 라벨 낱말 P1을 먼저 본다)
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1641
  - pr: zaffrex/goblin-crew#1634
  - issue: zaffrex/goblin-crew#1586
---
## 결정
- `freezer` 변형 `jeans.stuck: false`(빈 냉동고)와 `pipe` 변형 `net.out: true`(빈 배수관)에 `hint: false`를 단다(결정 7ceb1b95 방식, 데이터 한 줄씩). 냉동고 `hintAbility`는 R4 때문에 `squeak` 그대로다.
- 도랑 쿵 폴백 ① 세 줄(`ditch.stomp`·`pipe.stomp`·`net.stomp`)은 모두 `ditch_stomp`(`自分だけ、濡れた`) → `ditch_stomp_again`(`向こうまで、届かない`) 같은 차례로 쓴다. `_again` 차례는 엔진대로 대상별로 세고, 대상 사이 차례 공유(엔진 일)는 안 한다.
- Q5 `jeans_put_hooked`는 규칙 하나로, `jeans_put`보다 앞에 둔다.
- 설계 문서: `docs/design/screens/fish_alley.md` 0-3절(초안 3.1, PR #1641).

## 이유
- 힌트 ②를 켜 두면 R3 전 빈 냉동고에서 ノビー·ズッシー 두 번 실패 뒤 「これはプピの担当ちゃう？」가 뜨고, 따르면 헛행동 `hollow_squeak`만 나온 채 그 대상 힌트를 써 버린다. 종이 시험 1회에서 가장 오래 헤맨 곳이 R4 앞(10클릭)이라 힌트는 낀 냉동고 몫으로 남긴다. 빨래방 빈 세탁기(#1116)와 같은 모양.
- 건너편 둘만 순서를 뒤집으면 첫 쿵이 `…踏み直した。`로 시작해 안 맞는다. 첫 줄 반복은 같은 T3 단서라 받는다.

## 검토했지만 택하지 않은 안
- 빈 냉동고 힌트를 R4 추론 다리로 일부러 남기기: 힌트가 헛행동을 가리키고 R4 앞 힌트를 잃는다.
- 배수관·빨래망만 줄 순서 뒤집기: 첫 줄이 "다시 밟았다"가 된다. 새 줄을 쓰는 안은 대사만 늘린다.