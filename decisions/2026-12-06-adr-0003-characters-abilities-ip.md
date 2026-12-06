---
schema: 1
id: cad1a122-b670-4c85-9e5b-946fcce9ec06
title: ADR-0003 캐릭터 3명·ID·능력 세 영역·능력 도구는 아이템 아님·생김새 뼈대·IP 선을 캐릭터·화면·그림 파일에 걸어 둔다
status: accepted
accepted_via: pr-merge
decided_at: 2026-12-06
owner: "@zaffrex"
topic: adr-0003-world-characters
scope: [src/core/characters.ts, content/characters.json, content/ids.json, content/screens/**, docs/design/screens/**, docs/design/ability-property-table.md, art/sprites/**, public/sprites/*.json]
related: [a0b16747-7c8c-486b-b766-59dbb7af5e3e, e40ab869-d0e5-45d3-a50b-c51ac962c468, 69cfa33c-745e-4771-a0d5-349b123b0d3b, af3f89a6-5c84-47bf-820e-0c74fb08c604, e2a52a6c-8e82-4c74-876b-41282094eaeb]
revisit_when: ADR-0003이 개정되거나(새 ADR), 플레이에서 능력을 구별 못 하거나·한 능력이 거의 안 쓰이거나·얼굴과 포즈로 리액션이 안 읽힐 때(ADR-0003 "다시 검토할 조건" 2), 정식 공개 전 상표 조사(L3)에서 고무 닭이 걸릴 때. 둘이 다르면 ADR이 이긴다.
origin:
  kind: agent-session
  agent: claude-code
links:
  - issue: zaffrex/goblin-crew#1290
  - issue: zaffrex/goblin-crew#89
  - pr: zaffrex/goblin-crew#15
---
## 결정
**정식 = `docs/adr/0003-world-and-characters.md` "결정" 절(캐릭터 3명, 능력이 서로 대체되지 않는다는 근거, 아트 영향, IP 가드레일 확인). 이 기록과 다르면 ADR이 이긴다.** ADR 문장을 줄여 옮긴 것이고 새 해석은 없다. 공통 동작 줄 "줍기·건네기·쓰기는 셋 다"는 ADR-1031이 "집고 드는 건 쭉이만"으로 바꿨다(`docs/decisions/2026-11-28-one-picker-one-ability-each.md`).

- **캐릭터 3명, 능력은 1인 1개로 고정.** 조작 캐릭터는 끝까지 3명이다.
- **ID**: 엔진 ID `jjuk`/`mukjik`/`ppik`, 능력 ID `stretch`/`stomp`/`squeak`. 화면에 보이는 이름(ノビー·ズッシー·プピ)이 바뀌어도 ID는 그대로다(이 줄의 출처는 ADR-0018 I1·I2 기록 62749acf, 개명 검사는 세이브 매니페스트 a0b16747).
- **세 영역은 겹치지 않는다**: 쭉이 = 거리, 묵직이 = 무게·힘, 삑삑이 = 생물·소리. 높은 곳은 쿵이나 삑으로 닿지 않는다. 무거운 스위치는 장대나 삑으로 누를 수 없다. 새는 장대나 쿵으로 달랠 수 없다.
- **능력 도구(장대, 고무 닭)는 인벤토리 아이템이 아니다.** 건넬 수 없고 내려놓지도 않는다. 능력을 다른 캐릭터에게 옮길 수 없다. 묵직이의 능력은 몸 자체(체중)다.
- **모든 능력은 동사 하나로 처리한다**: "캐릭터 선택 → 핫스팟 클릭 → 그 핫스팟의 반응 재생". 능력마다 다른 물리 엔진이나 실시간 조작(타이밍 입력)이 필요하면 안 된다(배경 "제약").
- **생김새 뼈대**: 쭉이 = 키다리 + 장대, 묵직이 = 덩치 + 머리띠, 삑삑이 = 작은 어른(성인 막내, 어린이 아님) + 우비·안경 + 고무 닭. 셋 다 직원 명찰(청록 점). 쭉이는 사람 걷기(1차 초안의 "자벌레 걷기"는 더 이상 쓰지 않는다).
- **IP 선**: 능력 구성 "줍기/때리기/마법"은 쓰지 않는다(원작 역할 분담과 비슷함, 마법은 만능 동사). 묵직이의 쿵은 때리기가 아니라 **체중** 동사(누르기·튕기기·깔고 앉기)다. 판타지 꼬마 종족·고블린류 캐릭터는 쓰지 않는다. 원작 캐릭터의 생김새를 따라 그리거나 원작 화면을 열어 놓고 옮기지 않는다(ADR-0003 배경 절). 원작 에셋은 내려받기·추출·트레이싱·첨부하지 않는다(CLAUDE.md). 특정 캐릭터의 생김새·색 배치·포즈는 옮기지 않는다(참고는 장르 화풍 관습까지). 퍼즐 구조 조사 범위는 `docs/decisions/2026-11-28-research-original-puzzle-structure.md`가 따로 정한다.
- 고무 닭은 정식 공개 전 제목 조사(L3) 때 같이 확인한다. 바꿔야 하면 1순위 대안은 호루라기(능력 ID `squeak`·별명 그대로).

## 이유
- 진마씨 12/4 제안 1(`#goblin-ceo` 2026-12-04), #1290 방법 A, 담당 표 ADR-0003(PM). 캐릭터 정의·화면 설계 글·특기 성질 표·시트를 고칠 때 이 규칙이 `check_paths`에 안 떴다.
- 범위는 이 규칙을 어길 수 있는 파일: 캐릭터 ID·능력(`characters.ts`·`characters.json`·`ids.json`), 능력이 무엇을 하는지(화면 설계 글·화면 JSON·`ability-property-table.md`), 생김새(`art/sprites/**`·시트 메타).

## 검토했지만 택하지 않은 안
- ADR-0003 전체를 기록 하나로: 캐릭터·IP(그림·캐릭터 파일)와 설계 규칙·제목·엔딩(설계·글·타이틀 파일)이 고치는 파일이 달라 둘로 나눴다(`adr-0003-design-rules-title-ending`).

## 당시 상황과 제약
예시 퍼즐(까치 둥지) 표, 프레임 비용 표, 세계관 문단, 반대 의견·결과 절은 옮기지 않았다(파일 규칙이 아님). 상호작용 규칙 목록·폴백(ADR-0065 기록 e40ab869), 게이지(ADR-0018 기록 69cfa33c), 장대 3조각·직선만(ADR-0007 기록 af3f89a6), 머리·손 손작업(ADR-0007 기록 6c4c58bb)은 이미 다른 기록에 있어 겹쳐 쓰지 않았다.