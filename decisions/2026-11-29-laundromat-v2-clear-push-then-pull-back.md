---
schema: 1
id: 83cf3942-ef82-4670-8878-0c9583a9540d
title: 빨래방 v2 클리어는 장대로 밀어 덮고(stretch) 쭉이 pull_back으로 당겨 오는 두 박자 뒤에 ノビー 한 줄과 셔터 roll_up으로 끝낸다
status: accepted
accepted_via: pr-merge
decided_at: 2026-11-29
owner: "@zaffrex"
topic: laundromat-clear
scope: [content/screens/laundromat.json, content/text/ja.json, art/scenes/laundromat.mjs, art/scenes/laundromat.gap-towel.mjs, art/sprites/jjuk-v4.mjs]
supersedes: 4031f4f8-b951-4568-8fc0-b8f5183a04f8
related: [498efd4d-7252-460c-b273-eb51b0fdee0e, 5b68be9e-cfa7-4789-9fab-2b1c13a451b1, acd4190b-c9f3-4736-ba44-ae8b42ff9fe2]
revisit_when: 클리어 전체 길이(tests/art/laundromat-timing.test.ts, 지금 5.43초·326틱)가 H6 480틱을 넘거나, Mia·진마씨가 열쇠가 혼자 기어 온다/당긴 게 안 보인다고 하거나, 손에 든 수건과 틈 밖 수건이 두 장으로 보인다는 보고가 나올 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1067
  - pr: zaffrex/goblin-crew#1086
  - issue: zaffrex/goblin-crew#1031
---
## 결정
- `laundromat` 클리어 규칙 `gap_drag` show는 `common.stretch`(칸 신호 1 → `gap.towel_cover`, N8 젖은 색으로 덮음) → **`jjuk` `pull_back`**(칸 신호 0 → `gap.towel_drag`, N9) → ノビー `laundromat.clear_key` = `取ったで！\n店のカギや！` → `shutter.roll_up`이다.
- `pull_back`은 새 칸 0: `common.stretch` 2(뻗은 채 집게 다묾 = 잡았다) → 0(무릎 굽혀 장대를 접음 = 당겨 옴) → `idle` 0(입 벌림), ms 300·450·150 = 900ms. 대사 동안 마지막 칸이 남으니 끙 얼굴로 끝내지 않는다.
- `gap.towel_cover`는 `hold`(형식 13절)라 장대 연출 끝 ~ `pull_back` 시작(13틱) 동안 덮은 칸을 붙든다. `gap.towel_drag`(N9, 900ms, 4칸)도 `hold`라 `key.back`으로 멈춘 모습이 비어도 대사·roll_up 동안 끌려온 뭉치 + 열쇠가 남는다.
- 마른 수건 `gap_dry`(T5)에는 `pull_back`을 붙이지 않는다(Kai): 마른 수건엔 당길 게 없다는 대비가 단서다.
- 이전 결정 4031f4f8의 대사·카드·옛 클리어 삭제는 그대로다. 바뀐 것은 show 순서에 `pull_back` 한 줄과 두 anim의 `hold`다.

## 이유
- #1086 Theo 측정: `towel_drag`가 칸 신호로 겹쳐 뜨면 대기열을 안 막아서 클리어 대사가 끌어오기 도중(N9 1.2초면 0.98초 겹침)에 뜨고, 장대가 틱 48에 접혀 열쇠가 "혼자 기어 온다". 캐릭터 연출 900ms가 대기열을 막으면 엔진을 안 고치고(결정 5b68be9e 그대로) 대사가 끌어오기 뒤로 간다. 잰 값: towel_drag 49~102틱, 대사 103틱.
- 설계 7-1 "밀어 덮고 끌어온다"가 쭉이 몸에서 두 박자로 보여 사슬 마지막 고리가 화면에서 닫힌다.

## 당시 상황과 제약
- 클리어 전체 5.43초(326틱, 마우스·터치 같음). 전 4.53초(N9 폴백 0.5초).
- 쭉이 손 `hands`는 클리어 뒤에도 수건이라 장대 끝 N10과 틈 밖 수건이 두 장으로 보일 수 있다. 데이터(`take`)로 풀 수 있지만 퍼즐 데이터라 Kai 몫으로 남긴다.

## 검토했지만 택하지 않은 안
- (a) 엔진: 겹친 물건 anim이 남아 있으면 다음 `say`가 기다림. #955 결정을 넓혀야 하고 장대 없는 끌어오기(2번 문제)는 안 풀린다.
- (b) N9를 12틱으로: 대롱 흔들림이 1배에서 한 번도 안 보인다.
- N9 안에 장대를 그림: 쭉이 설 곳 x가 온 쪽·makeRoom에 따라 달라 손과 안 이어지고, 36~48틱에 장대가 두 개 보인다.