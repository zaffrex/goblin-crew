---
schema: 1
id: 4da5ac07-f4e3-4174-85fc-dd7e7f49ddf6
title: 세이브 안내(메모리 대체·버린 세이브)는 타이틀 확인 줄 자리에 늘 띄우고, 둘이면 memory_only 하나, 확인이 뜬 3초만 자리를 내준다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-07
owner: "@zaffrex"
topic: save-notice
scope: [src/core/title.ts, src/engine/title.ts, src/main.ts, index.html, docs/design/title-and-map.md]
related: [51f225c7-1a80-4660-b08d-c22450fa0eff, 1de46a7a-bd8c-4c2f-adee-7b5702dc19d3, 09dbb926-1aa4-401a-a6a2-90e3854691aa]
revisit_when: "Luna가 #1399 리뷰에서 늘 떠 있는 줄이 타이틀 그림을 해친다고 보거나, Ben 신호가 들어와 메모리 대체와 버린 세이브가 같이 생길 수 있게 되면 다시 본다."
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1395
  - pr: zaffrex/goblin-crew#1399
---
## 당시 상황과 제약
ADR-0006은 저장소를 못 쓰면 메모리로 대체하고 안내한다고 정했고, ADR-0005 4절은 버린 세이브를 알린다고 정했다. 그런데 `src/main.ts`는 `probeStorage().persistent`를 읽지 않았고, 안내를 띄울 자리도 없었다(#1395, Ben). 안내 글은 Kai가 정했다(`ui.save.memory_only`, `ui.save.discarded`).

## 결정
- 안내는 타이틀에만 띄운다. 자리는 확인 줄(y 240, 폭 280)과 같다. 글자는 cotton `#e6dcd6`이고, 맵 잠금 안내 줄과 같은 테두리를 쓴다.
- 타이틀이 떠 있는 동안 늘 보인다. `はじめ` 확인이 뜬 3초 동안만 확인 글에 자리를 내준다.
- 어떤 안내를 띄울지는 `core/title.ts` `saveNoticeKey(text, { persistent, dropped })`가 정한다. 메모리 대체면 `memory_only`, 버린 세이브면 `discarded`, 둘 다면 `memory_only` 하나다. 글 키가 글 파일에 없거나 비어 있으면 띄우지 않는다.
- Ben의 `SaveStore` 신호는 사유를 나누지 않고 `dropped` 하나로 받는다. 플레이어에게는 세 사유(손상·버전·순서 밖) 모두 "옛 진행을 이어 할 수 없음" 한 문장이기 때문이다.

## 이유
- 새 줄을 더하지 않아도 된다. 지금 코드에서는 안내와 확인이 같이 뜨지 않는다. 안내가 뜨는 판에는 세이브가 없어서 `はじめ`가 두 번 누르기를 받지 않기 때문이다.
- "닫으면 사라진다"는 플레이어가 시작하기 전에 봐야 쓸모가 있다. 그래서 3초만 띄우지 않고 늘 띄운다.
- 둘 다일 때 `memory_only`를 고른 건 Kai의 추천을 따른 것이다. 앞으로 사라질 진행이 더 쓸모 있는 정보다. 지금 코드에서는 둘이 같이 생기지 않는다(`MemoryStorage`의 `load()`는 늘 null).

## 검토했지만 택하지 않은 안
- 확인 줄 아래에 따로 한 줄(y 256 근처): 빌드 표기·캐릭터 발과 붙는다. 같은 자리를 쓸 수 있는데 새 자리를 만들 이유가 없다.
- 3초만 띄우기: 타이틀 그림은 깔끔해지지만, 그 사이 다른 데를 보던 플레이어는 "닫으면 사라짐"을 놓친다.
- 게임 판 HUD에 띄우기: 판 머지 멈춤(09dbb926)과 부딪히고, 타이틀이 이미 첫 화면이다.