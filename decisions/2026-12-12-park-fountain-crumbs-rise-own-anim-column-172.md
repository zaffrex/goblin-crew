---
schema: 1
id: b4752181-005b-4064-aedc-ae5e695a9c04
title: 화면 2 6번 빵 솟기는 테두리 빵 자기 anim + hold로 붙이고, 세로 바람 기둥은 걷기 띠 실측 부리 (201, 214) 기준 172px로 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: park-fountain-v2-wind-column
scope: [art/scenes/park_fountain.objects.mjs, art/scenes/park_fountain.wind.mjs, content/screens/park_fountain.json, tests/art/park-fountain-crumbs-rise.test.ts]
related: [5161087e-779d-4c96-ad7b-73a8a391bb02, c1e980a8-784b-48f1-85fb-b89af9028f22, 25d5ac26-10ff-4528-9eae-7279549ba3df, 0d74c83f-dc3c-4979-bfa9-bd0ba63ff173]
revisit_when: プピ의 6번·T8 서는 y(걷기 띠)나 삑 신호 칸 부리 메타가 바뀌거나, 1배 휴대폰·Mia·진마씨 기록에서 기둥 위쪽(밝은 하늘 위 약 15px)이 안 보여 "바람이 꼭대기까지"가 안 읽힐 때, 또는 엔진이 장식 물건을 다른 물건 anim 시작에 보이게 하는 길을 갖게 될 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
  - issue: zaffrex/goblin-crew#802
---
## 결정
- 6번 `crumbs_puff_top`의 `crumbs_rim.rise`는 **대상 물건 `crumbs_rim`의 자기 anim**(`object` 없음)으로 두고 `hold: true`를 단다. N6을 여섯 높이(21px씩, 50ms)에 찍고 끝 칸은 꼭대기 N7(`crumbs_top` 멈춘 모습과 같은 칸·자리)이다.
- `crumbs_rim` 핫스팟 변형에 `walkUp: ["squeak"]`, `walkUpX: 220`을 단다(설계 2절 "6번 プピ는 발 220, 왼쪽 보기").
- 세로 바람 기둥 `wind_column`(N8·N9) 높이는 **172px**, anchor `[7, h−1]`. 6번 プピ 실측 발 (220, 244) → 삑 신호 칸 부리 (201, 214) → 위 끝 y 43(N7 아래 줄). T8도 같은 걷기 띠에서 불어 같은 높이를 쓴다. 굽이·마디 모양(결정 5161087e)과 2칸·100/260ms는 그대로다.
- 검사: `tests/art/park-fountain-crumbs-rise.test.ts`가 솟기 시작 뒤 매 틱 테두리 빵 0개, 솟는·꼭대기 빵 1개 이상을 본다.

## 이유
- `object: 'crumbs_top'`으로 두면 `crumbs_rim`은 자기 anim이 없어 첫 캐릭터 연출(`squeeze_chicken`) 끝(t61)에야 사라진다. 그래서 t19~t60 동안 테두리 빵과 솟는 빵이 둘로 보였다(틱 추적). 자기 anim이면 시작 틱에 사라진다(형식 4-2절 (a)).
- 그러면 `crumbs_top`은 `squeeze_chicken` 끝에야 보여서 솟기가 끝난 t40~t60에 꼭대기 빵이 0개가 된다. `hold`로 끝 칸을 붙들면 같은 칸이 겹칠 뿐이라 그림 변화는 0이다(`bag.pop`과 같은 꼴).
- `walkUpX`가 없으면 プピ가 벤치 옆(x 약 430)에서 돌아서서 불어, 말풍선을 끈 사진에서 바람과 빵이 안 이어졌다.
- 설계 고침 2의 128px는 발 y 200 짐작값이었다. 실제 부리 y 214에서 128px면 기둥이 y 87(동상 머리)에서 끊기고 빵이 마지막 44px를 혼자 날았다.

## 당시 상황과 제약
- 화면 2 v2 JSON PR #1499 드래프트, 시트 2/2 앞부분(Luna). `walkUpX`는 y를 못 정하고 걷기 띠 y를 쓴다.

## 검토했지만 택하지 않은 안
- `object: 'crumbs_top'`(장식 물건을 바꿔 그림): 위 이유로 빵이 둘로 보임.
- 기둥 128px 그대로 + 서는 점 y 고정: `walkUpX`는 x만 정하고 y를 고칠 필드가 없어 엔진 변경이 필요하다.
- 서는 자리마다 다른 높이의 기둥 칸: 설계가 피하라고 한 길이고, 6번·T8이 같은 걷기 띠라 한 높이로 된다.