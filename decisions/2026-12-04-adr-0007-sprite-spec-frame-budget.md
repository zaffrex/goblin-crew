---
schema: 1
id: af3f89a6-5c84-47bf-820e-0c74fb08c604
title: ADR-0007 캐릭터 스프라이트 규격(칸·기준점·반전·초상화·장대 8px)과 프레임 예산(10fps·50ms 배수·걷기 6장 거리로·속도 90)을 시트·엔진 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-04
owner: "@zaffrex"
topic: adr-0007-art-style
scope: [art/sprites/**, art/build.mjs, public/sprites/*.json, src/core/sprite.ts, src/core/characters.ts, src/core/config.ts, src/core/scene.ts, content/characters.json, docs/design/screens/**, tests/art/sprites.test.ts, tests/art/anchor.test.ts, tests/art/r1-cells.test.ts]
related: [614886db-75d6-47f5-b09e-0daadd8f41a6]
revisit_when: ADR-0007 4·5절이 개정되면 같은 PR에서 이 기록도 고친다. 둘이 다르면 ADR이 이긴다. 걷기 속도를 바꾸려면 ADR-0007 개정(L2)이다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#42
---
## 결정
**정식 = `docs/adr/0007-art-style-palette-resolution.md` 4·5절. 이 기록과 다르면 ADR이 이긴다.** 아래는 ADR 문장을 옮긴 것이고 새 해석은 없다. 필드 이름·파일 형식은 `docs/decisions/2026-11-15-sprite-asset-pipeline.md`가 정했다.

- **칸 (4절).** 시트마다 `cell: [w, h]`, 가로·세로 16의 배수. 기본 시트 48×64, 리액션 시트 80×64. 화면 고유 리액션은 화면별 시트에 넣는다.
- **기준점 (4절).** 바닥 + 두 발 사이 가운데(그림 박스 가운데 아님). 그리는 위치 `(round(x) - ax, round(y) - ay)`, 발 맨 아랫줄은 y-1행. 프레임 `anchor`로 덮어쓸 수 있다(매달리기는 잡은 손). 좌우 반전은 `ax` 축(히트 영역·`grip`도 같은 축). **두 발 합친 폭(외곽선 포함)은 짝수**(홀수면 `art/build.mjs` 오류).
- **방향·초상화 (4절).** 오른쪽 보는 그림 1벌만 그리고 왼쪽은 반전. 비대칭 디테일은 반전해도 말이 되게(명찰 가운데, 장대·고무 닭은 앞쪽 손). UI 초상화는 `head` 박스를 24×24로 잘라 쓴다(따로 안 그림).
- **장대 (4절).** 손잡이 / 반복 마디(이음매 한 주기 8px, 가로·세로 따로) / 집게 끝 3조각. 위·왼·오른쪽 직선만. 몸과 따로 그리고 외곽선은 합친 뒤.
- **시간 (5절).** 기본 10fps(100ms). 지속 시간 데이터는 ms, **50ms 배수**(ADR 문장은 "콘텐츠 검증 경고"지만, 실제로는 캐릭터 시트만 `tests/art/sprites.test.ts`가 CI 실패로 막고 물건 anim은 검사 없음). 퍼즐과 엮인 연출은 코어 틱으로 센다.
- **걷기 (5절).** 6프레임, 시간이 아니라 **거리**로 넘긴다: `floor(걸은 거리 / (walkCycle / 6)) % 6`. `walkCycle` 쭉이 36 / 묵직이 24 / 삑삑이 24px. 속도는 셋 다 90px/s(`WALK_SPEED = 1.5`), 성격은 속도가 아니라 걸음 모양과 박자로.
- **예산 (5절).** 공용 프레임 캐릭터당 28장(쭉이 +3 장대 포즈). 화면 고유 리액션은 화면당 12개 이하, 1개당 4프레임 이하(ADR-0018 R1). 리액션의 주연은 몸 포즈, 표정은 같은 포즈에 눈·입만 바꾼다.

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A.
- 범위는 규칙을 실제로 막는 파일로 잡았다: 짝수 폭·마디 위상 `art/build.mjs`, 칸·`head` 24×24 검사 `src/core/sprite.ts`·`tests/art/sprites.test.ts`, 걷기 식 `scene.ts`, `WALK_SPEED` `config.ts`, 히트 영역 `characters.ts`. 장대 끝 든 물건 점 `carry`(614886db)는 이 규격 위에 얹은 결정이라 `related`로 잇는다.

## 당시 상황과 제약
**12/7 00:00 KST 뒤에 머지**한다(#1290). 걷기 속도는 2026-11-19 결정(`docs/decisions/2026-11-19-walk-speed-keep-90.md`)이 90 유지를 다시 확인했다.