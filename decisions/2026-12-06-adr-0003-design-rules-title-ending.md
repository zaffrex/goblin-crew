---
schema: 1
id: e067c4d1-2abc-4b58-98ed-e2c8229a53ed
title: ADR-0003 설계 규칙 3(유지 상태)·4(소리만 힌트 금지), 제목 문자열 한 곳, MVP 엔딩 손님은 조작 캐릭터 아님을 설계·화면·타이틀 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0003-world-characters
scope: [docs/design/screens/**, content/screens/**, content/text/ja.json, src/core/puzzle/step.ts, art/lib/fx.mjs, public/ui/fx-text.json, art/ui/title-logo.mjs, index.html, package.json]
related: [e40ab869-d0e5-45d3-a50b-c51ac962c468, ab081f61-64aa-47cd-ac5f-77c31bc09a38, 69cfa33c-745e-4771-a0d5-349b123b0d3b]
revisit_when: ADR-0003 설계 규칙·제목·엔딩 절이 개정되거나(새 ADR), 소리(오디오)를 처음 넣는 PR, 정식 공개(L3) 전 제목 조사 때. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#15
---
## 결정
**정식 = `docs/adr/0003-world-and-characters.md` "결정" 절의 제목, 설계 규칙 1~4, MVP 엔딩 범위, 공용 게이지. 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다.

- **설계 규칙 3 (유지 상태)**: 유지되는 능력 상태(장대 걸쳐 놓기, 깔고 앉아 붙잡기, 매달리기)는 다른 캐릭터로 바꿔도 유지된다. 그 캐릭터에게 그 상태를 조건으로 하는 규칙이 없는 행동을 시키면 상태가 먼저 풀린다. **풀릴 때도 막다른 상태가 생기지 않아야 한다.** (엔진 쪽 처리 순서 1은 ADR-0065 기록 e40ab869.)
- **설계 규칙 4 (소리만 힌트 금지)**: 소리만으로 주는 힌트는 금지한다. 삑에는 반드시 시각 효과(음파 스프라이트, "삑!" 글자)를 붙인다.
- 설계 규칙 1(두 능력 이상 필요, MVP 중 1화면은 세 능력)은 ADR-0018 M1·M2(기록 ab081f61), 규칙 2(정지 상태·타이밍 입력 없음·NPC는 시간으로 안 바뀜)는 ADR-0018 S1(기록 69cfa33c)이 이어받았다.
- **제목**: 제목은 코드 식별자, 패키지명, 경로에 쓰지 않는다. 화면에 보이는 제목 문자열은 한 곳에서만 관리한다. 그 한 곳은 글 키 `ui.title.name`·`ui.title.name_en`이고, `index.html` `<title>`도 빌드 때 여기서 넣는다(`docs/design/title-and-map.md` 139~140행). 지금 탭 제목 `goblin-crew (prototype)`은 코드네임이고, 바꾸는 건 #792 몫이다(어긴 상태로 보지 않는다). 지금 정식 이름은 `Laundry Runaways` + 「せんたくもの大脱走」(`docs/decisions/2026-11-22-official-title-laundry-runaways.md`). 상표·동명 작품 조사는 대외 공개 전 L3.
- **MVP 엔딩**: 손님 한 명의 빨래를 되찾아 건네는 장면에서 끝낸다. 그 손님은 **조작 캐릭터가 아니다**(건네는 컷에만, 파티 합류 없음). 조작 캐릭터는 끝까지 3명. 끝 카드 글 「1장 끝」은 `docs/decisions/2026-11-26-laundromat-last-card-result-line.md`가 `おしまい！`로 바꿨다.
- **게이지**: 능력 사용 자체는 무료, 다치는 실패만 1칸, 0이 되어도 게임 오버는 없다. 칸 수·리셋 범위는 ADR-0018 G1~G3(기록 69cfa33c)이 정했다.

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A, 담당 표 ADR-0003(PM). 화면 설계 글·데이터·효과·타이틀 파일을 고칠 때 이 규칙이 `check_paths`에 안 떴다. 특히 규칙 4는 다른 ADR 기록 어디에도 없다.
- 범위: 규칙 3·4·엔딩은 화면 설계 글·화면 JSON·글, 규칙 3 엔진은 `step.ts`, 규칙 4 시각 효과는 `art/lib/fx.mjs`·`public/ui/fx-text.json`, 제목은 로고(`art/ui/title-logo.mjs`)·`index.html` `<title>`·`package.json` 이름.

## 검토했지만 택하지 않은 안
- 규칙 1·2와 게이지 문장을 이 기록에 다시 옮기기: ADR-0018 기록이 같은 규칙을 더 자세히 갖고 있어 두 번 뜨면 묻힌다. 출처 id만 적었다.

## 당시 상황과 제약
예시 퍼즐(까치 둥지) 정답·반응 표, 영문 제목 미정 줄(정식 이름 결정이 대체), "어느 손님인지는 설계 문서에서" 줄(규칙 아님)은 옮기지 않았다. 지금 게임에는 소리가 없어 규칙 4는 첫 오디오 PR 때 다시 읽는다.