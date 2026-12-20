# 스테이지 3 `laundromat` v3 설계: 규칙·플래그·대사 키 (#1181)

- 작성: **[퍼즐 Kai]**, 2026-12-03
- 이야기·고리·정답지·그림 줄은 [`laundromat-v3-story.md`](laundromat-v3-story.md)(v3.1 + 후속, 이하 "이야기 글")가 원본이다. 이 문서는 그걸 **화면 JSON으로 옮길 모양**만 정한다: 핫스팟·플래그·`solution`·규칙 키·대사 키와 일본어 줄.
- Theo는 이 문서로 v3 화면 JSON + 틱 테스트를 짠다. 좌표는 그림 PR(#1212~#1226)과 이야기 글 2-1·7-2에서 옮긴 값이고, 숫자의 진실은 그림 코드 상수다. 다르면 JSON PR에서 코드 쪽을 따르고 이 문서를 고친다.
- v2 JSON(`content/screens/laundromat.json`)은 이 문서대로 **통째로 바꾼다.** v2 규칙·대사 키 중 아래 표에 없는 것은 JSON PR에서 지운다. v2 설계 [`laundromat-v2.md`](laundromat-v2.md)는 옛 판 기록이 된다.
- 고리 7개·물건 구성·새 칸 15는 이야기 글 그대로다. 이 문서가 바꾸는 이야기 글 줄은 7절에 모았다(대사 2줄의 화자·모양, 엔진 모양 때문).

## 1. 물건(핫스팟)

| ID | 무엇 | 상자 (x, y, w, h) | `present` | `variants` (첫 일치, 이 순서) | 이름 키 → 글 | `hintAbility` |
|---|---|---|---|---|---|---|
| `shutter` | 셔터 | 24,140 128×104 (v2 그대로) | — | — | `shutter` → `シャッター` | 없음 |
| `gap` | 틈 + 길바닥 열쇠 | 80,222 40×24 (v2 그대로) | `{ key.in: false }` | — | `gap` → `すき間` | 없음 |
| `magpie` | 까치 | 194,22 34×31 (덕트 위, Luna #1181 12/2) | — | ① `{ magpie.coin: true }` 선반 상자, `magpie_coin` ② `{ key.stolen: true, key.floor: false }` 선반 상자, `magpie_key` ③ `{ magpie.awake: true }` 선반 상자, `magpie_awake` | `magpie` → `寝てるカササギ` / `magpie_awake` → `起きたカササギ` / `magpie_key` → `泥棒カササギ` / `magpie_coin` → `ごきげんカササギ` | `squeak` |
| `hanger` | 철사 옷걸이 (들 물건) | 204,47 51×41 (덕트에 걸림, 결정 58832d3a) | `{ magpie.awake: true, hanger.used: false }` | ① `{ hanger.flat: true }` 바닥 상자, `hanger_flat` ② `{ hanger.down: true }` 바닥 상자, `hanger_down` | `hanger` → `ダクトのハンガー` / `hanger_down` → `三角ハンガー` / `hanger_flat` → `つぶれたハンガー` | `stomp` |
| `soap_vending` | 세제 자판기 | 436,148 40×88 (v2 그대로) | — | ① `{ coin.down: true }` 이름만 `soap_vending_empty` | `soap_vending` → `おつり忘れの自販機` / `soap_vending_empty` → `洗剤の自販機` | `stomp` |
| `coin` | 100엔 (들 물건) | 386,229 24×24 (v2 그대로) | `{ coin.down: true, magpie.coin: false }` | — | `coin` → `100円玉` | 없음 |
| `key` | 가게 열쇠 (들 물건) | `R4_keep` 자리: 벽 밑 바닥 (x ≥ 160, Luna 그림 PR) | `{ key.floor: true, shutter.open: false }` | ① `{ key.stolen: true }` 바구니 밑 바닥 (x 약 226~256, 이야기 글 7-2 R6) | `key` → `店のカギ` | 없음 |
| `dryer_3` | 3번 건조기 (장난감) | 344,164 48×72 (v2 그대로) | — | — | `dryer_3` → `壊れた乾燥機` | 없음 |

- **선반 상자**(까치 3줄 같은 상자): 앉은 까치 231,134 20×18 둘레. 제안 227,128 28×28, `HIGH_TARGET_LINE` 200 위라 높은 대상 그대로(이야기 글 5절). 모습 줄에 `keep` 상자(부리 + 문 물건, 결정 2a6853af)를 단다. 숫자는 JSON PR에서 Theo.
- **옷걸이 바닥 상자**: R2로 떨어진 자리(덕트 밑, x 약 209~249). 바닥 `pick` 대상이라 결정 8378859a(그림 아래 6px 또는 y 252까지)가 걸린다. 세모·납작 두 줄의 그림 높이가 달라서(40×26 / 40×6) 상자도 줄마다 따로 잰다.
- **열쇠 바닥 상자 두 자리**: 도둑질 순서(정답 길)는 R6에서 바구니 밑에, 선제 순서는 `R4_keep`에서 벽 밑에 떨어진다. `key.stolen`이 자리를 가른다(한 번 켜지면 안 꺼짐). 쓰러진 납작 옷걸이 장식(`hanger_used`)과 벽 밑 열쇠 x는 Luna가 그림 PR에서 가른다(이야기 글 7-2).
- **장식 물건** `hanger_used`(`ids: []`, 형식 15절): R4 뒤 벽에 기댄 옷걸이 → 쓰러진 납작 옷걸이. 핫스팟 아님. anim 키는 `gap.lean` / `gap.lean_glint` / `gap.lean_fall`(결정 82501dad).
- **세탁기 줄은 핫스팟을 두지 않는다**(배경, 이야기 글 0절). v2 `washer`·`towel` 핫스팟과 규칙은 지운다.
- 이름 글자 수: 든 물건(`hanger*`·`coin`·`key`)은 전부 8자 이하, 대상은 10자 이하(`おつり忘れの自販機` 9자. 처음 쓴 `おつりが残った自販機` 10자는 든 물건 라벨이 480px를 넘어 #1233에서 9자로 줄였고, #1243에서 지금 글로 고름). 라벨 폭 테스트가 실제로 잰다(결정 ea707a33).
- `gap`은 열쇠가 들어오면(`key.in`) 없어진다. 그 뒤 틈 자리를 누르면 `shutter`가 받는다(겹침 z는 v2와 같음).

## 2. 플래그

| 플래그 | 뜻 | 켜는 규칙 |
|---|---|---|
| `magpie.awake` | 까치가 깨서 선반 바구니로 내려왔다 | `magpie_wake` (R1) |
| `hanger.down` | 덕트에 걸린 옷걸이가 바닥에 떨어졌다 | `hanger_shake` (R2) |
| `hanger.flat` | 옷걸이가 납작해졌다 | `hanger_flatten` (R3) |
| `hanger.used` | 옷걸이로 열쇠를 끌어왔다(장식으로 바뀜) | `gap_hook` / `gap_hook_keep` (R4) |
| `key.in` | 열쇠가 셔터 안으로 들어왔다 | 같은 R4 두 규칙 |
| `key.stolen` | 까치가 열쇠를 채 간 적이 있다(안 꺼짐) | `gap_hook` (R4') |
| `key.floor` | 열쇠가 가게 바닥에 있다 | `gap_hook_keep`, `magpie_trade` (R6) |
| `coin.down` | 100엔이 반환구에서 떨어졌다 | `vend_coin` (R5) |
| `magpie.coin` | 까치가 100엔을 물었다 | `magpie_trade` (R6), `magpie_bribe` (선제) |
| `shutter.open` | 셔터를 열었다 (`exitFlag`) | `shutter_open` (R7) |

- 까치 부리 상태는 플래그 조합으로 읽는다: 빈 부리 = `awake`만 / 열쇠 = `key.stolen` + `key.floor` 아님 / 100엔 = `magpie.coin`. 따로 "부리" 플래그를 두지 않는다.
- `exitFlag`는 v2 `key.back` → `shutter.open`. 다른 코드가 이 이름을 읽으면 JSON PR에서 Theo가 `key.back`으로 되돌려도 된다(뜻만 맞으면 됨).
- 손(`hands`)은 빈손으로 시작한다. 진입의 "장대 끝 열쇠"는 시작 모습·진입 anim 그림이고 손 상태가 아니다(#1210 방식).

## 3. `solution` (정답 길, 도둑질 겪는 순서, 10클릭)

| # | 행동 | 규칙 | 고리 |
|---|---|---|---|
| 1 | ズッシー stomp `soap_vending` | `vend_coin` | R5 |
| 2 | プピ squeak `magpie` | `magpie_wake` | R1 |
| 3 | ズッシー stomp `hanger` | `hanger_shake` | R2 |
| 4 | ズッシー stomp `hanger` | `hanger_flatten` | R3 |
| 5 | ノビー stretch `hanger` | `hanger_pick` | 집기 |
| 6 | ノビー item `hanger` → `gap` | `gap_hook` | R4 + R4' |
| 7 | ノビー stretch `coin` | `coin_pick` | 집기 |
| 8 | ノビー item `coin` → `magpie` | `magpie_trade` | R6 |
| 9 | ノビー stretch `key` | `key_pick` | 집기 |
| 10 | ノビー item `key` → `shutter` | `shutter_open` | R7 |

- 셈(이야기 글 5절 그대로): C1 결합·쓰기 3(R4 `combine`, R6·R7 `use`) / C2 R3 `hanger.flat` → R4 `when.flags` / C4(a) ノビー 6/10 = 60% / C4(b) ズッシー 변화 3, プピ 1 / C6 클릭 10, 깊이 6(R1 → R2 → R3 → R4 → R6 → R7), 첫 층 R1·R5 / C7 물건 6, 들 것 3. 사슬 검사는 이 `solution` 리플레이로 센다(결정 4df7b10c).

## 4. 규칙 목록 (위에서부터 처음 맞는 하나)

표기: `j` = ノビー(jjuk), `m` = ズッシー(mukjik), `p` = プピ(ppik). 게이지는 전부 0이고 `vend_empty`·`shutter_stomp`만 -1(v2 그대로). 대사 글은 6절.

### 4-1. 까치
| 규칙 키 | 누가 × 대상 | 조건 | `do` | `chain` | show (요지) | 대사 키 |
|---|---|---|---|---|---|---|
| `magpie_wake` | p squeak `magpie` | `magpie.awake: false` | `set` `magpie.awake` | change | `squeeze_chicken` + `squeak_text` → `magpie.gya`(hold) → `hanger.fall_hook`(덕트에 걸려 잦아드는 흔들림) → 까치 선반으로 날기 → 말 | `laundromat.magpie_wake` |
| `magpie_reach` | j stretch `magpie` | `magpie.awake: false` | — | — | `common.reach_wobble` + `stretch_text` (T2) | `laundromat.reach` / `_again` |
| `magpie_stomp` | m stomp `magpie` | `magpie.awake: false` | — | — | `common.stomp` + `stomp_text` → 덕트 `rattle` → 까치 더 꽉 묾 (T3) | `laundromat.magpie_stomp` / `_again` |
| `dryer_stomp_doze` | m stomp `dryer_3` | `magpie.awake: false` | — | — | `common.stomp` + `stomp_text` → `dryer_3.duct_shake`(덕트 흔들림 4칸) → `rattle magpie`(T3처럼 문 채 떨림) → `dryer_3.burst` → `sock_head` (10-2 K1 덧) | `laundromat.dryer_stomp` / `_again` |
| `magpie_coin_high` | j item `coin` → `magpie` | `magpie.awake: false` | — | — | `common.reach_wobble` (T6). `putHint` 없음(결정 4c6e0105) | `laundromat.reach` / `laundromat.coin_reach_again` |
| `magpie_trade` | j item `coin` → `magpie` | `key.stolen: true`, `key.floor: false` | `set` `magpie.coin`·`key.floor`, `take: ["coin"]` | use | `common.stretch` → `magpie.gya_basket`(hold, 16ms) → `magpie.key_drop`(`object: "key"`, `チャリン`) → `magpie.bite_coin`(hold) + `chirp_text` → 말 (결정 efe78680) | `laundromat.magpie_trade` |
| `magpie_bribe` | j item `coin` → `magpie` | `magpie.awake: true`, `key.stolen: false` | `set` `magpie.coin`, `take: ["coin"]` | use | `common.stretch` → `magpie.gya_basket` → `magpie.bite_coin`(hold) → 말 (선제 순서) | `laundromat.magpie_bribe` |
| `magpie_offer_hanger` | j item `hanger` → `magpie` | `magpie.awake: true` | — | — | `common.stretch`, 까치 `smug` 그대로 | `laundromat.magpie_offer_hanger` |
| `magpie_show_key` | j item `key` → `magpie` | — | — | — | `common.reach_wobble`(내밀다 움찔 거둠) | `laundromat.magpie_show_key` |
| `magpie_snub` | j stretch `magpie` | `key.stolen: true`, `key.floor: false` | — | — | `common.stretch` → `magpie.snub`(좌우 뒤집기 칸 둘, 결정 7eddc391) + `chirp_text` (T7) | `laundromat.magpie_snub` / `_again` |
| `magpie_poke_coin` | j stretch `magpie` | `magpie.coin: true` | — | — | `common.stretch` | `laundromat.magpie_poke_coin` |
| `magpie_poke` | j stretch `magpie` | `magpie.awake: true` | — | — | `common.stretch` → 까치 고개 돌림(`smug` 재사용) | `laundromat.magpie_poke` |
| `magpie_squeak_awake` | p squeak `magpie` | `magpie.awake: true` | — | — | `squeeze_chicken` + `squeak_text`, 까치 반응 없음·**글자 fx 없음** (T5) | `laundromat.magpie_squeak` / `_again` |
| `magpie_stomp_awake` | m stomp `magpie` | `magpie.awake: true` | — | — | `common.stomp` + `stomp_text` → 선반 `rattle` | `laundromat.magpie_stomp_awake` |

- `magpie_trade`가 `magpie_bribe`보다 앞이다(도둑질 뒤 100엔은 늘 거래). `magpie_snub`이 `magpie_poke_coin`·`magpie_poke`보다 앞이다.
- T6 `magpie_coin_high`는 손에 든 채 높은 대상에 내미는 것이라 `stretch` 아닌 `item`이다. 첫 줄은 T2와 같은 `laundromat.reach`, 두 번째 줄만 다르다.
- `magpie_show_key`는 정답 길 밖 웃음(열쇠 든 채 까치 앞)이다. 열쇠를 다시 뺏기지는 않는다(막다른 상태 방지).

### 4-2. 옷걸이
| 규칙 키 | 누가 × 대상 | 조건 | `do` | `chain` | show (요지) | 대사 키 |
|---|---|---|---|---|---|---|
| `hanger_reach` | j stretch `hanger` | `hanger.down: false` | — | — | `common.reach_wobble` (T2, 덕트까지 안 닿음) | `laundromat.hanger_reach` / `_again` |
| `hanger_shake` | m stomp `hanger` | `hanger.down: false` | `set` `hanger.down` | change | `common.stomp` + `stomp_text` → 건조기 → 세로 → 가로 덕트 `rattle` → `hanger.drop`(330ms) | `laundromat.hanger_shake` |
| `hanger_flatten` | m stomp `hanger` | `hanger.down: true`, `hanger.flat: false` | `set` `hanger.flat` | change | `common.stomp` + `stomp_text` → `hanger.flatten` | `laundromat.hanger_flatten` |
| `hanger_stomp_flat` | m stomp `hanger` | `hanger.flat: true` | — | — | `common.stomp` + `stomp_text` | `laundromat.hanger_stomp_flat` |
| `hanger_pick` | j stretch `hanger` | `hanger.down: true` | `pick` | — | `common.pick` | — |
| `hanger_put` | j item `hanger` → `hanger` | — | `put` | — | `common.put` | — |
| `gap_hook_triangle` | j item `hanger` → `gap` | `hanger.flat: false` | — | — | `common.stretch` → 세모가 셔터에 걸려 `rattle` `shutter` (T4). **`putHint: true`** | `laundromat.gap_hook_triangle` / `_again` |
| `gap_hook` | j item `hanger` → `gap` | `hanger.flat: true`, `magpie.coin: false` | `set` `key.in`·`key.stolen`·`hanger.used`, `take: ["hanger"]` | combine | 이야기 글 7-2 `R4_steal` 순서 그대로: `gap` 끌어오기 → `gap.lean`(hold) + `snap_text` → 말 → `gap.lean_glint`(hold) → 까치 `peek` → `snatch`(hold) → `gap.lean_fall` + `clatter_text` → 말 `あっ、カギ！`(15-8 ②) → 까치 바구니로 | `laundromat.gap_hook`, `laundromat.gap_hook_steal` |
| `gap_hook_keep` | j item `hanger` → `gap` | `hanger.flat: true`, `magpie.coin: true` | `set` `key.in`·`key.floor`·`hanger.used`, `take: ["hanger"]` | combine | 7-2 `R4_keep`: `gap` 끌어오기 → `gap.lean`(hold) + `snap_text` → 말 → `gap.lean_fall` + `clatter_text` → 열쇠 자기 떨어짐 anim | `laundromat.gap_hook` (같은 줄) |

- `hanger_put`이 없으면 덜 편 옷걸이를 든 채 막다른 상태가 생긴다(이야기 글 5절). `put`은 `free` 자리에서만 맞는다(결정 042fb914).
- `gap_hook`·`gap_hook_keep`의 대사 `釣れた！\nわざとや`는 열쇠가 벽에 기대 선 **뒤**, 반짝임 **앞**이다. H5는 이야기 글 1-4절(실측 81틱, #1299).
- `hanger_shake`의 `rattle` 길이·순서는 Luna 12/2 코멘트대로(가로 덕트 약 150px). 쿵 → 떨어짐 사이가 400ms를 넘으면 흔들림 칸 간격부터 줄인다.

### 4-3. 100엔·자판기
| 규칙 키 | 누가 × 대상 | 조건 | `do` | `chain` | show (요지) | 대사 키 |
|---|---|---|---|---|---|---|
| `vend_coin` | m stomp `soap_vending` | `coin.down: false` | `set` `coin.down` | change | `common.stomp` + `stomp_text` → `soap_vending.spill_coin`(반환구 6×6에서 굴러 떨어짐) | `laundromat.vend_coin` |
| `vend_empty` | m stomp `soap_vending` | `coin.down: true` | 게이지 -1 | — | v2 그대로 | `laundromat.soap_stomp_empty` (v2 글 그대로) |
| `vend_coin_back` | j item `coin` → `soap_vending` | — | — | — | `common.reach_wobble`(내밀다 거둠) | `laundromat.vend_coin_back` |
| `coin_pick` | j stretch `coin` | — | `pick` | — | `common.pick` | — |
| `coin_put` | j item `coin` → `coin` | — | `put` | — | `common.put` | — |

### 4-4. 열쇠·셔터
| 규칙 키 | 누가 × 대상 | 조건 | `do` | `chain` | show (요지) | 대사 키 |
|---|---|---|---|---|---|---|
| `key_pick` | j stretch `key` | — | `pick` | — | `common.pick` | — |
| `key_put` | j item `key` → `key` | — | `put` | — | `common.put` | — |
| `shutter_open` | j item `key` → `shutter` | — | `set` `shutter.open`, `take: ["key"]` | use | `common.stretch`(열쇠 구멍) → 말 → `shutter.roll_up`(480ms) | `laundromat.clear_key` |
| `gap_poke` | j stretch `gap` | — | — | — | `common.stretch` → `gap.nudge` (T1) → 말 둘 | `laundromat.gap_poke` / `_again`, 이어서 ズッシー `laundromat.gap_blame` / `_again` |
| `shutter_stomp` · `shutter_hook` · `shutter_squeak` | v2 그대로 | — | v2 그대로 | — | v2 그대로 | v2 키 그대로 |

- 클리어 H6 셈은 이야기 글 1-4절(약 7.4초 추측). 넘으면 `clear_key`를 `開いたで！`만 남긴다.
- `gap_poke` show: `say` j → `say` m 두 줄을 잇는다. 첫 번째는 탓 티격태격, 두 번째는 ノビー가 단서 한 걸음 + ズッシー가 같은 탓을 우긴다(7절 ①).

### 4-5. 폴백 (규칙 없는 능력)
| 대상 | 능력 | show | 대사 키 |
|---|---|---|---|
| `hanger` | squeak | `squeeze_chicken` + `squeak_text` | `laundromat.hanger_squeak` |
| `coin` | stomp / squeak | v2 그대로 | `laundromat.coin_stomp` / `laundromat.coin_squeak` (v2 글 그대로) |
| `key` | stomp | `common.stomp` + `stomp_text` → `hop` `key` | `laundromat.key_stomp` |
| `key` | squeak | `squeeze_chicken` + `squeak_text` | `laundromat.key_squeak` |
| `gap` | stomp / squeak | v2 그대로 | `laundromat.gap_stomp` / `laundromat.gap_squeak` (v2 글 그대로) |
| `soap_vending` | stretch / squeak | v2 그대로 | v2 키 그대로 |
| `dryer_3` | 전부 | v2 그대로 (장난감). stomp는 R1 전 규칙 `dryer_stomp_doze`, R1 뒤·R2 전 규칙 `hanger_shake_dryer`(K1)가 먼저 받아서 폴백은 R2 뒤만 | v2 키 그대로 |

- 든 물건이 안 맞는 대상은 화면 규칙 없이 엔진 폴백 ② `item_held`(`char.jjuk.hands_full`)가 받는다(결정 4c31dffc). 위 표의 `vend_coin_back`·`magpie_offer_hanger`·`magpie_show_key`만 일부러 규칙으로 둔 웃음이다.
- v2 폴백 `magpie.stomp`(수건 출렁)는 지운다. v3은 규칙 `magpie_stomp`가 받는다.

### 4-6. 진입 (`onEnter`, 결정 228e7e0d)
1. (시작 모습) 셔터 열림 `hold`, 장대 끝 열쇠 — #1210 방식
2. `anim` m `common.stomp` + `fx` `stomp_text`(칸 신호, `ドスン`)
3. `fx` `beep_text`(`ピッ`, ズッシー 발밑. 자리는 Luna가 JSON PR 스크린샷으로)
4. `anim` `shutter` 내려옴(`roll_up` 칸 거꾸로, 이름은 Theo)
5. `anim` j 놀람(재사용 칸, 이름은 Luna)
6. `anim` `gap` 열쇠 미끄러짐(장대 끝 열쇠 carry 칸 → 틈 밖 O1, 이름은 Theo)
7. `anim` `gap.glint`
8. `say` p `laundromat.enter`
9. `say` m `laundromat.enter_remote`

## 5. 막다른 상태 (S3)
- 들 것 셋(옷걸이·100엔·열쇠) 모두 내려놓기 규칙이 있다(`hanger_put`·`coin_put`·`key_put`).
- 100엔은 하나다. 까치에게 주는 길은 `magpie_trade`(열쇠가 바닥으로) 또는 `magpie_bribe`(그 뒤 R4는 `gap_hook_keep`이라 도둑질이 안 일어남) 둘뿐이고, 둘 다 열쇠에 닿는다. 자판기·셔터·틈에 써도 100엔은 안 없어진다.
- 옷걸이는 납작해지면 되돌아가지 않고, 세모로 틈에 넣어도(T4) 그대로다.
- 열쇠는 까치에게 다시 안 뺏긴다(`magpie_show_key`는 반응만).
- Theo 임시 모형(PR #1189 리뷰): 노드 27, 막다른 0. JSON PR에서 `checkScreen` 실제 리포트로 다시 적는다. 이 문서에서 더한 규칙(`magpie_bribe`·`magpie_offer_hanger`·`magpie_show_key`·`vend_coin_back`·`magpie_poke*`)은 플래그를 안 바꾸거나(반응만) 이미 모형에 있던 선제 순서라 노드 수 변화는 0으로 본다(추측).

## 6. 대사 (키 · 화자 · 줄 · 글자)

말투표 [ja-text 3절](../ja-text.md) 그대로다. 아래 줄은 전부 게이지와 상관없어 아픈 소리가 없다(`vend_empty`·`shutter_stomp`는 v2 글 그대로). JSON PR은 이 표를 그대로 옮긴다.

| 키 | 화자 | 줄 | 글자 | 의도 (한국어) |
|---|---|---|---|---|
| `laundromat.card.why` | 카드 | `閉店の戸締まり中！` | 9 | 때·왜 열쇠를 들었나(E1 대신). 옛 `カギがすき間から外へ！`는 진입이 보여 줘서 뺌 |
| `laundromat.card.goal` | 카드 | (v2 그대로) `店の中の物で​カギを取り戻そう！` | — | 목표 그대로 |
| `laundromat.intro` | HUD | (v2 그대로) `目標：カギを​取り戻す` | — | 그대로 |
| `laundromat.enter` | プピ | `ひいっ！\nリモコン踏んでます！` | 4 / 10 | E2. 갇힌 원인을 그 자리에서 |
| `laundromat.enter_remote` | ズッシー | `…足の下で、\nぺしゃんこ。` | 6 / 6 | E3. 리모컨 고장 + R3 복선 |
| `laundromat.gap_poke` | ノビー | `あかん、入らへん！\nリモコン踏んだん誰や` | 9 / 10 | T1 리액션 → 탓 |
| `laundromat.gap_blame` | ズッシー | `…床に置いたのは、\nノビー。` | 9 / 4 | T1 받아치기 |
| `laundromat.gap_poke_again` | ノビー | `あーあ、押すだけや。\n先の曲がった細いもん…` | 10 / 11 | 모자란 것 한 걸음 |
| `laundromat.gap_blame_again` | ズッシー | `…やっぱり、\nノビー。` | 6 / 4 | 같은 탓을 또(고집이 웃음) |
| `laundromat.reach` | ノビー | `あかん！\n届かへん…` | 4 / 5 | T2·T6 첫 번째 (v2 글 그대로) |
| `laundromat.reach_again` | ノビー | `やっぱり届かへん。\n落としてもらわな` | 9 / 8 | T2 둘째: 떨어뜨려야 |
| `laundromat.coin_reach_again` | ノビー | `やっぱり届かへん。\nまず起こさな` | 9 / 6 | T6 둘째: 먼저 깨워야 |
| `laundromat.magpie_stomp` | ズッシー | `…踏んでも、\n離さないな。` | 6 / 6 | T3 힘으로는 안 놓음 |
| `laundromat.magpie_stomp_again` | ズッシー | `…もう一度踏んだ。\n…寝たまま、くわえてる。` | 9 / 12 | 둘째: "자면서" 물고 있다 → 깨우기 쪽 |
| `laundromat.magpie_wake` | プピ | `ひゃっ！\nあんな高い所に…` | 4 / 8 | R1 "높네?" 위기감. 원인은 그림 |
| `laundromat.hanger_reach` | ノビー | `あかん！\nダクトまで届かへん` | 4 / 9 | T2 덕트 옷걸이 |
| `laundromat.hanger_reach_again` | ノビー | `やっぱり届かへん。\n揺らしたらどうや？` | 9 / 9 | 둘째: 흔들기 쪽(R2 막힘 대비, 이야기 글 8절 4번) |
| `laundromat.hanger_shake` | ズッシー | `…踏んだら、\n落ちてきた。` | 6 / 6 | R2 |
| `laundromat.hanger_squeak` | プピ | `ひゃっ…\nハンガーは、驚きません` | 4 / 11 | 물건은 안 놀란다(소리는 까치 몫) |
| `laundromat.gap_hook_triangle` | ノビー | `あかん、つっかえた！\nこの三角が邪魔や` | 10 / 8 | T4 리액션 → 모양 혼잣말 |
| `laundromat.gap_hook_triangle_again` | ノビー | `あーあ、入らへん。\n平たかったらなあ` | 9 / 8 | 둘째: 납작해야 |
| `laundromat.hanger_flatten` | ズッシー | `…踏んだら、\nぺしゃんこ。` | 6 / 6 | R3, E3과 같은 말 |
| `laundromat.hanger_stomp_flat` | ズッシー | `…もう一度踏んだ。\n…もう、平らだ。` | 9 / 8 | 더 밟아도 그대로 |
| `laundromat.gap_hook` | ノビー | `釣れた！\nわざとや` | 4 / 4 | R4 우연을 허세로 우김. 둘째 줄 H5로 줄임(#1299, 옛 `狙い通りやで`) |
| `laundromat.magpie_snub` | ノビー | `こらっ！\nそれ、店のカギや！` | 4 / 9 | T7 "우리 거야" |
| `laundromat.magpie_snub_again` | ノビー | `あかん、返す気ゼロや。\nタダやと無理か…` | 11 / 8 | 거래 쪽으로 방향만 |
| `laundromat.magpie_squeak` | プピ | `ひゃっ…\nもう驚いてくれません` | 4 / 10 | T5 지금은 아님 |
| `laundromat.magpie_squeak_again` | プピ | `さっきは口を開けて\n落としましたよね…` | 9 / 9 | T5 둘째: R1 그림을 짚음(7절 ②) |
| `laundromat.magpie_poke` | ノビー | `おっとっと、\nそっぽ向かれた` | 6 / 7 | 빈 부리 까치 찌르기 |
| `laundromat.magpie_poke_coin` | ノビー | `あかん、100円に\n夢中や` | 9 / 3 | 100엔 문 까치 |
| `laundromat.magpie_stomp_awake` | ズッシー | `…踏んだら、\nにらまれた。` | 6 / 6 | 깬 까치는 쿵에 안 내려옴 |
| `laundromat.magpie_offer_hanger` | ノビー | `ほれ、交換や！\n…見向きもせえへん` | 7 / 9 | 틀린 물건으로 거래 → "까치가 원하는 것"으로 방향 |
| `laundromat.magpie_show_key` | ノビー | `見せたらあかん。\nまた取られるで` | 8 / 7 | 열쇠 든 채 까치 앞 |
| `laundromat.vend_coin` | ズッシー | `…踏んだら、\nおつりが落ちた。` | 6 / 8 | R5, 100엔 = 거스름돈 |
| `laundromat.vend_coin_back` | ノビー | `返すんか？\n…いや、借りとこ` | 5 / 8 | 돌려놓을까 하다 "빌림" → 펀치라인 복선 |
| `laundromat.magpie_trade` | ノビー | `よっしゃ、交換成立！\n現金なやつや` | 10 / 6 | R6 거래 + 말장난 |
| `laundromat.magpie_bribe` | ノビー | `あれ？\n100円、取られてもうた` | 3 / 12 | 선제 순서: 보여 주려다 뺏김 |
| `laundromat.key_stomp` | ズッシー | `…踏んだら、\nカギが跳ねただけだ。` | 6 / 10 | 바닥 열쇠 쿵 |
| `laundromat.key_squeak` | プピ | `ひゃっ…\nカギは、鳴きませんね` | 4 / 10 | `coin_squeak`과 짝 |
| `laundromat.clear_key` | ノビー | `開いたで！\n安い買い物やったな` | 5 / 9 | 클리어 허세 |
| `laundromat.clear_card` | 카드 | `お客さんの100円で\n店のカギを買い戻した！` | 10 / 11 | 펀치라인, 카드가 허세를 꺾음 |

**이름 (1절)**: `寝てるカササギ`(v2 그대로) · `起きたカササギ` · `泥棒カササギ` · `ごきげんカササギ` · `ダクトのハンガー` · `三角ハンガー` · `つぶれたハンガー` · `おつり忘れの自販機` · `洗剤の自販機`(v2 `soap_vending` 글을 `soap_vending_empty`로 옮김) · `100円玉` · `店のカギ` · `すき間` · `シャッター` · `壊れた乾燥機`.

**지울 v2 키(JSON PR)**: `towel*`·`washer*`·`nest_*`·`magpie_startle`·`reach_again`(글 바꿈)·`towel_*` 이름·`washer*` 이름·`nest` 이름·`clear_card`(글 바꿈)·`hands_full*`(화면 키, 엔진 폴백으로 대체)·`dryer_*`는 남김. 정확한 목록은 JSON PR에서 `validate` `ref-text` + 안 쓰는 키 grep으로 확정한다.

### 6-1. 소리 내 읽기 점검표 (3-2절, 새로 쓰거나 바꾼 줄만)
걸린 항목 번호만, 다 통과면 `—`.

| 키 | 걸림 | 메모 |
|---|---|---|
| `card.why` | — | |
| `enter` | — | 이야기 글 E2 그대로 |
| `enter_remote` | — | E3 그대로 |
| `gap_poke` | — | `踏んだん`(=踏んだの) 표지 1, 첫 줄 `あかん`·`へん` 2 |
| `gap_blame` / `_again` | — | 명사 끝 줄이지만 연달아 나오지 않음(첫 번째·두 번째 판은 다른 클릭) |
| `gap_poke_again` | — | |
| `reach_again` | — | `〜な`(해야) 3-3절 표 |
| `coin_reach_again` | — | 같은 꼴 |
| `magpie_stomp` / `_again` | — | 자기 동작부터(결정 ebed71b0). 둘째 줄 `…`는 첫 줄이 `。`로 끝나 예외 2 |
| `magpie_wake` | — | |
| `hanger_reach` / `_again` | — | `どうや？` 표지 1 (12절 K3 줄은 10-3·12절 점검표) |
| `hanger_shake` · `hanger_flatten` · `hanger_stomp_flat` | — | 자기 동작부터 |
| `hanger_squeak` | — | |
| `gap_hook_triangle` / `_again` | — | `平たかったらなあ`는 오사카 사람도 그대로 쓰는 꼴이라 안 바꿈 |
| `gap_hook` | — | |
| `magpie_snub` / `_again` | — | `やと`(3-3절) |
| `magpie_squeak` / `_again` | 4 | プピ가 추론하는 줄이라 이야기 글(ノビー)과 화자가 다르다. 7절 ② |
| `magpie_poke` · `magpie_poke_coin` | — | |
| `magpie_stomp_awake` | — | |
| `magpie_offer_hanger` | — | 둘째 줄 `…`는 첫 줄 `！` 뒤 반전(예외 2) |
| `magpie_show_key` | — | |
| `vend_coin` | — | |
| `vend_coin_back` | — | 예외 2(첫 줄 `？`) |
| `magpie_trade` | — | `現金なやつ`는 관용구. 유행어 아님 |
| `magpie_bribe` | — | |
| `key_stomp` · `key_squeak` | — | v2 `coin_stomp`·`coin_squeak` 짝 |
| `clear_key` · `clear_card` | — | 카드 줄당 12자 안 |
| 5 (줄 길이·금칙) | JSON PR에서 `npm test` | 이 문서는 손으로 셈(최장 12자 `…寝たまま、くわえてる。`) |

## 7. 이야기 글과 다르게 한 곳 (엔진 모양 때문)
① **T1은 ノビー → ズッシー 두 말풍선을 매번 낸다.** `say`는 화자 하나에 횟수별 글 배열이라(`types.ts`), 두 번째에 ズッシー 줄만 빼는 모양이 없다. 그래서 두 번째에도 ズッシー가 나오고, 같은 탓 `…やっぱり、ノビー。`을 우기는 걸 웃음으로 쓴다. 대사 전용 플래그로 첫 번째만 가르는 안은 상태가 늘어서 안 골랐다.
② **T5 두 번째 줄 화자를 ノビー → プピ로.** 같은 이유(행동은 プピ squeak, 횟수별 글은 화자 하나). 줄은 `さっきは口を開けて\n落としましたよね…`로 プピ 존댓말이다. "아까 그 녀석을 캐릭터 추론으로"(진마씨 제안 ③)는 그대로 서고, R1 **그림** 뒤에 짚는 줄이라는 조건(결정 b936a462)도 그대로다. ノビー 추론 줄은 T7 두 번째(`タダやと無理か…`)가 맡는다.
- 엔진에 "횟수별 화자"를 더하면 둘 다 이야기 글대로 되돌릴 수 있지만, 코어 PR이라 지금은 안 한다.
③ 이야기 글에 없던 반응 줄 9개(`coin_reach_again`, `magpie_poke`, `magpie_poke_coin`, `magpie_stomp_awake`, `magpie_offer_hanger`, `magpie_show_key`, `vend_coin_back`, `magpie_bribe`, `hanger_squeak`/`key_*`)를 더했다. 전부 새 칸 0(기존 자세·`smug`·`reach_wobble`)이고 정답 길 밖이다.
- `magpie_offer_hanger`는 "거래인데 물건이 틀렸다"를 보여 줘서 R6 쪽으로 방향을 튼다. 뻔함 쪽 신호(R6 "예상함" 2회 이상)가 나오면 이야기 글 4절대로 T7 두 번째 줄부터 약하게 하고, 그래도면 이 규칙을 지운다.

## 8. 리스크
1. 이름 `泥棒カササギ`가 R4' 반전 직후 라벨로 "이 새가 범인"을 굳힌다. 반전을 짚는 웃음이라 두지만, Mia가 "라벨 보고 알았다"고 쓰면 `カギをくわえた鳥`류 중립 이름으로 바꾼다(0칸).
2. 진입 대사 둘 + T1 대사 둘이 처음 30초에 몰린다. Mia 첫 회차에서 "말이 많다"가 나오면 `gap_blame` 첫 번째부터 뺀다(이야기 글 탓 박자는 진입 `enter`가 이미 말함).
3. `hanger_reach_again` `揺らしたらどうや？`가 R2를 너무 일찍 가리킬 수 있다. R2 "예상함" 2회 이상이면 `やっぱり届かへん。\n高すぎるわ`류로 약하게 한다. (12절에서 K3 두 줄로 바뀜. 뻔함일 때 뺄 순서는 12절)
4. `exitFlag` 이름 변경(`key.back` → `shutter.open`)이 세이브·맵 코드에 걸리면 JSON PR에서 되돌린다.

## 9. 다음
1. 이 문서 리뷰: Theo(규칙·플래그·`variants` 순서·`say` 모양), Luna(이름 줄·새 칸 0 확인·선반·바닥 상자). 대사는 작가 L0이라 이 PR에서 정한다.
2. Theo v3 JSON + 틱 테스트(이야기 글 7-2 조건, #1181 "v3 JSON PR에서 꼭 볼 것" 4개). ja.json 줄은 JSON PR에서 6절 표 그대로 옮기고, Kai가 그 PR을 대사 쪽으로 리뷰한다.
3. Mia "왜" 관문 정답지(이야기 글 2절 원인 낱말)는 Mia 첫 플레이 전에 고정한다. 이 문서는 정답지를 바꾸지 않는다.

## 10. Mia 묶음 1 뒤 고칠 안 (확정, 2026-12-03, PM 선택 #1181)

이 절은 **확정**이다. PM이 **K1 + K2 + K4를 지금, K3은 대기**로 골랐다([#1181 PM 코멘트](https://github.com/zaffrex/goblin-crew/issues/1181#issuecomment-7370796869)). 이 절과 1~9절이 다르면 이 절을 따른다. JSON·ja.json은 K1·K2·K4만 반영한다(K3은 대기라 안 넣음). 묶음 1(#1243 1-1·1-2, 빌드 `de30dd2`) 두 회차가 다 못 풂이라 결정 57978517대로 대사 땜질이 아니라 설계(규칙)부터 고친다.

### 10-1. 두 회차에서 본 것 (정답 내용 있음)
| 무엇 | 1-1 | 1-2 |
|---|---|---|
| 막힌 곳 | R2 앞. R1 뒤 17클릭 동안 ズッシー × 걸린 옷걸이 0번 | R2 앞. R1(#9) 뒤 31클릭 동안 ズッシー × 걸린 옷걸이 0번 |
| 깬 길 | 선제(`magpie_bribe`, #16) | 선제(`magpie_bribe`, #21) |
| "밟아 흔든다" 생각 | 있음: 세탁기 2·4·까치를 ズッシー로(#18~#20, "棚が揺れて") | 있음: 세탁기 2·1(#13·#34), **R1 뒤 건조기**(#35, 양말 개그로 끝남) |
| 높이 생각 | — | `hanger_reach` 첫 줄 「ダクトまで届かへん」(#11, 짜증) → "ノビーの高さをどう足すか" → ズッシー를 옷걸이 밑에 세우고 어깨 타기(#24·#26) |
| `hanger_reach` 둘째 줄(「揺らしたらどうや？」) | 못 봄 | 못 봄(같은 실패를 두 번 안 누름) |
| T5 둘째 줄 | 선제 길에서 「さっきは口を開けて落としましたよね…」 → 100엔 되찾기로 헛걸음(#17) | 안 누름 |

정리하면 Mia는 "쿵 하면 흔들려서 위에 걸린 게 떨어진다"는 생각을 두 번 다 가졌고, 그 생각을 **바닥에 선 기계**(세탁기·건조기)에 썼다. 그런데 정답은 천장의 옷걸이(높은 대상)를 누르는 것이다. 게다가 `hanger_shake` 연출은 이미 `rattle dryer_3` → 덕트 → 옷걸이 떨어짐이고, 덕트는 3번 건조기 뒤에서 올라가 천장을 가로지른다(결정 1f3f1475). **그림은 "건조기가 흔들림을 덕트로 올린다"고 말하는데 누를 곳은 옷걸이**라서, 맞는 생각을 한 사람이 틀린 데를 누른다(Luna #1181 진단 ②와 같음).

### 10-2. 안
| 안 | 무엇 | 바뀌는 것 | 새 칸 | 결정 (PM) |
|---|---|---|---|---|
| **K1** (PM ⓐ = Luna A) | R1 뒤 ズッシー × 건조기도 R2로 받는다 | 규칙 1줄 더함 | 0 | **넣음.** 조건: Luna 덕트 세로→가로 흔들림과 **같은 빌드** |
| **K2** (PM ⓑ) | 선제 길(100엔 문 까치)에서 T5를 헛힌트 아닌 줄로 | 규칙 1줄 + 대사 1줄 | 0 | **넣음** |
| **K3** | `hanger_reach` 방향 틀기를 첫 줄로 당김 | 대사 2줄 | 0 | **대기 → 넣음(2026-12-05, 12절).** 묶음 2에서도 R2 앞 15클릭 넘게 머물면 넣는다 → 진마씨 선택지 A |
| **K4** | Mia "어색한 대사" 4줄 | 대사 4줄 | 0 | **넣음** (`magpie_squeak` 14자 포함) |

#### K1. `hanger_shake_dryer` (4-2 표, `hanger_shake` 바로 뒤)
| 규칙 키 | 누가 × 대상 | 조건 | `do` | `chain` | show | 대사 키 |
|---|---|---|---|---|---|---|
| `hanger_shake_dryer` | m stomp `dryer_3` | `magpie.awake: true`, `hanger.down: false` | `set` `hanger.down` | change | `hanger_shake`와 같음: `common.stomp` + `stomp_text` → `rattle dryer_3` → (덕트 흔들림) → `hanger.drop` | `laundromat.hanger_shake` (같은 줄) |

- R1 전(까치가 옷걸이를 묾)과 R2 뒤(옷걸이 바닥)의 건조기는 지금 그대로 양말 개그(`dryer_3` 폴백)다. 그래서 첫 시도는 웃기게 빗나가고(양말), R1로 옷걸이가 덕트에 "걸쳐진" 뒤에 같은 쿵이 통한다. "아까는 양말만 떨어졌는데, 이번엔 덕트에 걸린 게 있으니까" = 알고 나면 당연한 쪽이다.
- `hanger_shake`(ズッシー × 옷걸이)는 남긴다. 길이 둘이 되고 `solution`·최단 10클릭·C4·C5·C6 셈은 그대로다(같은 플래그를 켜는 다른 행동이라 BFS 노드 변화 0, 추측 → JSON PR 리포트로 확인).
- 덤: ズッシー가 건조기 앞(x 344~392)에서 쿵 하니, 떨어진 세모(x 약 209~249) 위에 서지 않는다. #1246이 비켜 서기로 푼 R3 꼭짓점 가림이 이 길에서는 처음부터 안 생긴다.
- 정답지(이야기 글 2절 R2): 원인 낱말 **걸쳐짐 · 흔들림**은 그대로다. "건조기를 밟아 덕트가 흔들려 떨어졌다"는 흔들림 뜻이 있다. "누가 × 무엇" 칸에 "또는 3번 건조기(K1)"를 더했다(이야기 글 2절). 설계를 고친 새 판이라 결정 57978517의 "첫 플레이 전 고정"을 **묶음 2 첫 플레이 전**으로 다시 적용하고, 묶음 2 claim 뒤에는 바꾸지 않는다(PM).
- 리스크: 뻔함. 건조기 양말을 본 사람은 R1 뒤 다시 밟을 수 있다. 묶음 2에서 R2 "예상함" 2회 이상이면 뻔함 신호로 적고, 그때 K3을 안 넣는다.
- 그림(Luna #1251 리뷰): 새 칸 0 확인. 서는 자리·쿵·건조기 덜컹·옷걸이 떨어짐은 있는 칸이다. **조건**: 이 길은 눈이 건조기에 있고 옷걸이는 약 140px 떨어져 있어서, 덕트 세로→가로 흔들림이 없으면 원인이 대사에만 남는다(△ 위험). 그래서 K1 규칙은 Luna 덕트 오려 내기(손그림 0칸)와 **같은 빌드**에 넣는다. 하나만 머지되면 묶음 2 claim을 하지 않는다.
- **PM 선호 (Luna 판단)**: 덕트 오려 내기가 들어가면 R1 **전** 건조기 양말 개그(`dryer_3` 폴백)에서도 덕트가 같이 덜컹이게 한다. "건조기 쿵이 덕트를 타고 천장까지 간다"를 R1 전에 그림으로 한 번 심어, R1 뒤 건조기를 다시 밟지 않은 1-1형 플레이도 덮으려는 것이다. 새 칸 0·대사 변화 0일 때만이고, 칸이 늘거나 양말 개그 박자가 흐려지면 뺀다.
  - Kai 의견(뻔함 쪽 이의 없음): R1 전에는 덕트에 걸린 게 없어서, 덕트 덜컹은 "건조기와 덕트가 이어져 있다"까지만 말하고 "옷걸이가 떨어진다"는 말하지 않는다. 정답 예고편이 아니라 빵부스러기 쪽이다.
  - 대신 조건 하나: 덕트가 덜컹일 때 그 위 둥지의 **자는 까치가 아무 반응도 없으면** T3(`magpie_stomp`: 덕트 `rattle` → 까치가 더 꽉 묾)과 어긋난다. 그러면 "덕트가 흔들려도 위에는 아무 일 없다"로 거꾸로 배울 수 있다. 그래서 둘 중 하나로 한다(Luna가 칸 수로 고름): ⓐ 덜컹을 세로 덕트(x 약 360)와 가로 덕트 오른쪽에서 멈추고 둥지·옷걸이 자리(x 약 196~255)까지 보내지 않음, ⓑ 끝까지 보내고 T3의 "더 꽉 묾" 칸을 같이 냄(재사용 0칸). 대사는 양말 줄 그대로다.

#### K1 덧. R1 전 양말 개그에도 덕트 흔들림 (PM 선호, Kai 조건, Luna ⓑ, PR #1253)
- 1-1형(R1 전 양말을 보고 건조기를 장난감으로 넣어 둠)을 덮으려고, R1 전 건조기 쿵에서도 흔들림이 덕트를 타고 둥지 밑까지 간다. Kai 조건대로 자는 까치는 무반응이 아니라 T3과 같은 `rattle magpie`(문 채 떨리고 안 놓음)다.
- 규칙 `dryer_stomp_doze`(4-1 표, `magpie_stomp` 바로 뒤, `do` 없음): 쿵 → `dryer_3.duct_shake` → `rattle magpie` → 문 벌컥 → 양말 → 같은 양말 줄. 상태 조건이 있어서 폴백이 아니라 규칙이다(R2 뒤는 까치가 둥지에 없어서 폴백 양말만).
- 앞 절반(쿵 → 덕트 흔들림 → 둥지 밑)은 K1과 같고 끝만 다르다: R1 전엔 "까치가 꽉 물어서 안 떨어짐", R1 뒤엔 "걸쳐진 옷걸이가 떨어짐". 같은 쿵이 상태에 따라 갈리는 걸 그림으로 한 번 보여 준다.
- 새 칸 0(시트 칸도 0, #1253 덕트 4칸 재사용 + 코드 흔들기). 양말 줄 셈은 규칙별이라 R2 뒤 폴백에서 첫 줄이 한 번 더 나올 수 있다.
- 리스크: 쿵 → 문 벌컥 사이가 약 0.7초(덕트 220ms + 까치 흔들기 500ms) 늘어난다. 묶음 2에서 "건조기가 답답하다/길다"가 나오면 ⓐ(덕트를 둥지 앞에서 멈춤, 까치 흔들기 뺌), 그래도 어색하면 뺀다.

#### K2. `magpie_squeak_coin` (4-1 표, `magpie_squeak_awake` 바로 앞)
| 규칙 키 | 누가 × 대상 | 조건 | `do` | show | 대사 키 |
|---|---|---|---|---|---|
| `magpie_squeak_coin` | p squeak `magpie` | `magpie.coin: true` | — | `squeeze_chicken` + `squeak_text`, 까치 반응 없음·글자 fx 없음(T5와 같음) | `laundromat.magpie_squeak` / `laundromat.magpie_squeak_coin_again` |

- 새 줄 `laundromat.magpie_squeak_coin_again` = プピ `ごきげんですね…\n今のうちです` (7 / 6). 의도: "까치는 100엔에 빠져 이제 안 끼어든다, 되찾을 것 없음, 하던 일 하자". 100엔을 되찾으려는 헛걸음(1-1 #17~#20)을 끊는다. 선제 길에서는 R4'·R6(해당 없음)의 원인을 미리 말하지 않는다.
- 거래 길도 R6(`magpie_trade`)이 `magpie.coin`을 켜서 R6 **뒤**에는 이 줄이 나온다(Theo #1254). 그대로 둔다: 100엔 문 까치 + 바닥 열쇠 그림과 맞고("정신 팔린 동안 열쇠를 줍자"), R6 원인은 이미 다 보인 뒤다. `key.stolen: false`를 더하면 「さっきは口を開けて…」로 떨어져 100엔 되찾기 헛걸음이 거래 길에서 다시 생긴다.
- `magpie_squeak_again`(「さっきは口を開けて…」)은 거래 길(도둑질 뒤 열쇠 문 까치)과 빈 부리에서 그대로다. 그 줄의 원래 자리(R6 전제를 짚음)는 거기다.

#### K3. `hanger_reach` 두 줄 (대기안 → 12절에서 넣음)
| 키 | 지금 | 안 | 글자 | 의도 |
|---|---|---|---|---|
| `laundromat.hanger_reach` | `あかん！\nダクトまで届かへん` | `あかん、届かへん！\nダクトごと揺れたらなあ` | 9 / 11 | 첫 실패에서 "높이"가 아니라 "흔들기"로 방향을 튼다. 어떻게·어디를은 말 안 함 |
| `laundromat.hanger_reach_again` | `やっぱり届かへん。\n揺らしたらどうや？` | `やっぱり届かへん。\nダクトの根元はどこや？` | 9 / 11 | 덕트를 따라 내려가 보게(건조기) |

- 대기 이유: K1이 설계 고침이고 K3은 낱말이다. 둘을 한꺼번에 넣으면 다음 묶음이 통했을 때 어느 쪽 덕인지 모르고, R2가 뻔해질 수 있다. 1-2 #11처럼 같은 실패는 두 번 안 누르니, 넣는다면 둘째 줄보다 첫 줄이 먼저다.

#### K4. Mia 어색한 대사 (1-2 보고서 "어색한 대사" 1~4)
| 키 | 지금 | 고침 | 글자 | Mia 지적 |
|---|---|---|---|---|
| `laundromat.gap_blame` | `…床に置いたのは、\nノビー。` | `…リモコンを置いたのは、\nノビー。` | 12 / 4 | 뭘 놓았는지 없어서 리모컨 얘기와 안 이어짐 |
| `laundromat.enter_remote` | `…足の下で、\nぺしゃんこ。` | `…踏んだリモコン、\nぺしゃんこ。` | 9 / 6 | 뭐가 납작해졌는지 화면으로 모름 |
| `laundromat.hanger_squeak` | `ひゃっ…\nハンガーは、驚きません` | `ひゃっ…\nハンガーは、平気な顔です` | 4 / 12 | 「驚きません」이 딱딱함 |
| `laundromat.magpie_squeak` | `ひゃっ…\nもう驚いてくれません` | `ひゃっ…\nもう、びっくりしてくれません` | 4 / 14 | 「驚いてくれません」 번역투 (Mia 예시 그대로) |

- `enter_remote`는 자기 동작(踏んだ)에서 시작해 화자가 보인다(결정 ebed71b0). `ぺしゃんこ` R3 복선은 남는다. 진입 9.1초 셈은 +3자(약 +12틱 추측)라 10초 안.
- `magpie_squeak` 14자는 목표 12자를 2자 넘고 한계 14자에 꽉 찬다(처음 13자로 잘못 셈, #1254에서 `[...s].length`로 고침). `、`를 빼면 13자지만 Mia 예시를 그대로 따른다(원어민 지적은 먼저 고친다).

### 10-3. 소리 내 읽기 점검표 (10절 새 줄, 3-2절 항목 번호)
| 키 | 걸림 | 메모 |
|---|---|---|
| `magpie_squeak_coin_again` | — | 8 / 6. 첫 줄 끝 `…`, 둘째 줄 머리 `今` 금칙 아님. プピ 존댓말 |
| `hanger_reach`(K3) | — | `揺れたらなあ`는 `平たかったらなあ`와 같은 꼴 |
| `hanger_reach_again`(K3) | — | `根元`은 상용한자. `どこや？` 3-3절 |
| `gap_blame` | — | 12자 목표 안 |
| `enter_remote` | — | |
| `hanger_squeak` | — | 물건에 "얼굴"을 붙인 프ピ식 농담. 성격 칸 안 바뀜 |
| `magpie_squeak` | 5 | 14자(한계에 꽉 참, CI 통과), 나머지 통과 |
| 5 (줄 길이·금칙) | JSON PR에서 `npm test` | 이 절은 손으로 셈 |

### 10-4. 순서 (PM 확정, 셋은 병렬)
1. ✅ Kai: 이 절 "확정", 정답지 R2 "누가 × 무엇" 칸(이야기 글 2절), 결정 기록(이 PR).
2. Theo: JSON PR(K1·K2 규칙 2줄 + ja.json 5줄 = K2 새 줄 1 + K4 4줄). BFS 최단 10·막다른 0 리포트, K1이 C4~C6 셈을 안 바꾸는지 확인. Kai가 대사 쪽 리뷰.
3. Luna: 덕트 흔들림 시트 PR(+ 위 PM 선호를 넣을지 판단), 정답지 R2 그림 줄에 건조기 길.
4. 셋 다 머지 → 배포 해시 → PM 묶음 2-1 claim. R2 앞 머문 클릭 수와 R2 "예상함"을 따로 센다. 묶음 2는 2회차 + 거래 길 표본 0이면 3회차(결정 902de2e3).
- 이번 고침은 결정 3d67e6ea "같은 판에서 두 번 못 넘음"의 **첫 번째**로 센다(PM). 묶음 2도 불통과면 PM이 진마씨께 선택지를 올린다.

## 11. 묶음 2 뒤 글 고침 (2026-12-04, #1181 PM 판정 5절 "지금 할 일")
묶음 2(#1243 2-1 다시·2-2)에서 Mia가 짚은 두 줄만 고친다. 규칙·플래그·그림 칸 변화 0, 진마씨 선택지 A·B 공통이다. `magpie_wake`는 보류 그대로(2-2에서 1회, 다시 나오면 고침).

| 키 | 화자 | 지금 | 고침 | 글자 | 근거 |
|---|---|---|---|---|---|
| `laundromat.gap_blame` | ズッシー | `…リモコンを置いたのは、\nノビー。` | `…踏んだけど、\n置いたのは、ノビー。` | 7 / 10 | 화자 모름 2회(2-1 다시 중간·최종 보고). 바로 앞 ノビー `リモコン踏んだん誰や`에 "밟은 건 나"로 먼저 받아서 화자가 보인다(결정 ebed71b0). K4에서 더한 `リモコン`은 앞 줄이 이미 말해서 뺀다. Mia가 진입 리모컨을 ノビー 탓으로 붙인 것도 바로잡는다 |
| `laundromat.hanger_shake` (K1 `hanger_shake_dryer` 같이 씀) | ズッシー | `…踏んだら、\n落ちてきた。` | `…踏んだら、\nハンガーだ。` | 6 / 6 | "무엇이 떨어졌나" 1회. 결과 물건만 더하고 원인 낱말(걸쳐짐·흔들림)은 안 더한다(결정 57978517, 대사로 △ → ○ 땜질 금지). 가장 긴 줄 6자 = 전 줄과 같은 폭: 8자 `上からハンガー。`는 휴대폰 가로(M3)에서 말풍선 끝이 깬 까치(단서)에 8% 닿았다(Luna PR #1269 리뷰, `cover.ts aha-3-shake`). 6자 판은 D1·D4 shutter 2%, M3 4%, M1 9%로 shutter ⚠️만. `〜だ`로 끝나 명사만 끝나는 줄 연달아 쓰기(ja-text 3절)도 피한다 |

- 정답지(이야기 글 2절) R1~R3 원인 낱말은 안 바뀐다. 묶음 3 claim 전에 머지돼야 한다.
- 소리 내 읽기(ja-text 3-2절): `gap_blame` —(`けど`로 받아 한 호흡, `置いた`는 앞 줄 리모컨을 받음) / `hanger_shake` —(`踏んだら、ハンガーだ`로 쿵 → 떨어진 물건 순서가 그림과 같다). 5번 줄 길이·금칙은 `npm test` 통과.

## 12. 묶음 3 전 R2 단서 ②: K3 넣음 (2026-12-05, 진마씨 선택지 A)
진마씨가 12/3 선택지에 **A**(막힌 두 곳만 고치기)로 답했다(`#goblin-ceo` 2026-12-04, PM #1181 정리). A의 R2 단서는 ① 덕트 먼지(Luna PR #1268, 그림) + ② 이 절 K3(글)이다. 10-2 K3 표 두 줄을 **그대로** 넣는다. 규칙·플래그·그림 칸 변화 0이라 `solution`·BFS·정답지(이야기 글 2절)는 그대로다.

| 키 | 화자 | 지금 | 넣는 줄 | 글자 | 의도 |
|---|---|---|---|---|---|
| `laundromat.hanger_reach` | ノビー | `あかん！\nダクトまで届かへん` | `あかん、届かへん！\nダクトごと揺れたらなあ` | 9 / 11 | 첫 실패에서 "높이"가 아니라 "흔들기"로 방향을 튼다. 누가·어디를은 말 안 함 |
| `laundromat.hanger_reach_again` | ノビー | `やっぱり届かへん。\n揺らしたらどうや？` | `やっぱり届かへん。\nダクトの根元はどこや？` | 9 / 11 | 덕트를 따라 내려가 보게(3번 건조기, K1) |

- **두 줄 다 넣는 이유**(10-2 "넣는다면 첫 줄이 먼저"를 어기지 않음): 일하는 줄은 첫 줄이다. 묶음 1-2 #11·2-1 #15에서 `hanger_reach`는 첫 줄만 보였고 둘째 줄은 0회다. 그래서 첫 줄만 바꾸면 둘째 줄이 옛 `揺らしたらどうや？`로 남아, 첫 줄과 같은 말(흔들기)을 한 번 더 하는 줄이 된다. 둘째 줄을 "흔들기"에서 한 걸음 나간 "덕트 뿌리"로 바꿔야 두 번 누른 사람에게 새 정보가 간다.
- **정답 예고편이 아닌 이유**: 첫 줄은 "흔들리면"까지만 말한다. 덕트는 핫스팟이 없어서(장식 물건, 결정 0d74c83f) "덕트를 흔든다"를 바로 누를 곳이 없고, 플레이어는 "누가·어디를 쿵 하면 덕트가 흔들리나"를 스스로 이어야 한다. `hanger.down: false`이고 까치가 깬 뒤(R1 뒤)에만 나오는 줄이라, R1 전 건조기 쿵(`dryer_stomp_doze`, 덕트 흔들림 + #1268 먼지)을 본 사람은 "아까 그거"로 이어진다.
- **결정 57978517(대사로 △ → ○ 땜질 금지)과의 관계**: 이 줄은 정답 **앞** 실패 줄이고, R2 원인 낱말 **흔들림**은 #1268 덕트 흔들림 + 먼지 칸이 그림으로 보인다. Mia가 "흔들려서"를 적으면 ○ 판정은 여전히 `frames.ts --no-bubble` 칸(Luna)으로 한다. 이 줄이 ○를 만들어 주지 않는다.
- **뻔함이면 뺄 순서** (묶음 3 R2 "예상했다" 2회 이상): ⓪ 둘째 줄을 `やっぱり届かへん。\n高すぎるわ`(8절 3번)로 → ① 첫 줄을 옛 `あかん！\nダクトまで届かへん`으로. 먼지(#1268)는 글보다 비싸고 R1 전 쿵에서도 일하니 마지막까지 둔다.
- **어려움이면**(묶음 3에서도 R2 앞 멈춤 2회 이상): 글을 더 세게 하지 않는다. PM 판정 줄(회고 #3 A2)대로 동작 모양(Luna #1268 코멘트 ⓐ~ⓒ)으로 간다.
- 리스크: K3과 먼지가 한 빌드라, 묶음 3이 통해도 어느 쪽 덕인지 못 가른다(PM #1181 우려 그대로). 진마씨 답이 "막힌 두 곳 한 번에"라 받아들인다.

### 12-1. 소리 내 읽기 점검표 (ja-text 3-2절 항목 번호)
| 키 | 걸림 | 메모 |
|---|---|---|
| `hanger_reach` | — | 1 한 호흡: `あかん、届かへん！`에서 끊고 둘째 줄을 바람처럼. 2 직역 냄새 없음(`〜ごと揺れたらなあ`는 `平たかったらなあ`와 같은 꼴, 7절 표). 3 한자 `届`·`揺` 상용. 4 ノビー 오사카벤 `あかん`·`へん`·`なあ`(3-3절). 5 `npm test` |
| `hanger_reach_again` | — | 1 `やっぱり届かへん。` 다음 질문 한 번. 2 `根元はどこや？`는 혼잣말 질문(`どうや？`와 같은 표지). 3 `根元` 상용(ねもと, 루비 없이 읽힘). 4 `や`(3-3절). 5 `npm test` |


## 13. 묶음 3 뒤 R1·R2 고칠 안 K7·K8 + 어색한 줄 (확정, 2026-12-05, #1243 PM 묶음 3 판정 4절)
**확정**(PM, PR #1310 Luna·Theo 리뷰 뒤, [결정 기록](../../decisions/2026-12-05-laundromat-v3-k7-k8-composite-feather.md)). 구현 모양은 13-4절 "확정" 표가 13-2·13-3의 "또는"보다 우선한다. 13-7절 대사 줄은 작가 L0라 PR #1310에서 정했다(규칙·플래그·그림 칸 변화 0).

묶음 3 두 회차(#1243 3-1·3-2, 빌드 `9b9e55d`)가 다 관문 불통과라 결정 57978517대로 설계부터 고친다. 진마씨 A 판의 불통과 1번째다(결정 125ab986). 이 고침 뒤 묶음 4가 이 판의 마지막이다.

### 13-1. 무엇이 문제였나 (정답 내용 있음)
- Mia는 행동마다 8초 기다린 뒤 **정지 사진**으로 본다. 3-2 보고서의 같은 말 셋: R1 "새가 선반으로 옮겨 **있었다**", R4' "그 순간을 **직접 보지는 못함**", 타이밍 "8초 사이에 지나가서 **보지 못함**".
- R1(× 두 번): 지금 원인(놀람 → ギャッ 부리 벌림 → 옷걸이 떨어짐)은 **움직이는 0.5초 안에만** 있다. 끝난 뒤 정지 화면은 "선반에서 딴청(`smug`) 피우는 까치 + 덕트에 걸린 옷걸이"라, 원인이 프ピッ인지 시간이 지나서인지 못 가른다(3-2 "구별 못 함"). 3-1은 같은 정지 화면을 "닭으로 관심을 끌었다"로 읽었다(다른 원인).
- 3-2는 처음 화면을 "자고 있는 검은 새"로만 적었다. 자는 까치가 옷걸이를 **물고 있다**는 것부터 안 읽혔다. 문 옷걸이(204,35)가 걸린 옷걸이(204,47)와 12px 차이라, 행동 전·후 사진에서 옷걸이는 "조금 내려왔을 뿐"이다.
- R2(3-2 ×): "건조기 위나 뒤에 있었다고 생각, 천장 옷걸이와 같은 물건인지 모름". 원인(흔들림)보다 먼저 **같은 물건**이 안 이어졌다. 같은 물건으로 이었으면 R5에서처럼("밟아서 흔들려서") 흔들림은 스스로 적는다고 본다(추측). 3-1의 R2 ○ 후보는 K3 대사를 본 뒤였다.
- 덤으로 찾은 것: 3-1의 "닭으로 **관심을 끌었다**"는 능력 설명 `ui.ability.squeak` = `ニワトリを鳴らして相手の気を引く`(#664)를 그대로 읽은 것일 수 있다. 화면 1·2도 쓰는 공용 글이라 이번 범위에서 안 바꾼다. 묶음 4에서 R1이 또 "관심"으로 나오면 PM과 따로 본다.

### 13-2. K7 — R1: 결과 뒤에도 "놀라서 벌린 부리"가 남는다
1. **깬 빈 부리 까치의 멈춘 모습을 `smug` → ギャッ 칸으로.** `magpie.awake: true`이고 부리가 빈 동안(열쇠·100엔 전) 선반 바구니 위 까치는 R6에 쓰는 `gya_basket` 칸(R1 ギャッ 칸을 바구니 자리로 옮겨 찍은 것, 이미 있음)으로 멈춰 있다. 이 칸은 눈이 동그랗고 정수리 깃이 쭈뼛 서고 부리가 V로 벌어져 있다(`laundromat.magpie-gya.mjs` 주석). 그래서 8초 뒤 사진에도 "놀라서 소리 지르는 새"가 남는다.
   - 열쇠를 채 가면(R4') 부리가 닫힌 열쇠 칸, 100엔이면 100엔 칸이다. **"벌린 부리 = 빈 부리"가 화면 전체 규칙**이 되어 R6(부리를 벌려 열쇠를 놓음)도 같은 그림으로 받친다.
   - 손그림 0, 새 시트 칸 0(있는 칸을 멈춘 모습 줄로 씀)으로 본다. 맞는지는 Luna.
   - 결정 584e8abb·58832d3a의 "선반에 내려앉아 딴청 `smug`"에서 **빈 부리 멈춘 모습만** 바꾼다. 날기 경로·앉는 자리·`peek`(smug 80 → 내려다보기)은 그대로다. 확정 때 결정 기록으로 남긴다.
2. **놀란 깃털 1장이 옷걸이에 걸린다.** ギャッ 순간 까치 깃털 1장이 빠져, 떨어지는 옷걸이와 같이 내려가 **덕트 옷걸이 목(갈고리 머리 바로 밑, 목 맨 윗점 229,49 근처)**에 걸린 채 남는다. 목 맨 윗점은 흔들림 칸 셋에서 같은 픽셀이라(결정 58832d3a) 깃털이 흔들림 반복과 안 어긋난다.
   - 그림은 있는 손그림을 쓴다: 꽂힌 깃털 `HEAD_FEATHER`(5×10, 깃 끝 tealD = 까치 꼬리 색, `laundromat.objects.mjs`) 또는 화면 1 `feather`(4×4). 4×4는 "먼지 한 점"으로 보였다는 Luna 기록이 있어 5×10 쪽을 먼저 본다.
   - 일: "깃털이 빠질 만큼 놀랐다"(놀람)와 "이 옷걸이는 까치가 물던 것"(부리)을 한 사진에 남긴다. 그리고 K8에서 같은 물건 표시가 된다.
   - 깃털은 `hanger` 클릭 상자 안에 둔다(따로 누를 것으로 안 보이게, 눌러도 옷걸이가 받음).
3. 바꾸지 않는 것: 원인 낱말 **놀람 · 부리를 벌림**, `magpie_wake` 줄, 규칙·플래그·`solution`.

### 13-3. K8 — R2: 떨어진 옷걸이가 "덕트에 걸려 있던 그것"으로 보인다
1. **K7의 깃털이 옷걸이와 같이 떨어진다.** R2(`hanger_shake`, K1 `hanger_shake_dryer` 둘 다)에서 옷걸이가 떨어질 때 목에 걸린 깃털도 같이 바닥으로 가서, **바닥 세모 옷걸이 목에 (또는 바로 옆에) 그대로 있다.** 덕트 갈고리 자리는 옷걸이도 깃털도 없이 빈다.
   - 8초 뒤 사진: R1 사진의 "깃털 달린 덕트 옷걸이"가 사라지고 같은 깃털 달린 옷걸이가 바닥에 있다 → 같은 물건, 덕트에서 떨어졌다.
   - 집은 뒤(`hanger_pick`)·납작(R3) 뒤 깃털을 어떻게 할지는 Luna가 칸 수로 고른다: ⓐ 깃털은 바닥 그 자리에 장식으로 남는다(든 칸·배지에 합성 안 함) ⓑ 든 칸에도 합성. 단서 일은 R2 결과 사진에서 끝나므로 ⓐ로 충분하다고 본다. ⓐ면 나중에 깃털만 바닥에 남아 "주울 것"으로 보일 위험이 있어, 바닥 깃털은 작고 옅게(Luna).
2. **R2 줄**은 결과만 더한다(13-4 `hanger_shake`). 원인 낱말 **걸쳐짐 · 흔들림**은 줄에 안 넣는다.
3. 흔들림 자국(예: #1268 덕트 먼지가 바닥에 조금 남음)은 **덤**이다. Luna가 0칸으로 된다고 하면 넣고, 아니면 뺀다. 1이 안 되면 3만으로는 같은 물건이 안 이어져서 주인공은 1이다.

### 13-4. 구현 모양 (Theo·Luna가 고름, 엔진 0을 목표)
| 할 일 | 안 | 확인 |
|---|---|---|
| K7-1 멈춘 모습 | `magpie` 그림 모습 줄 `{ magpie.awake: true, key.stolen: false, magpie.coin: false }`(또는 열쇠 문 줄이 먼저 맞으면 `awake`만)의 `frame`을 `gya_basket` 칸으로 | Theo: 모습 줄 순서, `peek` 첫 칸 smug 80이 그대로 자연스러운지 |
| K7-2 깃털 | 장식 물건 `feather`(`ids: []`, 결정 0d74c83f) 멈춘 모습 셋: 없음(`magpie.awake: false`) / 덕트 목(`awake`, `hanger.down: false`) / 바닥(`hanger.down: true`). 또는 옷걸이 걸린 칸·바닥 세모 칸에 합성 | Luna: 시트 칸 수, `pop-in` 검사(깃털이 anim 없이 나타나면 걸림) |
| K7-2 R1 움직임 | `magpie.gya` 다음 `fall_hook`과 같은 줄에 깃털 2~3자리 코드 이동(`object: "feather"`). 나는 쪽 4×4 → 걸린 5×10 | Theo: 같은 대상 anim 잇기(5b68be9e) 안에서 R1 길이가 안 늘어나는지(H5) |
| K8-1 R2 움직임 | 옷걸이 떨어짐(330ms 코드 이동)과 같은 길로 깃털도 이동, 끝 자리는 바닥 세모 목 | Theo: 떨어짐 뒤 대사까지 틱 수 변화 |

**확정 (PM, 2026-12-05, PR #1310 Theo·Luna 리뷰)**: 위 표의 장식 물건 `feather` 안은 **안 쓴다**(차례로만 도는 대기열이라 같이 안 떨어짐, 먼저 뜸을 `pop-in`이 못 잡음, 새 시트 칸 8~9). 아래가 위 표와 13-2·13-3의 "또는"보다 우선한다.

| 할 일 | 확정 | 손그림 / 새 시트 칸 | 누가 |
|---|---|---|---|
| K7-1 멈춘 모습 | `magpie.awake` 줄 `draw`만 `gya_basket` 칸으로(순서·조건 그대로). `fly_shelf` 마지막 칸도 `gya_basket`. `peek` 첫 칸 smug 80ms 그대로. 멈춘 ギャッ 줄에 `keep: [[246, 134, 4, 7]]`(부리·입속, 결정 2a6853af. 폭 5는 칸 상자 밖이라 4로, 보충 기록 `2026-12-05-laundromat-v3-k7-k8-feather-composite.md`) | 0 / 0 | Luna 그림 PR |
| K7-2 깃털 | 옷걸이 그림 함수(`hookedHanger`·`triHangerFloor`·`flatHangerFloor`)에 `HEAD_FEATHER` 5×10 합성. 자리는 목 꼬임(229, 64~66) 바로 밑, 깃대 끝 (230,63), 깃은 세모 안쪽으로. 바닥 세모·납작도 같은 상대 자리. 있는 칸 10개를 다시 칠함 | 0 / 0 | Luna |
| K7-2 R1 움직임 | `fall_hook` 첫 칸부터 깃털이 옷걸이에 붙어 있음. 따로 나는 4×4 없음. 틱 변화 0 | 0 / 0 | Luna |
| K8-1 R2 움직임 | `hanger.drop` 칸이 같은 함수라 저절로 따라감. 덕트 자리는 빔. 틱 변화 0 | 0 / 0 | Luna |
| K8 건조기 길(K1) | `HANGER_DROP`에 `hold: true` → 떨어진 옷걸이 위 동료가 비킴(결정 fda406f4, 엔진 0) | 0 / 0 | Luna 그림 PR에 한 줄 |
| 집은 뒤(13-3 1) | **ⓑ**: 깃털은 옷걸이와 같이 감. `carry`·배지 칸·R4 `gap.lean*`·`gap.hook_drag`에는 안 그림. 납작(R3) 바닥 칸에는 그림 | — | Luna |
| 흔들림 자국(13-3 3) | **뺌**(0칸 아님, 바닥 먼지 점이 "주울 것"으로 보임) | — | — |
| 검사 | `laundromat-timing.test.ts`: R1 끝 틱 깃털 덕트 목, R2 끝 틱 바닥, K1 사례 끝 틱에 세 사람 누구도 바닥 세모를 폭 반 넘게 안 덮음 | — | Theo |

- 새 손그림 상한(15칸)은 안 건드린다. 깃털은 있는 손그림이고, 모습 바꾸기·합성은 시트 칸만 는다(결정 7eddc391과 같은 셈). 칸 수는 Luna가 정한다.
- 정답지(이야기 글 2절·2-1절) R1·R2 **그림 줄**은 그림 PR에서 Luna가 위 정지 화면 기준으로 고치고, 묶음 4 첫 플레이 전에 다시 고정한다(결정 87d2c405). 원인 낱말은 안 바뀐다.

### 13-5. 플레이어가 처음 할 것 3개 (뻔함 점검)
| 고리 | 그럴듯한 첫 시도 | 반응 | 이번 고침이 바꾸는 것 |
|---|---|---|---|
| R1 | ノビー × 자는 까치(T2) | 안 닿음 | 없음 |
| R1 | ズッシー × 까치(T3) / 건조기(R1 전 쿵) | 문 채 떨림, 안 놓음 | 없음(문 채 버팀이 "힘이 아니라 놀라게"로 튼다) |
| R1 | プピ × 까치 (정답) | ギャッ → 옷걸이 떨어져 걸림 + 깃털 → 선반 | **8초 뒤에도 놀란 얼굴·벌린 부리·옷걸이 깃털이 남음** |
| R2 | ノビー × 덕트 옷걸이(T2, K3 줄) | 안 닿음 | 없음 |
| R2 | ズッシー × 건조기 / 옷걸이 (정답) | 덕트 흔들림 → 떨어짐 | **깃털 달린 옷걸이가 바닥으로, 덕트 자리는 빔** |

- 뻔함 위험: 놀란 얼굴이 계속 보여서 R6("부리를 벌리면 놓는다")을 미리 말할 수 있다. 다만 R6은 "무엇으로 벌리게 하나(100엔)"가 남아 있고, 3-2 Mia는 이미 R6을 "교환"으로 ○ 후보였다. "R6 예상함" 2회 이상이면 K7-1을 "R2 전까지만 ギャッ"으로 줄인다. **확정 때 더함(Luna)**: Mia가 까치를 "화남·지키는 중"으로 적은 것도 같은 신호로 합쳐 센다.
- 비켜 걷기 위험(Theo): `hold`로 ノビー가 옷걸이가 떨어지기 전에 자리를 뜬다. Mia가 "미리 피했다"류를 적으면 PM이 다시 본다.
- 어색함 위험: T5 첫 줄 `ひゃっ…\nもう、びっくりしてくれません`과 놀란 얼굴이 같이 보인다("이미 놀라 굳은 새라 더는 반응 안 함"으로 읽힌다고 본다). Mia가 어색하다고 적으면 T5 첫 줄을 고친다(원인 낱말 없이).

### 13-6. K5(#1308)는 이번에 안 넣는다
PM이 "K5가 R2 '왜'에도 직접 도움이 되면 넣자고 해 달라"고 했다. Kai 판단은 **안 넣음**이다.
- K5는 덕트 밑 쿵도 R2로 받는 **도달** 고침이다. 3-2의 R2 ×는 도달(R1 → R2 3클릭)이 아니라 같은 물건이 안 이어진 것이라 K5가 그걸 안 고친다. 건조기 길로 간 사람에게는 변화가 0이다.
- 한 빌드에 도달 고침까지 넣으면 묶음 4 R2가 통해도 K8 덕인지 못 가른다.
- #1308은 닫는다. 13-1 반응 0 분석은 PR 기록으로 남는다.

### 13-7. 같은 빌드에 넣는 어색한 줄 (작가 L0, 원인 낱말 없음)
PM 판정 4절 목록 그대로다. 규칙·플래그·그림 칸 변화 0.

| 키 | 화자 | 지금 | 고침 | 글자 | 근거 |
|---|---|---|---|---|---|
| `laundromat.magpie_squeak_again` | プピ | `さっきは口を開けて\n落としましたよね…` | `音じゃ、\nもうダメみたいです…` | 4 / 10 | 3-2 ①: "그 장면을 못 봤다". 게다가 R1 원인 낱말(부리를 벌림)이 든 줄이라 뺀다. 둘째 판은 "소리는 이제 안 통한다 → 다른 수"로만 튼다. 화자 プピ 그대로(결정 0170c4d1) |
| `laundromat.hanger_shake` (K1 같이 씀) | ズッシー | `…踏んだら、\nハンガーだ。` | `…踏んだら、\nハンガーが落ちた。` | 6 / 8 | 3-2 ②: 건조기에서 옷걸이가 나온 것처럼 읽힘. 결과(떨어짐)만 더하고 걸쳐짐·흔들림은 안 넣는다. 8자는 옛 `上からハンガー。`와 같은 폭이라 휴대폰 가로에서 깬 까치에 닿을 수 있다(#1269 8%). Luna가 `cover.ts aha-3-shake`로 재고, 걸리면 옛 줄로 둔다 |
| `laundromat.gap_poke` | ノビー | `あかん、入らへん！\nリモコン踏んだん誰や` | `あかん、サオが入らへん！\nシャッター閉めたん誰や` | 12 / 11 | 3-1·3-2 ③: 무엇이 안 들어가는지, 왜 갑자기 리모컨인지 모름. 주어(サオ)를 넣고, 탓은 눈앞 일(닫힌 셔터)로 한다 |
| `laundromat.gap_blame` | ズッシー | `…踏んだけど、\n置いたのは、ノビー。` | `…リモコン、踏んだ。\n置いたのは、ノビー。` | 10 / 10 | 위 줄에 맞춘 받아치기. "셔터를 닫은 건 내가 밟은 리모컨"이 이 줄에서 이어진다(3-2 "리모컨이 무엇인지 끝까지 모름"). 자기 동작으로 시작(결정 ebed71b0). 결정 45437cc6의 `gap_blame` 줄을 바꾼다 |
| `laundromat.soap_squeak` | プピ | `うわわわ！\n今、鳴きましたよね？` | `うわわわ！\n自販機がブーンって…` | 5 / 10 | 3-2 ④: 자판기가 우는 일은 없다. 기계 소리로 |
| `laundromat.name.magpie_coin` | 라벨 | `ごきげんカササギ` | `ごきげんなカササギ` | 9 | 3-2 ⑤ 번역투. 대상 이름 10자 안. `まで`/`に`는 공용 동사 틀이라 이 화면에서 안 바꾼다 |
| `laundromat.gap_squeak` | プピ | `…お外、\nしーんとしてます` | `…外には、\nだれもいないみたいです` | 5 / 11 | 3-1: 뜻이 안 통함. "밖에 도와줄 사람 없음 → 안에서 푼다" |
| `laundromat.shutter_stomp` | ズッシー | `…痛い。\n顔から行った。` | `…持ち上がらない。\n顔から転んで、痛い。` | 9 / 10 | 3-1: 왜 넘어졌는지·왜 게이지가 줄었는지 모름. 들어 올리려다 안 돼 넘어짐 → 아픔(게이지)을 한 줄에 |

#### 13-7-1. 소리 내 읽기 점검표 (ja-text 3-2절 항목 번호)
| 키 | 걸림 | 메모 |
|---|---|---|
| `magpie_squeak_again` | — | 1 `音じゃ、`에서 쉬고 한 호흡. 2 `〜じゃダメみたい`는 입말. 3 `音` 상용. 4 プピ 정중체 `です`. `プピッじゃ`는 이름 `プピ`로 읽힐 수 있어(3절 `ui.faint` 메모) 안 썼다. 5 `npm test` |
| `hanger_shake` | — | 1 쿵 → 떨어진 물건 순서. 2 —. 3 `踏`·`落` 상용. 4 ズッシー 짧게 끊음, 자기 동작부터. 5 `npm test` |
| `gap_poke` | 12자 | 1 `あかん、`에서 한 번 끊음. 2 —. 3 `入`·`閉`·`誰` 상용. 4 `あかん`·`へん`·`〜たん誰や` 오사카벤. 5 12자 목표 안 |
| `gap_blame` | — | 1 두 문장 두 줄. 2 —. 3 —. 4 ズッシー `…` 머리, 짧은 문장. 5 `npm test` |
| `soap_squeak` | — | 1 비명 → 말끝 흐림. 2 `ブーンって…`는 입말 의성어. 3 `自販機` 상용. 4 プピ 비명 `うわわわ`. 말끝 `…`로 흐려 정중체 어미 없음(T 줄 `しーんとしてます`와 같은 자리, 겁먹어 말을 다 못 함) |
| `name.magpie_coin` | — | 라벨 폭 테스트 |
| `gap_squeak` | — | 1 `…外には、`에서 쉼. 2 —. 3 `外` 상용. 4 プピ `です` |
| `shutter_stomp` | — | 1 두 문장. 2 `持ち上がらない`는 셔터 손잡이를 잡는 `shutter_grab` 그림과 맞음. 3 상용. 4 ズッシー 자기 몸 일(`転んで、痛い`) |

## 14. 새 R1: 거꾸로 문 옷걸이 (진마씨 Ⓒ, #1323, 설계 안 2026-12-05)
**상태: 설계 머지(#1326) → 그림 넣음(Luna 그림 PR, #1323).** 리뷰 Luna(그림 비용·칸 수) + Theo(엔진·틱). 머지되면 이 절이 4-1 `magpie_wake` 줄·4-6·13-2 K7과 이야기 글 2절 R1 줄보다 우선한다. 출발점은 PM 기록 `docs/decisions/2026-12-05-laundromat-v3-bundle4-ceo-c.md`(PR #1324)의 조건 (가)(나)(다)다.

### 14-1. 무엇이 문제였나 (정답 내용 있음)
- 묶음 4 두 회차(#1243 4-1·4-2) 다 R1 ×. Mia는 놀람은 잡았지만 옷걸이가 **부리에서 빠졌다**를 못 보고, 까치가 "천장 근처 **걸이**(옷걸이 위)에서" 선반으로 옮겼다고 적었다.
- 원인은 자세다. 문 옷걸이와 걸린 옷걸이가 **같은 자세**(갈고리 위, 세모 아래로 똑바로 매달림)이고, 세모 몸통이 두 사진 다 덕트 밑 벽에 있다. 다른 건 높이 12px뿐이다(결정 5be7be0e "12px 위로 옮겨 찍음"). 그래서 행동 전 사진이 이미 "덕트에 걸린 옷걸이 + 그 위에 앉은 새"로 읽힌다. 5be7be0e의 다시 볼 조건("까치가 옷걸이에 매달린 걸로 읽히면")이 그대로 일어났다.
- 사슬 논리는 멀쩡하다. 4-2 R6(부리 하나·교환)은 ○ 후보라 "부리를 벌리면 놓는다" 규칙 자체는 전달됐다.

### 14-2. 새 동작 (한 줄)
**둥지를 짓다 잠든 까치가 다음 재료인 옷걸이의 아랫변 가운데를 물고 있어서, 옷걸이가 거꾸로(갈고리가 아래로) 매달려 있다. プピッ → ギャッ에 부리가 벌어지고, 옷걸이가 떨어지며 반 바퀴 돌아 갈고리로 덕트에 걸린다(H5 그대로). 깬 까치는 선반 바구니에서 ギャッ 얼굴로 멈춘다(K7 그대로).**

- **왜 거꾸로인가**: "옷걸이는 갈고리로 걸린다"는 누구나 안다. 갈고리가 **아래**를 향한 옷걸이는 어디에도 걸린 게 아니라 **누가 들고 있는 것**이다. 행동 전 "거꾸로 + 부리에 닿음", 행동 뒤 "바로 + 덕트에 걸림"이라 자세가 180° 다르다(조건 나). 위아래가 뒤집힌 건 8초 뒤 사진 두 장만 봐도 보인다(조건 가).
- **물리**: 막대 가운데를 물면 나머지는 그 밑으로 늘어진다. 그래서 거꾸로 매달린 모양은 중력과 맞는다(Luna가 9° 기움을 뺀 이유 "중력을 거슬러 보임"에 안 걸림). 떨어지며 반 바퀴 돌아 딱 걸리는 건 만화 물리다. 원인 낱말은 "왜 떨어졌나"(놀람·부리)라서 "어떻게 걸렸나"는 관문 밖이다.
- **이야기**: 둥지가 이미 옷걸이 갈고리로 엮여 있다(결정 469011b2). "다음 재료를 문 채 졸았다"가 둥지 그림과 이어지고, 새가 나뭇가지를 가운데를 물어 나르는 모양과도 같다.
- **움직이는 것**: 세모 몸통이 덕트 **위**(부리 밑)에서 덕트 **아래**로 간다. 몸통 가운데가 약 y 45 → 약 y 75, 약 30px. 지금 12px의 2.5배다. 뒤는 둘 다 벽 cotton이라 **색은 안 바뀐다**(천장 dusk 띠는 y 12 위 `CEIL_Y`, 덕트 위 y 36~52도 벽. 그림 PR에서 고침, Luna #1326 리뷰). 신호는 180° 뒤집힘과 덕트 위 → 아래 이동이다.

### 14-3. 행동 전·후 정지 칸 조건 (`frames.ts --no-bubble`, 1배)
| 칸 | 꼭 보일 것 | 재는 법 (Luna 미리보기 검사 줄 후보) |
|---|---|---|
| 행동 전 (`magpie.awake: false`) | ① 옷걸이 아랫변이 부리 끝에 닿음(0px) ② 갈고리 머리가 세모 **아래**, 끝이 아래를 향함 ③ 갈고리 머리가 덕트 윗면(y 52) **위에 없음** ④ 세모 몸통 픽셀의 반 이상이 덕트 윗면 위 ⑤ 깃털 없음(지금처럼) ⑥ 까치 등 왼쪽(x < 215, y ≤ 40)에 옷걸이 픽셀 0(밑변 왼쪽 끝이 꼬리 위로 삐져나와 "철사가 새를 꿰뚫었다"로 안 보이게) ⑦ 갈고리 머리 외곽선 ↔ 덕트 아랫면(y 63) 사이 빈 줄 4 이상(덕트에 걸린 걸로 안 읽히게) | `laundromat-v3-doze-hanger-preview.mjs` 검사 줄 ①~⑦. 그림 PR 실측: ① 0px ②③ 머리 외곽선 y 68~73 ④ 96px 중 89px(93%) ⑤ 0 ⑥ 0(지운 칸 26px, 코드) ⑦ 4줄. 까치·둥지는 안 올림 |
| 행동 뒤 (R1 끝, 지금 `aha-2-wake` f66) | H5 걸린 옷걸이 + 꼭짓점 밑 깃털(K7, 결정 3ffe0448) + 바구니 위 ギャッ 멈춤(K7-1). **지금과 같다** | 지금 2-1-2 R1 줄 그대로 |
| 두 칸 맞대기 | 옷걸이 위아래가 뒤집힘 · 몸통이 덕트 위 → 아래 · 부리에서 떨어짐 | 사진 두 장 나란히(PM 판정 때 Luna) |

- 대사로 메우지 않는다(조건 가). 아래 14-6 대사는 원인 낱말이 없다.

### 14-4. 연출 (규칙 `magpie_wake` show 순서 그대로, `fall_hook` 칸만 바뀜)
| # | 칸 | ms | 지금 | 새로 |
|---|---|---|---|---|
| ① | 멈춘 모습: 자는 까치 + 거꾸로 문 옷걸이 (+ z 반복) | 반복 | 똑바로 문 옷걸이(H5 12px 위) | **거꾸로**, 아랫변 가운데를 부리에 |
| — | `squeeze_chicken` + `squeak_text` → `magpie.gya`(hold, 16ms) | 그대로 | | 그대로 |
| ② | `fall_hook` 1칸: 부리에서 빠진 거꾸로 옷걸이(5px 아래, 축 229,76) + 깃털 | 40 | 칸 34(반쯤 떨어짐) | 칸 34 자리를 다시 굽기 |
| ③ | `fall_hook` 2칸: 옆으로 누운 옷걸이(+90°, 축 229,62, 몸이 오른쪽·갈고리가 왼쪽) + 깃털 | 60 | — | **새 시트 칸** |
| ④ | H6 → H6' → H6 → H5(걸려 잦아드는 흔들림, 코드 `FALL_HOOK` 순서. 마지막이 똑바름 H5라 `hanger` 멈춘 모습 반복 첫 칸과 같아 안 튐) | 60·140·120·80 | 120·140·120·80 | 첫 칸만 60으로 |
| — | `magpie.fly_shelf` → 바구니 ギャッ 멈춤 → `say` プピ | 그대로 | | 그대로 |

- `fall_hook` 합은 500ms 그대로라 **R1 틱 변화 0**(H5 셈 그대로). 실측은 Theo replay.
- 깃털은 ②부터 옷걸이에 붙어 있고 늘 아래로 처진다(3ffe0448 "자리만 몸과 같이 돌리고 깃털은 늘 아래로"). ③ 옆 칸의 깃대 끝은 `turn(0, apex + 1, 90°)` = 꼭짓점 바로 오른쪽(248,62)이다.
- ③ 방향은 **+90°(몸이 오른쪽)**. −90°는 둥지 상자(196,41 29×12)와 둥지 ギャッ 까치를 덮는다. +90°는 둥지 픽셀 0, ギャッ 까치 픽셀 0, 덕트 걸이 줄(x 236) 앞 0이다(그림 PR 미리보기 검사). 상자 기준으로는 ギャッ 까치 상자와 2줄 닿지만 그리는 순서상 까치가 위다(Theo #1326 리뷰).
- 글자 fx는 안 더한다(반 바퀴에 `クルッ` 같은 새 낱말 없음, 결정 a7c048fc 새 낱말 셋 그대로).
- T3 `magpie_stomp`·`dryer_stomp_doze`의 `rattle magpie`는 멈춘 모습 ①을 흔드니 저절로 따라간다. `magpie_stomp_again` `…寝たまま、くわえてる。`는 새 그림과 더 잘 맞아 그대로 둔다.

### 14-5. 안 바뀌는 것 (범위 1)
- 규칙·플래그·`solution`·핫스팟 상자·라벨: 변화 0. ADR-1031 셈(3절)·C2·C4 그대로. R1 규칙이 같아서 사슬 검사도 같다.
- **R2·T5·K1 `hanger_shake_dryer`·`dryer_stomp_doze`는 안 움직인다.** R1 끝 자세(H5)와 자리가 그대로라 R2 이후 그림·규칙·K8 깃털이 그대로 이어진다. 움직이는 건 R1 **전** 자세와 떨어지는 두 칸뿐이다.
- 원인 낱말 **놀람 · 부리를 벌림**과 읽기(결정 85a437cc) 그대로.

### 14-6. 대사 1줄 (작가 L0)
| 키 | 화자 | 지금 | 고침 | 글자 | 근거 |
|---|---|---|---|---|---|
| `laundromat.magpie_wake` | プピ | `ひゃっ！\nあんな高い所に…` | `ひゃっ！\nご、ごめんなさい！` | 4 / 9 | 4-1 기록 ①: "장면과 안 맞음"(옷걸이는 내려왔는데 "저렇게 높은 데"). 새 그림에서는 더 안 맞는다. 겁쟁이 막내가 새를 놀래 놓고 반사적으로 사과한다(말투표 プピ "ひゃっ + 사과"). 원인 낱말 없음, 깸·놀람을 설명하지 않음 |

- 소리 내 읽기 점검표(ja-text 3-2절): 1 비명 → 사과, 한 호흡 / 2 더듬는 `ご、` + `ごめんなさい`는 입말 / 3 한자 없음 / 4 プピ `ひゃっ` + 사과 그대로 / 5 줄 머리 `ご` 금칙 아님, 9자 목표 안, `npm test` 통과(JSON PR #1323).
- **JSON PR에서 10자 → 9자로 줄였다(`ー` 뺌).** 휴대폰 M3에서 10자 말풍선이 바구니 위 깬 까치(단서) 상자를 6% 덮었다. `cover.ts --only aha-2-wake` 로컬 빌드(CJK 글꼴 있음) 잰 값:

| 줄 | D1 | D4 | M3 | M1 |
|---|---|---|---|---|
| 옛 `あんな高い所に…`(8자) | ⚠️ dryer_3 11% | ⚠️ dryer_3 12% | ⚠️ dryer_3 17% | ✅ |
| `ご、ごめんなさーい！`(10자) | ⚠️ dryer_3 18% | ⚠️ dryer_3 19% | ❌ dryer_3 25%, **magpie 6%** | ⚠️ shutter 10% |
| **`ご、ごめんなさい！`(9자, 넣음)** | ⚠️ dryer_3 15% | ⚠️ dryer_3 16% | ⚠️ dryer_3 21%, magpie 0% | ⚠️ shutter 5% |

  - 10자 M3 ❌는 단서 `magpie`(바구니로 내려앉은 까치 상자 오른쪽 귀퉁이)를 덮어서다. 9자에서 `magpie` 0%라 단서 가림이 옛 줄과 같은 0으로 돌아간다. `dryer_3`·`shutter`는 `cover.ts`가 이 순간 ⚠️(장난감 무게)로 세는 물건이고, 옛 줄보다 4~5%p 늘었다.
  - 판정 사진은 `--no-bubble` 칸이라(57978517) 말풍선 폭은 R1 "왜" 판정에 안 들어간다.
- 대사 줄을 "깨워 버렸다"(`起こしちゃった`)로 쓰지 않은 이유: 읽기 85a437cc에서 "깨서"만이면 △라, 대사가 플레이어를 △ 쪽으로 민다.

### 14-7. 정답지 R1 새 줄 (고정 전 안, 묶음 5 첫 플레이 전에 PM이 고정, 87d2c405)
이야기 글 2절 표 R1 줄을 이 PR에서 바꿨다. 그림 줄 칸은 Luna가 그림 PR에서 채운다.

| 칸 | 새 줄 |
|---|---|
| 보이는 것 (행동 전) | 둥지 위 자는 까치가 세모 옷걸이의 아랫변 가운데를 물고 있어, 옷걸이가 부리 밑에 **거꾸로**(갈고리가 아래로) 매달려 있다. 갈고리가 아무것에도 안 걸려 있다. 둥지는 옷걸이로 엮여 있다 |
| 결과 | ギャッ → 부리가 벌어지고 옷걸이가 부리에서 빠져 떨어지며 반 바퀴 돌아, 갈고리로 덕트에 걸려 대롱거림. 깬 까치는 선반 바구니 위에서 ギャッ 얼굴로 멈춤 |
| 납득 한 줄 | 자던 까치가 プピッ에 놀라 소리를 지르느라 부리를 벌려서, 부리로 물고(들고) 있던 옷걸이를 놓쳤다 |
| 원인 낱말 | **놀람 · 부리를 벌림** (그대로) |

- 읽기는 85a437cc 그대로 쓴다고 본다. PM께 덧붙일 예 둘을 제안한다(판정은 PM, Kai는 설계자라 판정 안 함): "거꾸로 물고 있던 옷걸이를 놀라서 놓쳤다" = ○ 후보 / "옷걸이가 뒤집혀서 걸렸다"만 = 결과만 ×.

### 14-8. 두 정답 길에서 같은 모양인가 (PM 우려)
- **같다.** R1은 선제 길·거래 길 모두 첫 고리이고(`magpie_bribe`도 `gap_hook`의 옷걸이도 `magpie.awake`가 있어야 닿음), 같은 규칙·같은 칸·같은 대사다. 판정 사진은 R1 직후 칸이라 그 뒤 길이 갈려도 안 바뀐다.
- 다른 점 하나: 선제 길은 R1 뒤 곧 100엔을 물려서 바구니 ギャッ 멈춤이 짧게 보인다. 판정 칸(R1 직후)에는 영향 없다. R2 건조기 길(K1)도 R1 끝 칸이 같아 영향 없다.

### 14-9. 플레이어가 처음 할 것 3개 (뻔함 점검, 조건 다)
| 그럴듯한 첫 시도 | 반응 | 새 R1이 바꾸는 것 |
|---|---|---|
| ノビー × 자는 까치 (T2) | 안 닿음 `届かへん…` | 없음 |
| ズッシー × 까치 (T3) / 건조기 (R1 전 쿵) | 덕트 흔들림, 거꾸로 옷걸이가 같이 떨리고 안 놓음 | "꽉 물고 있다"가 더 잘 보임 → "힘이 아니라 놀라게"로 트는 T3 일이 세짐 |
| プピ × 까치 (정답) | ギャッ → 옷걸이가 반 바퀴 돌아 덕트에 걸림 | 걸리는 순간 자세가 뒤집혀 "빠졌다"가 보임 |

- 새 그림이 정답(プピ)을 더 가리키지는 않는다. 바뀌는 건 "까치가 옷걸이를 **들고 있다**"가 처음부터 보이는 것(문제가 또렷해짐)이지 "놀래면 된다"(답)가 아니다. 화면 1을 한 사람에게 R1 첫 시도가 정답일 수 있는 위험은 원래 있던 것(이야기 글 4절)이고 그대로 센다.

### 14-10. 그림 비용 (Luna 실측, 그림 PR #1323)
| 칸 | 손그림 | 새 시트 칸 | 어떻게 |
|---|---|---|---|
| ① 거꾸로 문 칸(자는 까치 합성, z 반복 4칸 다시 굽기) | **0** | 0 | `turnedHanger`: H5 몸과 갈고리 머리를 축째 180° `turn()`. 축 229,71, 밑변 심 y 37 = 부리 끝 바로 밑. 까치 등 왼쪽 26px만 코드로 지움(14-3 ⑥). 부리가 철사를 무는 픽셀은 따로 안 그림(14-11) |
| ② 빠진 거꾸로 칸 | 0 | 0 | ①을 5px 내려(축 229,76) 칸 34 자리에 다시 굽기 + 깃털 |
| ③ 옆으로 누운 칸 + 깃털 | **0** | **+1** | 같은 함수 +90°. 직각이라 계단 0, 빛 손질 0(세모 변은 원래 lint이고 white는 덕트 앞만) |
| ギャッ(둥지)·`fly_shelf`·H5/H6·K8 떨어짐 | 0 | 0 | 그대로 |
| **합** | **0** | **+1** | 엔진 0. `r1-cells` 장부 94 → **95**(빨래방은 이미 48칸 경고 상태, 늘어난 건 1칸. 옛 줄 "ADR-0422 48칸 안"은 틀림, Theo #1326 리뷰 2). v3 손그림 15칸 셈 그대로 |

- **Luna draft #1322(갈고리 머리 뺌)는 안 쓴다.** 거꾸로 자세에서는 아래를 향한 갈고리 머리가 단서 몸통이라 빼면 안 된다. 설계 머지 때 닫는다(#1323 범위 5). `hookedHanger`의 `head` 옵션도 안 들어간다.
- 크기 감: 그림 PR 하나(손그림 0~2 + 시트 1 + 미리보기 검사 줄) + JSON·글 PR 하나(`fall_hook` 칸·ms, `magpie_wake` 글 1줄). K7·K8(#1310 → #1312·#1311)보다 작다고 본다. 날짜는 PM.

### 14-11. 리스크
- **운 좋은 착지가 화면에 둘**: R1 반 바퀴 걸림과 R4 벽에 똑바로 섬(결정 234ec76a). R1에는 소리 글자·우기는 대사를 안 붙여 담백하게 둔다. Mia가 R1을 "우연히 걸렸다"로 적는 건 원인(왜 떨어졌나)과 따로라 기록만 한다.
- **"까치가 일부러 덕트에 걸었다"로 읽힘**: 놀람 없이 그렇게 적으면 다른 원인 ×다. 바구니 ギャッ 멈춤(K7-1)이 막는다고 본다.
- **꼭짓점·갈고리가 덕트 띠 앞을 지남**: 부리 끝 y 36과 덕트 윗면 y 52 사이가 16px뿐이라 거꾸로 세모 아래쪽은 덕트 앞에 걸친다(Luna 12/5 우려와 같은 자리). 다만 갈고리가 **아래**를 향해서 "덕트에 걸려 있다"와 반대 모양이다. 14-3 ④가 안 되면 까치·둥지를 올리는 건 Luna.
- **둥지 일부로 읽힘**: 둥지 갈고리(x 198)와 갈고리끼리는 30px 떨어져 있지만, 거꾸로 세모의 왼쪽 변은 둥지 오른쪽 끝(x 214~224, y 41~52) 앞을 지난다(42px, 그림 PR 실측). 병뚜껑·둥지 갈고리 쪽(x < 212)은 0px이고 1배 시안에서 둥지 철사와 안 섞인다. 묶음 5에서 "둥지에 꽂힌 옷걸이"로 적히면 이 줄부터 본다.
- **덕트 걸이 줄 앞을 지남**: 세모 오른쪽 반이 걸이 줄(x 236, 천장 ~ 덕트 윗면) 앞을 지난다(7px). 갈고리가 아래를 향해 "걸이 줄에 걸렸다"와는 반대 모양이라 두었다. 묶음 5에서 "줄에 걸려 있던"이 나오면 배경 걸이 줄을 세모 뒤에서 끊는 안(0칸)을 낸다.
- **"물고 있다"보다 "안 걸려 있다"로 읽힘**: 1배에서는 밑변 왼쪽 반이 까치 가슴 뒤로 들어가서 부리가 철사를 문 모양이 따로 안 보인다. 갈고리가 덕트 밑 벽에 떠 있어 "그럼 새가 들고 있구나"로 거꾸로 짚게 된다(14-2와 같은 논리). 묶음 5에서 Mia가 "새 뒤에 옷걸이"는 적는데 "물고 있었다"를 못 적으면 아랫부리 위로 철사를 지나게 하는 손그림 1칸을 낸다.
- **③에서 갈고리가 올라가 보임**(Theo #1326 우려): ① 갈고리 y 68~73 → ③ 덕트 앞 → ④ 덕트 위 y 48~51. 몸통 가운데는 내려가니(약 y 47 → 52 → 62 → 73) 떨어지는 건 맞고, ③은 60ms라 1배에서는 안 보인다고 본다. Mia가 "튀어 올라 걸렸다"를 적으면 ③을 다시 본다.
- **③에서 몸이 옆으로 휙 감**(Theo #1327 우려 1, Luna 실측 12/5): `fall_hook` 칸별 그림 무게중심 x는 228.7 → **252.6** → 232.8 → 225.5 → 232.8 → 229.0이다(Theo가 칸 상자 가운데로 잰 229.5 → 246 → 229.5와 같은 흔들림). 그런데 갈고리 머리 x는 ③ 227~232 → ④~⑥ 228~234로 **1~2px만** 움직인다. 그래서 오가는 건 갈고리를 축으로 한 몸의 그네(큰 흔들림 하나 + H6/H6′ 잦아듦)이지 칸이 튀는 게 아니다. 남는 건 위 줄의 갈고리 오름: ③ y 57~63(덕트 앞) → ④ y 47~52(덕트 위), 60ms 동안 10px. 고칠 거리는 이 오름 하나로 보고, 다시 볼 조건은 위 줄 그대로다.
- **다시 볼 조건**: 묶음 5에서도 R1 ×면 더 손대지 않고 "알고 있는 것"으로 넘길지 진마씨께 여쭌다(PM 기록 다시 볼 조건 그대로). "거꾸로"를 Mia가 아예 안 적으면(행동 전 사진 묘사에 옷걸이 방향이 없음) 먼저 그림 문제로 본다.

## 15. 새 R1 ②: 옷걸이를 깔고 자는 까치 + 클릭이 새는 곳 둘 (진마씨 Ⓒ 12/5 15:16, #1323, 설계 안)
**상태: 설계 안 (리뷰 Luna 그림 비용·칸 수 + Theo 엔진·틱). 1차 리뷰 반영: show 순서는 그대로 두고 ギャッ 칸만 8px 위로 옮기는 Luna 안 ⓒ, 도둑질 줄은 한 줄.** 머지되면 이 절이 14절(거꾸로 문 옷걸이)의 14-2·14-4·14-6·14-7과 4-1 `magpie_wake` 줄보다 우선한다. 14-3 행동 뒤 칸, 14-5 "안 바뀌는 것", 14-10 ①~④ 칸은 아래에 적은 곳만 빼고 그대로다.
출발점: 묶음 5-1 PM 판정([#1243](https://github.com/zaffrex/goblin-crew/issues/1243#issuecomment-7433089871)) → 진마씨 선택지 Ⓒ "그 곳을 Mia가 읽은 모양에 맞춰 다시 그림(까치가 옷걸이 위에서 자다가 놀라 날아오르며 떨어뜨림) + Ⓑ의 고침 → Mia 한 묶음"(`#goblin-ceo` 빨래방 스레드 12/5).

### 15-1. 무엇이 문제였나 (정답 내용 있음)
- R1을 동작으로 두 번 고쳤는데(13-2 K7, 14절) Mia 읽기는 세 묶음 내내 같았다: **"닭 소리에 까치가 놀라 비켰고, 그래서 옷걸이가 움직였다."** 5-1에서는 누르기 전부터 `ハンガーの上の鳥`로 불렀다.
- Luna 사진 대조(5-1): 까치가 세모 아랫변을 따라 누워 날개로 왼쪽을 덮어서, 부리로 문 게 아니라 **세모 위에 엎드린 새**로 보인다. 약 30px 까치가 누워서 무언가를 무는 모습은 1배 정지 화면으로 보여 주기 어렵다.
- 그래서 그림을 원인에 맞추지 않고, **원인을 그림이 이미 말하는 쪽으로 옮긴다**. 플레이어가 본 것(새가 옷걸이 위에 있다 → 새가 비켰다 → 옷걸이가 움직였다)이 그대로 정답 이유가 되게 한다.

### 15-2. 새 동작 (한 줄)
**까치가 옷걸이를 덕트 위로 끌어다 놓고 그 위에 엎드려 잠들었다. 갈고리 쪽은 덕트 앞으로 늘어져 있고, 까치 몸무게가 옷걸이를 덕트 위에 눌러 붙들고 있다. プピッ → 까치가 ギャッ 하며 펄쩍 떠올라 공중에서 굳고 → 그 순간 무게가 빠진 옷걸이가 늘어진 갈고리 쪽으로 미끄러져 떨어지며 갈고리로 덕트에 걸리고(H5) → 까치는 선반 바구니로 날아간다.**

- **원인**: 옷걸이가 떨어진 건 "누르던 까치가 비켜서", 까치가 비킨 건 "놀라서"다. 원인 낱말은 **놀람 · 비킴(날아감)**이다(15-6).
- **물리**: 수건 한쪽을 고양이가 깔고 있다가 일어나면 늘어진 쪽으로 미끄러져 떨어지는 것과 같다. 늘어진 갈고리 쪽이 무겁고, 눌러 주던 것이 없어지면 그쪽으로 빠진다. 반 바퀴 돌아 걸리는 건 14절과 같은 만화 물리이고 관문 밖이다.
- **실패와 이어짐(T3)**: ズッシー 쿵으로 덕트가 흔들려도 까치가 깔고 있어서 옷걸이가 안 떨어진다. 그래서 "힘으로는 안 비킨다 → 놀래서 비키게"로 방향이 틀린다. 지금 `rattle magpie`(자는 까치 + 옷걸이가 같이 떨림)가 이 모양 그대로다.
- **이야기**: 둥지 재료를 끌어다 놓고 그 위에서 조는 새. 둥지가 이미 옷걸이 갈고리로 엮여 있다(469011b2).

### 15-3. 행동 전·후 정지 칸 조건 (`frames.ts --no-bubble`, 1배)
| 칸 | 꼭 보일 것 | 지금 그림(14절)으로 되나 |
|---|---|---|
| 행동 전 | ① 까치 몸이 옷걸이 **위에** 얹혀 있다(배·날개가 세모에 닿음) ② 옷걸이 몸통이 덕트 윗면 위 ③ 갈고리 쪽이 덕트 앞으로 **늘어져** 아무 데도 안 걸림 ④ 깃털 없음 | **된다고 본다.** ①은 Luna 5-1 "세모 위에 엎드린 새", ② 14-3 ④ 93%, ③ 14-3 ②③⑦. 14절에서는 "부리에 문 것"으로 안 읽힌 약점이 이번엔 맞는 그림이 된다 |
| 펄쩍 칸 | 까치 픽셀이 옷걸이 위로 떨어져 있고(빈 줄 ≥ 3, −8px에서 5), 그 아래 옷걸이가 **같은 틱부터** 움직인다 | 시트 칸 33(ギャッ) 자리만 y 26 → 18로 옮긴다(15-4). 새 칸 0 |
| 행동 뒤 | H5 걸린 옷걸이 + 꼭짓점 밑 깃털(K7) + 바구니 위 ギャッ 멈춤(K7-1) | 지금 그대로 |

- 깃털(K7)은 "까치가 깔고 자던 자리에서 빠진 깃털"로 이야기가 더 맞는다. 자리·그림 변화 0.
- 대사로 메우지 않는다(af6f5a30 조건 가). 15-7 대사에 원인 낱말이 없다.

### 15-4. 연출 (규칙 `magpie_wake`, show 순서 **그대로**, ギャッ 칸 자리만 바꿈)
| # | show (14-4 그대로) | 바뀌는 것 |
|---|---|---|
| 1 | `squeeze_chicken` + `squeak_text` | — |
| 2 | `magpie.gya`(hold, 16ms) | ギャッ 칸(시트 칸 33)의 `at` y **26 → 18**. 까치가 둥지 위로 8px 펄쩍 떠올라 공중에서 굳는다. 이 칸은 `fly_shelf` 칸 0으로도 쓰여 같이 따라온다 |
| 3 | `magpie.fall_hook`(옷걸이 500ms, 칸 ②~④) | 없음. 굳은 까치 밑에서 옷걸이가 바로 다음 틱부터 미끄러져 반 바퀴 돌아 걸린다. 까치는 ギャッ 얼굴로 밑을 보고 있어서 "깔고 있던 게 떨어지는 걸 본다" |
| 4 | `magpie.fly_shelf` | 없음. 칸 0(펄쩍 자리 ギャッ 200ms) → 선반 바구니 |
| 5 | `say` プピ | — |

- **R1 틱 변화 0**(ms 하나도 안 바뀜, Luna). 무게가 빠지는 틱 = 옷걸이가 움직이는 틱이라 빈 틱이 0이다. 14-4 엔진 셈과 `laundromat-timing.test.ts`의 "fall_hook 내내 까치 = ギャッ 칸"도 그대로다(JSON PR에서 R1 검사 다시 쓰기 필요 없음).
- 펄쩍 실측(Luna, 배포 시트 `6eb14f1`): −8px에서 까치 픽셀 y 18~35, 옷걸이 ② 칸 맨 위 y 41 → 빈 줄 5, 겹친 픽셀 0. 머리 끝 y 18은 천장 띠(`CEIL_Y` 12) 아래. 날기 칸 36(214,20)까지 21px 안(R3).
- 깃털(K7)은 지금처럼 `fall_hook` 첫 칸에 생겨서 "펄쩍 뛸 때 빠진 깃털"과 같은 틱에 맞는다. 깃털 그림 변화 0.
- 이미 있는 것: ギャッ 1틱(16ms) 동안 옷걸이가 안 그려진다(`laundromat-timing.test.ts` 343줄, `deferShown`). 지금과 같다. 펄쩍 칸에서 눈에 띄면 그림 PR에서 Luna가 사진으로 보고 알린다.
- 날기 경로(오른쪽 x ≥ 256으로 돌아 아래로)는 그대로다. 옷걸이가 이미 덕트에 걸려 있으니 가로지르지 않는다는 이유(이야기 글 7-2 Luna)도 그대로다.
- `fall_hook` ② 칸 이름 "부리에서 빠진 거꾸로 칸"은 이제 "미끄러지기 시작한 칸"이다. 그림은 그대로다.

**검토했지만 택하지 않은 안 (Theo 실측, main `6eb14f1` 장면 코어로 R5 → R1 탭)**
| 안 | R1 탭 → 대기열 빔 | 날기 동안 옷걸이 | 까치가 떠난 뒤 옷걸이가 움직이기까지 |
|---|---|---|---|
| 순서만 바꿈 `gya → fly_shelf → fall_hook` | 309틱 (변화 0) | **안 그려짐 53틱(0.88초)** | 41틱(0.68초) |
| ⓐ' `leave_hanger(hold) → fly_shelf → fall_hook` (`gya` 뺌, 옷걸이만 ① 칸 시트 +1) | 309틱 (변화 0) | 그려짐 | **41틱(0.68초)** |
| ⓑ `fly_shelf` 칸 신호로 겹침 | — | — | 물건 anim에 `cue`가 없어서 엔진 일(L1 형식 개정) |
| **ⓒ 펄쩍(택함)** | 309틱 (변화 0) | — (옷걸이가 먼저 떨어짐) | **0틱** |

- 순서를 바꾸는 안들은 까치가 옷걸이를 떠난 뒤 0.68초 동안 옷걸이가 가만히 있다. 15-10 첫 리스크("우연히 떨어졌다")를 순서가 스스로 만든다. ⓒ는 떠나는 순간에 움직인다.
- ⓒ가 다음 묶음에서 "공중에 굳은 새가 이상하다"로 걸리면 ⓐ'(시트 +1, 0.68초)가 다음 후보다.

### 15-5. 그림 비용 (Luna 리뷰로 정함)
| 칸 | 손그림 | 새 시트 칸 | 어떻게 |
|---|---|---|---|
| 행동 전 자는 까치 + 옷걸이 | 0 | 0 | 14절 그대로(엎드린 모습이 이번 원인과 맞음). 날개가 세모 왼쪽을 덮는 건 고치지 않는다(오히려 "깔고 있다"를 돕는다) |
| ギャッ 펄쩍 (칸 33, `gya`·`fly_shelf` 칸 0) | 0 | 0 | 같은 칸 `at` y 26 → 18 |
| 옷걸이만 있는 ① 칸 | — | — | 필요 없음. 옷걸이는 지금처럼 `fall_hook` 첫 틱부터 따로 물건이다 |
| `duct` 핫스팟 기본 칸 | 0 | **+1** | 15-8 ①. 배경 세로 덕트(x 359~377, y 52 ~ 건조기 윗면)를 같은 픽셀 그대로 옮겨 찍은 정지 칸을 `default`로 둔다. 화면 변화 0 |
| `fly_shelf`·`fall_hook` ②~④·K7·K8 | 0 | 0 | 그대로 |
| **합** | **0** | **+1** | `r1-cells` 장부 laundromat `cells 95 / base 33` → **95 / 34** (JSON·그림 PR) |

- Luna 안 "까치를 덕트 끝에 앉혀 부리에서 세모가 매달리게(새 칸 1~2)"는 안 쓴다. "문 상태"를 보여 주려는 안인데, 이번 설계는 "문 상태"가 필요 없다.

### 15-6. 정답지 R1 새 줄 (고정 전 안, Mia 다음 묶음 첫 플레이 전에 PM이 고정, 87d2c405)
이야기 글 2절 R1 줄을 이 PR에서 바꿨다. 그림 줄 칸은 Luna가 채운다.

| 칸 | 새 줄 |
|---|---|
| 보이는 것 (행동 전) | 둥지 옆 덕트 위에서 까치가 세모 옷걸이 위에 엎드려 자고 있다. 옷걸이 갈고리 쪽은 덕트 앞으로 늘어져 아무 데도 안 걸려 있다 |
| 결과 | ギャッ → 까치가 펄쩍 떠오르자 깔려 있던 옷걸이가 늘어진 쪽으로 미끄러져 떨어지며 갈고리로 덕트에 걸려 대롱거림 → 까치는 선반 바구니로 날아가 ギャッ 얼굴로 멈춤 |
| 납득 한 줄 | 자던 까치가 プピッ에 놀라 날아가서, 까치가 깔고(눌러) 있던 옷걸이가 떨어졌다 |
| 원인 낱말 | **놀람 · 비킴(날아감)** |

- 읽기 결정 85a437cc·bbefaf3c("놀람 · 부리를 벌림", "날아가려고" = ×, "새가 선반으로 옮겼다" = 결과만 ×)는 이 줄로 **바뀐다**. 판정 기준은 PM이 정하고 Kai는 설계자라 판정하지 않는다. 제안만 적는다:
  - ○ 후보: 놀람(또는 소리·깸) 뜻 + 까치가 옷걸이에서 비킴·날아감·떠남 뜻이 옷걸이가 떨어진/움직인 이유로 이어짐. 예: "닭 소리에 놀라 새가 날아가서 옷걸이가 떨어졌다", "새가 깔고 있었는데 놀라서 비켜서"
  - △ 후보: 둘 중 하나만. 예: "새가 비켜서 떨어졌다"(놀람 없음), "놀라서 떨어뜨렸다"(비킴 없음, 옛 "부리" 읽기 포함)
  - × 후보: 모름, 결과만("새가 선반으로 옮겼다"만, "옷걸이가 흔들렸다"만), 다른 원인("시간이 지나서")
  - Mia 5-1 1번 줄 "새가 일어나 선반으로 날아갔고 옷걸이가 흔들렸다 — 닭 소리에 놀라서"는 이 안으로는 ○ 후보다. 결과 낱말이 "떨어졌다"가 아니라 "흔들렸다"인 것을 어떻게 볼지는 PM.
- **잃는 것**: R1이 R6("부리를 벌리면 물던 걸 놓는다")의 복선이던 줄(b936a462)이 빠진다. R6은 4-2·5-1에서 Mia가 "반짝이는 걸 좋아해서(교환)"로 두 번 스스로 읽었으니(○ 후보) 복선 없이 버틴다고 본다. 이야기 글 2절 R6 "보이는 것"의 "R1에서 '부리를 벌리면 떨어뜨린다'를 봤다"는 이 PR에서 뺐다.

### 15-7. 대사 (작가 L0)
| 키 | 화자 | 지금 | 고침 | 글자 | 왜 |
|---|---|---|---|---|---|
| `laundromat.magpie_stomp` (T3) | ズッシー | `…踏んでも、\n離さないな。` | `…踏んでも、\nどかないな。` | 6 / 6 | "안 놓는다"는 문 것을 말한다. 새 원인은 "안 비킨다". 힘으로는 안 비킨다 → 다른 수로 비키게, 로 방향을 튼다. 자기 동작에서 시작(ebed71b0) |
| `laundromat.magpie_stomp_again` | ズッシー | `…もう一度踏んだ。\n…寝たまま、くわえてる。` | `…もう一度踏んだ。\n…寝たまま、乗っかってる。` | 9 / 11 | 같은 이유. 글자 수 같음 |
| `laundromat.magpie_wake` (R1) | プピ | `ひゃっ！\nご、ごめんなさい！` | 그대로 | 4 / 9 | 놀래서 쫓아낸 것에 대한 반사적 사과라 새 동작에도 맞음. 원인 낱말 없음 |
| `laundromat.gap_hook_steal` (새, R4') | ノビー | — | `あっ、カギ！` | 6 | 15-8 ②. 한 줄로 줄임(Theo 실측) |

- 안 바꾸는 줄: `reach_again` `落としてもらわな`(여전히 맞음), `magpie_squeak_again` `音じゃ、もうダメみたいです…`, `name.magpie` `寝てるカササギ`.
- 소리 내 읽기 점검표(ja-text 3-2절):
  - `どかないな。` 1 한 호흡 / 2 입말 `どかない` / 3 한자 0 / 4 ズッシー 담담한 `…` 독백, 자기 동작부터 / 5 줄 머리 금칙 없음, 6자
  - `乗っかってる。` 1 한 호흡 / 2 `乗っかる`는 입말(`乗っている`보다 무게가 실림) / 3 `乗` 초등 3학년 한자 / 4 ズッシー 그대로 / 5 11자, 지금 줄과 같은 길이
  - `あっ、カギ！` 1 외침 한 호흡 / 2 입말 / 3 한자 0 / 4 ノビー 리액션 먼저, 츳코미 없이 짧게 / 5 6자, 줄 머리 금칙 없음. `npm test`는 JSON PR에서

### 15-8. Ⓑ 몫: 클릭이 새는 곳 (5-1 PM 판정 4절)
| 샌 곳 | 5-1 클릭 | 고침 | 그림 |
|---|---|---|---|
| ① 말 없는 클릭: ズッシー × **세로 덕트** | #5 (그 뒤 #6 세탁기 3, #7 자기 자신 → #8 건조기 성공) | 세로 덕트를 핫스팟 `duct`로 두고 ズッシー stomp를 **R2로 받는다**. K3 `ダクトの根元はどこや？`가 가리키는 곳이 거기인데 지금은 `あるく`만 된다. 맞는 생각을 막지 않는다(회고 #3 "정답 동작을 하나만 받아 줬다") | 0 (배경 그대로) |
| ② 채 가는 순간 말이 없음 (R4') | #19~#24 중 무언 5 | `gap_hook` show의 `gap.lean_fall` + `clatter_text` 뒤, 까치 `fly_basket` 앞에 `say` ノビー `laundromat.gap_hook_steal` = `あっ、カギ！`(Theo #1336: `snatch` 바로 뒤면 줄 동안 열쇠가 둘 보임). `gap_hook_keep`(선제 길)에는 안 넣는다 | 0 |
| ③ 내려놓기 3클릭, 든 채 다른 얼굴 | #11~#15 | **이 절 밖.** #1196(Theo) 판정 줄 그대로 | — |
| ④ ズッシー × 자기 자신 | #7 | **이 절 밖.** 엔진 폴백 거리라 Theo가 #1196과 같이 볼지 정함 | — |
| ⑤ 세탁기 3 | #6 | 안 고친다. 세탁기 줄은 배경이고 핫스팟을 안 둔다(v3 1절, 1c2a84b9와 같은 생각). ①이 들어가면 #5에서 끝난다 | — |

**① 규칙 (`dryer_3` 줄과 같은 모양, `magpie_*` 다음·`hanger_*` 앞)**
| 규칙 키 | 누가 × 대상 | 조건 | `do` | `chain` | show | 대사 키 |
|---|---|---|---|---|---|---|
| `duct_stomp_doze` | m stomp `duct` | `magpie.awake: false` | — | — | `common.stomp` + `stomp_text` → `dryer_3.duct_shake` → `rattle magpie` | `laundromat.magpie_stomp` / `_again` (T3와 같은 줄) |
| `duct_shake` | m stomp `duct` | `magpie.awake: true`, `hanger.down: false` | `set` `hanger.down` | change | `hanger_shake_dryer`와 같음(`duct_shake` → `hanger.drop`) | `laundromat.hanger_shake` |
| `duct_stomp` | m stomp `duct` | — | — | — | `common.stomp` + `stomp_text` → `dryer_3.duct_shake` | `laundromat.duct_stomp` = `…踏んだ。\n…もう、何も落ちない。` (5 / 11) |

- 핫스팟 `duct`: 세로 덕트(그림 x 360~373, y 52 ~ 건조기 윗면). 그림 폭(14px)대로 잡으면 ADR-0007 최소 24×24(`box-small`)에 걸리니 **상자 폭은 24px 이상**이다(Theo 예 `[355, 52, 24, 112]`, 다른 상자와 겹침 0). `dryer_3` 상자(344,164 48×72)와 안 겹치게 아래 끝을 자른다. 최종 숫자는 JSON·그림 PR에서 잰다. 이름 `laundromat.name.duct` = `乾燥機のダクト`(7자). `hintAbility` 없음(힌트 ② 안 띄움). ノビー·プピ는 규칙 없이 4-5 폴백.
- **R2를 받는 길이 셋**(옷걸이·건조기·세로 덕트)이 된다. `solution`은 그대로(옷걸이)라 ADR-1031 사슬 셈(4df7b10c, 리플레이 셈) 변화 0. Theo가 로컬에서 핫스팟 + 세 규칙 + 글 두 줄을 넣고 `screens-check`·힌트 ② BFS·`placed-visible`·`rule-mirrors`·`click-actions`를 돌려 통과를 확인했다(플래그·`solution` 그대로라 상태 수 변화 0). "물건 수"(C7, `pick` 대상)도 그대로다. `duct`는 `dryer_3`처럼 장난감 칸으로 센다고 보는데, 셈 검사가 다르게 보면 Theo가 JSON PR에서 적는다.
- 시트(90a1246f): 핫스팟이 붙은 물건은 `draw: null`·`default.frame: null`을 못 쓴다(`parseSceneArt`가 던짐, 빌드 `hiddenDecor`는 `ids: []`일 때만, 1184dab2). 지금 `duct`는 장식 물건이라 **세로 덕트 멈춘 모습 칸 +1이 꼭 든다**(15-5). `dryer_3.duct_shake`(object `duct`)는 그대로 돈다.
- `duct_shake_doze`가 아니라 T3 줄을 다시 쓰는 이유: 세로 덕트 쿵도 "까치가 깔고 있어 안 떨어진다"를 보여 주는 같은 실패다. 줄을 새로 쓰면 원인 낱말 없는 실패 줄만 는다.

**② 줄과 H5**
- 줄은 **`あっ、カギ！` 한 줄**이다(첫 안의 둘째 줄 `持ってかれた！`는 뺐다). 이 줄은 "방금 뭔가 일어났다"를 알려 Mia가 10초를 기다리지 않게 하는 데까지다. 둘째 줄은 "까치가 가져갔다"를 말로 보충해서, Mia가 그림(`snatch` 70ms×3칸) 대신 대사로 읽으면 R4' 그림 확인이 흐려진다(Theo 리스크). 원인 낱말("반짝여서")은 처음부터 안 쓴다(57978517: 대사로 △ → ○ 불가).
- Theo 실측(R4 탭 → 대기열 빔): 지금 504틱 / `あっ、カギ！` 612틱(**+108틱, 1.80초**) / 첫 안 두 줄 668틱(+164틱).
- 판정 거리(**PM**): 이 줄을 R4'의 "결과를 알리는 가장 짧은 줄"(ff3c61eb 담백한 판)로 보면 H5 셈 밖이다. R4'는 따로 센 고리이고(902de2e3) 지금 R4' 결과 줄은 0개다. R4 덧붙임(이미 78틱, a7c048fc)에 합치면 186틱이라 90틱을 넘고 #1299(≈ −16틱)로도 안 들어간다. 그때는 줄을 빼고 Ⓑ ②는 고치지 않는다(대안 없음).

### 15-9. 플레이어가 처음 할 것 3개 (뻔함 점검)
| 그럴듯한 첫 시도 | 반응 | 방향이 어떻게 트나 |
|---|---|---|
| ノビー × 자는 까치 (T2) | 안 닿음 `届かへん…` | 높다 → 내려오게 해야 |
| ズッシー × 까치·건조기·세로 덕트 | 덕트가 흔들리고 까치 + 옷걸이가 같이 떨림, `…踏んでも、どかないな。` | 옷걸이는 까치 밑에 있고, 힘으로는 안 비킨다 → 놀래서 비키게 |
| プピ × 까치 (정답) | ギャッ → 까치가 펄쩍 떠오르고 → 그 밑에서 옷걸이가 미끄러져 덕트에 걸림 → 까치는 바구니로 | 보이는 순서가 곧 이유 |

- 뻔해지는가: R1은 세 묶음 다 1~2클릭이었다. 새 R1은 그림이 거의 같고 원인 설명만 바뀌어서 난이도는 안 움직인다고 본다. 거꾸로, "알고 나면 당연한" 쪽은 세진다(본 그대로가 이유).

### 15-10. 리스크
- **"우연히 떨어졌다"로 읽힘**: 까치가 비키는 것과 옷걸이가 움직이는 것 사이가 비면 둘을 안 잇고 "그냥 떨어졌다"로 적을 수 있다(결과만 ×). ⓒ 펄쩍은 같은 틱이라 빈 틱 0이다(15-4). 순서를 바꾸는 안은 0.68초가 비어서 안 골랐다.
- **공중에서 500ms 굳은 새가 이상해 보임**(Theo 추측): 놀라서 붕 뜬 채 멈추는 한 박자로 본다. 그림 PR의 `frames.ts --no-bubble` 칸에서 Luna가 보고, 이상하면 ⓐ'(15-4 표)로 간다.
- **"까치가 차서 떨어뜨렸다"**: 날아오르며 박찼다는 읽기. 펄쩍 칸은 다리가 옷걸이에서 5줄 떨어져 있어 "비켰다"로 읽힐 거라고 본다(Luna). 그래도 놀람 + 까치 움직임이라 ○ 후보로 제안한 줄(15-6)은 그대로 둔다. PM이 다르게 보면 그 줄만 고친다.
- **R6 복선이 빠짐**(15-6). 다음 묶음에서 R6이 ×로 떨어지면 이 줄 때문인지 먼저 본다.
- **세로 덕트로 R2가 너무 쉬워짐**: K3 줄이 이미 "뿌리"를 가리키고 건조기도 받으니, 길이 하나 늘어도 "덕트를 흔든다"라는 생각은 같다. R2 "예상했다" 2회 이상이면 K3 둘째 줄부터 뺀다(f7941a5a 순서 그대로).
- **다시 볼 조건**: 다음 묶음에서도 R1이 ×·△면 설계로 더 손대지 않는다. "알고 있는 것"에 적을지 진마씨께 여쭌다(af6f5a30 예외 그대로).

## 16. 묶음 6 뒤 고칠 안 (PM 선택 12/5 22시대, #1243 묶음 6 판정 5절)
**상태: PM이 고른 고칠 안 1번은 ① QA 재생 대기(Theo, 게임 0줄) · ② R3 "틈보다 높음" 그림(16-7, Kai 설계 → Luna 그림 비용) · ③ 글(16-8 확정 표) · ④ R4 갈고리 머리(Luna 판단)다. K12는 대기 그대로. 판정은 PM 몫이고 Kai는 설계만 한다.** 출발점: Mia 6-2 다시([#1243](https://github.com/zaffrex/goblin-crew/issues/1243), 빌드 `48c1600`) 40클릭 상한, 열쇠를 든 채 끝(`key_pick`까지, `shutter_open` 1클릭 남음). 5-1도 40클릭에서 1클릭 모자랐다.

### 16-1. 40클릭이 어디로 갔나 (정답 내용 있음)
얼굴 고르기 13 + 시작 1 + 정답 길 행동 11(R1·R2·집기·내려놓기·R3·집기·R4·R5·집기·R6·집기) + 헛클릭 15.

| 샌 곳 | Mia # | 클릭 (고르기 포함) | 원인 | 후보 |
|---|---|---|---|---|
| ① 도둑질 뒤 거래 길 찾기 | #26~#37 (#31 R5 빼고) | **10** | #26 ノビー × 열쇠 문 까치가 **무반응**(대사·걷기 0). **원인은 QA 재생**(Theo 판독, #1340): r15가 #25(R4 + 도둑질)를 4배속으로 넣고 게임 시간 8.0초만 기다렸는데 연출은 10.2초(612틱)라, #26 클릭이 `あっ、カギ！` 말풍선 닫기(`skipSay`)로 먹혔다. 1배속이었으면 T7 `magpie_snub`(`こらっ！` → 둘째 `タダやと無理か…`)이 떴다. 이번 판에서는 그게 안 떠서 "공짜로는 안 준다 → 바꿀 것"으로 방향이 안 틀고, プピ·ズッシー로 힘·소리를 다 해 본 뒤 #31 자판기는 "우연히" 눌렀다 | K9 = QA 재생 대기 (게임 0줄) |
| ② 100엔 누가 줍나 | #32·#34~#36 | 4 (①에 포함) | ズッシー `coin_stomp`·プピ `coin_squeak`이 "못 줍는다"만 말해서, 줍는 건 ノビー뿐인 걸 #38에서 알았다 | K10 (글) |
| ③ 든 옷걸이 밟기 | #17~#19 | 3 | 세모를 든 채 ズッシー로 밟으려 함 → `char.mukjik.held_stomp` `…持ったままじゃ、踏めないな。`로 이유는 알았지만 "내려놓으면 된다"는 몰랐다(#20은 자신 없이 눌러서 됨) | K11 (글), K12 (대기) |
| ④ 시작 헛걸음 | #4·#5, #6·#7 | 4 | 바닥 오른쪽(리모컨 찾기), 벽 스위치(핫스팟 없음, status p2 "소품 헛걸음") | 안 고침 |

- **#26 무반응 사진**(r15 `a`·`b`, ズッシー가 선반 밑에 서 있음)을 처음엔 "동료가 설 자리를 막아서"로 추측했는데 **틀렸다.** Theo가 r15를 그대로 재생(v1, 기다림 8.0초 → 말풍선 닫기만)하고 기다림만 18.0초로 늘려(v2) 보니, ズッシー가 같은 자리에 있어도 `makeRoom`(결정 609befad·fda406f4)으로 비켜 서고 T7이 떴다. r21 `c`가 된 것도 #38 뒤 9.5초를 기다려서다.
- 1배속 사람도 "까치가 열쇠를 채 감 → 바로 까치를 누름"을 말풍선이 떠 있는 동안 하면 같은 일(탭이 닫기로만 쓰임, #700 설계 그대로)이 생길 수 있다. 증거는 재생 1건뿐이라 고칠 일로 올리지 않고 기록만 한다(Theo·Luna 같은 의견).
- 한 묶음에 클릭 상한이 두 번(5-1, 6-2 다시) 다 "1클릭 모자람"이었다. ①만 고쳐도 6-2 다시 길은 상한 안에 든다고 본다(추측: T7 두 줄이 뜨면 #28~#36 중 4~6클릭이 준다).

### 16-2. 후보 (Kai 추천 순)
| 안 | 무엇 | 바뀌는 곳 | 그림 | 노리는 샌 곳 |
|---|---|---|---|---|
| **K9** | QA 재생 절차: 빨리 감은 마지막 클릭 뒤 `speed 1`로 돌리기 전에 게임 시간 15초 이상(`wait 5000`×3) 또는 대기열 빔 확인. 이 화면 가장 긴 연출이 R4 10.2초 | QA 재생(Theo), 게임 0줄 | 0 | ① |
| **K10** | `laundromat.coin_stomp`: `…踏んだら、\n100円が跳ねただけだ。` → `…踏んだら、跳ねた。\n拾うのは、ノビーだ。` | 글 1줄 | 0 | ② |
| **K11** | `char.mukjik.held_stomp`(세 화면 공용): `…持ったままじゃ、\n踏めないな。` → `…床に置いたら、\n踏める。` | 글 1줄 | 0 | ③ |
| K12 (대기) | ズッシー stomp × 든 세모 옷걸이 → ノビー가 놓친 옷걸이를 그 자리에서 납작하게(R3 두 번째 길). Mia #18 예상 `踏んでつぶす`를 받는다 | 엔진(든 물건 대상 stomp) + 규칙 1 | 재사용(`common.put` → `common.stomp` → `hanger.flatten`) 추정 | ③ |

- **K10**: 정답 길(100엔을 까치에게)은 말하지 않고, 이 게임의 공통 규칙("집는 건 ノビー", ADR-1031 쭉이만 집기)만 말한다. `gap_blame` `置いたのは、ノビー。`와 같은 박자라 "ズッシー는 늘 ノビー 이름을 댄다" 웃음이 이어진다. `coin_squeak` `100円は、鳴きませんね`는 Mia가 웃었다고 적어서 그대로 둔다. `key_stomp`도 같은 글이지만 6-2에서 안 걸렸고 열쇠는 ノビー가 이미 줍는 판이라 안 바꾼다.
- **K11**: 무엇을 하면 되는지(내려놓기)만 말하고 어떻게(배지 누르기)는 #1196 배지 깜빡임 몫이다. 세 화면 공용 줄이라 다른 화면에서도 맞는지 봤다: 이 줄은 든 물건을 ズッシー로 밟을 때만 나오고, 바닥에 둔 물건은 어느 화면이든 밟힌다(바닥 물건 stomp 반응 有無는 화면마다지만 "밟을 수는 있다"는 맞음).
- **K12를 대기로 두는 이유**: 엔진 일이 들고(든 물건을 동료 동사 대상으로), K11 한 줄로 "내려놓기"가 읽히면 필요 없다. K11 뒤에도 ③이 2클릭 넘게 새면 꺼낸다.
- **R3·R4 관문**(6-1 판정 우려): 이 표는 클릭 상한(못 깸)만 본다. R3 "틈보다 높음"을 그림으로 보이는 안은 PM이 ②로 골라서 16-7에 썼다. 대사로 △ → ○는 안 한다(57978517).

### 16-3. Mia 6-2 다시 "어색한 대사" 1~3 (작가 L0, 원인 낱말 없음)
| 키 | 화자 | 지금 | 고침 | 글자 | 왜 |
|---|---|---|---|---|---|
| `laundromat.gap_hook_steal` | ノビー | `あっ、カギ！` | `あっ、カギ返さんかい！` | 11 | Mia: `釣れた！狙い通りやで` 바로 뒤라 "새가 채 갔다"가 이 말로 안 전해짐. `返さんかい`(돌려놔)로 "빼앗겼다"를 말에 싣는다. 까치 이름·반짝이(원인 낱말)는 안 넣는다. f817dacd 조건(한 줄·fx 없음·원인 낱말 없음·`gap_hook_keep`엔 없음) 그대로, 글자만 +5 |
| `laundromat.magpie_stomp_awake` | ズッシー | `…踏んだら、\nにらまれた。` | `…足踏みしたら、\nにらまれた。` | 8 / 6 | Mia: 무엇을 밟았는지(새? 바닥?) 몰라서 안 읽힘. `足踏み`(제자리에서 발 구름)는 바닥이라는 게 낱말 안에 있다. 자기 동작에서 시작(ebed71b0). 처음 안 `…棚の下で踏んだら、`(10자)는 데스크톱에서 말풍선이 ノビー 머리·얼굴을 덮어서(Luna 실측, 9자부터 덮음) 8자 이하로 바꿨다 |
| `laundromat.magpie_squeak` | プピ | `ひゃっ…\nもう、びっくりしてくれません` | `ひゃっ…\nもう、慣れっこですね` | 4 / 10 | Mia: `〜してくれません`이 부탁처럼 들림. "이제 이 소리에 익숙해졌다"를 입말로. K2 `magpie_squeak_coin` 첫 줄도 같은 키라 같이 바뀐다. 둘째 줄 `音じゃ、もうダメみたいです…`와 끝말이 안 겹친다 |

- **`gap_hook_steal` 길이**: 6자 → 11자라 R4 탭 → 대기열 빔이 612틱보다 조금 는다(줄 길이 셈은 Theo가 JSON PR에서 잰다). H5 셈 밖 판정(ff3c61eb·f817dacd)은 "결과를 알리는 가장 짧은 줄"이라는 뜻이라, Mia가 지금 줄로 결과를 못 받았다면 이 11자가 그 "가장 짧은 줄"이라고 본다. PM이 다르게 보면 `カギ返さんかい！`(8자, `あっ` 뺌)가 다음 안이다.

### 16-4. 소리 내 읽기 점검표 (ja-text 3-2절, 새 줄만)
- `…踏んだら、跳ねた。` / `拾うのは、ノビーだ。` 1 한 호흡씩 / 2 입말 / 3 한자 `踏`·`跳`·`拾`(앞 줄과 같은 수준) / 4 ズッシー 담담한 `…` 독백, 자기 동작부터, ノビー 탓 박자 / 5 10 / 10자, 줄 머리 금칙 없음
- `…床に置いたら、` / `踏める。` 1 한 호흡 / 2 입말 / 3 `床`·`置`·`踏` / 4 ズッシー 그대로, `床に置いた` = `gap_blame` 낱말 / 5 8 / 4자
- `あっ、カギ返さんかい！` 1 외침 한 호흡 / 2 오사카 `〜さんかい`(3-3절 표지 1개) / 3 `返` 초등 3학년 / 4 ノビー `あっ`(일이 틀어졌을 때, 3절) + 츳코미 / 5 11자, 한 줄(12자 목표 안)
- `…足踏みしたら、` / `にらまれた。` 1 한 호흡씩 / 2 입말(`足踏み`는 일상어) / 3 `足` 1학년·`踏` 중학(앞 줄들과 같은 수준) / 4 ズッシー 담담한 `…` 독백, 자기 동작부터 / 5 8 / 6자(`…` 포함), Luna 말풍선 한도 8자에 꼭 맞음. 묶음 7에서 ノビー 얼굴을 덮으면 다음 안 `…足踏みで、`(6자)
- `ひゃっ…` / `もう、慣れっこですね` 1 한 호흡 / 2 `慣れっこ` 입말 / 3 `慣` 중학 한자(걸리면 `なれっこ`) / 4 プピ `です` 공손, `ひゃっ` / 5 4 / 10자
- `npm test`(`tests/content/ja-text-rules.test.ts` 줄 길이·금칙)는 글을 JSON에 넣는 PR에서 돌린다. 이 PR은 문서만이다(묶음 판정 전 화면 머지 멈춤, a0cedad7).

### 16-5. 플레이어가 처음 할 것 3개 (뻔함 점검, 도둑질 직후)
| 그럴듯한 첫 시도 | 반응 (지금 빌드에서도 이렇게 나옴, Theo v2) | 방향 |
|---|---|---|
| ノビー × 열쇠 문 까치 | 까치가 홱 등 돌림 `こらっ！それ、店のカギや！` → 둘째 `タダやと無理か…` | 힘으로 뺏기 → 바꿀 것 |
| プピ × 까치 | `ひゃっ…もう、慣れっこですね` → `音じゃ、もうダメみたいです…` | 소리 → 아님 |
| ズッシー × 까치 | `…足踏みしたら、にらまれた。` | 힘 → 아님 |

- 뻔해지는가: T7 둘째 줄은 원래 설계에 있던 줄이고 "100엔"을 말하지 않는다. 100엔이 바꿀 것이라는 건 R4' 반짝임 + 둥지 병뚜껑 + `おつり忘れの自販機` 라벨로 플레이어가 잇는다. K10은 "누가 줍나"만 말한다.

### 16-6. 리스크
- K9: 판독으로 풀렸다(재생 대기, 게임 0줄). 남는 것은 1배속 사람이 도둑질 말풍선 위를 서둘러 누르는 경우인데, `gap_hook_steal`을 11자로 늘려서 그 구간이 0.67초 길어진다(Theo·Luna). 묶음 7에서 #26 같은 "누름 → 닫기만"이 사람 속도로 다시 나오면 8자 `カギ返さんかい！`로 줄인다.
- K11은 세 화면 공용 줄이다. 화면 1·2 Mia 기록에서 이 줄이 나온 적이 있으면 그 맥락과 맞는지 JSON PR에서 다시 본다. → 확인(#1343): `magpie_nest`·`park_fountain`에는 `pick` 규칙이 없어 이 줄은 지금 빨래방(실내라 `床`)에서만 나온다. 실외 화면에 들 물건이 생기면 `床`/`地面`을 다시 본다.
- ① 재생 대기 고침 없이 묶음 7을 돌리면 같은 오염이 또 생긴다. 그래서 ①이 묶음 7 시작 조건이다(PM).

### 16-7. ② R3 "틈보다 높음"을 그림으로: T4에서 세모가 틈 입구에 걸린다 (Luna 그림 비용 ✅ #1340, 시트 1칸)
**무엇이 문제인가.** R3 원인 낱말은 **납작 · (틈보다) 높음**이다(이야기 글 2절). 옷걸이 크기는 처음부터 "세모 높이가 틈 14px의 1.4배 이상"으로 잡았고(이야기 글 2-1절 잣대), 이야기 글 T4 줄도 "세모 윗변이 셔터에 걸려 쾅"이다. 그런데 만든 T4는 `common.stretch`의 장대 끝 carry 칸이라, 세모가 **셔터 가운데 높이(y 약 175~190)에 들린 채** 셔터만 덜컹한다(`try-t4-triangle` f15·f20, PM 12/3). 세모와 틈이 한 화면에 맞닿는 순간이 없어서 "높다"는 T4 대사 `この三角が邪魔や`에만 남았다. R3 다섯 번 ○ 0(4-1 △ · 4-2 △ · 5-1 × · 6-1 △ · 6-2 다시 ×)의 원인으로 본다.

**새 동작 (한 줄).** ノビー가 든 세모 옷걸이를 틈에 밀어 넣으면, 세모의 아래 변은 셔터 밑 틈 입구까지 가는데 **세모 몸이 셔터 아래 끝에 걸려 서 버린다.** 바로 그 자리가 R4에서 납작 옷걸이가 쑥 들어가는 자리다.

**규칙 `gap_hook_triangle` show** (조건·`putHint`·대사 키 그대로, 바뀌는 곳은 anim 한 줄 더함):
| # | 단계 | 지금 | 바꾼 뒤 |
|---|---|---|---|
| 1 | ノビー 장대 | `common.stretch` | 그대로 |
| 2 | 세모가 틈에 걸림 | (없음, 장대 끝 carry 칸이 셔터 가운데 높이) | **`gap.triangle_jam`** (`object: "gap"`, `hold: true`): J2 걸림 한 칸 (Luna #1340, J1 뺌). `common.stretch` 칸 신호 `cue: [1]`(150ms)에 뜬다 |
| 3 | 셔터 덜컹 | `fx rattle shutter` | 그대로. 장대 연출이 끝난 뒤(J2 뒤 0.65초 = 39틱)에 뜬다. 순서는 16-7-1 (가) |
| 4 | 대사 | `gap_hook_triangle` / `_again` | 그대로. J2가 붙든 채로 말한다 |

- R4 `gap_hook`과 같은 모양이다: `common.stretch` 뒤에 `gap` 물건 anim이 옷걸이를 틈 자리에 그리고, 그동안 장대 끝 든 물건은 안 그린다(결정 b3b552df). 든 물건은 손에 남는다(`take` 없음). 대기열이 비면 `hold`가 풀리고 세모는 다시 장대 끝 carry로 돌아온다. 엔진 0줄을 목표로 하고, `hold` 동안 carry를 숨기는지는 Theo가 JSON PR에서 확인한다.
- `gap` 물건 anim이라 칸은 길바닥 열쇠(O1 90,236)까지 그린 판이다(R4 `hook_drag` G1과 같은 방식).

**행동 칸 조건** (`frames.ts --no-bubble`, 1배, 사례 `try-t4-triangle`. 맞는지는 Luna가 본다)
1. J2 멈춤 칸에서 세모 아래 변이 틈 입구(셔터 아래 끝 줄, x 82~121, Luna #1340 실측. 84~123이면 오른쪽에 선 ノビー 몸이 2px 덮음)에 닿아 있다.
2. 세모 몸(꼭짓점·갈고리 포함)은 셔터 판 **앞**에 서서 셔터 아래 끝보다 **12px 이상 위**로 솟는다(세모 20 + 갈고리 6 = 26 vs 틈 6~14). 셔터 아래 끝 줄이 세모 몸을 가로질러 보인다. 이게 "높아서 안 들어간다"의 그림이다.
3. 속이 빈 세모라 철사 사이로 길바닥 열쇠 금색이 반 넘게 보인다. "저 열쇠를 낚으려다 걸렸다"까지 한 칸에 읽힌다.
4. J2의 세모 x 자리는 R4 `hook_drag` G1의 납작 옷걸이 자리(x 88~121, 결정 b9a9270b)와 겹친다. 같은 자리에서 "세모는 걸림 / 납작은 들어감"이 대비된다.
5. T4 말풍선(ノビー)이 대사 동안 J2 세모와 틈을 덮지 않는다. 붙든 anim 칸에는 지금 `keep` 상자가 안 걸려서(a0cedad7 고칠 안 A 대기) `cover.ts`로 D1·M3에서 잰다. 덮으면 말풍선 자리부터 Luna와 정한다.

**그림 비용 (추정, 셈은 Luna)**
| 칸 | 무엇 | 손그림 | 시트 칸 |
|---|---|---|---|
| ~~J1 밀어 넣음~~ | 뺌 (Luna #1340: 장대 끝 → 틈 앞 80px 넘어가는 틱에 4px·120ms 움직임은 안 보임) | 0 | 0 |
| J2 걸림 | 같은 세모를 틈 입구에(아래 변이 셔터 아래 끝 줄에 닿음, 조건 1~4) | 0 | 1 |
- 합 **새 손그림 0 · 시트 칸 1** (Luna 확정 #1340). J2 자리 왼쪽 위 82,219.
- ms: J2 한 칸 `hold`. 실패 반응이라 H5 셈 밖이다. T4 탭 → 대기열 빔 342 → 372틱(+30, +0.5초, Theo 실측 #1345, main `d109923`, 마우스·터치 같음). #1340에 적은 422 → 452는 임시 테스트가 글 파일을 못 읽어 대사를 키 이름 28자로 셈한 값이라 틀렸다(차이 +30은 그대로). J2 ms는 16~700ms 어느 값이어도 덜컹·대사 틱이 같다(덜컹은 `stretch` 끝 138틱을 기다림).

- **정한 것(Luna 그림 PR)**: 칸은 J2 한 칸(J1 뺌), 자리 82,219, `ms [60]`·`hold`. 연출 순서는 Theo (가) `stretch → triangle_jam → rattle → 대사`. (나) `pull_back`을 앞에 붙이면 세모는 틈에 남는데 장대만 접혀 "당겼다"로 읽히고, 대사 뒤 세모가 장대 끝으로 돌아가는 순간과 거꾸로 겹친다. 로컬 `--no-bubble` 사진에서 (가)는 "세모가 틈에 걸림(1600ms) → 셔터 덜컹(2300ms)"이 순서대로 보였다. Mia가 "셔터가 그냥 흔들렸다"류를 적으면 (나)를 다시 본다.

**정답지 R3 그림 줄** (PM이 묶음 7 첫 플레이 전에 다시 고정, 87d2c405): 이야기 글 2-1절 R3 그림 줄(2-1-1 R3 칸 포함) "세모를 틈 높이와 맞대는 그림은 없음"을 Luna가 그림 PR 뒤 J2 칸 사실로 바꾼다. 읽기(2절 R3, 납작 + 틈 뜻이면 ○ 후보)는 안 바꾼다(PM 4절 "읽기를 바꿔 줄을 합치지는 않아요").

**플레이어가 처음 할 것 3개 (뻔함 점검, 세모를 든 뒤)**
| 그럴듯한 첫 시도 | 반응 | 방향 |
|---|---|---|
| ノビー 든 세모 × 틈 (T4) | 세모가 틈 입구에서 셔터에 걸려 서고 덜컹, `あかん、つっかえた！\nこの三角が邪魔や` | 모양이 틀림 → 세모를 낮게 |
| ズッシー × 든 세모 | `…床に置いたら、\n踏める。`(K11) | 밟을 수 있다 → 내려놓기 |
| ノビー 든 세모 × 열쇠 문 까치/셔터 | 기존 반응(`item_held` 폴백 등) | 아님 |
- 뻔해지는가: J2는 "왜 안 되나"만 보이고 "밟아라"는 안 말한다. "높다 → 낮게 → 어떻게?"는 K11·진입 E3 `ぺしゃんこ`(리모컨이 밟혀 납작) 복선으로 플레이어가 잇는다. 정답 예고편이 아니라 방향 틀기다.

**리스크**
- T4를 안 해 보고 바로 밟는 사람은 R3 전에 J2를 못 본다. 그때 "높음"을 행동 전에 보여 주는 건 진입의 열쇠 미끄러짐(얇은 것은 틈으로 빠진다)뿐이다. Mia 6-2 다시가 이 순서였는지(T4 없이 든 채 밟기 → 내려놓기 → R3)는 PM 상태 검사 표로 본다. 이 길이 많으면 R3 ○는 J2만으로 안 온다. 그때 다음 안은 "R2로 떨어진 세모가 튀어 틈 앞에 걸려 선다"류(R2 그림을 바꾸는 큰 일)라 지금은 안 쓴다.
- J2가 장대 끝이 아니라 틈 자리에 그려져서, 장대 끝(셔터 가운데 높이)과 세모 사이가 떨어져 보일 수 있다. R4 `hook_drag`도 같은 방식이고 지금까지 이걸로 막힌 보고는 없다. 순서는 16-7-1에서 (가)로 정했다.

#### 16-7-1. 연출 순서: (가) `stretch`(칸 신호 → `triangle_jam`) → `rattle shutter` → 대사
Theo #1340 실측: 지금 엔진에서 `common.stretch` 칸 신호(`cue: [1]`)는 바로 뒤 대기열 하나만 띄운다. jam을 rattle 앞에 두면 신호가 jam을 띄우고, rattle은 장대 연출이 끝나는 138틱에 뜬다.

| 안 | 순서 | 걸림 → 덜컹 | 탭 → 대기열 빔 | 고름 |
|---|---|---|---|---|
| (가) | `stretch` → `triangle_jam` → `rattle` → 대사 | 0.65초 (장대를 뻗은 채) | 372틱 (+30) | **고름** |
| (나) | `stretch` → `pull_back` → `triangle_jam` → `rattle` → 대사 | 0.9초 (장대를 접은 뒤) | 426틱 (+84, (가)보다 +54) | 안 고름 |
| (다) | jam과 rattle을 같은 칸 신호에 | 0 | — | 안 고름 (엔진 일 + 새 결정, c1e980a8 바람만 됨) |

- (가)를 고른 이유: R3 원인 낱말은 **높음**이고, 이게 읽히려면 "밀어 넣는 중에 걸렸다"가 보여야 한다. (가)는 장대를 뻗은 칸(`stretch` 칸 1·2)에 J2가 뜬다. 그래서 "밀었다 → 걸렸다 → 덜컹"의 원인과 결과 순서가 그대로 보인다.
- (나)를 안 고른 이유: `pull_back`은 R4에서 "낚아서 당겨 온다"(성공)의 몸짓이다. 실패 T4가 같은 몸짓으로 시작하면 "당겼는데 안 따라왔다"로 읽혀서, 원인이 "높아서 못 들어감"에서 "걸려서 못 빼냄"으로 바뀐다. 게다가 덜컹이 장대를 다 접은 뒤에 와서 부딪힘과 멀어진다(Luna #1340 3절 "앞에 당기는 몸짓을 넣으면 순서가 거꾸로"와 같은 판단).
- 같은 자리 대비(조건 4)는 동작이 아니라 **J2와 G1 자리**로 만든다. 장대 몸짓까지 같게 할 필요는 없다.
- 리스크: 빈 장대가 셔터 가운데 높이에 뜬 채 J2가 틈 앞에 있는 0.65초(99~137틱). Luna는 R4 G1과 같은 넘어감이라 0칸으로 본다. 묶음 7에서 Mia가 "옷걸이가 순간이동"류를 적거나 R3이 또 △·×이고 그 줄이 덜컹 순서를 짚으면, 그때 (나)를 다시 본다. 셈은 Theo가 JSON PR의 `tests/art/laundromat-timing.test.ts` T4 줄로 고정한다.

### 16-8. ③ 글 확정 표 (Theo JSON PR용, PM 선택 ③)
| 키 | 화자 | 지금 | 바꿈 | 글자 | 출처 |
|---|---|---|---|---|---|
| `laundromat.coin_stomp` | ズッシー | `…踏んだら、\n100円が跳ねただけだ。` | `…踏んだら、跳ねた。\n拾うのは、ノビーだ。` | 10 / 10 | K10 |
| `char.mukjik.held_stomp` | ズッシー | `…持ったままじゃ、\n踏めないな。` | `…床に置いたら、\n踏める。` | 8 / 4 | K11 (세 화면 공용) |
| `laundromat.gap_hook_steal` | ノビー | `あっ、カギ！` | `あっ、カギ返さんかい！` | 11 | Mia 어색한 줄 1 |
| `laundromat.magpie_stomp_awake` | ズッシー | `…踏んだら、\nにらまれた。` | `…足踏みしたら、\nにらまれた。` | 8 / 6 | Mia 어색한 줄 2 (Luna 8자 한도) |
| `laundromat.magpie_squeak` | プピ | `ひゃっ…\nもう、びっくりしてくれません` | `ひゃっ…\nもう、慣れっこですね` | 4 / 10 | Mia 어색한 줄 3 (K2 첫 줄도 같은 키) |
- 규칙·플래그·그림 칸 변화 0, 원인 낱말 없는 줄만이다. 줄 길이·금칙은 JSON PR의 `npm test`(`tests/content/ja-text-rules.test.ts`)가 잰다. 소리 내 읽기는 16-4.
- `gap_hook_steal` 틱: 6 → 11자로 R4 대기열 612 → 652틱(+40, Theo 실측 #1343). f817dacd 조건(한 줄·fx 없음·원인 낱말 없음·`gap_hook_keep`엔 없음) 안이라 H5 밖 그대로다(PM 5절). 늘어난 0.67초 동안 탭이 닫기로만 쓰이는 것은 16-6 리스크로 본다.
- ②(`gap.triangle_jam`)는 시트 PR이 붙는 대로 같은 JSON PR이나 바로 다음 PR에 `gap_hook_triangle` show 한 줄을 더한다. 순서는 Theo·Luna가 고른다.

## 17. 묶음 7 뒤 Ⓑ 글: K13 든 채 막힘 `おろす` · K14 T7 첫 판 (진마씨 Ⓑ일 때만 머지, #1243 묶음 7 판정 5절 · PM 준비 글)
진마씨 답(Ⓐ/Ⓑ/Ⓒ) 전이라 이 절은 **Ⓑ일 때만** 쓴다. Ⓐ·Ⓒ면 PR을 닫고 이 절은 "안 씀"으로 남긴다. 이름: 앞 메모(#1243 7-1 메모)에서 T7 줄을 "K10"이라 불렀는데 16-2 K10(`coin_stomp`)과 겹쳐서 여기서는 **K14**로 적는다. PM Ⓑ 표의 ③이 K14, ①(a)가 K13이다.

### 17-1. 왜 (정답 내용 있음)
- **K13 (①)**: 7-3 동전 든 채 막힘 약 8클릭. 막힌 두 번 중 첫 번째(실행 15, 고장 건조기)는 v2에서 남은 화면 폴백 ① `fallbacks.dryer_3.item`이 받아서 **배지가 안 깜빡였다**(엔진은 폴백 ② `characterFallback`일 때만 켠다, 결정 4c6e0105. 로컬 장면 테스트로 확인: 지금 `laundromat.hands_full` + 깜빡임 0 / 폴백을 지우면 `char.jjuk.hands_full` + 깜빡임). 두 번째(실행 20, 옷걸이)는 폴백 ②라 깜빡였지만 글 `サオが ふさがってる`가 "장대 끝에 뭐가 붙어 있다 → 내려놓자"까지 안 갔다(Mia 어색한 대사 2번). 두 번째 줄 셈이 대상별(`variantKey`)이라 대상을 바꿔 가며 막히면 늘 첫 줄만 본다.
- **K14 (③)**: 7-1에서 도둑맞은 뒤 ノビー × 까치를 한 번만 눌러, 거래로 방향을 트는 `タダやと…`(둘째 판에만 있음)를 못 봤다. 자판기는 "감"으로 찾았다.

### 17-2. 바꿈 (규칙·플래그·그림 칸 변화 0)
| 키 | 화자 | 지금 | 바꿈 | 글자 | 의도 |
|---|---|---|---|---|---|
| `char.jjuk.hands_full` | ノビー | `おっとっと、サオが\nふさがってるやん` | `おっと、サオの先、\n満席や。おろさな` | 9 / 8 | 장대 **끝**에 누가 앉아 있다(満席) → 내려놓기. 끝에 붙은 물건을 "자리 차지한 손님"으로 받는 허세 농담이 그대로 단서다. `おろさな`가 배지 라벨 `{item}をおろす`와 같은 낱말 |
| `char.jjuk.hands_full_again` | ノビー | `あーあ、\nまだ持ったままやん` | `あーあ、\nまだ満席やん` | 3 / 6 | 같은 대상 두 번째. 첫 줄 농담을 되받는 자책 |
| `laundromat.hands_full` / `_again` | — | (화면 키) | **지움** | — | 화면 폴백 ① `dryer_3.item`과 같이 지운다. 고장 건조기도 엔진 폴백 ②(글 위 줄 + 배지 깜빡임)로 모은다. 4절 "지울 v2 키" 목록에 이미 있던 키다 |
| `laundromat.magpie_snub` | ノビー | `こらっ！\nそれ、店のカギや！` | `こらっ、店のカギや！\nタダやと返さへん気か` | 10 / 10 | 첫 판에 "공짜로는 안 준다"까지. 옛 둘째 판의 `タダやと`를 그대로 당겨 온다 |
| `laundromat.magpie_snub_again` | ノビー | `あかん、返す気ゼロや。\nタダやと無理か…` | `あかん、返す気ゼロや。\n欲しいもんあるんか？` | 11 / 10 | 한 걸음 더: 바꿀 것이 있다. **무엇(100엔·반짝이)인지는 안 말한다** |

- 화면 JSON: `fallbacks.dryer_3.item` 한 덩어리를 지운다. 이 화면은 파티 아이템이 없어서(`start.items: []`) 건조기 `item`은 늘 든 물건이고, 폴백 ② `item_held`가 받는다. 힌트 ② 셈 변화 0(건조기는 `hintAbility` 없음).
- `char.jjuk.hands_full`은 세 화면 공용 키지만 `pick` 규칙은 지금 빨래방에만 있다. 장대 끝에 드는 물건이면 어느 화면이든 맞는 말이다.
- 말풍선 폭: 새 줄 가장 긴 줄은 원래(9·11)와 같거나 짧다(9·10). 3줄이 안 되므로 Luna 우려(3줄이면 プピ 얼굴까지)는 피한다. 덮임은 Theo #1354 든 물건 keep + Luna `cover.ts`가 같은 빌드에서 잰다.
- 고침(#1356 머지 뒤 Luna 리뷰): 처음 줄 `おっとっと、サオの先、`(11자)는 휴대폰(M1) 100엔 × 바닥 옷걸이에서 말풍선을 왼쪽으로 뒤집어 ズッシー·틈 30%·옷걸이 34%를 덮었다. `hands_full`은 **줄마다 9자 이하**(옛 줄 `おっとっと、サオが` 폭, Luna 예산)라서 감탄사를 `おっと`로 줄였다. `満席`·`おろさな`는 그대로다.

### 17-3. 소리 내 읽기 점검표 (ja-text 3-2절)
| 키 | 1 한 호흡 | 2 직역 냄새 | 3 한자 | 4 말투표 |
|---|---|---|---|---|
| `char.jjuk.hands_full` | — | — | `満席`: 가게·극장 표지판 말이라 읽기 쉬움 | `や`·`〜な`(3-3절 표) 두 개, `おっと`(3절 감탄사, `おっとっと` 짧은 판) |
| `char.jjuk.hands_full_again` | — | — | — | `あーあ`(두 번째, #935) · `やん` |
| `laundromat.magpie_snub` | — | — | — | `や` / `やと`·`へん` (줄당 2개 이하) |
| `laundromat.magpie_snub_again` | — | — | — | `あかん`·`や` / `もん`·`〜んか`(3-3절 `〜ん？` 물음) |
- 5 줄 길이·금칙: `npm test`(`ja-text-rules`) 통과.
- 2번 리스크: `サオの先、満席や`는 비유라 "어색함"으로 읽힐 수 있다. Mia가 어색하다고 적으면 이유를 안 따지고 `おっと、サオの先が\nいっぱい。おろさな`(9 / 9, 비유 없음. 줄마다 9자 예산)로 바꾼다.
- 바뀜(2026-12-14, #1521 B4): 화면 2 `park_fountain` 묶음 2-1에서 Mia가 `満席`을 바로 앞 「ハトがサオに飛びついてきた！」와 이어 "비둘기가 장대에 앉았다"로 읽어서 위 줄대로 바꿨다. `hands_full` = `おっと、サオの先が\nいっぱい。おろさな`(9 / 9), `_again` = `あーあ、まだ\nいっぱいやん`(6 / 6, 휴대폰 말풍선 폭을 main과 같게 하려고 가장 긴 줄 6자 이하. PR #1572 Luna 측정). 위 표의 `満席` 줄은 그때 기록으로 둔다.

### 17-4. 플레이어가 처음 할 것 3개 (뻔함 점검)
| 그럴듯한 첫 시도 | 반응 | 방향 |
|---|---|---|
| 100엔 든 ノビー × 고장 건조기 | `満席や。おろさな` + 배지 깜빡임 | 장대 끝을 비우자 (조작만, 퍼즐 답 아님) |
| 도둑맞은 뒤 ノビー × 열쇠 문 까치 (한 번) | 홱 등 돌림 + `タダやと返さへん気か` | 힘으로 뺏기 → 바꿀 것 |
| 같은 곳 한 번 더 | `欲しいもんあるんか？` | 무엇과? → 둥지 병뚜껑·R4' 반짝임·`おつり忘れの自販機` 라벨로 잇는다 |
- 뻔해지는가: K13은 퍼즐 답이 아니라 손을 비우는 조작이라 R1~R6 셈 밖이다. K14는 첫 판에서 "공짜 아님"까지 말하니 R6이 전보다 쉬워진다. Ⓑ 묶음 8은 관문을 안 세고 깨기·난이도만 보므로 감수한다. 진마씨 플레이에서 R6을 "예상함"이라 하시면 둘째 줄부터 옛 `タダやと無理か…`로 되돌린다(이야기 글 4절 "T7 두 번째 줄부터 약하게"와 같은 순서).

### 17-5. 리스크
- K13 `おろす`가 첫 줄에 들어가서, 든 물건이 **때가 틀린** 곳(T6 100엔 × 자는 까치)과 헷갈릴 수 있다. T6은 자기 규칙(`magpie_coin_high`, `putHint` 없음)이라 이 줄이 안 나온다. 그래서 "내려놔라"가 틀린 단서가 되는 곳은 없다.
- 고장 건조기 반응에서 v2 ⓕ의 "장난감은 폴백으로 둔다"(힌트 셈 피하기)가 빠진다. v3 건조기는 `hintAbility`가 없어 셈 차이가 0이다.
- Theo (라)(배지는 누가 골라져 있든 놓기)와 같은 빌드면 무엇이 8클릭을 줄였는지 못 가른다. Ⓑ는 관문 대신 깨기·난이도만 보니 받아들인다.

## 18. 묶음 8 어색한 대사 (작가 L0, 진마씨 플레이 뒤 고침 묶음에 넣음, #1243 8-1·8-2·8-3 판정 "기록만")
묶음 8 판정(12/6)에서 PM이 "이번엔 안 넣고 닫지도 않음"으로 정했다(결정 16fe1370). 진마씨 답 전에는 판을 바꾸는 머지를 멈추므로(결정 09dbb926) 이 절의 PR은 **드래프트**로 두고, 진마씨 플레이 뒤 글·배지·말풍선 고침 묶음에 같이 넣는다. 8-3에서 더 나온 두 줄(5·6번)도 같은 묶음이다. 규칙·플래그·그림 칸·원인 낱말 변화 0이다.

### 18-1. Mia가 짚은 6줄과 처리
| # | 어디서 | 키 | 화자 | 지금 | 바꿈 | 글자 | 의도 |
|---|---|---|---|---|---|---|---|
| 1 | 8-1 라벨 | `ui.label.stretch` (세 화면 공용) | — | `{target}までのばす` | `{target}にサオをのばす` | 대상 + 7 | `のばす`에 목적어가 없어 "무엇을 뻗나"가 비었다(`ごきげんなカササギまでのばす`). 능력 설명 `サオを伸ばして高い所に届く`와 같은 `サオ`를 넣는다. HUD 이름표 `のばす`(히라가나 동사)는 그대로라 "ノビー = 뻗기" 이어짐은 안 깨진다 |
| 2 | 8-1·8-2 | `laundromat.magpie_squeak` (K2 첫 줄도 같은 키) | プピ | `ひゃっ…\nもう、慣れっこですね` | `ひゃっ…\nあの子、もう慣れっこです` | 4 / 12 | 누가 익숙해졌나가 비었다(8-1 "까치인지 プピ인지", 8-2는 "プピ가 당하는 데 익숙"으로 읽음). 주어 `あの子`(까치)를 넣는다. 전 줄 `びっくりしてくれません`은 "부탁처럼 들림"(6-2)이라 `〜てくれ`로 돌아가지 않는다. `ひゃっ`(제 소리에 プピ가 움찔, 까치는 꿈쩍 안 함)은 8-2에서 귀엽다고 한 박자라 남긴다 |
| 3 | 8-2 | `char.mukjik.held_stomp` (세 화면 공용, K11) | ズッシー | `…床に置いたら、\n踏める。` | `…それ、床に置いたら、\n踏める。` | 11 / 4 | "무엇을 놓나"가 비었다. 든 물건이 무엇이든(100엔·세모·열쇠) 맞게 `それ`로 가리킨다. Mia 예 `ハンガー、`는 공용 키라 못 쓴다 |
| 4 | 8-2 라벨 | `ui.verb.walk_held` | — | `{item}を持ってあるく` | **그대로** | — | PM 판정대로 사진(`r12`·`r13-a`)에는 `…持ってあるく`가 다 보여 오독이다. 대상 라벨 동사는 히라가나(1절 표·#359)라 `歩く`로 바꾸지 않는다. 진마씨 플레이에서도 `持ってある`로 읽히면 그때 `{item}を持ったまま歩く`류를 Luna 폭 예산과 같이 본다 |
| 5 | 8-3 | `laundromat.gap_blame_again` (T1 둘째) | ズッシー | `…やっぱり、\nノビー。` | `…リモコン置いたのは、\nやっぱりノビー。` | 10 / 8 | "무엇에 대한 `やっぱり`인지 모름"(8-3). 첫 판 `gap_blame` `…リモコン、踏んだ。置いたのは、ノビー。`과 같은 `置いたのは`를 되풀이해 `やっぱり`가 "리모컨 둔 사람"에 걸리게 한다. 같은 탓을 또 우기는 웃음(결정 0170c4d1)과 화자 하나 모양은 그대로, 글자만 바꾼다 |
| 6 | 8-3 | `laundromat.gap_stomp` (폴백 `gap` stomp) | ズッシー | `…踏んだら、\nカギが跳ねただけだ。` | `…すき間の前で踏んだら、\nカギが跳ねただけだ。` | 11 / 10 | "무엇을 밟았는지 모름"(8-3). 자기 동작에서 시작하는 규칙(ja-text 3절 표 아래)대로 밟은 자리를 대상 이름 `すき間`(라벨과 같은 말)으로 채운다. 둘째 줄(힘으로는 열쇠가 튀기만 함)은 그대로라 단서 변화 0. 같은 글인 `key_stomp`(대상이 `店のカギ`라 무엇을 밟았는지 라벨이 말함)는 짚힌 적 없어 그대로 둔다 |

### 18-2. 소리 내 읽기 점검표 (ja-text 3-2절, 바꾼 줄만)
| 키 | 1 한 호흡 | 2 직역 냄새 | 3 한자 | 4 말투표 |
|---|---|---|---|---|
| `ui.label.stretch` | — | — | — (라벨 동사는 히라가나 `のばす`, 1절 표) | — (라벨, 화자 없음) |
| `laundromat.magpie_squeak` | — | — | `慣`: 6-2 때와 같음(걸리면 `なれっこ`) | `ひゃっ`(3절 プピ 놀람) · `です` 공손. `あの子`는 プピ가 사람이 아닌 상대를 부르는 말이라 `〜先輩`(동료) 규칙과 안 겹친다 |
| `char.mukjik.held_stomp` | — | — | `床`·`置`·`踏` | `…`로 시작, 동사 끝(`踏める。`). 명사로만 끝나는 줄 아님 |
| `laundromat.gap_blame_again` | — | — | `置` | `…`로 시작, 짧은 말. 명사 끝(`ノビー。`)이지만 바로 앞 말풍선은 ノビー 줄이라 ズッシー 명사 끝 줄이 잇따르지 않는다(전 줄도 명사 끝) |
| `laundromat.gap_stomp` | — | — | `間`·`前`·`踏`·`跳` (전 줄과 같은 수준, `間`은 라벨 `すき間`과 같음) | `…`로 시작, 자기 동작(`踏んだら`)에서 시작, `〜だ` 끝 |
- 5 줄 길이·금칙·라벨 폭: `npm test`(`ja-text-rules` "대상 라벨 폭") 통과. 가장 긴 늘어난 라벨은 `<10자>にサオをのばす（もう一度タップで決定）` 29자 ≈ 423px로 480 안이다(`ui-interaction.md` 7절 폭 줄 고침).

### 18-3. 플레이어가 처음 할 것 3개 (뻔함 점검)
| 그럴듯한 첫 시도 | 반응 | 방향 |
|---|---|---|
| 깬 까치에 プピ 소리 한 번 더 | `あの子、もう慣れっこです` | 소리는 더 안 통한다 → 다른 수 (전과 같은 방향, 주어만 분명) |
| ズッシー로 ノビー가 든 세모를 밟으려 함 | `…それ、床に置いたら、踏める。` | 든 것을 내려놓자 (조작, 퍼즐 답은 아님) |
| ノビー를 골라 높은 물건 위에 올림 | 라벨 `〜にサオをのばす` | 장대를 뻗는다는 게 행동 전에 읽힘. 결과 예고는 아님 |
| ノビー로 틈을 두 번 찌름 | `…リモコン置いたのは、やっぱりノビー。` | 탓 웃음만 분명해짐. 단서는 ノビー 줄 `先の曲がった細いもん…`이 그대로 맡음 |
| ズッシー로 틈 앞을 밟음 | `…すき間の前で踏んだら、カギが跳ねただけだ。` | 힘으로는 안 됨 → 다른 수 (전과 같은 방향, 밟은 자리만 분명) |
- 뻔해지는가: 다섯 다 전 줄과 같은 단서를 주어·목적어만 채워 분명하게 한 것이다. 새 단서는 0이다.

### 18-4. 리스크
- `ui.label.stretch`는 화면 1·2 라벨도 바꾼다(M1 통과 화면). 뜻은 같고 길이만 +2자라 폭 테스트로 막는다. 화면 1을 이미 깬 진마씨가 다시 할 때 "라벨이 바뀌었다"는 것 말고 영향은 없다고 본다.
- `あの子`가 까치가 아니라 다른 사람으로 읽힐 수 있다. 화면에서 プピ가 소리를 내는 상대가 까치 하나뿐이고 동료는 `〜先輩`로 부르니 낮다고 본다. 또 어색하다고 적히면 `カササギさん、\nもう慣れっこです`(7 / 7)로 바꾼다.

### 18-5. 놓기 알림 글 키 (L1 묶음, #1243 PM 12/8 갈래 가)
| 키 | 화자 | 글 | 글자 | 의도 |
|---|---|---|---|---|
| `ui.put_done` (세 화면 공용, #1378 놓기 알림 · #1393 테두리가 읽음) | — | `{item}をおろした` | 든 물건 + 5 (최장 `つぶれたハンガーをおろした` 13자) | 놓기 전 라벨 `ui.verb.put` = `{item}をおろす`와 같은 동사라 "방금 누른 그게 됐다"로 바로 이어진다. `置いた`는 라벨과 말이 갈려서 안 쓴다. 든 물건 이름 8자 이하(결정 ea707a33)라 라벨 폭 안이다 |
- 이 키가 없으면 #1378은 알림을 안 띄운다(글 키 없음 = 화면 변화 0). 머지 순서가 #1378 → 이 PR이라 키만 남는 때는 없다.
- 소리 내 읽기: 1 한 호흡 — / 2 직역 냄새 — / 3 한자 0(히라가나 동사, 1절 표) / 4 말투표 — (알림, 화자 없음) / 5 `npm test` 통과.
- 리스크: "놓았다"만 말하고 "어디에"는 안 말한다. 8-3 "놓였는데 조용함"은 풀려도 8-2 "놓고 바로 다시 주움"은 그대로다.

## 19. 회고 #4 안건 5 ② 뒤 도둑질 줄 (작가 L0, 회고 #4 안건 3 순서, #1440)
#1480(`d1bb96d`)으로 `gap_hook` `カシャン` 줄에 `startle` 셋 + `flinch` 쭉이·삑이가 붙었다. 노비는 착지 칸부터 대기열이 빌 때까지 `common.zap` 2번 칸(이 악문 눈 감은 얼굴)으로 선다. 그 얼굴 위에 `あっ、`(말투표 3절 "일이 틀어진 걸 알아챘을 때" 소리)가 뜨면 늦게 알아챈 사람처럼 읽힌다(Luna 사진, #1440 12/10). "알아챔"은 이제 얼굴이 맡으니 말에서 뺀다.

| 키 | 화자 | 전 | 새 | 글자 | 의도 |
|---|---|---|---|---|---|
| `laundromat.gap_hook_steal` | ノビー | `あっ、カギ返さんかい！` | `カギ返さんかい！` | 8 | 놀람은 얼굴(`flinch`), 말은 츳코미만. 16-6 리스크 줄의 8자 다음 안과 같은 글 |

- f817dacd 조건(한 줄·글자 fx 없음·원인 낱말 없음·`gap_hook_keep`엔 없음)은 그대로다. H5 담백한 판 줄(`say:laundromat.gap_hook_steal`)도 그대로이고, 글이 짧아져 R4 대기열은 줄기만 한다.
- 소리 내 읽기: 1 한 호흡 외침 / 2 직역 냄새 없음(`〜さんかい` 오사카 명령 츳코미) / 3 `返` 초등 3학년 그대로 / 4 ノビー 츳코미, 감탄사 없이 바로 말이 나가는 것도 3절 표 안 / 5 8자 한 줄, `npm test` 통과.
- 처음 할 것 점검: 이 줄은 정답 길 R4' 결과 줄이라 플레이어 첫 시도와 상관없다. 단서·원인 낱말 변화 0.
- 리스크: `あっ` 없이 바로 `返さんかい`라 Mia·진마씨가 "갑자기 화냄"으로 읽을 수 있다. 그렇게 적히면 예비 `くっ、カギ返さんかい！`(감탄사 `くっ`을 3절 표에 더함, 작가 L0)로 간다.

## 20. 끝낸 판 점검 대사 묶음 (작가 L0, #1574 PM 표 6번 · #1614 재플레이 1)
#1574 Kai 일본어 점검 p2 3줄과 #1614 재플레이 1(빌드 `8fbf23a`) Mia "어색한 대사" 5줄을 대사 PR 하나로 묶는다. 규칙·플래그·그림 칸·정답 길 변화 0. 끝낸 판이라 단서·원인 낱말은 더하지도 빼지도 않는다. Mia 회차 중 화면 머지 멈춤(a0cedad7)이라 PR은 드래프트로 두고, 재플레이 2(까치 둥지) "어색한 대사"를 같은 PR에 더한 뒤 그 회차 PM 판정이 나면 머지한다. 재플레이 2는 어색한 대사 0이었고, PM 표 2번(`まずカササギやな…` 뒤 다음 행동이 안 떠오름)은 줄 글만 Kai 판단이라 `nest_no_answer` 한 줄을 더했다.

| 키 | 화자 | 전 | 새 | 글자 | 출처 · 의도 |
|---|---|---|---|---|---|
| `laundromat.gap_hook` | ノビー | `釣れた！\nわざとや` | `釣れた！\n見たか！` | 4 / 4 | Mia 1: `わざとや`가 누구의 무엇인지 안 읽힘. 벽에 선 옷걸이를 "일부러"라고 우기는 농담은 그 우연을 본 사람만 알아듣는다. 우기기 대신 그냥 뽐내기로 바꿔 바로 뒤 도둑질로 꺾이는 낙차를 남긴다. 글자 수 같아 H5 81틱 그대로(`adr0761-timing` 통과) |
| `laundromat.magpie_wake` | プピ | `ひゃっ！\nご、ごめんなさい！` | `ひゃっ！\n起こしてごめんなさい！` | 4 / 11 | Mia 2: 누구에게 하는 사과인지 모름. 말투표 プピ "놀람 + 사과"는 지키고 사과할 일(깨웠다)을 말에 넣는다. 원인 낱말(놀람·비킴) 아님 |
| `laundromat.magpie_stomp_awake` | ズッシー | `…足踏みしたら、\nにらまれた。` | `…四股踏んだら、\nにらまれた。` | 8 / 6 | Mia 3: `足踏み`(제자리걸음·"진척 없음"으로도 읽힘)가 무엇인지 모름. 그 전 `…踏んだら、`는 "무엇을 밟았나"로 걸렸다(18절). 전직 씨름부 쿵 = `四股`라 바닥 동작이 낱말 안에 있다. Luna 말풍선 한도 8자 그대로 |
| `laundromat.magpie_squeak` | プピ | `ひゃっ…\nあの子、もう慣れっこです` | `あれ？あの子、\nもう慣れちゃいました` | 7 / 10 | Mia 4: `ひゃっ…`로 시작하는데 내용은 침착해서 번역투. 놀람 소리를 빼고 "어라?" 한 박자로 바꾼다. 주어 `あの子`(8-1·8-2)는 남기고, `〜てくれません`(6-2 "부탁처럼 들림")으로 돌아가지 않는다. K2 첫 줄도 같은 키 |
| `laundromat.gap_squeak` | プピ | `…外には、\nだれもいないみたいです` | `…外には、\n誰もいないみたいです` | 5 / 10 | #1574 Kai 점검: 3절 한자 규칙(표의 예 `誰か`) |
| `laundromat.magpie_poke` | ノビー | `おっとっと、\nそっぽ向かれた` | `あっ、\nそっぽ向かれた` | 3 / 7 | #1574 Kai 점검: `おっとっと`는 몸이 휘청할 때 소리인데 이 규칙엔 anim이 없다. 말투표 `あっ`(안 다쳤는데 일이 틀어짐) |
| `magpie_nest.spot_taken.ppik` (새 키) | プピ | (기본 `先客がいる。`) | `先客がいます…` | 7 | #1574 Kai 점검: 자리 화자 줄이 プピ 입에서 반말로 나옴. `.jjuk`처럼 화자 변형(3-3절) |
| `magpie_nest.nest_no_answer` | プピ | `あれれ？\n巣は返事しませんよね…` | `あれれ？巣は返事しません…\nカササギさんかな？` | 13 / 9 | #1614 재플레이 2 막힌 곳(PM 표 2번): Mia #11이 プピ 소리를 **둥지**에 냈다(능력은 맞고 대상만 한 칸 옆). 옛 줄은 "둥지는 답이 없다"에서 끝나 "그럼 누가 답하나"를 플레이어가 이어야 했다. 둘째 줄에 대상만 둥지 → 까치로 돌린다. プピ·소리를 이미 고른 사람에게만 뜨는 폴백이라 정답 예고편이 아니다. 같은 폴백이 까치가 내려온 뒤에도 뜨지만 그때도 말이 된다. `hook_pecked`(`まずカササギやな…`)는 첫 실패라 방법을 안 넣고 둔다 |

- 안 고침: Mia 5 `現金なやつや`는 100엔과 일부러 건 말장난이다(a7c048fc). Mia도 "의도면 무시해도 됨"이라 적었다. 또 걸리면 `ちゃっかりしとるわ`류로 바꾼다.
- 기록만(대사 밖): Mia가 40클릭째 열쇠를 들고 끝나 "열쇠를 어디에 쓰나"를 못 봤다(정답 마지막 = 열쇠 × 셔터). 끝낸 판이고 표본이 상한 1클릭 앞이라 판정 근거가 없다. 목표 줄 `カギを取り戻す`는 안 바꾼다.

### 20-1. 소리 내 읽기 점검표 (ja-text 3-2절)
| 키 | 걸린 항목 |
|---|---|
| `gap_hook` | — (`見たか` 오사카에서도 그대로 쓰는 말, 사투리 표지는 첫 줄 없음·둘째 줄 없음이라 3-3 "1~2개"보다 적지만 4자 줄이라 둔다) |
| `magpie_wake` | — |
| `magpie_stomp_awake` | 3: `四股` 한자는 어렵지만 씨름 낱말이라 히라가나로 풀면 `しこ`가 안 읽힌다. 둔다 |
| `magpie_squeak` | — |
| `gap_squeak` | — |
| `magpie_poke` | — |
| `spot_taken.ppik` | — |
| `nest_no_answer` | — (`かな？`는 혼잣말이라 반말, 3절 プピ 칸 "혼잣말은 반말도 된다") |
| 5 줄 길이·금칙 | `npm test` 통과 |

### 20-2. 리스크
- `見たか！`는 허세 농담이 빠져 웃음이 줄 수 있다. 웃음은 바로 뒤 도둑질 그림(B')이 맡는다고 본다. 진마씨·Mia가 "뽐내기가 밋밋하다"고 하면 H5 안에서 다시 본다.

## 21. 세 판 이어 하기 1 어색한 대사 (작가 L0, #1780)
#1780 이어 하기 1 중간 보고(빌드 `9ed432b`) Mia "어색한 대사" 중 빨래방 두 줄 + 진입 10초를 지키려고 E3 한 줄. `다시` 회차(빌드 `51f5159`, Mia 어색한 대사 1~5) 중 1(`enter`)·3(`magpie_squeak`)은 위 줄이 이미 고친 줄이고(그 빌드엔 이 PR이 없음), 2·4·5 세 줄과 5와 둘째 줄이 같은 `key_stomp`를 더한다. 화면 1·2 줄(`magpie_nest.bump`·`park_fountain.duck_splash`)은 같은 PR이고 표는 [결정 기록](../../decisions/2026-12-20-three-boards-replay-awkward-lines.md). 규칙·플래그·그림 칸 변화 0.

| 키 | 화자 | 전 | 새 | 글자 | 출처 · 의도 |
|---|---|---|---|---|---|
| `laundromat.enter` | プピ | `ひいっ！\nリモコン踏んでます！` | `ひいっ！ズッシー先輩、\nリモコン踏んでます！` | 11 / 10 | Mia 3: プピ가 뭘 하는지 안 보임(리모컨 0칸이라 プピ가 밟은 듯 읽힘). 밟은 사람을 말에 넣는다 |
| `laundromat.enter_remote` | ズッシー | `…踏んだリモコン、\nぺしゃんこ。` | `…踏んでた。\nぺしゃんこ。` | 6 / 6 | 진입 614 → 590틱(≤ 600, `laundromat-timing`). 이야기 글 2-1 "넘으면 E3부터". 리모컨은 앞 줄이 말하고 "밟고 있었다"로 받아친다 |
| `laundromat.magpie_squeak` | プピ | `あれ？あの子、\nもう慣れちゃいました` | `あれ？カササギさん、\nもう起きてます…` | 10 / 8 | Mia 2: `あの子`가 누구인지 모름, 흐름이 안 이어짐. 18절 "또 걸리면 `カササギさん`" 안 + Mia 예 "이미 깨어 있음". K2 첫 줄도 같은 키 |
| `laundromat.shutter_stomp` | ズッシー | `…持ち上がらない。\n顔から転んで、痛い。` | `…シャッター、上がらない。\n顔から転んで、痛い。` | 13 / 10 | `다시` 2: `持ち上がらない`의 대상이 없음. 대상을 셔터로 채운다. "힘으로는 안 열림 → 열쇠" 단서·게이지 −1(`痛い`)은 그대로 |
| `laundromat.hanger_flatten` | ズッシー | `…踏んだら、\nぺしゃんこ。` | `…踏んだら、\nハンガーもぺしゃんこ。` | 6 / 11 | `다시` 4: E3과 같은 말이라 "되풀이 개그인지 재사용인지" 모름. `も`로 "리모컨에 이어 또"를 말해 일부러 되풀이한 것으로 읽히게 하고, 무엇이 납작해졌는지 넣는다. R3 정답 길 줄이고 `H5_PLAIN`이 둘째 줄을 남기는 줄이라 두 판이 같이 늘어 차이 그대로(`adr0761-timing` 통과) |
| `laundromat.gap_stomp` | ズッシー | `…すき間の前で踏んだら、\nカギが跳ねただけだ。` | `…すき間の前で踏んだら、\nカギが跳ねただけ。` | 12 / 9 | `다시` 5: 끝 `だけだ`가 번역투. Mia 예대로 `だ`를 뺀다. 첫 줄 `すき間の前で`는 18-1절 6번(무엇을 밟았나)이라 둔다 |
| `laundromat.key_stomp` | ズッシー | `…踏んだら、\nカギが跳ねただけだ。` | `…踏んだら、\nカギが跳ねただけ。` | 6 / 9 | 짚히진 않았지만 `gap_stomp`와 둘째 줄이 같은 글이라 같이 고친다(한쪽만 `だ`가 남지 않게) |

### 21-1. 소리 내 읽기 점검표 (ja-text 3-2절)
| 키 | 걸린 항목 |
|---|---|
| `enter` | — |
| `enter_remote` | — (`…踏んでた。`는 プピ `踏んでます！`에 시제만 바꿔 받는 담담한 대답) |
| `magpie_squeak` | — |
| `shutter_stomp` | 1: 첫 줄 13자(`…` 포함, 목표 12 넘고 한계 14 안). `、` 뒤 한 박자라 한 호흡. Luna #1814 셔터 가림 재 보니 통과 |
| `hanger_flatten` | — (`も` 하나로 E3 `ぺしゃんこ`를 받는다. 첫머리 `…踏んだら、`는 그대로라 `opener-variety` 셈 변화 0) |
| `gap_stomp` · `key_stomp` | — (`〜だけ。` 끝, 명사로만 끝나는 줄 아님) |
| `magpie_nest.bump` 셋 | — (`.jjuk` 사투리 표지 `おる`·`で` 2개) |
| `park_fountain.duck_splash` | — (`…アヒルの仕返し。` 9자. 이 키 예산 줄마다 10자 이하·권장 9자, Luna #1814. 첫 안 13자는 M1에서 빵 봉지·오리를 덮어 뺐다) |
| 9 줄 길이·금칙 | `npx vitest run` 전체 통과(아래 PR 본문 숫자) |
- `起こしてごめんなさい！`는 2자 길어져 말풍선이 넓다. 18절 표의 가림 셈(dryer_3 15~21%)이 조금 오를 수 있다. 덮는 대상이 단서가 아닌 건조기라 둔다.
