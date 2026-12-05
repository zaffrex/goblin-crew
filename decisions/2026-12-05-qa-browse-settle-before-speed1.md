---
schema: 1
id: 5f8c8fcc-4b39-4e70-a35e-938acb981bee
title: QA browse.ts는 빨리 감다가 speed 1로 돌아오기 전에 게임 시간 15초(SETTLE_MS)를 자동으로 더 기다린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-05
owner: "@zaffrex"
topic: qa-browse-fast-replay
scope: [scripts/qa/browse.ts, scripts/qa/steps.ts]
related: [87dd4a98-a38c-47bb-a044-d6b2bf9fc48d, 810f81a2-0c60-4847-a627-e2b1fe14311c]
revisit_when: 어느 화면이든 클리어 아닌 연출이 15초를 넘거나, QA 회차 실행 시간이 상한(20분)에 걸리기 시작할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1243
  - pr: zaffrex/goblin-crew#1340
---
## 결정
- `scripts/qa/browse.ts`는 동작 목록이 빠른 배수(2·4)에서 `speed 1`로 돌아올 때, 배수를 바꾸기 **직전에** 게임 시간 `SETTLE_MS`(= 15000ms, `scripts/qa/steps.ts`)를 자동으로 더 기다린다. 실제로는 `SETTLE_MS / 배수`만큼 잔다.
- 그 사이 뜬 글은 빨리 감은 앞부분으로 보고 기록에서 뺀다(`fastUntil`은 기다린 뒤 시각).
- 실행마다 남기는 `*.steps.txt` 머리 줄에 `settle 15000ms before fast→speed 1`을 적는다.
- 게임 번들·게임 상태는 안 읽는다(결정 810f81a2, 87dd4a98 그대로).

## 이유
- 사람은 앞 실행 끝 클릭의 연출을 다 보고 나서 다음 클릭을 한다. 재생에서 빨리 감은 마지막 클릭 뒤 기다림이 연출보다 짧으면 새 클릭이 연출 중 말풍선 닫기(`skipSay`)로 먹혀 "무반응"으로 보인다.
- 빨래방 v3 묶음 6-2 다시는 실행 21개 모두 게임 8.4초만 기다렸고, 도둑질 연출은 10.2초였다. #26(ノビー × 열쇠 문 까치)이 그렇게 먹혔다. 실행 21개를 옛/새 browse.ts로 다시 돌려 보니 글이 달라진 건 r15 하나였고, 새 쪽에서 T7 `こらっ！`이 떴다(나머지는 ±0.1초 차이).
- 15초 = 클리어 연출 상한 12초(ADR-0761 `park_fountain` 예외)보다 넉넉하게. 4배속이면 실행마다 실제 3.75초가 는다.

## 검토했지만 택하지 않은 안
- QA 지시문에 "빨리 감은 마지막 클릭 뒤 `wait 5000`×3"을 넣기: Mia가 매 실행 지켜야 하고, 빠뜨리면 같은 일이 다시 난다.
- 게임이 쉬는지(busy) 읽어서 기다리기: QA 도구가 게임 상태를 읽게 돼서 결정 810f81a2·87dd4a98(게임 함수·상태 안 건드림)과 어긋난다.
- 화면이 멈출 때까지 스크린샷 비교: 깜빡임·zZ 같은 쉬는 중 anim 때문에 멈춤을 판정하기 어렵고 실행마다 스크린샷 비용이 는다.