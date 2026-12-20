# scripts/playtest — M1 실입력 재생 도구 (#101)

M1 판정 1(`docs/team/m1-acceptance.md`)용. 배포 URL을 headless Chrome에서 열고 Chrome DevTools Protocol로 **실제 마우스 클릭·터치 탭**을 보낸다. 게임 함수를 불러 게임을 움직이지 않는다. `Runtime.evaluate`는 관찰(캔버스 위치, DOM 상태, 포인터 기록)에만 쓴다.

의존성 없음: Node 22의 타입 제거 실행과 내장 `WebSocket`을 쓴다. Chrome은 `CHROME_PATH` 또는 기본 경로에서 찾는다.

```bash
node scripts/playtest/smoke.ts                          # 배포본 (기본 URL)
node scripts/playtest/smoke.ts --url http://localhost:4173/ --out /tmp/pt
node scripts/playtest/smoke.ts --no-sandbox             # 컨테이너 등 샌드박스가 안 될 때
```

판정 1 재생(2부-b, A1·A2·A3·A4·A6②):

```bash
node --import ./scripts/playtest/register.mjs scripts/playtest/replay.ts --url https://zaffrex.github.io/goblin-crew/
npm run build && npx vite preview --port 4173 &   # 로컬 빌드로 먼저 볼 때
node --import ./scripts/playtest/register.mjs scripts/playtest/replay.ts --url http://localhost:4173/ --out /tmp/pt --no-sandbox
```

