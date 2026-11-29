---
schema: 1
id: 8378859a-7319-498c-919a-5f22c5a3b2be
title: 바닥에 놓인 들 물건(pick 대상)의 클릭 상자는 그림 아래로 6px 이상 또는 걷기 영역 아래 끝까지 덮고, tests/content에서 막는다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: hit-box
scope: [content/screens/*.json, tests/content/pick-item-hitbox.test.ts]
related: [a8c9d0d4-4ac0-4c92-9f04-4ebb2490ed96, 1c2a84b9-2def-4a3b-aa8d-9b7d3d1a8f0d]
revisit_when: 휴대폰 터치 QA에서 바닥 물건 근처 걷기가 물건 집기로 잘못 잡힌다는 보고가 나오거나, 내려놓은 자리(placed) 상자에도 같은 여유가 필요해질 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- 규칙 `do.pick` 대상 핫스팟이 바닥 쪽(상자 아래 끝이 `HIGH_TARGET_LINE` 아래)일 때, 그 상태의 상자(첫 일치 `variants`)는 그 상태의 그림(시트 첫 일치 `states`)을 다 감싸고, **상자 아래 끝이 그림 아래 끝보다 6px(`MIN_BELOW`) 이상 아래**이거나 **화면 걷기 영역 아래 끝(포함)까지** 덮는다.
- 검사는 `tests/content/pick-item-hitbox.test.ts`(배포 순서 화면, 시트 있는 화면만). 내려놓은 자리(`placed`)는 안 본다.
- 첫 적용(빨래방): `coin` 386,221 24×24 → **386,229 24×24**(가운데 = 동전 그림 가운데 398,241, 아래 252까지). `towel` 바닥 `variants` 두 줄 156,220 32×24 → **156,224 32×29**(아래 252까지).

## 이유
- 마우스 여유(slop)는 0이다. 동전 그림은 395,239 7×5인데 상자가 그림 위로 18px, 아래로 1px뿐이었다. 작은 바닥 물건은 그림 조금 아래를 누르기 쉽고, 그 자리는 바닥 걷기라 "걷기만 하고 안 집힘"이 된다(#1093 묶음 2-3 #9 「自販機側へ歩いただけ」).
- 지금 캐릭터 몸은 바닥에 있으면 판정에서 빠지므로(`worldTargets`), 그 클릭은 상자 밖이었다고 확정할 수 있다.
- 6px = 손가락 반지름 12px의 반(ui-interaction.md 5절 근거).

## 당시 상황과 제약
- 묶음 2 동안 게임 번들 얼림 중이라 PR은 묶음 2 판정 뒤 머지.
- 근거는 5회차 중 1번(2-3 #9)이라 약하다. 고치는 비용이 상자 숫자 2개라 같이 막아 둔다.

## 검토했지만 택하지 않은 안
- 동전 상자만 고치고 검사 없음: 수건 바닥 상자도 아래 여유 0px이라 같은 일이 날 수 있고, 다음 화면에서 다시 생긴다.
- 좌우 여유까지 강제: 수건은 그림 폭 = 상자 폭(32)이라 늘리면 옆 대상과 겹칠 여지가 커진다. 빗나감 보고는 아래쪽만 있었다.
- 마우스 slop을 0 → 4로: 모든 대상 판정이 바뀌어 효과 범위가 너무 크다.