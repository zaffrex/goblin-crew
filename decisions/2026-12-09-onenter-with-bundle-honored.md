---
schema: 1
id: caa89793-70d7-4638-aaec-4f53fd9ea26a
title: "시작 연출(onEnter) 물건 줄의 `with: true`는 막지 않고 엔진이 show 줄과 같은 묶음으로 재생한다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-09
owner: "@zaffrex"
topic: show-line-with
scope: [src/core/scene.ts, src/core/puzzle/validate.ts, content/screens/*.json]
related: [fec93685-470e-4def-b3d6-cef66534aabe, d85f170a-751a-46e1-b7e2-e39ecc9b59cb]
revisit_when: 시작 연출 묶음이 시작 카드·hold 첫 칸 붙들기(preHoldIntro)와 부딪혀 그림이 어긋나거나, onEnter에서 with를 막자는 요구가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1470
  - pr: zaffrex/goblin-crew#1471
---
## 결정
- 화면 `onEnter`의 `anim`·`fx` 줄에 단 `with: true`는 `createScene`이 이벤트에 그대로 넘긴다(`step` `showEvents`와 같은 모양, 안 단 줄엔 키 없음). 재생은 기존 `startWith`·`blocks` 규칙(결정 fec93685) 그대로다.
- `validate.ts`는 지금처럼 onEnter에도 `with`를 허용한다(`show-with` 규칙 동일).
- `preHoldIntro`: 맨 앞 `hold` 물건 anim 뒤 `with` 줄이 `hold` 물건 anim이면 같이 첫 칸을 붙든다(규칙 변경 없음).

## 이유
검사는 허용하는데 엔진이 키를 버려 데이터와 엔진 뜻이 갈렸다(#1470). 검사가 이미 허용하고 엔진 한 줄로 같은 뜻이 되며, 화면 작가가 시작 연출에서도 같은 박자 도구를 쓸 수 있다.

## 당시 상황과 제약
세 화면 onEnter에 `with` 줄 0개라 플레이 변화 없음. 번들 +78B. PR #1469 리뷰 중 발견.

## 검토했지만 택하지 않은 안
- onEnter에서는 `with`를 `validate.ts`로 막기: 화면 2(#1437) 시작 연출에 묶음이 필요해지면 다시 풀어야 하고, ADR-0065 5절 show 줄 규칙과 예외가 하나 더 생긴다.