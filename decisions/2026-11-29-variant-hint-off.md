---
schema: 1
id: 7ceb1b95-498a-4627-9b16-3e4d96ad211a
title: "힌트 ②는 핫스팟 `variants[].hint: false`로 상태별로 끄고, 핫스팟 `hintAbility`(퍼즐 대상 표시)는 그대로 둔다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: hint-2
scope: [src/core/interact.ts, src/core/scene.ts, src/core/puzzle/types.ts, src/core/puzzle/validate.ts, content/screens/*.json]
related: [d04f613c-2f9e-4901-af99-557fa5203ef0, cb3d5e86-6a61-4fa4-8e4a-c7ba070d90ab]
revisit_when: 상태별로 다른 능력을 가리켜야 하는 힌트 대상이 생기면(variants[].hintAbility로 넓히고 spentTable도 같이 봄), 또는 묶음 2에서 C7 プピ 단서가 모자라다고 나오면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1116
---
## 결정
- `HotspotVariant.hint?: false`. 첫 일치 `variants`(상자·`name`과 같은 줄)가 `hint: false`면 그 상태에서 힌트 ②를 띄우지도 세지도 않는다(`hint:<대상>` 안 셈). 판정 `hotspotHintOff`(`src/core/interact.ts`), `scene.ts` `hintEvent`가 자기 능력 검사 다음·`hintSpent` 앞에 본다.
- 핫스팟 `hintAbility`는 그대로다. 퍼즐 판정(`step`·BFS)은 안 읽는다.
- 검사 `validate.ts`(오류 `schema`): `hint`는 `false`만, `hintAbility` 없는 핫스팟에 두면 오류.
- 빨래방 `washer`에 `{ when: { washer.towel: false }, hint: false }` 한 줄.
- 팀 기록 `docs/decisions/2026-11-30-variant-hint-off.md`가 우선이다.

## 이유
빈 통에서 쭉이 × 세탁기 2번째에 「これはプピの担当ちゃう？」가 떴는데, 그때 プピ × 세탁기는 `washer_hum`(헛행동)이다. 재 보니 세탁기 힌트 ② 폴백은 빈 통에서만 난다(35건). 수건이 들면 쭉이 찌르기가 규칙에 맞아 폴백이 없으니, C7에서 힌트가 "돌아오는" 일은 원래 없다.

## 검토했지만 택하지 않은 안
- 엔진 자동(지금 헛행동이면 숨김): 튜토리얼 `hook` 270/270, 공원 `keeper`·`alarm_clock` 120/120상태 힌트가 사라진다.
- `variants[].hintAbility`: `hintAbility`가 장난감 구분(말풍선 `toy`, 비켜 서기 낮은 대상, `cover.ts`)에도 쓰여 그쪽까지 흔들리고 `spentTable`도 손봐야 한다. 지금 필요는 끄기뿐이다.