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
| `gap_hook` | j item `hanger` → `gap` | `hanger.flat: true`, `magpie.coin: false` | `set` `key.in`·`key.stolen`·`hanger.used`, `take: ["hanger"]` | combine | 이야기 글 7-2 `R4_steal` 순서 그대로: `gap` 끌어오기 → `gap.lean`(hold) + `snap_text` → 말 → `gap.lean_glint`(hold) → 까치 `peek` → `snatch`(hold) → `gap.lean_fall` + `clatter_text` → 까치 바구니로 | `laundromat.gap_hook` |
| `gap_hook_keep` | j item `hanger` → `gap` | `hanger.flat: true`, `magpie.coin: true` | `set` `key.in`·`key.floor`·`hanger.used`, `take: ["hanger"]` | combine | 7-2 `R4_keep`: `gap` 끌어오기 → `gap.lean`(hold) + `snap_text` → 말 → `gap.lean_fall` + `clatter_text` → 열쇠 자기 떨어짐 anim | `laundromat.gap_hook` (같은 줄) |

- `hanger_put`이 없으면 덜 편 옷걸이를 든 채 막다른 상태가 생긴다(이야기 글 5절). `put`은 `free` 자리에서만 맞는다(결정 042fb914).
- `gap_hook`·`gap_hook_keep`의 대사 `釣れた！\n狙い通りやで`는 열쇠가 벽에 기대 선 **뒤**, 반짝임 **앞**이다. H5 셈은 이야기 글 1-4절(78틱).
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
| `laundromat.gap_hook` | ノビー | `釣れた！\n狙い通りやで` | 4 / 6 | R4 우연을 허세로 우김 |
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
| `hanger_reach` / `_again` | — | `どうや？` 표지 1 |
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
3. `hanger_reach_again` `揺らしたらどうや？`가 R2를 너무 일찍 가리킬 수 있다. R2 "예상함" 2회 이상이면 `やっぱり届かへん。\n高すぎるわ`류로 약하게 한다.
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
| **K3** | `hanger_reach` 방향 틀기를 첫 줄로 당김 | 대사 2줄 | 0 | **대기.** 묶음 2에서도 R2 앞 15클릭 넘게 머물면 넣는다 |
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

#### K3. `hanger_reach` 두 줄 (대기안)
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

## 12. 진마씨 ⓑ(옷걸이 고리 빼기)를 고를 때만 쓰는 대기안 (2026-12-04, 초안)
**이 절은 진마씨가 ⓑ를 골랐을 때만 쓴다.** ⓐ(R2 단서 + R3 조작 구멍, 팀 추천)면 이 절은 안 쓰고 10-2 K3 대기안 + #1268을 쓴다. ⓒ면 이 문서 전체를 다시 쓴다. 선택지 원문은 [#1181 PM 판정 4절](https://github.com/zaffrex/goblin-crew/issues/1181#issuecomment-7379128169) ⓑ "옷걸이 고리 빼기(까치가 깨면 바로 바닥으로)"다. 답이 오기 전에 바뀌는 곳만 미리 적어 둬서, ⓑ면 Theo JSON PR과 정답지 다시 고정이 바로 시작되게 한다.

### 12-1. 무엇이 바뀌나 (한 줄)
R1(プピ × 자는 까치)에서 떨어진 옷걸이가 덕트에 걸린 채 남지 않고 **바닥까지 떨어진다.** R2(ズッシー × 걸린 옷걸이 / K1 건조기)는 고리째 없어진다. 나머지 고리 R3~R7, 물건 6개, 두 정답 길(도둑질·선제)은 그대로다. **고리 이름은 다시 매기지 않는다**(R3은 R3 그대로). 정답지·결정 기록·Mia 표가 R3·R4로 서로를 가리키고 있어서다.

### 12-2. 규칙·플래그 (4절 표 기준 차이)
| 규칙 키 | ⓑ에서 | 근거 |
|---|---|---|
| `magpie_wake` | `do`: `set` `magpie.awake` **+ `hanger.down`**. show 끝을 "덕트에 걸려 대롱"에서 "바닥까지 떨어짐"으로(12-4) | 플래그 `hanger.down`은 남긴다. 그걸 보는 조건 줄(`hanger_flatten`·`hanger_pick`·`hanger` `variants` ②)이 한 줄도 안 바뀐다 |
| `hanger_shake` (R2) | **지움** | 걸린 옷걸이가 없다 |
| `hanger_shake_dryer` (K1) | **지움**. R1 뒤 건조기 쿵은 다시 `dryer_3` 폴백(양말 개그) | 같음 |
| `hanger_reach` / `_again` | **지움** | 옷걸이 `present`가 `magpie.awake: true`부터라 `hanger.down: false`인 순간이 없다. 조건이 한 번도 안 맞는 규칙이 된다 |
| `dryer_stomp_doze` | 그대로 | R1 전 일이라 안 닿는다. "흔들어도 까치는 더 꽉 문다"(T3과 같은 쪽)는 R1 쪽으로 방향을 트는 빗나감으로 남는다 |
| `hanger` 핫스팟 | 기본 모습(덕트 상자, 이름 `ダクトのハンガー`)이 안 쓰인다. 바닥 상자를 기본으로 올리고 `variants` ②를 지우는 정리는 Theo 판단 | `variants` 가림 검사(결정 68f9936f)가 "첫 일치가 한 번도 안 되는 줄"을 실패로 낼 수 있다 |

