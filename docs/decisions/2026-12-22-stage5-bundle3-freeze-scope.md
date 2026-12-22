# 결정: 스테이지 5 묶음 3 머지 멈춤은 claim 전엔 `shop_tree`에 닿는 것만(시트 출력·줄 선 엔진 포함), claim부터 두 회차 보고까지는 배포 번들 전부로 넓힌다

- 레벨: L1 (머지 순서·범위 정리)
- 날짜: 2026-12-22
- 결정자: PM Noah
- 참여: Luna(`#goblin-dev` 2026-12-22 07시대, "이 판에 닿는 엔진이 흐리다"), Theo(같은 날 07시대 #1835 리뷰, "묶음 도는 동안 공용 UI·`ja.json` PR도 `shop_tree` 화면을 바꾼다"), Kai(#1773 리뷰, 관찰 칸), PR #1836 리뷰(Luna·Kai 줄 선 파일 경로, Sam 자동 감시 우려)
- 출처: #1711, PR #1835 리뷰 코멘트, 앞 결정 [2026-12-21-stage5-bundle3-claim-after-reset.md](2026-12-21-stage5-bundle3-claim-after-reset.md), 같은 모양의 앞선 판단 [2026-12-07-freeze-covers-whole-bundle.md](2026-12-07-freeze-covers-whole-bundle.md)

## 배경
12/21 결정은 "`shop_tree` 판 머지 멈춤(JSON·그림·`shop_tree.*` 글 키, 이 판에 닿는 엔진)을 묶음 3 판정까지, 다른 판·공용 PR은 그대로"였다. 리뷰에서 빈틈 둘이 나왔다.
1. "이 판에 닿는 엔진"이 흐리다. 줄 선(`tether`) 코드는 공용 엔진 파일에 있지만 지금 쓰는 판이 `shop_tree` 하나다. 또 공용 그림 PR이 `scene-build`로 `public/scenes/shop_tree*`를 바꿀 수 있다(Luna).
2. Mia 회차 지시는 "claim 해시 **이후의 최신 배포본**"이다. 회차 도중 공용 UI·공용 `ja.json` PR이 머지되면 두 회차가 다른 빌드가 되고, `shop_tree` 화면도 바뀐다(Theo).

## 선택지
- A. 그대로(`shop_tree` 파일만) / 공용 PR이 안 막힌다 / 회차 도중 배포가 바뀌면 그 회차를 판정에 못 쓸 수 있다
- B. 지금부터 판정까지 배포 번들 전부 멈춤 / 빌드가 확실히 고정된다 / 12/24 스테이지 4 요청 앞뒤 사흘 동안 공용 고침이 다 막힌다
- C. 시기로 나눔: claim 전엔 A를 좁게 다듬고, claim부터 두 회차 최종 보고까지 몇 시간만 B / 회차 빌드는 고정되고 막히는 시간은 짧다

## 결정
**C.**
- **지금 ~ claim**: `shop_tree` 판 멈춤만. 아래 셋 중 하나라도 바꾸는 PR은 draft로 두고 자동 머지를 걸지 않는다.
  1. `content/screens/shop_tree.json`, `shop_tree.*` 글 키, `art/scenes/shop_tree*`
  2. `public/scenes/shop_tree*` **출력**. 공용 그림 PR도 `node art/build.mjs --check`에서 이 출력이 달라지면 여기에 든다
  3. 지금 쓰는 판이 `shop_tree`뿐인 엔진: 줄 선 `tether`. 파일은 세 곳이다: `src/core/sceneArt.ts`의 `tetherLines`와 `tether` 검사, `src/engine/sceneArt.ts`의 `drawTether`, `src/main.ts`의 줄 선 그리는 줄(`tetherLines(...)` → `drawTether`). 이 부분을 바꾸는 PR만 들고, 같은 파일의 다른 부분만 바꾸는 PR은 들지 않는다
  이 범위는 사람이 PR diff를 읽고 가른다. 파일 경로로 자동 감시하지 않는다. 그래서 루트 기록 `scope`에는 `src/main.ts`를 넣지 않는다(거의 모든 엔진 PR에 떠서 시끄럽다, Luna). `main.ts` 줄 선 줄은 위 본문으로 잡는다.
  공용 UI·공용 글 키·다른 판 PR은 그대로 머지한다. claim 직전 `1d7b4a4` 뒤로 `src/`·`content/`·`public/`가 바뀌었으면 PM이 `solve.ts --order shop_tree --require-art`를 다시 돌린다(12/21 결정 그대로).
- **claim ~ 두 회차 최종 보고(+ PM 실행별 `--steps` 상태 검사)**: 배포 번들 전부(`src/**` 테스트 제외, `content/**`, `art/**`, `public/**`, `index.html`)를 멈춘다. 12/7 빨래방 멈춤과 같은 범위다. 이 동안 스테이지 4 요청 뒤 고침도 draft로 두고, 두 회차 보고가 올라오면 바로 머지한다. 지난 묶음 기준 몇 시간이다.
- **두 회차 보고 뒤 ~ 판정**: 공용은 풀고 `shop_tree` 판 멈춤(위 1~3)만 판정까지 남는다.
- 12/21 결정의 나머지(claim 시점: 12/24 04시 리셋 뒤 · 스테이지 4 요청 PR 배포 다음, 18시까지 안 들어가면 안 기다림 / 정답지 해시 `d1a880145bd3030e`)는 그대로 옮긴다.

근거: 실제로 빌드가 바뀌어 회차를 버리는 손해(다시 돌리기 = Mia 1회차 + 판정, 사용량)가 공용 PR을 몇 시간 붙잡는 손해보다 크다. 그런데 사흘 내내 막을 이유는 없다. claim 전에는 Mia가 아직 안 했으니 공용 변화는 claim 직전 `solve.ts` 한 번으로 잡힌다.

## 반대 의견
- 가장 강한 반론(B 쪽): claim 전에 들어간 공용 PR이 `shop_tree` 화면을 바꾸면 Luna가 12/21에 찍은 사진(그림 쪽 claim 판)과 Mia 빌드가 달라진다. → `solve.ts`는 깨는지만 보고 그림은 안 본다. 그래서 claim 직전 `src/`·`public/`가 바뀌었으면 Luna가 바뀐 PR 목록만 보고 "그림 변화 있음/없음" 한 줄을 단다. 있음이면 그 장면만 다시 찍는다.
- 스테이지 4 쪽: 12/24는 진마씨 플레이 날이라 고침이 급할 수 있다. → 진마씨 답을 받고 고칠 거리를 정하는 데도 시간이 들어서, 몇 시간 멈춤으로 4 고침이 실제로 늦어질 일은 작다. 4 쪽 L3 답이 "바로 고쳐 달라"면 그 PR만 예외로 넣고 그 회차를 다시 돈다. 이 예외는 대사(`ja.json`) 고침에도 똑같이 쓴다. 진마씨가 "바로 고쳐 달라"고 짚은 줄만이고, 팀이 찾은 어색한 줄은 두 회차 보고 뒤에 넣는다(Kai #1836 리뷰).

## 다시 볼 조건
- 두 회차가 하루를 넘겨 이어지면(사용량 등) 번들 전부 멈춤을 그날 밤에 풀고 남은 회차 claim을 다시 정한다.
- 12/24 18시가 지나도 스테이지 4 요청 PR이 안 들어가 claim이 먼저 가면, 4 요청 PR은 두 회차 보고 뒤로 민다(요청 날짜는 그대로 12/24).
