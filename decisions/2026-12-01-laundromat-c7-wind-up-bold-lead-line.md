---
schema: 1
id: 93b91e9a-7e1f-4715-8539-5ccaab84c903
title: 빨래방 ⑥ wind_up은 칸 1 가운데 줄만 굵게(lint·white·white·lint) 그리고, 나머지는 결정 56f61512 그대로 둔다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-c7-wind
scope: [art/ui/prop-fx.mjs, public/ui/prop-fx.json, public/ui/prop-fx.png, content/screens/laundromat.json]
supersedes: 56f61512-15fd-4744-a477-4c925b8e6f4a
related: [682a4a40-c2ff-4c3a-9498-39993b155926, c1e980a8-784b-48f1-85fb-b89af9028f22, a60566e4-3d26-4db0-9e20-6bfeadacf802]
revisit_when: 진마씨 플레이나 다음 Mia 회차에서도 ⑥ 바람 언급이 0이거나, 굵은 줄이 ⑥ 단서(동전·보풀)를 가린다는 보고가 올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 결정 56f61512의 내용은 `wind_up` 칸 1 가운데 줄(부리 → 보풀 쪽) 모양만 빼고 그대로 이어받는다(이름·`pin: source`·2칸·100·260ms·30×40·anchor [0, 36]·`washer_go` 한 줄만 사용·엔진 코드 0).
- 바뀌는 곳: 칸 1 가운데 줄은 한 점마다 lint · white · white · lint(white 심 2px + 양옆 lint 1px)로 그린다(`gustSlantBold`). 끝 1점은 lint만 남겨 가늘게 빠진다.
- 칸 0의 짧은 두 줄과 칸 1의 위·아래 줄은 그대로 white + 오른쪽 1px lint다. 가로 `wind`도 그대로다.
- 새 칸 0(같은 칸을 다시 칠함). 색은 white·lint 두 단 그대로, ink 외곽선 없음(결정 682a4a40).

## 이유
- Mia 재확인 2-1·2-2에서 ⑥ "プピ → 먼지"가 2회 다 안 읽혔고 바람 언급은 2회 연속 0이었다(#1093 PM 판정). 2-2 #23에서 Mia는 プピ를 보풀에 직접 눌렀다. 눈이 보풀로는 가는데 바람 줄은 못 본 것이다.
- 배포 프레임(⑥ 1200ms)에서 바람 끝이 세탁기 윗판 cotton(명도 222) 위를 지난다. white(249)는 차 27이라 묻히고 오른쪽 lint 1px만 점선처럼 남았다. 양옆에 lint를 두면 cotton 위에서도 두 줄 테두리가 이어져 줄 모양이 남는다.
- 세 줄 다 굵게 하면 white 비율이 떨어지거나 줄이 너무 무거워진다. 보풀을 가리키는 줄 하나만 굵게 해서 눈이 그 줄을 따라 보풀로 가게 한다.

## 당시 상황과 제약
- `tests/art/prop-fx.test.ts`는 빨래방 띠 네 개 위에서 칸마다 효과 픽셀 40% 이상이 명도 차 30 이상이어야 한다. woodL(149)에서는 lint(178)가 차 29라 white만 센다. 그래서 심을 2px로 해 white가 절반이 되게 했다.
- 진마씨 요청 전 마지막 배포에 들어간다. 칸 시간·신호는 그대로라 ⑥ 길이와 타이밍 테스트는 안 바뀐다.

## 검토했지만 택하지 않은 안
- 세 줄 모두 white 1px + 양옆 lint: white가 약 33%라 woodL 띠 검사에서 떨어진다.
- 끝 2px 줄이기: cotton 위 구간이 짧아질 뿐 바람 자체가 더 보이지 않는다.
- 바람 칸 시간 늘리기: ⑥ 길이와 바람·보풀 겹침 신호(결정 c1e980a8)가 바뀌고 Mia를 다시 돌려야 한다.
- ink나 lav로 외곽선: 효과에 검은 테두리 금지(ADR-0007 결정 3-1, 결정 682a4a40)와 부딪힌다.