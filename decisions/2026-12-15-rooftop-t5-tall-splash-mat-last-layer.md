---
schema: 1
id: 7796f311-51ba-4fdd-9e54-8a93937e0f38
title: 옥상 스카프 T5 물 튐은 같은 S6·S7 함수를 rise 67로 다시 구워 0칸으로 세고, 짜기 물이 스카프 앞에 오게 깔판을 뒤층 맨 끝에 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: rooftop-scarf-art
scope: [art/scenes/rooftop_scarf.cloth-anims.mjs, art/scenes/rooftop_scarf.splash.mjs, art/scenes/rooftop_scarf.objects.mjs, docs/design/screens/rooftop_scarf-cloth-anims-preview.mjs]
related: [525029e6-ecc9-4988-a32f-76546663e1f1, 983f64f3-0176-4e6e-af40-296d3279590b, 7475f7ce-dc91-4088-9aac-256dca05cdf7, c5f82f64-d0d2-42be-98f5-b1074d45c119, d181e562-b57b-4e79-9f98-ef5ad42609f6]
revisit_when: 바닥에 내려놓은 흠뻑 수건이 건조대 스카프 바로 밑(x 180~214)에 놓여 T5 물이 스카프를 지나는데 안 젖는 장면이 종이 시험·Mia 회차에서 나오면, 또는 깔판과 겹치는 물건이 새로 생기면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- 스테이지 4 `rooftop_scarf` T5(`towel.splash`, 바닥 흠뻑 수건 짜기)는 `splashRise`·`splashSpread`에 `rise` 인자를 더해 **rise 67**(바닥 수건 꼭대기 y 237 → 위 끝 y 170)로 다시 굽는다. 머리·왕관·갈래·물방울 모양은 같고 기둥 몸 줄만 길다. 손으로 찍은 칸이 아니라 같은 함수를 다시 구운 것이라 **새 칸 0**으로 센다(S4를 엘보 관에 다시 구운 983f64f3과 같은 셈). 그래서 splash.mjs 주석에 적어 둔 "+2칸, 상한 7 밖" 안은 쓰지 않는다. 미리보기 검사 3이 T5 위 끝 = R7 위 끝 = 170±4를 막는다(지금 둘 다 168).
- 짜기 물(`mat.splash` S7)이 건조대 스카프 **앞**을 지나도록 `OBJECTS`에서 `mat`을 **뒤층 맨 끝**으로 옮긴다. 깔판 상자는 다른 물건과 안 겹친다. 미리보기 검사 4가 막는다.
- 쫓길 때 바람 선(날기 처음 두 칸, 꼬리 위·아래 5px 두 줄)은 **lav**(Y131)로 칠한다. 미리보기 검사 2가 뒤 배경과 명도 차 30 이상을 본다.
- 날기 셋은 G3 21px 안 걸음(6·6·12)으로 나눠 `MOTION_ALLOW`에 안 올린다. 환기관 → 안테나 꼭대기 칸은 화면 밖으로 반쯤 나가지 않고 ink 위 끝 y 1에서 멈춘다.

## 이유
- 결정 525029e6이 T5를 R7과 같은 높이로 정했다. T5가 가르치는 건 "물은 건조대 높이까지 곧게 솟는다 — 그런데 바로 밑에서만"이라, 낮게 튀면 그 단서가 사라진다.
- `layer: 'front'`로 올리면 물뿐 아니라 깔판·더미도 캐릭터 앞에 그려져, 깔판 앞에 선 ズッシー 다리를 덮는다.
- 처음 쓴 lint는 건조대 → 환기관 둘째 칸에서 건조대 뒤 lint 띠 위라 명도 차 0이었다.
- 꼭대기 칸 ink가 화면 가장자리 줄에 닿으면 빌드가 막는다(형식 8절 개정 10).

## 검토했지만 택하지 않은 안
- T5용 긴 기둥 손그림 2칸: 같은 모양을 손으로 다시 찍을 까닭이 없고 상한 7을 넘는다.
- 물만 장식 물건(`ids: []`) front 층으로 떼기: 깔판 멈춘 모습이 바뀌는 때가 따로 놀아 웅덩이가 먼저 꺼질 수 있고, 물건이 하나 는다.
- 환기관 → 안테나를 완전히 화면 밖으로 빼는 빈 칸: 빈 칸의 G3 셈이 정해져 있지 않다.

## 당시 상황과 제약
- 시트 2/2-b(#1584)에서 R1 장부가 28 → 73이 됐다(48 경고). 공원 분수(80)와 같이 길이 긴 날기 때문이고 손그림은 0이다.