- 나머지 규칙(까치·100엔·열쇠·셔터·폴백·진입)은 그대로다.
- 막다른 상태: 줄어든 길은 상태를 하나 빼기만 해서 새 막다른 상태가 안 생긴다고 본다(추측 → JSON PR `checkScreen` 리포트로 확인).

### 12-3. `solution`과 셈 (3절 → 9클릭)
| # | 행동 | 규칙 | 고리 |
|---|---|---|---|
| 1 | ズッシー stomp `soap_vending` | `vend_coin` | R5 |
| 2 | プピ squeak `magpie` | `magpie_wake` | R1 (+ 옷걸이 바닥) |
| 3 | ズッシー stomp `hanger` | `hanger_flatten` | R3 |
| 4~9 | 3절 5~10과 같음 | `hanger_pick` → `gap_hook` → `coin_pick` → `magpie_trade` → `key_pick` → `shutter_open` | 집기 · R4+R4' · 집기 · R6 · 집기 · R7 |

| ADR-1031 셈 | 지금(3절) | ⓑ | 판정 |
|---|---|---|---|
| C6 클릭 8~12 | 10 | **9** | 통과 |
| C6 깊이 ≥5 | 6 | **5** (R1 → R3 → R4 → R6 → R7) | 경계에서 통과 |
| C6 첫 층 폭 ≥2 | R1·R5 | 같음 | 통과 |
| C4(a) 쭉이 ≤60% | 6/10 = 60% | **6/9 = 67%** | **경고** |
| C4(b) ズッシー·プピ 변화 각 ≥1 | ズッシー 3, プピ 1 | ズッシー 2, プピ 1 | 통과 |
| C1 결합·쓰기 3 / C7 물건 6·들 것 3 | 그대로 | 그대로 | 통과 |

- **C4(a) 경고는 ⓑ의 값이다.** ADR-1031에서 C4(a)는 경고라 PR에 이유를 적고 머지할 수 있다. 쭉이 클릭을 줄일 싼 길이 없다: 바꿔 들기 코어(결정 273fa50d가 안 고른 안)는 쭉이 클릭(`key_pick`)을 하나 빼지만 전체도 하나 줄어 5/8 = 63%로 여전히 넘는다. ズッシー·プピ 고리를 하나 더 넣으면 ⓑ("짧게")와 반대다.
- 그래서 ⓑ면 **결정 273fa50d의 다시 볼 조건("60%를 넘을 때")이 걸린다.** 처리 안(PM 판단): 바꿔 들기는 그대로 안 넣고 67% 경고를 받아들인다. 대신 ADR-1031 다시 볼 조건 (4) "쭉이만 움직인다"는 말을 Mia 묶음 3과 진마씨 답에서 따로 본다.
- 결정 a1bb218d의 K1 줄과 결정 45437cc6의 `hanger_shake` 줄은 ⓑ에서 쓸모가 없어진다. ⓑ면 Ready로 바꿀 때 이 두 결정을 대신하는 새 기록을 이 PR에 같이 넣는다.

### 12-4. R1 연출: 옷걸이가 어떻게 바닥까지 가나 (새 칸 0을 목표로, Luna가 고름)
| 안 | 모양 | 쓰는 칸 | 웃음·단서 |
|---|---|---|---|
| **ⓐ (Kai 추천)** 갈고리가 덕트에 한 번 걸렸다가, 까치가 둥지에서 날아오를 때 빠져 떨어진다 | `magpie.fall_hook`(12px, 걸림) → 까치 이륙 첫 칸 → `hanger.drop`(330ms, 바닥) → 까치 바구니로 | 다 있는 칸(결정 5be7be0e·58832d3a 자리 그대로). 이륙 순간에 맞춰 drop을 시작하는 칸 신호는 Theo가 확인 | 까치가 자기 손(날개)으로 일을 마무리해 준다. 걸림은 0.3초 남짓이라 "덕트가 퍼즐이다"로는 안 남는다 |
| ⓑ 부리에서 곧장 바닥까지 | `magpie.fall_hook` 없이 `hanger.drop`만 | 다 있는 칸 | 가장 싸고 짧다. 옷걸이가 덕트 앞을 그냥 지나가는 게 어색하면 ⓐ |

