---
schema: 1
id: 44e738d7-366c-426c-b1cf-e7232ef1e18f
title: 빨래방 v3 진입 열쇠 미끄러짐은 쭉이 common.bump_bottom 공용 칸 신호 cue [1]로 쿵 칸에 겹쳐 시작하고, 장대 끝 열쇠는 gap 물건이 그린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-03
owner: "@zaffrex"
topic: scene-cue-overlays
scope: [art/sprites/jjuk-v4.mjs, public/sprites/jjuk-base.json, art/scenes/laundromat.mjs, content/screens/laundromat.json, tests/art/laundromat-timing.test.ts]
related: [5b68be9e-cfa7-4789-9fab-2b1c13a451b1, d85f170a-751a-46e1-b7e2-e39ecc9b59cb, 228e7e0d-71cb-44f7-a4db-6eaa9f5a31ad, 53feb211-31a1-4265-8438-1a3a3d5ef900]
revisit_when: 쭉이 common.bump_bottom 바로 뒤에 say가 아닌 fx나 물건 anim을 두는 화면이 새로 생겨 그 줄이 쿵 칸에 겹치면 안 될 때, 또는 Luna 1배 리뷰에서 바닥에 닿을 때 든 칸이 O1로 바뀌는 순간이 튀어 보인다고 할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1245
  - issue: zaffrex/goblin-crew#1181
---
## 결정
- 쭉이 시트 `common.bump_bottom`(엉덩방아, 공용)에 `cue: [1]`을 단다. 칸 1(쿵, 100ms)에 대기열 바로 뒤의 fx나 물건 anim이 겹쳐 시작한다.
- 빨래방 v3 진입(`onEnter`)에서 이 신호로 `gap.key_slip`이 쿵 칸에 시작한다. 같은 물건인 `gap.glint`는 #955 규칙에 따라 그 뒤에 이어서 겹친다.
- 장대 끝 열쇠 `key.intro_carry`는 `object: "gap"`으로 둔다. 1틱 hold이고, 판을 만들 때부터 붙든다(결정 d85f170a). 그래서 진입 동안 길바닥 열쇠(gap 멈춘 모습)가 안 보이고, 장대 끝 → 미끄러짐 → 틈 밖이 한 물건 안에서 이어진다.
- 틱 테스트로 고정한다(`tests/art/laundromat-timing.test.ts` 진입 절):
  - 매 틱 열쇠는 딱 1개다.
  - `key_slip`은 엉덩방아 100ms 칸에 시작한다.
  - 장대 끝 자리는 엔진 `spriteCarry`와 같다.
  - 진입은 600틱 안이다.

## 이유
- Luna PR #1233 리뷰 조건: 장대 끝이 쿵 칸에서 12px 내려가는데, 엉덩방아 1300ms가 다 끝난 뒤 미끄러지면 열쇠가 0.8초 허공에 떠서 원인(쿵) → 결과(열쇠 튐)가 끊긴다("왜" 관문 V1).
- 공용 anim에 신호를 다는 게 가장 싸다(그림 0칸, 엔진 0줄). 다른 곳의 쭉이 엉덩방아 뒤는 전부 `say`(빨래방 2곳, 화면 1 `releaseShow`·시소)이고, `cueTakes`는 `say`를 안 띄운다. 그래서 다른 화면 박자 변화는 0이다.
- 진입이 653 → 534틱(8.9초)으로 줄어 10초 상한 안에 든다.

## 검토했지만 택하지 않은 안
- 빨래방 전용 쭉이 anim(놀람 재사용 칸 + 신호)을 새로 만든다: 칸 장부가 늘고, Luna가 확정한 `common.bump_bottom` 이름과 갈린다.
- 엔진에 onEnter 줄 단위 겹치기 필드를 넣는다: 코어 변경인데 쓰는 곳이 하나뿐이다.
- `key.intro_carry`를 `key` 물건으로 그린다: `gap` 멈춘 모습(길바닥 열쇠)이 진입 내내 같이 보여서 열쇠가 둘이 된다.