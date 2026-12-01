---
schema: 1
id: efe78680-a897-41c6-9ad7-d2e10bbd48b2
title: 빨래방 v3 R6 magpie anim 셋 잇기에서 ③ 100엔 문 까치도 hold로 두고, ① ギャッ 한 틱 칸은 16ms로 적는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [docs/design/screens/laundromat-v3-story.md, art/scenes/laundromat*.mjs, content/screens/laundromat.json]
supersedes: 428e9b60-3982-45f9-8815-e8f8971b9f20
related: [86b14ba0-a112-41fb-be10-d40598b83be0, 5b68be9e-cfa7-4789-9fab-2b1c13a451b1, 584e8abb-7501-4de4-b714-ffd0ea9ed554]
revisit_when: v3 JSON 틱 테스트에서 ①+②가 39틱(까치 anim 시작 뒤 650ms) 안에 못 끝나 순서가 섞일 때, 또는 화면 물건 anim에 칸 신호(cue)가 생기거나 lentOut이 hold 없이 쭉이 손 교체까지 100엔을 숨기게 바뀔 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1191
  - issue: zaffrex/goblin-crew#1181
---
## 결정
결정 428e9b60(R6은 칸 신호 대신 같은 대상 `magpie` anim 셋을 이어 붙여 열쇠를 떨어뜨린다)의 뼈대와 칸 셈(15칸, 엔진 0)은 그대로다. 바뀌는 것 둘:
1. `magpie.gya_basket`: `object: "magpie"`, [ギャッ 부리 벌림 칸(바구니 자리)], `hold: true`, **16ms(1틱)**. (옛 값 17ms)
2. `magpie.key_drop`: `object: "key"`, 부리 → 바닥(x 약 226~256) 떨어짐. 열쇠 보이는 플래그가 이 anim 시작에 바뀐다. (그대로)
3. `magpie.bite_coin`: `object: "magpie"`, [100엔을 문 앉은 까치], **`hold: true`**. 1의 hold가 여기서 풀린다.
조건: 1+2가 39틱(까치 anim 시작 뒤 650ms) 안. 1이 1틱이라 2는 38틱(약 633ms) 안이다.

## 당시 상황과 제약
- Theo PR #1191 리뷰 1: 쭉이 손 그림은 `common.stretch`가 끝나는 48틱에 바뀌고(`handsShown`), `lentOut`은 `magpie`·`key` anim이 재생 중이거나 붙들려 있을 때만 참이다. 3이 hold 없이 48틱 전에 끝나면 장대 끝 100엔이 다시 그려져 부리 100엔과 0px에 두 개 보인다(예: 2 300ms·3 100ms면 약 13틱 = 0.22초).
- Theo PR #1191 리뷰 2: `animTicks`는 ms 합을 올림한다(`Math.ceil(ms / TICK_MS)`). 17 / 16.67 = 1.02라 2틱이다.

## 검토했지만 택하지 않은 안
- 3을 hold 없이 길게(48틱까지) 늘리기: 열쇠 떨어짐 길이에 따라 3 길이를 매번 다시 맞춰야 하고, 쭉이 연출 길이가 바뀌면 다시 깨진다. hold는 칸 0·숫자 맞춤 0이다.

## 이유
100엔이 두 개 보이는 0.22초는 R6 원인 낱말 "부리를 벌림 · 100엔으로 바꿔치기"를 흐린다(100엔이 부리로 "들어간" 것이 안 읽힘). hold는 대기열이 빌 때 풀리고 멈춘 모습도 같은 "100엔 문 까치"라 이어서 보인다. 16ms는 2에 1틱을 더 돌려준다. 리스크: 650ms 묶음은 그대로라 v3 JSON에 틱 테스트로 막는다(Theo).