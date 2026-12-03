---
schema: 1
id: aedaf395-529e-4733-a10d-193abc1ac60a
title: 쭉이가 든 동안 든 물건 배지 자리를 누르면 쭉이 얼굴 칸과 같다(쭉이면 내려놓기, 다른 사람이면 쭉이로 전환)
status: superseded
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: jjuk-hands-input
scope: [src/core/interact.ts, src/core/hud.ts, tests/content/held-badge-zone.test.ts]
supersedes: 73250029-c752-4d16-b5b6-edb224d29073
revisit_when: 화면 대상이 배지 자리 + 터치 여유 8px 안에 들어와야 할 때, 또는 묶음 3 이후에도 든 채로 막히고 배지·얼굴 칸 누름이 0번일 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1093
---
## 결정
- `resolveTap`(`src/core/interact.ts`): HUD 칸 판정·`inHudZone` 다음, 월드 앞에서 `puzzle.hands`가 있고 점이 `HELD_BADGE_ZONE`(272,11 26×14) + slop 안이면 쭉이 얼굴 칸과 같은 결과다. 쭉이가 골라져 있으면 `ownFaceIntent`(free 자리면 내려놓기 `{item}をおろす`, 아니면 아무 일 없음), 다른 사람이면 쭉이로 전환.
- 빈손이면 그 자리는 지금처럼 월드다. `HUD_AREA`·`HUD_BOX`는 그대로라 busy 중에는 월드 탭처럼 다룬다.
- 결정 73250029의 "내려놓기는 HUD 쭉이 얼굴 칸으로만"을 바꾼다. `hotspotBox` null, 월드 쭉이 몸이 내려놓기를 안 내는 것은 그대로다.
- `tests/content/held-badge-zone.test.ts`가 터치 여유 8px까지 넓힌 배지 자리와 배포 순서 화면 대상이 안 겹치는지 본다.
- 팀 기록은 `docs/decisions/2026-11-30-held-badge-tap-equals-face-slot.md`가 우선이다.

## 이유
#1093 묶음 2-3 #52-53에서 Mia가 동전을 내려놓으려고 배지를 눌렀는데 클릭이 월드로 가서 걷기만 됐다. 2-2·2-3 공통 벽(든 채라 장대가 안 나옴)에서 이유 줄(#1128) 다음 할 일이 내려놓기인데 입력이 얼굴 칸뿐이었다.

## 검토했지만 택하지 않은 안
- 다른 사람이 골라져 있어도 바로 쭉이 내려놓기: 고른 사람과 다른 사람이 움직이는 유일한 입력이 되고 터치 선택 라벨이 어긋난다.
- ⓕ 대사에 조작 설명을 넣기: 대사가 조작 안내가 되고 뻔함 가드 밖이다.