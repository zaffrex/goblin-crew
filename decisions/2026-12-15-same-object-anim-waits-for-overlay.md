---
schema: 1
id: e5e51fae-aeab-43e9-8f56-9a47565bc2b1
title: "같은 물건 anim은 겹쳐 돌지 않는다: 겹쳐 뜬 그 물건 anim이 끝나야 대기열의 같은 물건 anim이 current가 된다"
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-15
owner: "@zaffrex"
topic: scene-cue-overlays
scope: [src/core/scene.ts, content/screens/*.json]
related: [5b68be9e-cfa7-4789-9fab-2b1c13a451b1, fec93685-470e-4def-b3d6-cef66534aabe]
revisit_when: 같은 물건 anim 두 줄을 일부러 겹쳐 돌려야 하는 연출이 생길 때(지금은 with 묶음도 같은 물건 두 번을 금지한다)
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1685
---
## 결정
- `scene.ts` `sceneTick`에서 `current`가 비었을 때 대기열 맨 앞이 **물건 anim**이고 같은 물건(이벤트 대상)의 anim이 겹쳐 떠 있으면(`overlays`), 그 줄이 끝날 때까지 다음 줄을 시작하지 않는다(`waitsForSameObject`).
- fx·캐릭터 연출·말풍선은 막지 않는다.
- 팀 기록: `docs/decisions/2026-11-15-sprite-asset-pipeline.md` 5-2절 덧붙임 2026-12-15(#1685).

## 이유
- 같은 물건 이어 붙이기(#955, 결정 5b68be9e)로 겹쳐 뜬 줄이 캐릭터 연출보다 늦게 끝나면, 그 물건의 다음 줄이 `current`가 되어 같이 돌았다. `artNow`는 `current`를 먼저 그려 앞 줄이 안 보인다.
- 양말 트리 R4: 쿵 끝 틱에 `tree.spin`이 이어 붙고 `tree.spin_more`가 같은 틱에 시작 → 트리가 3바퀴(72틱) 대신 2바퀴(48틱).
- 전체 테스트 길(배포 판·PENDING 판 정답 길과 BFS 길)에서 이 경우는 R4 하나뿐이었다(계측). 배포 세 판은 변화 0.

## 검토했지만 택하지 않은 안
- 이어 붙이기 조건에 "current가 이 틱에 안 끝남"을 더함(#1685 첫 안): 빨래방 `gap_hook`의 `snap_text`가 20틱(330ms) 늦어진다. 막으려고 `snap_text`에 `with: true`를 달면 ADR-0065 5절 "한 묶음에 같은 물건 두 번 금지"(`validate.ts` `show-with`)에 걸린다. 또 이어 붙인 줄이 쿵 끝 전에 끝나지 않는 다른 길이에서는 같은 겹침이 남는다.