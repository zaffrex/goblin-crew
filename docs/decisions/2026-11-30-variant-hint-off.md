# 결정: 힌트 ②는 핫스팟 `variants[].hint: false`로 상태별로 끈다 (`hintAbility`는 그대로)

- 레벨: L1 (화면 JSON 형식에 한 칸 더함. 힌트 정책이라 Kai 확인을 받고 머지)
- 날짜: 2026-11-30
- 결정자: **[FE Theo]**
- 참여: Kai(#1116 제안, 방식은 Theo에게 맡김)
- 출처: #1116, PR #1112 Theo 리뷰 2번, 설계 `docs/design/screens/laundromat-v2.md` 15-3

## 배경
빨래방 `washer.hintAbility`는 `squeak`다(C7 낀 동전 → プピ). 빈 통(`washer.towel: false`)에서 쭉이가 세탁기를 두 번 찌르면 힌트 ② `char.jjuk.hint_squeak`(「これはプピの担当ちゃう？」)가 뜬다. 그때 プピ × 세탁기는 `washer_hum`(헛행동)이라 말이 틀리다. 정답은 수건 넣기다.

재 보니(닿는 90상태 × 세탁기 행동 전부) 세탁기 힌트 ② 폴백은 **빈 통에서만** 난다. 쭉이 `stretch` 폴백 35건, 전부 `washer.towel: false`. 수건이 들면 쭉이 찌르기는 `washer_poke_full`·`washer_poke_coin` 규칙에 맞아서 폴백이 없다. 그래서 #1116이 걱정한 "C7에서 다시 안 뜸"은 이 수정과 상관없이 원래 안 뜬다. C7에 プピ 쪽 단서가 더 필요하면 `washer_poke_coin` 대사(작가 몫)로 간다.

## 선택지
- A. 엔진 자동: 힌트 능력의 행동이 지금 상태에서 아무 변화가 없으면(헛행동) 안 띄움. 재 보니 세 화면의 힌트가 크게 사라진다: 튜토리얼 `hook`/stomp 270/270상태, 공원 `keeper`/squeak 120/120, `alarm_clock` 120/120. 힌트 ②는 "다음에 쓸 사람"을 가리키는 말이라 지금 헛행동이어도 맞는 경우가 많다. 탈락.
- B. `variants[].hintAbility`로 상태별 능력을 바꿈(Kai 안 2). 핫스팟 `hintAbility`는 "장난감이 아닌 퍼즐 대상" 표시로도 쓰인다(말풍선 가림 `toy`, 비켜 서기·자리 비켜 주기 낮은 대상, `scripts/playtest/cover.ts`). 상태마다 빼거나 바꾸면 그쪽까지 흔들리고, `spentTable`도 변형 능력을 따로 세야 한다. 지금 필요한 건 끄기뿐이다.
- C. `variants[].hint: false`로 끄기만. 상자·이름과 같은 첫 일치 변형에서 읽는다.

## 결정
C.
- `HotspotVariant.hint?: false`. 첫 일치 `variants`(상자·`name`과 같은 줄)가 `hint: false`면 그 상태에서 힌트 ②를 **띄우지도 세지도 않는다**(`hint:<대상>` 안 셈). 판정은 `hotspotHintOff`(`src/core/interact.ts`), `scene.ts` `hintEvent`가 자기 능력 검사 다음, `hintSpent` 앞에 본다.
- 핫스팟 `hintAbility`는 그대로다. 퍼즐 판정(`step`·BFS)은 안 읽는다.
- 검사(`validate.ts`, 오류 `schema`): `hint`는 `false`만. `hintAbility` 없는 핫스팟(장난감)에 두면 오류.
- 빨래방 `washer`: `variants`에 `{ when: { washer.towel: false }, hint: false }` 한 줄. 기존 `washer_full` 줄은 그대로(첫 일치 가림 검사 통과).
- 고정: `src/core/sceneHintPenalty.test.ts`(빈 통 쭉이 × 세탁기 3번 힌트 0·셈 0, `hotspotHintOff` 상태별), `tests/content/validate.test.ts`.

## 반대 의견
가장 강한 반론: 이제 빨래방 세탁기 힌트 ②는 사실상 한 번도 안 뜬다(폴백이 나는 상태가 빈 통뿐이라서). 그럴 거면 `hintAbility`를 빼는 게 정직하다. 다만 빼면 세탁기가 "장난감"이 되어 말풍선이 세탁기를 덮어도 되는 쪽으로 바뀐다. 표시와 힌트를 나누는 쪽이 작다.
둘째: 첫 일치 한 줄이 상자·이름·힌트를 같이 정한다. 나중에 힌트만 다른 상태가 생기면 줄이 늘어난다. 지금은 2줄이다.

## 다시 볼 조건
- 상태별로 **다른 능력**을 가리켜야 하는 대상이 생기면 → B(`variants[].hintAbility`)로 넓히고 `spentTable`도 같이 본다.
- 묶음 2 분류에서 C7 プピ 단서가 모자라다고 나오면 → 힌트 ② 말고 `washer_poke_coin` 대사(Kai)부터 본다.