- 어느 안이든 R1 원인(놀람 · 부리를 벌림)은 그대로 그림이 말한다. 덕트에 걸린 멈춘 모습(`hanger.hooked` loop)·덕트 먼지(#1268)는 ⓑ에서 안 쓴다. 시트에서 지울지는 Luna 판단(지워도 새 칸 수는 안 늘어남).
- H5(중간 성공 1.5초): R1 show가 drop 330ms만큼 길어진다(ⓐ 안 기준, 추측). 넘으면 12-5 대사를 줄이는 쪽이 먼저다(Theo replay로 잼).

### 12-5. 대사 (ⓑ에서만 바꾸는 줄)
| 키 | 화자 | 지금 | ⓑ | 글자 | 의도 |
|---|---|---|---|---|---|
| `laundromat.magpie_wake` | プピ | `ひゃっ！\nあんな高い所に…` | `ひゃっ！\n起こしちゃいました…` | 4 / 9 | 옷걸이가 "높은 데 걸렸다"는 줄이 거짓말이 된다. 자기가 울려 놓고 자기가 놀라 사과하는 막내(말투표 3절 プピ: `ひゃっ` + 사과). 결과(옷걸이가 바닥)는 그림이 보여 주고, 다음 수(밟기)는 말하지 않는다 |
| `laundromat.hanger_shake` | ズッシー | `…踏んだら、\nハンガーだ。` | **지움** | — | 규칙이 없어짐 |
| `laundromat.hanger_reach` / `_again` | ノビー | (10-2 K3 대기안 포함) | **지움** | — | 규칙이 없어짐. K3도 같이 버린다 |
| `laundromat.name.hanger` | — | `ダクトのハンガー` | 지움 또는 그대로(12-2 마지막 줄 Theo 판단에 따름) | — | 기본 모습이 안 쓰이면 지운다 |

- 소리 내 읽기(3-2절): `magpie_wake` — 한 호흡, `起こしちゃいました`는 プピ 존댓말에 `ちゃう` 섞기(`持ってかれちゃいました` `magpie_nest.enter`와 같은 꼴). 상용한자 `起`만. 9자로 목표 12자 안. 5번 줄 길이·금칙은 JSON PR `npm test`.

### 12-6. 정답지·관문 (이야기 글 2절, 결정 57978517·902de2e3)
- R2 줄을 정답지에서 뺀다. 거래 길 관문 고리는 R1·R3·R4·R4'·R5·R6 = **6개**, 선제 길은 R4'·R6 "해당 없음"이라 R1·R3·R4·R5 = **4개**다. 통과 기준(× 0 · △ ≤1)은 그대로다. 선제 길 4개는 결정 57978517 "고리 4개 이상이면 △ 0 요구에 안 걸림"의 경계라, △ 1개까지 그대로 허용된다.
- R1 결과 칸을 "옷걸이가 바닥에 떨어짐"으로, R3 "보이는 것" 칸을 "R1 직후 바닥에 세모 옷걸이"로 고친다. **R1·R3 원인 낱말은 안 바뀐다**(놀람 · 부리를 벌림 / 납작 · (틈보다) 높음).
- 설계를 고친 새 판이라 정답지는 **묶음 3 claim 전에 다시 고정**하고 그 뒤로는 안 바꾼다(10-2 K1 때와 같은 방식, PM).

### 12-7. 리스크 (ⓑ를 고르면 진마씨 요청 글 "알고 있는 것"에 넣을 것)
1. **뻔함.** 묶음 2에서 R3 "밟아서 납작"을 Mia가 손이 막히기 전에 두 번 먼저 떠올렸다(PM 판정 2절). R2가 빠지면 R1 바로 뒤 바닥 세모 옷걸이 → 밟기가 한 걸음이라 R3 "예상함"이 늘 수 있다. 신호: 묶음 3에서 R3 "예상함" 2회 이상. 그때도 단서를 빼지는 않는다(T4 세모 걸림 줄이 R3의 빗나감이라 빼면 "왜"가 약해진다).
2. **웃긴 박자 하나가 준다.** R2 덕트 덜컹 → 떨어짐이 빠진다. 12-4 ⓐ(까치 날개가 마무리)와 12-5 プピ 사과 줄로 R1에 작은 웃음 하나를 남긴다. 정답 길 큰 웃음(R4 `狙い通りやで`, R6, 클리어)은 그대로다.
3. **쭉이 비율 67%**(12-3). "쭉이만 움직인다"는 말이 나오면 ADR-1031 다시 볼 조건 (4)로 간다.
4. 고리 수가 줄어 "깼는데 금방 끝났다"가 나올 수 있다. 진마씨 11/28 "너무 단순하다"와 같은 쪽이라, 요청 글에 "고리 하나를 뺐다"를 숨기지 않고 적는다.

### 12-8. ⓑ면 할 일 순서 (PM 확정 전 안)
1. Kai: 이 PR Ready + 결정 기록(a1bb218d K1 줄·45437cc6 `hanger_shake` 줄 대신하는 기록, 273fa50d 다시 볼 조건 처리) + 이야기 글 2절 정답지(12-6).
2. Theo: JSON PR(12-2 규칙 지움 3 + `magpie_wake` `do`·show, `solution` 9클릭, ja.json 12-5) + `checkScreen` 리포트(C4(a) 경고 이유는 12-3 첫 줄을 그대로 옮김). Kai가 대사 쪽 리뷰.
3. Luna: 12-4 ⓐ/ⓑ 고르기 + 정답지 R1·R3 그림 줄. #1268은 닫음.
4. 셋 다 머지 → 배포 해시 → PM 묶음 3 claim(#1243 초안의 B 조건).