화면 정답 풀기(#466): 아무 화면이나 `?screen=<id>`로 열고 화면 JSON의 `solution`을 실제 클릭(`--touch`면 탭)으로 끝까지 누른 뒤 `cleared`를 본다. 클리어 뒤 클리어 카드 글이 `soloCardKey` 규칙(화면 1은 `ui.clear`, 다른 화면은 `<id>.clear_card` 또는 `ui.end`, #597)과 같은지도 본다. 클리어 못 하거나 카드 글이 틀리거나 콘솔 에러가 있으면 종료 코드 1.

```bash
node --import ./scripts/playtest/register.mjs scripts/playtest/solve.ts --screen park_fountain --url http://localhost:4173/ --out /tmp/solve --no-sandbox
```

임시 그림(#764): `solve.ts`도 replay.ts A7과 같은 훅 `window.__gcFallbacks()`로 정답 길에서 그린 실루엣·임시 방·임시 상자를 모아 한 줄로 적는다(기본은 경고). `--require-art`면 하나라도 있거나 훅이 없는 빌드일 때 종료 코드 1이다. replay.ts는 화면 1만 돌아서, 다른 화면 그림 완료 조건("`--require-art` 0")은 `solve.ts --screen <id> --require-art`로 본다. 정답 길 밖(실패 반응) 그림은 안 본다.

`register.mjs`는 `src/`의 확장자 없는 import(`./hit`)를 `.ts`로 풀어 주는 resolve 훅이다(의존성 없음, Node 22.15+). 스크린샷의 한글이 네모로 나오면 CJK 글꼴을 깐다(`sudo apt-get install fonts-noto-cjk`). 보고서에는 말풍선 DOM 글자를 따로 적으므로 글꼴이 없어도 판정은 된다. **단 `cover.ts` 가림 비율은 예외다.** 네모 글자는 폭이 달라 말풍선 크기·자리가 바뀌므로 글꼴 없이 잰 숫자는 판정에 쓰지 않는다(리포트 머리 `CJK 글꼴` 줄, #1006).

`--no-sandbox`는 신뢰하는 URL(우리 배포본, 로컬 빌드)에만 쓴다. `--url`로 아무 주소나 열 수 있으니 외부 사이트에는 쓰지 않는다.

**시작 카드(#285)**: 게임을 열면 카드가 떠 있고 그동안 장면이 멈춘다. 세 도구 모두 `card.ts` `closeStartCard`로 잠금(1.0초, `#card[data-ready]`)이 풀리길 기다렸다가 화면 가운데를 한 번 눌러 닫는다. 카드가 없는 빌드면 누르지 않는다(그 탭은 바닥 걷기라 결과가 바뀐다).

**맵 다시 하기(#792 완료 조건 4)**: `solve.ts --deploy --via-map`은 `?playtest=1&title=1`로 연다(이 둘이 같이 있을 때만 훅을 켠 채 타이틀이 뜬다, `core/title.ts` `skipsTitle`). `はじめ` → 첫 판 클리어 → 카드 → 둘째 판 입구까지 간 뒤, 같은 프로필로 다시 열어 `マップ` → 첫 판 카드 → 다시 클리어 → 카드 다음 줄 `ui.map.return`(마우스면 `_click`) → 탭 → 맵(그 카드에 초점)을 실제 클릭·탭으로 탄다. 다시 깨는 동안 세이브 checkpoint·깬 화면이 그대로인지 본다. `--touch`로 휴대폰 가로도 같다.

```bash
node --import ./scripts/playtest/register.mjs scripts/playtest/solve.ts --deploy --via-map [--touch] --url http://localhost:4173/ --out /tmp/via-map --no-sandbox
```

**마지막 판 다시 하기(설계 7절 5번)**: `--via-map-last`는 `はじめ` → 모든 판 클리어 → 끝 카드(`ui.end`)까지 간 뒤 같은 프로필로 다시 열어 `マップ` → 마지막 판 카드(짧은 시작 카드) → 다시 클리어 → 끝 카드 본문 `ui.end` + 다음 줄 `ui.map.return` → 탭 → 맵(타이틀 아님)을 탄다. 세 판을 다 깨서 `--via-map`보다 약 2분 더 걸린다(로컬 2분 32초).

```bash
node --import ./scripts/playtest/register.mjs scripts/playtest/solve.ts --deploy --via-map-last [--touch] --url http://localhost:4173/ --out /tmp/via-map-last --no-sandbox
```

**타이틀(#792, #885)**: 기본 링크(쿼리 없음)에는 카드 앞에 타이틀이 뜬다. `card.ts` `passTitle`이 `#title`의 `はじめ`(`button[data-button="new"]`) 가운데를 실제 클릭/탭으로 누르고, 확인(노랑)이 뜨면 0.5초 뒤 한 번 더 눌러 늘 첫 판 처음부터 간다(세이브가 있으면 지워진다). 그다음 밝아짐 0.3초 동안 숨은 카드가 뜰 때까지 기다린다. `closeStartCard`가 이걸 먼저 부르고, `smoke.ts`는 카드 맞춤 검사 전에 따로 부른다. `?screen=`·`?playtest=1`이면 타이틀이 없어서 아무것도 안 누른다.

결과: `<out>/report.md`, `report.json`, 뷰포트별 PNG. A4 콘솔 에러나 입력 경로 실패면 종료 코드 1, A5·A6는 경고만.

**A7 임시 그림(#142, 판정 2 시작 조건)**: 재생 내내 엔진이 실제 그림 대신 임시 그림으로 그린 것을 `?playtest=1` 훅 `window.__gcFallbacks()`로 모아 `report.md`에 표로 적는다. 이름은 `bg`(임시 방, 배경 draft), `box:<대상 ID>`(물건 시트가 안 그리는 임시 상자), `char:<캐릭터>:<자세>`(실루엣, 시트에 그 자세가 없음). 그림이 읽히는 중인 프레임은 세지 않는다. 기본은 경고만이고, 판정 2 요청 전에는 `--require-art`로 돌려 하나라도 있으면 종료 코드 1을 받는다.

- 한계: **재생이 지나간 자세만** 센다(정답 + A2·A3 오답). 사람이 아무 데나 눌러서 나오는 자세(예: 다른 캐릭터의 기본 실패 반응)는 안 잡힌다. 화면 1 전체 자세 목록은 `magpie_nest.json`의 `anim`에서 따로 뽑는다(#142 하위 작업).
- 로드 실패(404)는 "읽히는 중"으로 남아 A7에 안 잡힌다. 그건 A4 콘솔 에러가 잡는다.

**C-7 말풍선 가림(#356)**: 새 말풍선이 뜰 때마다 `#bubble` DOM 상자를 `__gcLayout().hotspots`(화자 자신은 `#bubble[data-speaker]`로 뺌)와 교차한다. 둥지·까치를 1px이라도 덮으면 그 행동이 ❌, 장난감(바구니·내복)은 ⚠️만. 게임은 위·아래 자리가 물건을 덮으면 화자 옆으로 옮기므로(`core/bubble.ts` `placeBubble`) 정상이면 ❌가 없다. 화자 표시가 없는 옛 빌드는 화자 자신도 세어서 더 엄격하게 나온다.

화면별 사례를 화면 크기 4개(D1·D4·M3·M1, #330)로 돌려 가림만 보려면 `cover.ts`(#598). 사례마다 핫스팟별 최대 가림 비율을 적고, 가장 많이 가린 순간을 찍는다. 다 막혔을 때 게임은 단서 → 다른 사람 몸 → 장난감 순으로 가장 덜 덮는 자리를 고른다(`placeBubble` `coverCost`).

```bash
node --import ./scripts/playtest/register.mjs scripts/playtest/cover.ts --screen park_fountain --url http://localhost:4173/ --no-sandbox --only=aux
```

| 파일 | 내용 |
|---|---|
| `coords.ts` | 화면 JSON 대상(핫스팟 `variants`, 서는 자리 `box`) → 내부 좌표 → CSS px. 게임 입력과 같은 `viewport.ts` 변환을 쓴다 |
| `cdp.ts` | Chrome 실행, CDP 세션, 클릭·탭·스크린샷·콘솔 에러 수집 |
| `plan.ts` | 2부-a: 정답 행동 `{char, verb, target}` → 누를 곳(캐릭터 칸, 동사 무장, 대상, 터치 2번). `docs/design/ui-interaction.md` 2·3·4·10절. 입력은 `?playtest=1` 읽기 전용 훅 `window.__gcLayout()`(#68). HUD id는 `hud.ts` `HudId`(`char.jjuk`, `verb.ability`, `item.0`). 테스트는 고른 탭을 실제 `interact.ts` `tap()`에 넣어 확인한다 |
| `scenarios.ts` | 2부-b: 판정 시나리오(A1 정답, A2 규칙 2·7 두 번씩, A3 게이지 0 → 리셋 → 클리어, A6② 8px/9px 탭)와 행동별 확인 함수. `scenarios.test.ts`가 같은 시나리오를 실제 `scene.ts`에 넣어 Chrome 없이 먼저 확인한다 |
| `replay.ts` | 2부-b: `?playtest=1`로 열어 시나리오를 실제 클릭·탭으로 재생. 행동마다 `busy`가 거짓이 될 때까지 기다리고, 새 말풍선이 뜰 때마다 스크린샷. `report.md`에 판정 표(A1~A4, A6②)와 행동별 말풍선 글·게이지 |
| `smoke.ts` | 1부: 데스크톱 1280×720·1920×1080(마우스, dpr 1), 모바일 844×390(터치, dpr 3), 작은 폰 667×375(터치, dpr 2), 세로 390×844(터치, dpr 3: 세로 안내가 창 전체를 덮고 글이 タップ 쪽인지, #624), 세로 모니터 1080×1920(마우스: 안내가 안 뜨고 그대로 플레이, 9-1절 경계). 가로 화면마다 시작 카드가 스크롤 없이 다 보이는지 검사(#335), 목표 줄이 게임 화면 안·둥지 앞(내부 x 118)에서 끝나는지 검사(#336), 얼굴 이름표끼리 CSS 1px 이상 떨어져 있는지 검사하고 틈을 보고서에 적음(#675). 이름표 폭은 글꼴에 달려서 일본어 글꼴(Noto Sans CJK JP 등)이 깔린 곳에서 돌려야 실측이 된다. 글꼴이 없으면 네모(두부) 글자로 재서 틈이 실제보다 넓게 나온다 |
| `pace.ts` | 느린 PC 게임 시간(#286 4번 (b)): CPU 감속(`Emulation.setCPUThrottlingRate`, 기본 ×1·4·8·16·32)마다 바닥을 실제 클릭해 화면을 가로지르는 걷기를 재서, 벽시계 대비 px/s와 rAF 간격을 `pace.md`에 적는다. 측정 간격을 `consumeFrame`에 넣은 예상값도 같이 적어 원인이 프레임당 틱 상한인지 본다. 자동 판정 없음 |
| `frames.ts` | 특기 연출 프레임(#284, 판정 2 시작 조건 8번): 사례마다 실제 클릭으로 특기를 쓰고, 마지막 탭부터 120ms마다 찍어 사례별 모음 PNG를 만든다. 자동 판정 없음, 사람이 본다. `--view D1|D4|M3|M1`로 체크리스트 1절 크기 하나를 고른다(기본 D1, `views.ts`). `--mobile`은 M3와 같고, `--view`와 같이 주면 에러. `--screen <id>`(기본 `magpie_nest`)로 화면을 고르고 `?screen=<id>`로 연다. 배포본에 없는 화면은 로컬 빌드 `--url`로. 결과는 `playtest-out/frames/<id>/`. `--no-bubble`은 말풍선(꼬리 포함)만 감추고 찍는다(#1181 "왜" 관문: 그림만 보고 납득 한 줄이 서나). 글은 report.md "말풍선" 칸에 그대로 남아서 모음을 본 **뒤에** 연다. 이름 라벨·게이지 컷은 그대로 보인다. 결과는 `playtest-out/frames/<id>-nobubble/`. `--mouse-out`은 마지막 탭 바로 뒤 마우스를 캔버스 밖 여백으로 뺀다(마우스 크기만). 안 빼면 연출이 끝나 `idle`이 되는 틱부터 누른 자리 이름 라벨이 다시 떠서, ADR-1801 3절의 "라벨 없는 칸"과 "박자 끝 첫 `idle` 칸"이 한 칸에 같이 안 선다(#1584). 그 사진을 찍을 때 `--no-bubble`과 같이 준다. 행동이 있는 사례는 마지막 탭 **직전** 한 장 `before.png`를 찍어 모음 맨 앞 칸에 둔다(#1186 ○ 조건 "원인이 행동 전 그림에 보이나"용. `f00`은 탭 뒤라 행동 전 칸이 아니다). report.md "설계 show 줄" 칸은 코어 `step`으로 다시 돌린 그 반응의 anim·fx 줄(`say` 뺌, `showlines.ts`)을 줄마다 빈 체크 ☐로 적는다(#1440 사진 셈 맞대기, #1460 같은 안 그려진 글자를 사진에서 잡으려고) |
| `cover.ts` | 말풍선 가림(#598): `cases/<id>.ts` 사례 × 화면 크기 4개, 말풍선이 떠 있는 동안 50ms마다 핫스팟별 가림 비율(히트 박스 기준, 화자 제외). 단서 > 0 ❌, 장난감 > 0 ⚠️. 결과는 `playtest-out/cover/<id>/report.md`와 PNG |
| `showlines.ts` | `frames.ts` "설계 show 줄" 칸 계산(#1440). `pre` + `action`을 `step`으로 다시 돌려 맞은 반응(`rule:<id>`·폴백)과 anim·fx 줄을 낸다. 행동 없는 사례는 화면 `onEnter`. `showlines.test.ts`가 빨래방 `ピシッ`·`カシャン` 줄과 사례 전부 invalid 0을 본다 |
| `seams.ts` | 이음새 표(#1703 ①): 브라우저 없이 정답 길을 엔진(`planAction` → `sceneTap` → `sceneTick`)으로 매 틱 재생해 물건 anim마다 시작·끝 틱, 시작 계기(칸 신호 / `with` / 방금 끝난 줄, 같은 물건 기다림), 앞 물건 anim 끝에서 빈 틱을 적는다. ① 같은 물건 겹침 틱(#1685 모양)도 센다. **정답지 그림 줄 채울 때 참고로만**, 통과·불통과 아님. `node --import ./scripts/playtest/register.mjs scripts/playtest/seams.ts [--screen <id>]`, 다섯 판 약 0.4초 |
| `round-state.ts` | 회차 재생 표(#1575 12/20, PM "도구는 넣음"): Mia 회차 `rN.steps.txt` 하나를 브라우저 없이 엔진(`createScene` → `sceneTap` → `sceneTick`)에 넣어 클릭마다 결과(행동·걷기만·전환·시작 카드…)·행동·바뀐 퍼즐 상태·뜬 대사 키를 표로 뽑는다. 시간은 browse.ts와 같은 게임 시간 셈(클릭 뒤 400ms, `wait`, 빨리 감기 뒤 `SETTLE_MS`). **데스크톱만**(캔버스 왼쪽 160·위 45·960×540, 휴대폰은 `--rect`). PM 상태 검사(de9429d1) 옆에 나란히 붙이는 참고표이고 갈음하지 않는다. 대사 칸을 Mia "화면에 뜬 글"과 맞대 처음 어긋난 클릭부터는 사람이 본다. `node --import ./scripts/playtest/register.mjs scripts/playtest/round-state.ts --screen shop_tree r24.steps.txt`, 40클릭 약 0.3초 |
| `cases/<id>.ts` | `frames.ts` 화면별 사례(#466). `magpie_nest`는 특기 연출, `park_fountain`은 설계 문서 0절 단서 표 + 9절 진입·대기 + 아하 결과(#468 단서 대조용). 화면을 늘리면 `cases/index.ts`에 한 줄. `cases.test.ts`가 Chrome 없이 `scene.ts`로 사례마다 누를 수 있는지, 기대 대사(`says`)가 뜨는지, 화면 파일 이름 = JSON id인지 본다 |

재생은 말풍선 넘기기를 쓰지 않는다(ui-interaction 5절). 그래서 "걷는 중 누른 탭이 씹힌다" 같은 문제는 판정 1에서 안 보이고 판정 2(사람)에서 본다. A5(첫 화면)·A6①(세로 안내)은 `smoke.ts`가 본다.

**타이틀·맵 프레임(#792 설계 6절, 체크리스트 3-1절)**: `menus.ts`는 쿼리 없는 기본 링크를 세이브 상태 셋(없음 / 일부 깸 / 다 깸)으로 열어 타이틀·`はじめ` 확인 줄·맵·잠금 안내 줄을 찍는다. 세이브는 `seed.ts`가 게임과 같은 `saveOnCard`로 만들어 문서가 만들어지기 전에 localStorage에 심는다. 판은 안 푼다(데스크톱 약 14초). `--view`로 체크리스트 1절 크기(D1·D4·M3·M1, 쉼표로 여럿, `all`은 넷 다 약 61초)를 고른다. 기본 D1, `--touch`만 주면 M3이고, M3·M1은 탭으로 누른다. 클릭·탭은 크기가 정하므로 `--view`와 `--touch`를 같이 주면 바로 에러로 끝난다. 타이틀 버튼·맵 카드 상태가 `titleMenu`·세이브와 다르거나 콘솔 에러가 있으면 종료 코드 1. 맵에서 다시 깬 카드·돌아온 맵은 판을 풀어야 해서 `solve.ts --via-map(-last) --out`이 찍는다.

```bash
node --import ./scripts/playtest/register.mjs scripts/playtest/menus.ts [--view D1,M1|all | --touch] --url http://localhost:4173/ --out /tmp/menus --no-sandbox
```

**번들 대조(#1243)**: `bundle-diff.ts <base> [head=HEAD]`는 두 커밋을 임시 worktree에서 같은 조건(`BASE_PATH`·`VITE_BUILD_SHA` 없음)으로 `vite build` 하고 산출 파일을 바이트로 비교한다(`.map` 뺌). "Mia가 잰 판 그대로인가"를 파일 목록이 아니라 빌드 결과로 본다. 그래서 `package.json`·락 파일·`vite.config.ts`만 바뀐 경우도 잡는다. 락 파일이 지금 체크아웃과 같으면 `node_modules`를 빌려 써서 몇 초면 끝나고, 다르면 그 worktree에서 `npm ci`를 돈다.

```bash
node scripts/playtest/bundle-diff.ts b2d9d7e main   # 종료 코드 0 = 바이트까지 같음, 1 = 다름, 2 = 실패
```

JS가 다르면 `;` 조각으로 쪼개 한쪽에만 있는 수를 두 번 센다. 그대로 센 수는 압축 이름 밀림(`Wi`→`Gi`)이 섞여 수백 개가 나오고, 3글자 이하 이름을 가린 뒤 센 수가 실제로 달라진 곳에 가깝다(#1397: 569/573 → 3/7). 가린 뒤 head에만 있는 조각 원문을 앞에서 10개 보여 준다. 다른 파일의 해시 이름만 바뀐 `index.html`은 "이름만"으로 따로 적고 다름으로 안 센다. **게임 동작이 바뀌는지는 도구가 판단하지 않는다.** 조각을 읽고 사람이 정한다.

**묶음 머지 리허설(#1243)**: `bundle-rehearse.ts <pr> ...`는 드래프트 PR들을 적은 순서대로 squash 머지했을 때를 임시 worktree에서 흉내 낸다. PR마다 `merge-base(PR base, head)..head` diff를 앞 결과 위에 `git apply --3way`로 얹고, 다 얹히면 typecheck·lint·test·build를 돌린다. base가 앞 PR 브랜치인 쌓인 PR(#1393 → #1378)은 자기 몫만 얹어서, 앞 PR squash 뒤 `rebase --onto`를 한 것과 같다. 순서가 거꾸로면 시작 전에 멈춘다. 마지막 커밋은 `refs/rehearse/last`에 남아 `bundle-diff.ts`로 바로 비교된다.

```bash
node scripts/playtest/bundle-rehearse.ts 1402 1399 1378 1393 1376 1390   # 0 = 다 얹힘 + 검사 통과, 1 = 충돌·검사 실패, 2 = 도구 오류
node scripts/playtest/bundle-diff.ts main refs/rehearse/last              # 묶음이 번들에서 바꾸는 곳
```

리허설은 PR head의 지금 커밋으로 한다. 리뷰 뒤 커밋이 더 올라오면 다시 돌린다. 실제 머지 순서·게이트·코어 PR 리뷰 2명 규칙은 그대로 사람이 지킨다.
