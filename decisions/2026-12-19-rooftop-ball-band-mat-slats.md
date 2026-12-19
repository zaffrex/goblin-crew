---
schema: 1
id: 1d586369-eeeb-4c47-a942-459b846378fa
title: 옥상 막힌 공은 ink 솔기 대신 가운데 pur 세로 띠 2px로 칠하고(반짝·1px 기울임·물 3점·관 떨림은 그대로), 깔판은 가로 살 셋 + 받침목으로 칠한다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-19
owner: "@zaffrex"
topic: rooftop-pipe-rattle
scope: [art/scenes/rooftop_scarf.water.mjs, art/scenes/rooftop_scarf.objects.mjs, docs/design/screens/rooftop_scarf-water-preview.mjs]
supersedes: 8435c144-ed58-4b15-9ec9-926ff601a854
related: [c5f82f64-d0d2-42be-98f5-b1074d45c119, 9b7e43c7-0a55-4ca6-9cd2-b08628daca8f, 21811e59-70f1-461c-9fa9-ec1e6a2e8256]
revisit_when: 진마씨 플레이에서 공이 또 「黄色いもの」·「しずく」로 불리거나, 깔판이 「ベンチ」·「台」로 불리고 R5에서 멈출 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1584
  - issue: zaffrex/goblin-crew#1673
---
## 결정
결정 8435c144의 내용 중 **공 솔기 줄만** 바꾼다. 관 떨림(`PIPE_RATTLE_DX` 200ms), white 반짝 1점, 막힌 공 아래 두 줄 1px 기울임, 물 자국 3점 `PIPE_SEEP`은 그대로다.
- 공(`BALL_ROWS` 6×5): ink S자 솔기를 빼고 가운데 두 열을 **pur**(Y116) 세로 띠로 칠한다. 몸 yel(Y208)과 92 차. 빨강 계열은 안 쓴다(빨강은 스카프 하나, #1589 Q9), teal·aqua는 물 색이라 안 쓴다. 관 막힘·S4·대야에 뜬 공·바닥 웅덩이 공 모두 같은 그림이다.
- 깔판(`matBody`): 상자·자리·높이 14줄 그대로. 위부터 살(woodL 1 + wood 2) × 3, 사이 plum 틈 1줄, 앞 살 옆면 woodD 1줄, 맨 아래 2줄은 받침목 셋(x 2·23·44, 폭 4, woodD)만 칠하고 사이는 비운다. 더미·웅덩이 자리(c5f82f64)는 그대로.
- 새 칸 0(같은 함수로 다시 구움). 미리보기 검사의 공 색 목록에 pur를 더한다.
- 팀 기록: `docs/decisions/2026-12-20-rooftop-mat-slats-ball-band.md`.

## 이유
- Mia 묶음 3(#1673) 두 회차 다 공은 「黄色いもの」, 깔판은 「木箱」였다. PM이 12/24 요청 전 고침 ⑤(새 칸 0 다시 칠하기)로 정했다.
- 솔기를 더한 뒤에도 공으로 안 읽혔고, 바닥 웅덩이에서는 솔기가 눈처럼 보여 "병아리"로 읽혔다(F8-a). 두 색 띠는 물방울·불빛·병아리 어느 것에도 없어 "장난감 공" 표지가 된다.
- 판 넷 + 세로 틈은 상자 옆면 모양이다. 가로 살 + 어두운 틈 + 받침목은 상자에 없는 모양이라 "깔개"로 읽힌다.

## 당시 상황과 제약
처음엔 띠를 red로 칠했는데 water 미리보기 검사 "공은 빨강 계열 아님(#1589 Q9)"에 걸려 pur로 바꿨다. B' 사진(`frames.ts --no-bubble --only aha-7-wring` D1)을 다시 찍어 셋업·반전 둘 다 그림 그대로임을 봤다.

## 검토했지만 택하지 않은 안
- 솔기 그대로 + 띠 더함: 6×5 안에 너무 많다.
- 깔판 틈을 바닥색(lint)으로: 1배에서 판이 따로 뜬 줄무늬로 보인다.