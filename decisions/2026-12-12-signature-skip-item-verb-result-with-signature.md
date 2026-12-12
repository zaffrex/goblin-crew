---
schema: 1
id: 9e42fa85-8eb4-46b6-9501-b91104f867d7
title: 특기 시그니처 검사는 든 물건 쓰기(item 동사) 규칙을 건너뛰고, 쿵 신호 칸에 결과를 띄워야 하면 결과 줄을 시그니처 fx에 with로 붙인다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-12
owner: "@zaffrex"
topic: ability-signature
scope: [src/core/fx.ts, src/core/fx.test.ts, content/screens/*.json, docs/design/screens/park_fountain-v2.md, docs/design/ability-feedback.md]
related: [fec93685-470e-4def-b3d6-cef66534aabe, 228e7e0d-71cb-44f7-a4db-6eaa9f5a31ad, a58e9802-3c23-41f5-bef2-2813d404727c, b6775f73-9969-4989-9d14-ff9e3ae119ff]
revisit_when: "#1499 실측에서 stomp_text + bag.pop(with) 순서가 화면 시간을 늘리거나 엔진이 with 줄을 신호와 같이 꺼내지 않을 때, 또는 Luna 사진에서 ドスン·パン！ 동시 표시가 읽기 어렵다고 나올 때"
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1499
  - pr: zaffrex/goblin-crew#1512
---
## 결정
- `ability-feedback.md` F-a 시그니처 검사(`missingSignatures`)는 `verb: "item"`(든 물건 쓰기) 규칙의 show를 보지 않는다. ADR-1031 4절 표 "든 채로 쭉이 × 아무 대상 = 든 물건 쓰기(장대 능력은 안 나감)"라서 특기 사용이 아니다. 테스트 수정은 Theo L0(#1499).
- 특기 규칙에서 결과(물건 anim)를 쿵 신호 칸에 띄워야 하면 시그니처 fx를 빼지 않는다. 순서는 `특기 연출 → 시그니처 fx → 결과 물건 줄(with: true) …`로 둔다. 신호가 시그니처를 꺼내고, 그 뒤 `with` 줄이 같이 따라온다(결정 fec93685). 첫 적용: `park_fountain` v2 `bag_pop`. 시그니처는 `H5_PLAIN` 담백한 판에 든다.
- 물러나는 장대 박자에는 `common.reach_wobble`(펴는 연출, 시그니처 대상)이 아니라 `pull_back`을 쓴다(`crumbs_rim_poke`, `crumbs_pigeons`).

## 이유
F-a 예외는 장대를 안 펴는 `common.stretch` 하나뿐이고, 같은 쿵인 `bag_shake`·빨래방 진입(228e7e0d)도 `ドスン`을 남겼다. 시그니처를 빼면 F-a를 어기고, 그냥 끼우면 신호가 한 줄만 꺼내서 터짐이 약 42틱 늦어진다. `with` 묶음이면 둘 다 지킨다. 든 물건 쓰기에 글자가 없어야 능력 쓰기와 물건 쓰기가 갈려 보인다.

## 당시 상황과 제약
#1499에서 Theo가 시그니처 검사 실패 6개 규칙을 물었다(2026-12-12). Kai 설계 #1437 3절이 `stomp_text`를 뺀다고 적은 것이 F-a 위반이었다. 설계 고침 6은 #1512.

## 검토했지만 택하지 않은 안
- `bag_pop`만 F-a 예외로 두기: 근거가 `common.stretch` 예외(몸이 안 하는 일을 글자가 말함)와 다르고, 노란 `パン！` 혼자면 プピ 소리로 읽힐 수 있다.
- `stomp_text`를 바로 뒤에 끼우고 순서 그대로: 터짐이 발 닿은 뒤 약 42틱 늦어진다(Theo 실측 +48틱).
- `crumbs_rim_poke`에 `ビヨーン` 추가: 물러나는 순간에 "늘어난다" 글자가 뜬다.