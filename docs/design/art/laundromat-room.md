# 빨래방 `laundromat` 현역 그림 규칙 (방·셔터·덕트·고정 물건)

- 작성: **[디자이너 Luna]**, 2026-11-29 (#1088)
- 이 문서가 하는 일: 빨래방 v2(배포본)가 **그대로 쓰는** 옛 판 그림의 치수·규칙을 한 곳에 모은다. 퍼즐·규칙·대사는 [`laundromat-v2.md`](../screens/laundromat-v2.md)와 [`content/screens/laundromat.json`](../../../content/screens/laundromat.json)이 진실이고, 새 칸(N1~N11)의 규칙은 v2 문서 9-2절과 그 결정 기록에 있다.
- 옛 문서 [`laundromat.md`](../screens/laundromat.md)(v1)는 옛 판 기록이다. 그 2-1절·9-1절·9-2절 R1~R3과 옛 초안 X4에 있던 그림 규칙 중 지금도 도는 것만 여기에 옮겼다. 그림 자체는 바꾸지 않았다(0칸).
- 숫자의 진실은 코드 상수다. 이 문서와 코드가 다르면 코드가 맞고, 이 문서를 고친다.

## 1. 방 껍데기와 명도 띠
코드: [`art/scenes/laundromat.room.mjs`](../../../art/scenes/laundromat.room.mjs). 내부 해상도 480×270.

| 띠 | 색 (명도 Y) | 자리 | 상수 |
|---|---|---|---|
| 천장 | dusk (87) | y 0~11 | `CEIL_Y` 12 |
| 벽 | cotton (222) | y 12~171 | — |
| 아래 벽 띠(기계 줄 뒤) | plum (54) | y 172~235 | `WAINSCOT_Y` 172 |
| 바닥 | woodL (149) | y 236~ | `FLOOR_Y` 236, 발 기준선 244 |

- **명도 차 30**: 이 화면에 새로 그리는 물건은 뒤에 있는 띠와 명도 차 30 이상을 둔다. 세 사람 주색(red 104, dusk 87, teal 86, white 249, yel 208)과 띠도 30 이상이다. 근거 [결정 fac85337](../../../decisions/2026-11-23-laundromat-background-value-bands.md), 검사 [`laundromat-bg-sketch.mjs`](../screens/laundromat-bg-sketch.mjs).
- 배경 물건(방 껍데기·셔터·건조기·자판기·세탁기)은 ink(0)·hint(31)를 쓰지 않는다(ADR-0007 결정 3-1). 광원은 왼쪽 위 형광등(결정 3-3). 오른쪽 형광등(`LAMP_OFF` 372, 80)은 꺼져 있어서 그 아래 건조기·자판기는 한 단 어둡다.
- 셔터 위 인방 `LINTEL` y 118, 게시판 `BOARD`는 150,76 36×28(들창 자리를 비우려고 옮김), 빈 열쇠 걸이 `KEY_HOOK` 176,150.

## 2. 덕트 길 + 들창 + 후드 (옛 R1+R2)
3번 건조기 뒤 → 위로 → 천장 아래 벽을 따라 왼쪽 → 셔터 위 들창의 판자를 뚫고 밖으로. "건조기 ↔ 창 밖"이 한 줄로 이어져 보이는 게 이 자리의 일이다. v2에서는 `duct` 핫스팟이 없고 덕트는 배경 그림이다. 수건(N1)이 덕트 윗면에서 말라 가고 귀퉁이가 둥지로 이어진다.

| 무엇 | 상수 | 값 |
|---|---|---|
| 덕트 | `DUCT` | 세로 x 360~373(폭 14), 아래 끝 164(건조기 위 끝), 가로 구간 y 52~63(`runY` 52, `runH` 12), 끝 x 92(판자) |
| 들창 틀 | `TRANSOM` | 58,22 56×52. 왼쪽 칸 `paneL` x 60 폭 26(열림, 새벽 하늘·후드·둥지·까치), 오른쪽 칸 `paneR` x 88 폭 24(판자, 덕트가 뚫음). 안쪽 y 24~71. `magpie` 핫스팟이 이 상자 그대로 |
| 바깥 후드 | `HOOD` | 관 끝 x 70~86, y 54~62(높이 9), 갓 x 62. 둥지는 후드 위(`top` 54)에 얹힌다 |

- 가로 구간을 후드와 같은 높이로 둬서 덕트 → 판자 → (창살 뒤) → 후드 → 둥지가 한 줄로 읽힌다.
- 덕트 lint(Y178)는 벽 cotton과 44, 천장 dusk와 91 차(1절 명도 차 30).
- 흔들림(v3 R2 `dryer_3.duct_shake`, `laundromat.duct-shake.mjs`): 덕트는 배경에 그대로 두고, 장식 물건 `duct`(`ids: []`, 평소 `draw: null`)가 anim 동안만 옮겨 찍은 덕트 + 비켜난 자리의 빈 벽을 덮는다. 걸이 셋·판자 구멍·테이프는 벽에 고정이라 안 움직이고, 판자 쪽 x < 100도 그대로다. 세로 구간 ±1~2px → 가로 구간 2px 혹이 x 350 → 292 → 232(갈고리 밑), 50·50·50·70ms. 손그림 0칸.
- 근거: 옛 `laundromat.md` 2-1 "덕트 길 + 들창"(Luna ①안), [결정 1f3f1475](../../../decisions/2026-11-25-laundromat-street-key-silhouette.md) 첫 줄("덕트·후드·들창·셔터는 그대로").

## 3. 셔터 띄움 + 찌그러진 틈 (옛 R3)
코드: [`art/scenes/laundromat.shutter.mjs`](../../../art/scenes/laundromat.shutter.mjs). 셔터 `SHUTTER` 24,140 128×104, 통 `HOUSING` 20,124 136×16.

- **띄움 `LIFT` 6px**: 잠김 그림의 판 아래 끝이 바닥 위로 6px 떠서 빛 띠와 바깥 길바닥 한 줄이 보인다.
- **찌그러진 틈 `DENT`**: x 92에서 꼭짓점 x 112까지 위로 8px 올라가고 x 120에서 다시 내려온다. 가장 큰 틈 = 6 + 8 = **14px**(꼭짓점, y 230~243). 열 px마다의 올라감은 `gapLift(px)`.
- `gap` 핫스팟(80,222 40×24)이 이 자리를 덮는다. 길바닥 열쇠(4절)와 v2 틈 밖 수건 N8([결정 acd4190b](../../../decisions/2026-11-28-laundromat-n8-gap-towel-lift-vs-flat.md))이 이 틈 안에 보인다. 셔터 바깥 픽셀은 판 아래 끝(244 − `gapLift`)보다 위를 잘라 그린다.
- 틈 크기는 [결정 1d747091](../../../decisions/2026-11-25-laundromat-gap-head-keep-size.md)로 14px에 묶여 있다. 넓히면 N8 들뜸(6px)·열쇠 고리(8px)가 다 다시 맞춰야 한다.
- 셔터는 잠김·올라감 두 그림만 쓴다. 옛 "걸쇠 풀림" 상태와 걸쇠는 안 쓴다. 클리어 `shutter.roll_up`은 [결정 361c83e7](../../../decisions/2026-11-25-laundromat-shutter-rollup-within-fallback.md)(480ms, 0칸).

## 4. 길바닥 열쇠 (옛 O1)
코드: [`art/scenes/laundromat.objects.mjs`](../../../art/scenes/laundromat.objects.mjs) `keyTag`, `KEY_ON_STREET` 90,236, `KEY_TAG` 30×8.

- 왼쪽부터 나무 패 9×6 → 끈 redD 3px → 둥근 금색 고리 8×8(가운데 구멍 2×2는 비워 길바닥이 비침) → 몸 8px → 위로 솟은 이 두 개.
- 금색 픽셀이 나무 패보다 많다(52 : 28). 높은 것(고리·이)은 틈 꼭짓점 가까이, 낮은 패는 틈이 얕은 왼쪽.
- 근거 [결정 1f3f1475](../../../decisions/2026-11-25-laundromat-street-key-silhouette.md)(블라인드에서 "갈색 상자 + 노란 병아리"로 읽혀서 다시 그림). 진입 반짝 `gap.glint`는 틈 안 110,234([결정 361c83e7](../../../decisions/2026-11-25-laundromat-shutter-rollup-within-fallback.md)).

## 5. 빈 둥지와 앉은 까치
- 둥지는 v2에서 **빈 둥지**(`nestEmpty`)만 쓴다. 열쇠 든 둥지·반짝은 v2 9-3절에서 지웠다.
- 빈 둥지(`NEST_ROWS`)에는 **white 픽셀을 두지 않는다.** 옛 병뚜껑(lint 4px + white 1px 십자)은 2026-11-29 지웠다. 까치가 떠나는 순간 새로 드러나는 것 중 가장 밝은 점이라 눈이 먼저 가서, 같은 순간 풀리는 수건 귀퉁이(N1, 다음 고리)를 못 봤다(#1093 1-1 다시 막힌 곳 3, #1106). 둥지 테두리 tealL/cotton 양말 줄은 수건과 같은 색이라 "둥지 → 수건"으로 눈을 이어 주므로 남긴다.
- 앉은 까치 `magpieSit`는 **60,27 20×18** 안, 배 오른쪽 끝 x 78 이하, 발 아래 끝 y 44(둥지 윗줄). 그리는 순서는 nest → magpie(까치가 둥지 위). 근거 [결정 675d4bae](../../../decisions/2026-11-24-laundromat-nest-key-bow-tag-magpie-sit.md)의 까치 자리 줄, [결정 c21eff40](../../../decisions/2026-11-25-laundromat-magpie-sit-key-zone-mask.md).
- 까치 그림은 지금도 `MAGPIE_KEY_ZONE`(x ≥ 79, y ≥ 36)를 비운다. 열쇠 든 둥지가 없어졌으니 마스크의 이유는 사라졌지만, 잘리는 곳이 `puff` 배 끝·뒤집은 꼬리 끝 1px 줄뿐이라 그대로 둔다. 까치 그림을 다시 그릴 때 같이 뺀다.
- v2 조는 까치(N2)와 수건 귀퉁이(N1)는 v2 문서 9-2절이 근거다.

## 6. 빨강 규칙 (옛 X4)
- 셔터·3번 건조기·세제 자판기(큰 배경 물건)에는 **빨강을 안 쓴다.** 원래 이유는 옛 초안("높은 걸쇠", `b23c748` 시점 `laundromat.md` X4)에서 빨강을 걸쇠 단서와 プピ 장화 전용으로 두려던 것이다. v2에 걸쇠는 없지만, 빨강 셔츠(ノビー)·빨강이 배경 기계에 묻히지 않게 하는 쓸모가 남아서 세 파일이 계속 따른다.
- 예외 둘(작은 단서·장식): 길바닥 열쇠 끈 redD 3px(4절), 세탁기 유리 속 빨래 점(`laundromat.washer.mjs` `LAUNDRY_BY_N`). #1093 H3부터 빨래 더미는 빨강을 안 쓴다(2번 분홍·3번 겨자·4번 보라, 시작 때 ノビー 빨간 셔츠가 2번 앞에 선다). v2 수건은 빨강 대신 teal 계열이다(v2 문서 2절 수건 색).

## 7. 고정 물건 그림 파일과 자리
| 물건 | 그림 | 자리(핫스팟) | 메모 |
|---|---|---|---|
| 세탁기 줄 | [`laundromat.washer.mjs`](../../../art/scenes/laundromat.washer.mjs) 3모습 | `washer` 177,180 38×56(1번) | 1번 `open`이 v2 기본(N4~N6이 이 위에 그린다). 2~4번은 배경에 구운 `load`(남의 빨래가 든 통, #1093 H3). 통마다 더미 주색이 달라 사람이 한 통을 가려도 빨래가 "옮겨 간" 것으로 안 읽힌다(#985). 핫스팟은 없다(결정 1c2a84b9) |
| 3번 건조기 | [`laundromat.dryer.mjs`](../../../art/scenes/laundromat.dryer.mjs) 정지 | `dryer_3` 344,164 48×72 | 몸 purL 라일락(세탁기 민트와 색상이 달라 "혼자 다른 기계"). 문 X자 테이프. 문틈 분홍 양말 |
| 세제 자판기 | [`laundromat.vending.mjs`](../../../art/scenes/laundromat.vending.mjs) | `soap_vending` 436,148 40×88 | `spill_coin` 동전 털기 그대로 |
| 셔터 | [`laundromat.shutter.mjs`](../../../art/scenes/laundromat.shutter.mjs) | `shutter` 24,140 128×104 | 3절 |

- 건조기(오른쪽 끝 392)와 자판기(436) 사이 44px. `layout-check` stand-neighbor 0을 지키는 숫자라 둘 중 하나를 옮기면 같이 본다. 바닥 그림자 줄은 배경에 굽는다(기계가 안 움직인다).

## 8. 옛 판 기록일 뿐인 그림 (여기 규칙 아님)
v2 9-3절이 시트에서 뺀 것: 드럼 역회전 O4, 덕트 혹 O6·양말 혹 O6'(결정 3d7bd2be·1cf32b2c), 열쇠 든 둥지 O2, 내려다보기·틈 속 머리·부리에 문 열쇠 O3(결정 23936607), 둥지 모자 O7. 코드는 `laundromat.objects.mjs`·미리보기 `.mjs`에 남아 있고 그 주석은 옛 `laundromat.md` 절을 그대로 가리킨다. 다시 쓸 일이 생기면 그때 이 문서로 옮긴다.

## 9. 고칠 때
- 1~7절 숫자를 바꾸는 PR은 이 문서도 같이 고친다. 코드 주석은 이 문서의 절 번호를 가리킨다.
- 명도 차 30, 틈 14px, 열쇠 실루엣은 단서 읽힘에 걸린 숫자라 바꾸면 1배 블라인드를 다시 본다(옛 9-3 방식).
