---
schema: 1
id: d181e562-b57b-4e79-9f98-ef5ad42609f6
title: 옥상 스카프 펄럭은 뱀으로 안 읽히게 뭉툭한 매듭·넓은 끝·물결 1바퀴로 그리고, 평소 루프는 200·200ms, T3 쿵은 같은 두 칸 100·100 + 1px 흔들림으로 돌린다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-14
owner: "@zaffrex"
topic: rooftop-scarf-art
scope: [art/scenes/rooftop_scarf.scarf.mjs, docs/design/screens/rooftop_scarf-scarf-preview.mjs, docs/design/screens/rooftop_scarf.md]
related: [7475f7ce-dc91-4088-9aac-256dca05cdf7, eadfaf00-9646-41a1-b64c-e4fd81ef79fe, 6182ce95-8bd8-4be7-b960-0f64e9a2021d]
revisit_when: 12/16 종이 시험에서 S1·S2 이름 한 낱말이 "뱀"·"팔"로 나오거나, 시트 PR에서 T3 100·100 루프가 "더 세게"로 안 보일 때
origin:
  kind: agent-session
  agent: claude-code
links:
  - pr: zaffrex/goblin-crew#1601
  - pr: zaffrex/goblin-crew#1606
  - issue: zaffrex/goblin-crew#1584
---
## 결정
- 스카프 펄럭 S1·S2는 뾰족한 매듭 대신 **뭉툭한 3×3 redD 매듭 덩이**로 그리고, 몸은 매듭 바로 옆에서 두께 4로 시작한다. 꼬리 끝은 좁히지 않고 **5 → 6으로 벌린 뒤 1px 술 세 가닥**으로 끝낸다. 물결은 `WAVE` 19로 26px에 **1바퀴 남짓**(마루 1개)이고, 비탈 두께는 4 아래로 줄이지 않는다.
- 평소 펄럭 루프는 **200·200ms**다. T3(ズッシー 쿵 = "더 세게 펄럭일 뿐")은 물건 시트 PR에서 **같은 두 칸을 100·100ms + 1px 흔들림**으로 돌린다(새 칸 0).
- S3(젖어서 처짐)은 S1·S2와 곡선 모양이 아니라 **방향**(가로로 뻗음 → 세로로 늘어짐)으로 가른다. 세로 > 가로, 봉 아래로 8~12px. 두 자락 사이 틈은 1~2px만 둔다.
- 미리보기 검사(`rooftop_scarf-scarf-preview.mjs`)가 위 모양(매듭 옆 두께 ≥ 4, 꼬리 끝 넓이 ≥ 몸 중간·5, 마루 ≤ 3, S3 세로 > 가로·늘어짐 8~12px)을 막는다.

## 이유
- Kai #1601 리뷰: 1배에서 빨간 뱀으로 읽혔다(뾰족한 매듭 = 머리, 갈라진 꼬리 = 혀, S자 두 번 = 뱀 기호). 뱀으로 읽히면 T1 "다가가면 도망"이 "살아서 도망"이 되어 단서 "가벼워서 바람에"가 빗나가고, R7 "적셔서 무겁게" 생각이 성립하지 않는다.
- 천은 끝이 넓고 뱀은 끝이 좁다. 비탈을 3까지 좁히면 1배에서 팔꿈치처럼 꺾여 보였다.
- 평소 루프가 이미 150·150ms로 바쁘면 T3 "더 세게"를 보일 여유가 없다.
- S3이 "∩ 하나"로만 다르면 펄럭 중의 한 칸으로 보인다. 정답지 R7 ○ "젖어서 무거워졌다"는 "아래로 처짐"을 보고 나온다.

## 검토했지만 택하지 않은 안
- 술을 더 길게 + 진폭 줄이기(Luna #1601 본문 대안): 갈래가 길면 혀처럼 보이는 게 세지고, 진폭을 줄이면 펄럭과 S3의 차이도 준다(Kai 반대).
- 술 2px: 확대하면 손가락처럼 읽혀서 1px로 줄였다.
- S3 두 자락을 넓게 벌림: 1배에서 말굽자석으로 읽혔다.