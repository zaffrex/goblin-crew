# 결정: 원거리 동사가 걸어갈 발 x는 핫스팟 변형 `walkUpX`(UI 전용)로 적는다

- 레벨: L1 (화면 데이터 UI 전용 필드 추가, 결정 918736d7 `walkUp`과 같은 레벨)
- 날짜: 2026-12-12
- 결정자: FE Theo
- 참여: Luna(#1504 사진·안 ①), Theo(설 곳 셈·엔진)
- 출처: #1437 Luna 코멘트(2026-12-12, "1번은 반대예요… 설 곳은 Theo 판단 필요"), PR #1504 Theo 리뷰, `#goblin-dev` 2026-12-12

## 배경
화면 2 v2 1번 `bag_puff`(プピ × 등받이 봉지)는 `squeak`이 걷지 않아 プピ가 시작 자리 발 x 416에서 분다. 가로 `wind`는 봉지보다 31px 아래라 ズッシー 가슴에 꽂힌다(#1504 A칸). Luna 안 ①은 빨래방 `wind_up` 재사용 + `walkUp: ["squeak"]` + プピ 발 x 약 433(봉지 오른쪽)이다. 그런데 `walkUp`의 설 곳은 "바닥/높은 대상 규칙 그대로"(918736d7)라 높은 대상인 봉지는 상자 가운데 x 394에 선다. 거기서는 줄 끝이 봉지 옆으로 빠진다.

## 선택지
- A. 규칙으로 고름: 높은 대상도 `walkUp`이면 바닥 대상처럼 "가까운 쪽 가장자리 옆"(발 x 427). 데이터 0줄 / 재 보니 427의 `wind_up`은 ズッシー 머리띠 오른쪽 끝을 지나간다(#1504 리뷰, 같은 스크립트 4번째 칸). 안 됨.
- B. `reachPoint` 재사용(`walkUp` 동사도 `reachPoint` x에 섬). 필드 0개 / 봉지에 `bag_poke`(`stretch`)가 있어 ノビー 장대 끝도 433을 향한다. 안 됨.
- C. `approach`에 새 서는 자리. 필드 0개 / `step`이 `at`을 바꿔 퍼즐 상태·BFS 노드가 늘고, `free`가 아닌 자리에서 나오는 길까지 생긴다. 과하다.
- D. 핫스팟 변형에 `walkUpX: number`(그 변형의 `walkUp` 동사가 설 발 x). 필드 1개, UI 전용 / 화면마다 숫자를 손으로 맞춰야 한다.

## 결정
**D.**
- `HotspotVariant.walkUpX?: number`. `walkUp`과 같은 첫 일치 변형에서 읽는다(`hotspotWalkUpX`, `src/core/interact.ts`). 그 변형 `walkUp`에 있는 동사일 때만 쓴다.
- `approachPoint`(`src/core/scene.ts`): 걷는 원거리 동사면 x = `walkUpX`가 바닥/높은 대상 규칙보다 먼저다. 볼 방향(대상 가운데 쪽)과 높은 대상 내려서기(y, `clearOf`)는 그대로 본다. 걷기 영역 안으로 자르는 것도 그대로다.
- 검사(`validate.ts`): 정수 아님·`walkUp` 없는 변형 → `schema`, 화면 걷기 영역 x 밖 → `spot-area`.
- `step`·BFS·세이브·`reachPoint`(장대 끝)·원래 걷는 동사(`stretch`·`hand`·`stomp`·`item`)는 안 읽는다.
- 첫 적용: 화면 2 v2 `bag`에 `{ when: { bag.down: false }, walkUp: ["squeak"], walkUpX: 433 }`(#1499 JSON PR, Kai #1437 반영 뒤). 초안 JSON에 붙여 돌려 보니 시작 자리 416에서도, x 300에서 눌러도 발 x 433·왼쪽 보기·y 244이고 ズッシー는 376 그대로다.

결정적 근거: 원거리 동사는 "대상"이 아니라 "부리·효과가 닿는 곳"이 설 곳을 정한다. 규칙으로 고르면(A) 동료 자리에 따라 깨지고, 남의 필드를 빌리면(B·C) 다른 동작이 같이 바뀐다.

## 반대 의견
- 가장 강한 반론: 숫자 하나로 박으면 동료가 그 자리에 와 있을 때 어긋난다. → 설 곳이 동료와 겹치면 지금처럼 `makeRoom`이 동료를 비킨다(결정 609befad). 바람 줄이 동료를 지나는지는 JSON PR에서 BFS 상태로 한 번 더 잰다.

## 다시 볼 조건
- `walkUpX`를 쓰는 화면이 셋을 넘으면(손 숫자가 늘면) 효과 상자에서 설 곳을 계산하는 규칙을 다시 본다.
- 화면 2 JSON PR에서 433이 손님 그림과 겹쳐 어색하다고 나오면 숫자만 고친다(필드는 그대로).

## 개정 2026-12-12: 부리 맞추기 `walkUpBeak` (#1499 Luna (가))
- 자리가 바뀌는 대상(놓을 수 있는 바닥 빵)은 고정 x를 못 쓴다. 그래서 같은 변형에 `walkUpBeak: true`를 둘 수 있다. `walkUp` 동사로 걸을 때 부리 점이 대상 상자 가운데 x에 오게, 온 쪽에서 대상을 보고 선다.
- 부리 거리는 캐릭터 시트에서 잰다: `beak`가 있는 첫 연출의 첫 칸 신호 칸(`spriteBeakReach`, 지금 プピ 19px). 시트가 없으면 바닥/높은 대상 규칙 그대로다.
- 검사(`schema`): `true`만, `walkUp`에 `squeak`이 있는 변형에만, `walkUpX`와 같이 쓰지 않는다.
- 첫 적용: 화면 2 v2 `crumbs`(T8). 바닥 빵 가운데 394 → 오른쪽에서 오면 발 413, 왼쪽에서 오면 375. 발 413에서 프피 픽셀이 빵 그림을 덮는 수는 0이다.
- 기록: `decisions/2026-12-12-hotspot-variant-walkup-beak.md`.

## 개정 2026-12-13: 원래 걷는 동사의 발 x `standX` (#1499 Luna `rim-stomp`)
- 이 결정은 "원래 걷는 동사(`stretch`·`hand`·`stomp`·`item`)는 `walkUpX`를 안 읽는다"였다. 그건 그대로 두고, 원래 걷는 동사용 필드를 따로 더한다.
- 배경: 화면 2 v2 테두리 빵(`crumbs_rim`, 높은 대상)을 ズッシー로 쿵 하면 상자 가운데 밑(발 x 211)에 선다. 거기서는 흙길 비둘기 첫째(x 196~204)가 머리·어깨 뒤에 숨어 "셋이 일제히 돌아봄"이 둘로 읽혔다. Luna가 시트 알파로 재 보니 발 x 217~221, 왼쪽 보기면 셋 다 보인다(219 추천, #1499 2026-12-13 코멘트 표).
- 선택지: (가) `walkUpX`를 원래 걷는 동사에도 읽게 → 같은 변형의 プピ 6번 x 220과 값이 하나로 묶여 따로 못 맞춘다. (나) `approach`에 서는 자리 → `step`이 `at`을 바꿔 BFS 노드가 는다(위 C와 같은 이유). (다) 변형에 동사별 맵 `standX: { 동사: x }`. 필드 1개, UI 전용.
- **결정: (다).** `HotspotVariant.standX?: Partial<Record<Verb, number>>`. 키는 `APPROACH_VERBS`(`types.ts`로 옮김, 엔진·검사가 같은 목록)만, 값은 정수·걷기 영역 x 안(`schema`/`spot-area`). 같은 첫 일치 변형에서 읽는다(`hotspotStandX`). `approachPoint`에서 `walkUpX`와 같은 자리(바닥/높은 대상 규칙·`reachPoint`보다 먼저)이고, 볼 방향·내려서기 y·영역 자르기는 그대로다. `step`·BFS·세이브는 안 읽는다.
- 첫 적용: `crumbs_rim` `crumbs.on_rim` 변형 `standX: { "stomp": 219 }`. 돌려 보니 어디서 와도 발 (219, 244)·왼쪽 보기다. `sceneReactCover`의 몸 상자 셈은 45%(몸 상자 202..241이 비둘기 칸 상자 앞을 덮음)라 KNOWN에 넣었다. 실루엣 기준은 Luna 표대로 셋 다 보인다. 사진 확인은 Luna.
- 다시 볼 조건: `walkUpX`·`standX` 손 숫자가 화면 셋을 넘으면 위 조건과 같이 계산 규칙을 다시 본다.
- 기록: `decisions/2026-12-12-hotspot-variant-stand-x.md`.
