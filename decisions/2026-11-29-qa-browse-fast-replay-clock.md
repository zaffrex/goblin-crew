---
schema: 1
id: 87dd4a98-a38c-47bb-a044-d6b2bf9fc48d
title: QA browse.ts는 이미 본 앞부분을 `speed 1|2|4` 동작으로 페이지 시계만 빨리 돌려 넘기고, 그 부분 글은 기록에서 뺀다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: qa-browse-replay
scope: [scripts/qa/clock.ts, scripts/qa/steps.ts, scripts/qa/browse.ts, scripts/build-prompt.sh]
related: [810f81a2-0c60-4847-a627-e2b1fe14311c, f06ba58d-f14b-4665-9c32-61bd046f1ea5]
revisit_when: headless 프레임이 15fps 아래로 떨어져 4배에서 틱이 잘리거나(같은 동작의 1배·4배 끝 화면이 달라짐), 게임이 performance.now·rAF 말고 다른 시계(Date.now, setTimeout, CSS 애니메이션)로 퍼즐 시간을 재기 시작할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- `scripts/qa/steps.ts`에 동작 `speed <1|2|4>`를 더한다. 그 뒤 `wait`와 클릭 뒤 쉼(400ms)은 게임 시간 기준이라 실제로는 배수로 나눠 잔다.
- `scripts/qa/clock.ts`의 `QA_CLOCK`(init script, 기록기보다 먼저)이 `performance.now()`와 `requestAnimationFrame` 시각만 배수로 돌린다. 배수를 바꿀 때 지금 시각에서 이어 붙여 시계가 뒤로 가지 않는다. 게임 번들과 게임 함수·상태는 안 건드린다.
- 동작 목록이 `speed`를 쓰면 끝은 반드시 `speed 1`이어야 한다(아니면 거부). 마지막으로 1로 돌아온 시각 전에 뜬 글은 화면 글 기록에서 빼고 `빨리 감음: click 1~k (글 N줄 뺌)`만 적는다. 클릭 번호는 처음부터 센다.
- 배수는 1·2·4만. 게임은 프레임마다 최대 15틱(`MAX_STEPS_PER_FRAME`)이라 4배면 15fps까지 안 잘린다.

## 이유
#1093 1-1에서 Mia가 클릭 33번째에서 멈췄다. browse.ts는 실행마다 처음부터 재생하고, 행동마다 `wait 2500; shot; wait 2500` 규칙이라 33클릭이면 재생 한 번이 3분을 넘었다(상한 40클릭 전 멈춤 → 회차를 다시 돌릴 수 있음, 사용량도 그만큼). 로컬 빌드에서 같은 14동작을 1배 33.7초 → 4배 13.9초로 돌렸고, 끝 화면은 대기 애니메이션 위상 말고 같았다.

## 당시 상황과 제약
- QA 실행은 sparse checkout이라 `scripts/qa/`·`scripts/playtest/cdp.ts`만 있다(810f81a2). 새 파일은 `scripts/qa/` 안에 둔다.
- browse.ts는 실제 클릭·탭만 입력으로 쓴다. 시계 배수는 입력이 아니라 "빠른 컴퓨터"와 같은 실행 환경 변경으로 본다.

## 검토했지만 택하지 않은 안
- CDP `Emulation.setVirtualTimePolicy`: rAF·타이머가 가상 시간에 묶여 기록기 setInterval·sleep과 맞추기 복잡하다.
- 상태를 남기는 실행(브라우저를 계속 띄워 두기): "상태 없는 한 번짜리 실행"(#516) 구조를 바꾸고 QA 권한이 커진다.
- 세이브로 중간부터 시작: 화면 안 진행은 세이브되지 않는다.