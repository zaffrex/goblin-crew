---
schema: 1
id: 668b7fab-a159-4a42-b582-9e1b780a1e4c
title: プピ 대사 첫 감탄사를 한 화면에서 `ひゃっ` 하나로 몰지 않고, 스테이지 5는 정답 밖 4줄만 돌린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-16
owner: "@zaffrex"
topic: ja-text-speaker-voice
scope: [content/text/ja.json, docs/design/ja-text.md, docs/design/screens/*.md]
related: [190e5686-206d-48e7-a463-5bd9af646461, ebed71b0-90a1-4a3e-8315-5d018e80f2d9]
revisit_when: Mia나 진마씨가 プピ의 새 첫마디(わあ·あれ？·うう…·ひいっ)를 어색하다고 하거나, 스테이지 5 묶음 1에서 プピ 줄 화자를 헷갈렸다는 기록이 나오면
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1711
  - issue: zaffrex/goblin-crew#1585
---
## 결정
- プピ 대사의 첫 감탄사를 한 화면에서 `ひゃっ` 하나로 몰지 않는다. 그 순간 기분대로 `ひゃっ`(작게 놀람)·`ひいっ`(큰 소리에 겁먹음)·`うう…`(헛수고)·`あれ？`(갸웃)·`わあ`(좋은 쪽)로 돌린다. `docs/design/ja-text.md` 3절 ズッシー 첫머리 줄 아래에 한 줄로 적고, 표의 プピ "놀랄 때" 칸에 `わあ`·`あれ？`를 예로 더했다(성격 칸 그대로, 작가 L0).
- 첫 적용은 스테이지 5 `shop_tree` 정답 밖 4줄: `tree_squeak` → `わあ、`, `mailbox_squeak_empty` → `うう…`, `plug_squeak` → `あれ？`, `bucket_squeak` → `ひいっ、`. 정답 길 줄 `mailbox_squeak_plug`(R1)·`mailbox_squeak_sock`(R6)은 H5 표 때문에 그대로 둔다.
- 같은 PR에서 ノビー `mailbox_reach_empty`를 `のぞいても、\nもう空っぽや`로 바꾼다(전 `もう何もないな`는 사투리 표지 0, 3-3절 "줄마다 1~2개" 위반).

## 이유
- 스테이지 5 プピ 8줄 중 7줄이 `ひゃっ`으로 시작했다. ズッシー `…踏んだら、` 몰림(결정 190e5686)과 같은 모양이라, 같은 겁먹음이 되풀이되면 둘째 줄(무엇이 울렸나, 단서)을 건너뛰고 읽힌다.
- 스테이지 5 Mia 묶음 1(#1711) claim 전이고 정답지 고정 전이다. 바꾸는 줄은 정답 밖이고 첫 감탄사만 바뀌어 원인 낱말·규칙·플래그·그림 칸 변화 0이다.

## 당시 상황과 제약
- #1711 시작 조건 ④(이름표·글 한 번 보기)가 Kai 몫이었다. 이름표 10자·든 물건 8자(합 17)·말풍선 14자·금칙은 다 통과했다.

## 검토했지만 택하지 않은 안
- Mia 결과를 보고 고치기(스테이지 4처럼): 4는 비교 표본이라 안 바꿨지만, 5는 ズッシー 줄을 이미 묶음 전에 고쳤으니 プピ도 같은 때 고치는 게 일관된다.
- 정답 길 R1 줄까지 바꾸기: 글자 수가 틱이라 H5 표를 다시 재야 하고, 첫 울림의 `ひゃっ`은 의도대로 놀람이라 둔다.