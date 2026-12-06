---
schema: 1
id: 6c40f89c-7a49-4fa2-b764-f09488286319
title: "빨래방 묶음 8 어색한 대사: 뻗기 라벨은 `{target}にサオをのばす`, magpie_squeak는 주어 `あの子`, held_stomp는 `それ、`을 넣고 `持ってあるく`는 그대로 둔다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: ja-text-awkward-lines
scope: [content/text/ja.json]
related: [176cbb05-e598-4f09-855f-fce87df2c316, a0cedad7-ef73-4111-8609-2ae3a3f55616, 3711c5e0-945b-47ae-a26c-346998b8b215]
revisit_when: 진마씨나 Mia가 `にサオをのばす` 라벨, `あの子`(까치로 안 읽힘), `持ってあるく`(`持ってある`로 읽힘) 중 하나를 다시 어색하다고 짚으면 그 줄을 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
---
## 결정
- `ui.label.stretch`(세 화면 공용) = `{target}にサオをのばす` (전 `{target}までのばす`). HUD 이름표 `ui.verb.stretch` = `のばす`는 그대로다.
- `laundromat.magpie_squeak`(プピ, K2 첫 줄도 같은 키) = `ひゃっ…\nあの子、もう慣れっこです` (전 `もう、慣れっこですね`).
- `char.mukjik.held_stomp`(ズッシー, 세 화면 공용) = `…それ、床に置いたら、\n踏める。` (전 `…床に置いたら、`).
- `ui.verb.walk_held` = `{item}を持ってあるく`는 바꾸지 않는다.
- 묶음 8 동안 화면 머지 금지(a0cedad7)라 PR은 드래프트로 두고, 묶음 8 판정에서 PM이 넣을지 고른다. 설계 원본은 `docs/design/screens/laundromat-v3.md` 18절이다.

## 이유
- Mia 8-1: `ごきげんなカササギまでのばす`는 `のばす`의 목적어가 없다. 능력 설명 `サオを伸ばして高い所に届く`와 같은 `サオ`를 넣는다. 늘어난 라벨 최장 29자 ≈ 423px로 480 안이고 `ja-text-rules` 폭 테스트가 통과한다.
- Mia 8-1·8-2: `慣れっこ`의 주어가 비어 까치/プピ로 갈려 읽혔다. 6-2에서 `〜してくれません`은 부탁처럼 들린다고 해서 `〜てくれ`로 돌아가지 않고 주어 `あの子`를 넣는다.
- Mia 8-2: `床に置いたら`의 목적어가 없다. 공용 키라 `ハンガー`는 못 쓰고 `それ`로 든 물건을 가리킨다.
- `持ってある`는 PM 판정대로 사진에는 `持ってあるく`가 다 보인 오독이다. 대상 라벨 동사는 히라가나 규칙(#359)이라 `歩く`로 바꾸지 않는다.

## 검토했지만 택하지 않은 안
- 라벨은 그대로 두고 이름 `ごきげんなカササギ`만 `機嫌のいいカササギ`로: `までのばす`의 목적어 문제는 다른 대상에도 남는다.
- `もう驚いてくれません`: 6-2 지적과 같은 `〜てくれ` 꼴.
- `カササギさん、\nもう慣れっこです`: 이번엔 아껴 두고, `あの子`가 또 걸리면 쓴다.