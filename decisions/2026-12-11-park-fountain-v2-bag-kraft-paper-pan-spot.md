---
schema: 1
id: 76465f66-6a0c-4db2-8e63-df8a468b207a
title: 화면 2 v2 빵 봉지는 크라프트 종이(주색 tan)로 그리고, パン！ 고정 점은 바닥 봉지 위 끝 가운데 (394, 188)로 한다
status: superseded
accepted_via: pr-merge
decided_at: 2026-12-11
owner: "@zaffrex"
topic: park-fountain-v2-bag-art
scope: [art/scenes/park_fountain.bag.mjs, docs/design/screens/park_fountain-bag-preview.mjs, art/scenes/park_fountain.objects.mjs, content/screens/park_fountain.json, src/core/fx.ts]
related: [2de40f9d-6845-4f28-b93c-d9a9fc9866bb, 90a1246f-e268-4206-9b83-1a2354735a5a, 75248335-4d99-4be5-adbe-99862655bbba]
revisit_when: 그림 PR 말풍선 끈 사진에서 봉지가 "봉지"로 안 읽히거나(양파·마늘 자루 등), JSON PR 실측에서 パン！ 글자 칸이 ズッシー 머리와 0~4px 닿을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1486
  - pr: zaffrex/goblin-crew#1437
  - issue: zaffrex/goblin-crew#802
---
## 결정
- `park_fountain` v2(설계 #1437 6절) 빵 봉지 N1~N4·N6은 **크라프트 종이 봉지**로 그린다. 주색 tan(Y195), 빛 cotton, 공기 하이라이트 white 3px(왼쪽 위), 그늘 woodL, 깊은 그늘 wood, 꼬아 묶은 꼭지에 red 끈 1줄. 빵은 터진 뒤(N4·N6)에만 yel·yelL로 보인다.
- 자리: N1 (388,164) 12×14(등받이 윗판에 걸침), N3 (388,188) 12×14(아래 끝 201), N2 그 사이, N4 (386,193) 16×9, N6 11×6(바닥 (389,196)).
- `パン！`(`park_fountain:pan_text@bag`) `FX_TEXT_SPOT` 고정 점 계획값은 **(394, 188)** = N3 그림 위 끝 가운데(설계 계획값 (394,187)에서 1px 내림). 결정 2de40f9d대로 고정 점이다.
- 그림은 `art/scenes/park_fountain.bag.mjs`에 두고, 화면 JSON이 `bag` 핫스팟을 만들 때 물건 시트에 붙인다(결정 90a1246f). PR #1486.

## 이유
- 설계 2절 "종이 터지는 소리", 1-2절 N6 "찢어진 종이와 섞여"가 종이 봉지를 말한다.
- 바로 옆(4px) 벤치 신문이 white·lint·cotton이라, 흰 종이 봉지면 둘이 섞인다. tan은 신문과 색이 갈리고, 뒤 울타리 dusk와 108, 흙 woodL과 46 차이로 ADR-0007 3-4(30 이상)를 넘는다.
- 고정 점은 봉지가 같은 규칙에서 사라져도 글자가 떠야 해서(빨래방 #1460 덫) 상자를 안 보는 점이 필요하고, 그림 위 끝 가운데가 기본 자리와 같은 모양이다.

## 검토했지만 택하지 않은 안
- 흰 종이 봉지: 신문과 색이 같아 1배에서 "신문 더미"로 읽힌다.
- 비닐 봉지(투명, 속 빵 보임): "종이 터지는 소리"·"찢어진 종이" 설계 문장과 어긋나고, 투명 표현은 32색·외곽선 규칙에서 칸이 더 든다.
- 고정 점 (394, 187) 그대로: 그림 위 끝(188)과 1px 어긋나 다른 화면 고정 점(그림 위 끝 가운데)과 기준이 달라진다.