---
schema: 1
id: 75248335-4d99-4be5-adbe-99862655bbba
title: ADR-0007 읽기 규칙(외곽선은 만질 수 있는 것에만·디더·광원·명도 차 30·흑백 검사)과 배경 오브젝트 축척을 그림·설계 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: adr-0007-art-style
scope: [art/scenes/**, art/sprites/**, art/ui/**, art/lib/**, art/scene-build.mjs, docs/design/screens/**, content/screens/**, tests/art/scenes.test.ts, tests/art/prop-fx.test.ts]
related: [fac85337-9fb2-4d67-8972-1c96dda314eb, 682a4a40-c2ff-4c3a-9498-39993b155926]
revisit_when: ADR-0007 3·11절이 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다. 원근 크기 변화나 위·아래 방향 걷기가 필요해지면 ADR-0007을 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
---
## 결정
**정식 = `docs/adr/0007-art-style-palette-resolution.md` 3·11절. 이 기록과 다르면 ADR이 이긴다.** 아래는 ADR 문장을 옮긴 것이고 새 해석은 없다. 연출 효과 외곽선 줄은 원문 + 기존 결정 682a4a40(`prop-fx`)을 적용한 것이다.

- **3-1 외곽선.** 바깥 1px ink 외곽선은 만질 수 있는 것(캐릭터·상호작용 오브젝트·주울 아이템)에만. 배경과 연출 효과(`art/lib/fx.mjs`, `art/ui/prop-fx.mjs`)에는 외곽선도 0번 색도 없다. "검은 테두리 = 눌러 볼 수 있다". 물건 ink는 화면 가장자리 1px 줄에 닿지 않는다(형식 기록 8절 개정 10, 빌드 실패: `art/scene-build.mjs`).
- **3-2 대비·디더.** 배경은 낮은 대비(4×4 Bayer 디더, 중간 명도), 오브젝트·캐릭터는 단색 면 + 2~3단 명암. 캐릭터·오브젝트에는 명암 단 경계의 2×2 체크무늬 디더만, 넓은 디더 면은 배경에만.
- **3-3 광원.** 왼쪽 위 고정. 그림자는 오른쪽·아래, 하이라이트는 왼쪽 위.
- **3-4 명도 차.** 걷는 영역 바닥 주색과 캐릭터 주색(쭉이 셔츠 Y104·바지 Y87, 묵직이 멜빵 Y86·셔츠 Y249, 삑삑이 우비 Y208)의 Y 차이 30 이상. 화면 아트 PR에서 검사한다.
- **3-5·3-6.** 호버 피드백은 색에만 기대지 않는다(외곽선 + 커서 + DOM 이름 라벨, 터치는 라벨 + 다시 탭). 새 화면 아트 PR은 명도(흑백) 버전을 같이 올리고 리뷰어가 흑백에서 만질 수 있는 것과 셋을 구별한다.
- **11 축척.** 가구 높이는 실제 cm가 아니라 캐릭터 몸 기준선(쭉이 키 64·어깨 42·손 32·엉덩이 20)에 맞춘다. 표(세탁기 24×26, 문 32×72, 아이템 8~12px 등)는 출발점이고 ±25% 밖이면 PR 본문에 이유를 쓴다. 만질 수 있는 오브젝트는 화면당 8~20개.

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A. 읽기 규칙은 ADR-0018 픽셀 헌팅 금지를 그림에서 지키는 줄이라, 화면 설계 글(`docs/design/screens/**`)과 화면 JSON(`content/screens/**`, 오브젝트 수)에서도 떠야 한다.
- 빨래방 명도 띠 결정 fac85337은 3-4를 그 화면에 적용한 것이라 `related`로 잇는다.

## 당시 상황과 제약
**12/7 00:00 KST 뒤에 머지**한다(#1290). 3-4·3-6은 지금 사람이 PR에서 본다. CI 검사가 아니다.