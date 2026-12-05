---
schema: 1
id: 9ef2b3f2-f406-42f6-8847-1360be747b93
title: ADR-0007 클릭·터치 대상 규칙(최소 24×24·터치 8px·가까운 대상 먼저·같으면 앞 그림·사각형만(바닥 동료는 그림 칸)·서는 자리 32px)을 입력·데이터 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: adr-0007-art-style
scope: [src/core/hit.ts, src/engine/input.ts, src/core/interact.ts, src/core/characters.ts, src/core/puzzle/validate.ts, src/engine/hud.ts, src/main.ts, content/screens/**, docs/design/screens/**, docs/design/ui-interaction.md]
revisit_when: ADR-0007 6절이 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다(바닥 동료 그림 칸 예외 줄은 11/22 L1이 이긴다). 휴대폰에서 핫스팟을 놓치는 일이 잦거나 다각형 히트 영역이 필요해지면 다시 본다.
origin:
  kind: agent-session
  agent: claude-code
related: [220ea3d8-8bd5-4de5-906a-7dfe244b0aa2]
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#44
---
## 결정
**정식 = `docs/adr/0007-art-style-palette-resolution.md` 6절. 이 기록과 다르면 ADR이 이긴다**(아래 "예외" 줄만 빼고). 아래는 ADR 문장과 그 뒤 L1 결정 하나를 옮긴 것이고 새 해석은 없다.

- **최소 크기.** 캐릭터와 핫스팟의 히트 영역은 최소 24×24 내부 px(검사 실패: `src/core/puzzle/validate.ts` `box-small`). 그림이 더 작아도 히트 영역은 데이터로 키운다.
- **터치 여유.** 터치는 히트 영역을 사방 8px 넓혀 판정한다(`src/engine/input.ts`), 마우스는 0. 판정 함수는 core `hitTest(targets, point, slop)`(`src/core/hit.ts`), 엔진은 여유 폭 숫자만 넘긴다.
- **판정 순서.** ① 탭한 점에서 대상 사각형까지 거리(안이면 0)가 가장 짧은 대상 ② 거리가 같으면(겹치면) **앞에 그려진 대상**이 이긴다(배열 순서에 좌우되지 않게) ③ 캐릭터도 같은 목록에서 판정 ④ MVP 히트 영역은 사각형만.
- **예외: 바닥에 선 동료(11/22 L1, ADR보다 뒤).** 바닥(`free` 자리)에 선 동료는 사각형이 아니라 **이번 프레임에 보이는 그림 칸(여유 0, `src/core/hit.ts` `HitTarget.mask`) ∪ 얼굴 상자(여유 0/8)**로 판정한다. `docs/decisions/2026-11-22-switch-by-drawn-body.md`(진마씨 11/22 재플레이 "동료를 눌렀는데 지금 캐릭터가 걸어감", #736)가 ③·④를 이 대상에 한해 대체했다. "다르면 ADR이 이긴다"는 이 줄에 안 걸린다. `mask`를 사각형으로 되돌리지 않는다. 연출(busy) 중 전환도 같은 그림 칸을 쓴다(220ea3d8).
- **서는 자리.** ② 칸에서 캐릭터 히트 영역이 커서 뒤 핫스팟을 가린다. 퍼즐 설계에서 **협동 위치(서는 자리)와 핫스팟 사이를 32px 이상** 띄운다(PR #44 리뷰 규칙).
- **선택 칸.** 캐릭터 선택 칸은 28×28 내부 px, 터치에서도 같은 8px 확장.
- 리스크(ADR 그대로): 핫스팟 근처 8px 안 바닥을 탭하면 걷기가 아니라 그 대상이 선택된다.

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A.
- 32px 줄은 화면 설계 글 단계에서 어기기 쉬워서(서는 자리를 글로 먼저 정한다) `docs/design/screens/**`를 범위에 넣었다. 24×24는 화면 JSON 상자를 고칠 때 떠야 해서 `content/screens/**`를 넣었다.

## 당시 상황과 제약
**12/7 00:00 KST 뒤에 머지**한다(#1290).