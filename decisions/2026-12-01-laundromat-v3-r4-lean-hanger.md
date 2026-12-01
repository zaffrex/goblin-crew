---
schema: 1
id: ea3021a6-795c-44de-84cf-04c27d01ae72
title: 빨래방 v3 R4의 대롱 열쇠는 장대 끝이 아니라 셔터 옆 벽에 기댄 납작 옷걸이 갈고리에 매단다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-01
owner: "@zaffrex"
topic: laundromat-v3-chain
scope: [docs/design/screens/laundromat-v3-story.md]
related: [273fa50d-6b4b-45ae-9eb7-8f6098e8606f, 6a82525c-ed20-4d35-9988-5066c211fe0e]
revisit_when: Luna G4 재리뷰나 Mia "왜" 관문에서 "ノビー가 장대로 낚았다"가 안 읽힌다는 기록이 나올 때(그때 장대 끝 anchor 엔진 작업 (나)를 다시 본다)
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1189
  - pr: zaffrex/goblin-crew#1190
  - issue: zaffrex/goblin-crew#1181
---
## 결정
빨래방 v3 R4(납작 옷걸이 × 틈 열쇠)에서 열쇠가 끌려온 뒤, 옷걸이는 장식 물건 `hanger_used`가 되어 장대 챔질(포물선 3자리 + 튕김 1자리)로 날아가 셔터 오른쪽 밖 벽(x 160~200)에 기대 서고, 위쪽 갈고리 끝에 열쇠가 대롱 매달린다(y 약 206~222). R4' 까치는 이 고정 자리에서 열쇠를 채 가고, `R4_keep`은 열쇠가 바로 밑 바닥(x ≥ 160)에 떨어진다. 어느 쪽이든 열쇠가 빠지면 옷걸이는 쓰러져 납작 옷걸이 바닥 칸으로 멈춘다. 엔진 작업은 0이다.

## 당시 상황과 제약
- Theo 리뷰(PR #1189 마지막 코멘트): R4는 `item` × 바닥 대상이라 설 곳이 x 63 / 137, y 244~252로 판마다 다르고, 바닥 대상은 장대 잇기가 안 되며 든 물건 칸도 `common.stretch` 끝에 빈손이 된다. 물건 anim은 화면 좌표 고정이라 "장대 끝 대롱"을 맞출 수 없다.
- Luna 리뷰: 셔터 판 앞은 금색과 판 lint 명도 차 30(경계선), 판 밖 x 160~200은 plum 벽 띠라 154.

## 검토했지만 택하지 않은 안
- (가′) Theo 원안 그대로 틈 앞 셔터에 기대기: 엔진 0이지만 열쇠 뒤가 셔터 판이라 명도 차 30.
- (나) 설 곳 하나 고정 + 쭉이 `carry` 점 기준 anchor 새로 두기: y 8px 흔들림이 남고 R4' 날기에서 두 기준을 섞어야 해서 엔진 4~6시간(추측).

## 이유
고정 좌표라 엔진 0이고, 장식 물건으로 두면 R4 뒤 "손이 빈다"(`take: ["hanger"]`)와 그림이 맞는다. 셔터 밖 벽 앞이라 Luna 명도 차 154가 나오고 `R4_keep` 바닥 열쇠 x ≥ 160도 같이 풀린다. 칸 수는 옛 "대롱 열쇠 carry" 1칸이 "벽에 기댄 옷걸이 + 열쇠" 1칸으로 바뀔 뿐이다. 옮기는 움직임은 옆으로 미끄러지기가 아니라 챔질로 날리기다(Luna, PR #1190 리뷰: 손이 빈 뒤 혼자 걸어가는 그림을 피하고 「釣れた!」와 그림이 같은 말을 한다, 같은 칸 0). 대신 장대와 옷걸이가 떨어진 그림이라 "ノビー가 낚았다"가 약해질 수 있어 Luna G4 판정을 받는다.