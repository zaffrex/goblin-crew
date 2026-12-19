---
schema: 1
id: 929d5d80-243e-44c0-a8f3-476e1fe08baa
title: 옥상 F2(탱크 몸 클릭)는 코어 변형 reachPoint 대신 화면 JSON만으로, 대야가 위에 있을 때만 있는 `tank` 핫스팟과 대야 규칙 거울 4개로 한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-17
owner: "@zaffrex"
topic: rooftop-scarf-f2-tank
scope: [content/screens/rooftop_scarf.json, art/scenes/rooftop_scarf.objects.mjs, public/scenes/rooftop_scarf-objects.json]
related: [90a1246f-e268-4206-9b83-1a2354735a5a]
revisit_when: 대야 규칙(basin_drop_fill·basin_drop·basin_reach·basin_squeak)의 조건·연출을 바꿀 때(거울 tank_* 넷도 같은 PR에서 바꾼다), 거울 규칙이 2개 화면 이상에 생길 때(그때 코어 별칭·변형 reachPoint를 다시 본다), 또는 Mia·진마씨가 탱크 몸을 누른 뒤 캐릭터가 오른쪽을 보는 게 어색하다고 할 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1584
  - pr: zaffrex/goblin-crew#1745
---
## 결정
- 스테이지 4 `rooftop_scarf` F2(묶음 2 두 회차가 탱크 몸을 눌러 대야를 기대함)는 **화면 JSON만**으로 고친다. 코어(`src/core/puzzle/`)는 안 건드린다.
- 핫스팟 `tank`: 상자 `[236,136,44,30]`(탱크 그림 `TANK` 236,136 60×40 중 x 236~279·y 136~165. 오른쪽 16px은 환기관 스카프 상자, 아래 끝은 관 엘보 y 166 바로 위 = Luna 46 기준). `present: { basin.down: false }`라 대야가 떨어지면 사라진다. 변형 `name: "basin"`(라벨 `タンクの上のたらい`, 새 글 0), `standX { stomp: 234, stretch: 234 }`, `reachPoint [234,144]`. `hintAbility` 없음(단서 무게 keep 상자를 안 키운다).
- 대야 상자와 겹치는 곳(x 236~245, y 136~143)은 `hitTest`의 id 순으로 `basin`이 이긴다.
- 규칙: `basin_drop_fill`·`basin_drop`·`basin_reach`·`basin_squeak`을 target `tank`로 그대로 복사한 `tank_*` 넷. `tank_squeak`만 `when basin.down: false`를 더한다.
- 그림: 시트 `basin` 물건 `ids: ['basin', 'tank']`(새 칸 0, 호버 외곽선 = 대야).

## 이유
- 대야 상자만 넓히면 장대 끝 점이 (234,144) → (251,180)으로 옮겨 가 T8 장대가 0px이 된다. 고치려면 변형 `reachPoint` 코어 PR(약 40줄, 2인 리뷰, 자동 머지 없음)이 필요했다.
- 별도 핫스팟은 핫스팟 단위 `reachPoint`·`present`·변형 `standX`·`name`만 쓰므로 지금 엔진 그대로 된다. 대야/탱크 몸 행동을 장면으로 다시 쳐 보면 쿵·장대·소리 셋 다 행동 자리 x 234(소리는 432), 끝 자리, 틱 수(452/409/359), 장대 26px가 같다.
- 관 앞 쿵(`basin_shake_pipe*`)이 이미 다른 대상에서 대야를 떨어뜨리는 같은 꼴이다.

## 당시 상황과 제약
- 진마씨 스테이지 4 Ⓐ/Ⓑ/Ⓒ 답 전이라 draft로 두고, Ⓐ·Ⓑ면 머지, Ⓒ면 닫는다(PM #1745 결정 ④).
- Ⓑ면 12/20 안 Mia 묶음 claim이 선이라 코어 2인 리뷰 왕복을 피하는 쪽이 일정에 맞다.

## 검토했지만 택하지 않은 안
- 대야 상자 넓히기 + 변형 `reachPoint` 코어 PR: 거울 규칙 없이 깔끔하지만 코어 리뷰 2인·40줄. 한 화면 한 군데에 쓰기엔 비싸다.
- 탱크 상자가 대야 상자를 다 덮는 `[222,120,58,46]`: 탭 점 고르기가 "basin이 다른 대상에 다 가려짐"으로 실패한다(cases·H5 테스트 빨강). 탱크 몸만 덮게 줄였다.
- `hintAbility: stomp` 달기: 단서 무게 keep 상자가 커져 말풍선이 옮겨 갈 수 있다(Theo·Luna 우려). 힌트는 대야가 이미 가리킨다.

## 알려진 차이
- 탱크 몸을 누르면 상자 가운데(x 258)가 오른쪽이라 행동 동안 볼 방향이 오른쪽(+1)이다. 대야를 직접 누르면 왼쪽(−1). 장대 길이·끝 점은 같다. 그림 확인은 Luna.