---
schema: 1
id: 428e9b60-3982-45f9-8815-e8f8971b9f20
title: 빨래방 v3 R6은 칸 신호 대신 같은 대상 magpie anim 셋(ギャッ hold → 열쇠 떨어짐 → 100엔 문 까치)을 이어 붙여 열쇠를 떨어뜨린다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [docs/design/screens/laundromat-v3-story.md, art/scenes/laundromat*.mjs, content/screens/laundromat.json]
supersedes: 3fbf14e8-a163-49bf-a26a-dede8557b82f
related: [5b68be9e-cfa7-4789-9fab-2b1c13a451b1, 584e8abb-7501-4de4-b714-ffd0ea9ed554]
revisit_when: v3 JSON에서 ①+②가 쭉이 common.stretch 끝(까치 anim 시작 뒤 650ms) 안에 못 끝나 순서가 섞일 때, 또는 화면 물건 anim에 칸 신호(cue)가 생길 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1190
  - issue: zaffrex/goblin-crew#1181
---
## 결정
결정 3fbf14e8의 칸 셈(15칸, R6 바꿔치기 칸을 R1 ギャッ 부리 벌림 칸 옮겨 찍기로 합침)은 그대로 둔다. 바뀌는 것은 열쇠를 떨어뜨리는 방식 하나다. "열쇠는 부리가 벌어지는 칸 신호에 코드로 떨어진다"를 버리고, `magpieSitKey`는 멈춘 모습으로만 보이며 R6 show에서는 같은 대상 `magpie` anim 셋을 이어 붙인다(결정 5b68be9e, 엔진 0).
1. `magpie.gya_basket`: `object: "magpie"`, [ギャッ 부리 벌림 칸(바구니 자리)], `hold: true`, 17ms. 장대 끝 100엔이 `lendHand`로 사라지는 틱에 부리가 벌어진다.
2. `magpie.key_drop`: `object: "key"`, 부리 → 바닥(x 약 226~256) 떨어짐. 열쇠 보이는 플래그가 이 anim 시작에 바뀐다.
3. `magpie.bite_coin`: `object: "magpie"`, [100엔을 문 앉은 까치]. 1의 hold가 여기서 풀린다.
조건: 1+2가 쭉이 `common.stretch` 연출 끝(까치 anim 시작 뒤 650ms) 안에 끝나야 한다. R1(옷걸이 떨어짐)도 v3 설계 문서에서 같은 모양으로 짠다. 칸 수는 안 바뀐다.

## 당시 상황과 제약
- Theo PR #1190 재리뷰: 칸 신호(`cue`)는 캐릭터 시트와 바람 fx에만 있고 화면 물건 anim인 까치에는 없다. 100엔은 까치 anim이 시작하는 틱에 장대 끝에서 사라지고, 열쇠는 다른 물건이라 쭉이 연출이 끝나는 800ms까지 기다린다.

## 검토했지만 택하지 않은 안
- 옛 문장 그대로(`magpieSitKey` → ギャッ → 100엔 까치 한 anim): 첫 칸이 `magpieSitKey`면 열쇠를 문 채 100엔만 먼저 사라지고, 첫 칸이 ギャッ면 열쇠가 부리에서 사라진 뒤 650ms 동안 어디에도 안 보인다. "사라졌다가 다시 나타남"은 Luna가 (a) 낚아채기 칸 빼기를 막은 이유와 같은 모양이라 R6 "왜" 관문 ○를 해친다.
- 화면 물건 anim에 칸 신호 새로 두기: 엔진 작업이 생기고, 이어 붙이기로 엔진 0에 된다.

## 이유
엔진 0·새 칸 0으로 100엔이 부리로 들어가는 틱과 부리가 벌어지는 틱, 열쇠가 떨어지기 시작하는 틱이 한 줄로 붙는다. 원인 낱말 "부리를 벌림"이 결과(열쇠 떨어짐) 바로 앞에 그림으로 보인다. 리스크: 650ms 안에 1+2를 끝내야 해서 열쇠 떨어짐 anim 길이가 묶인다.