---
schema: 1
id: 32109071-ac87-47c6-904f-49ca7a436541
title: 공통 fx 글자 `パン！`은 미리 그리지 않고, `weight.flatten`을 처음 쓰는 화면 설계 PR의 새 칸 표에서 센다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: art-cost-budget
scope: [public/ui/fx-text.json, art/ui/**, docs/adr/1031-item-chain-puzzle-body.md]
revisit_when: 화면 설계 PR이 정답 길이나 오답 조합에 `weight.flatten`(부푼 물건 납작·터짐)을 넣을 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1053
  - pr: zaffrex/goblin-crew#1122
---
## 결정
- ADR-1031 5절 공통 칸 중 fx 글자 `パン！` 1칸(`weight.flatten` 터지는 봉지, 특기 성질 표)은 지금 그리지 않는다.
- `weight.flatten`을 정답 길이나 오답 조합에 처음 쓰는 화면 설계 PR의 "새 그림 칸" 표에 1칸으로 넣고, 그 화면 그림 PR에서 `public/ui/fx-text.json`에 붙인다.
- ADR-1031 5절 실측 줄(#1122)에 같은 내용을 적었다. 첫 적용(빨래방) 실측은 공통 12 + 화면 13 = 25칸이다.

## 이유
- 쓰는 화면이 없다. 빨래방 v2는 `weight.flatten`을 쓰지 않는다(`laundromat.json`의 `common.flatten`은 캐릭터 엉덩방아 anim이라 다른 것).
- 지금 그리면 `fx-text.json`이 바뀌어 게임 번들이 #1093 묶음 2 claim 해시(`e87a8e7`)와 달라진다.

## 검토했지만 택하지 않은 안
- 지금 그려서 #1053 완료 조건을 그대로 채우기: 안 쓰는 칸이고 QA 묶음 도중 번들이 바뀐다.
- 완료 조건에서 아예 지우기: 성질 표가 `パン！`을 공통 1칸으로 잡아 두어서, 셈에서 빠지면 다음 화면 비용이 1칸 적게 잡힌다.