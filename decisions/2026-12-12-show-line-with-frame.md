---
schema: 1
id: 9a771c00-ac1b-421f-987a-63204bde4d36
title: "show 물건 줄 with에 { frame: n }을 더해, 앞 캐릭터 연출 n번 칸이 시작되는 틱에 칸 신호와 따로 띄운다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: scene-cue-overlays
scope: [src/core/scene.ts, src/core/puzzle/types.ts, src/core/puzzle/step.ts, src/core/puzzle/validate.ts, content/screens/*.json, docs/adr/0065-puzzle-data-model.md, tests/art/show-with-frame.test.ts]
related: [fec93685-470e-4def-b3d6-cef66534aabe, caa89793-70d7-4638-aaec-4f53fd9ea26a, c1e980a8-784b-48f1-85fb-b89af9028f22]
revisit_when: 칸 지정 줄이 화면 셋 합쳐 5줄을 넘거나, 캐릭터 연출이 아닌 물건 anim 칸에 맞춰야 하는 줄이 생길 때, 또는 재생 도구가 미리 꺼낸 줄을 못 봐서 틀린 숫자를 낼 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#802
  - pr: zaffrex/goblin-crew#1499
---
## 결정
**정식 = `docs/adr/0065-puzzle-data-model.md` 5절 "칸 지정 `with: { "frame": n }`"(2026-12-12 개정). 이 기록과 다르면 ADR이 이긴다.**
- show `anim`·`fx` 물건 줄의 `with` 값으로 `true`에 더해 `{ "frame": n }`(n ≥ 1 정수)을 쓴다. 바로 앞 줄이 캐릭터 연출일 때만 쓸 수 있다.
- 그 줄은 앞 캐릭터 연출의 n번 칸(0부터)이 시작되는 틱에 시작한다. 셈은 칸 신호(`cue`)와 같다(시트 ms 앞 n칸 합을 틱으로 올림). 뒤에 이어진 `with: true` 줄은 같은 묶음이다.
- 엔진(`scene.ts` `holdLater`·`fireLater`)은 캐릭터 연출이 시작될 때 그 묶음을 대기열에서 꺼내 두어 칸 신호가 먼저 못 집게 하고, 순번은 꺼낼 때 대기열 순서로 잡는다. `current` 뒤 묶음처럼 다음 줄을 막는다. 시트에 칸이 없으면 칸 0(= `with: true`)으로 본다.
- 칸 수 안인지는 `tests/art/show-with-frame.test.ts`가 시트로 본다(`validate.ts`는 시트를 못 읽음).
- 첫 적용: 공원 분수 v2 T6 `crumbs_drop_rim`의 `crumbs_rim.drop` `{ frame: 3 }`(#1499).

## 이유
T6에서 부스러기가 장대 끝에서 테두리로 71px 순간이동했다(Luna #1499). 떨어짐은 `common.reach_wobble` 3번 칸에 시작해야 이어지는데, 칸 신호는 [0, 1]이라 0번 신호가 먼저 꺼내 부스러기가 둘로 보였다. 2026-12-09 `with` 개정 기록이 "늦추는 값이 필요해지면 `with` 값 종류를 늘린다"고 적어 둔 길이고, 칸 번호라 시트 ms가 바뀌어도 따라간다.

## 당시 상황과 제약
화면 2 v2 JSON PR #1499 드래프트 중(2026-12-12). `validate.ts`가 `src/core/puzzle/`라 코어 PR(리뷰 2명, 자동 머지 없음)이다.

## 검토했지만 택하지 않은 안
- 공용 `reach_wobble` 신호에 3을 더하고 줄마다 신호 번호 적기(Luna 안 나): 공용 시트 신호가 다른 화면 줄도 집을 수 있다.
- 떨어짐 앞 700ms 빈 칸 + 0번 신호: 빌드가 빈 칸을 막고, `reach_wobble` ms와 숨은 짝이 된다.
- 연출 끝 뒤로 미루기(Luna 안 가): 0.45초 동안 부스러기가 아무 데도 없다.
- 줄마다 ms `delay`: 시트 ms가 바뀌면 어긋난다.