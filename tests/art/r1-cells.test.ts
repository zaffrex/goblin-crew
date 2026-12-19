// R1 반응 예산을 새 칸 수로 센다 (ADR-0422, ADR-0018 5절 R1 상한 대체, #422).
// 그림 JSON을 읽는 검사라 코어(`src/core/puzzle/`) 밖에 둔다(ADR-0065). 하한(이름 4개)은 코어 `uniqueReactions`가 그대로 본다.
//
// 세는 법(ADR-0422 1절):
// - 대상: 화면 데이터(`rules`·`fallbacks`·`onEnter`·`spots`)가 부르는 `anim` 중 `common.*` 아닌 것.
// - 칸: 캐릭터면 `public/sprites/<캐릭터>-base.json`의 `anims[이름].frames`. `@자리`·`self`면 진짜 `step`이 그 연출을
//   실제로 준 캐릭터(없으면 그 이름을 가진 모든 캐릭터). 물건·NPC면 `public/scenes/<화면>-objects.json`의
//   `anims["<대상>.<이름>"]`과 n번째 변형 `anims["<대상>.<이름>#k"]`(#765)의 `frames` + 모든 `variants[].frames`.
// - 빼는 칸(기본 칸): 캐릭터 `idle`·`walk`·`step_up`·`hold`·`common.*`, 물건 `default`·`states[]`의 `frame`·`carry`(든 칸, 형식 17절)와 `loop.frames`,
//   `tilt.frames` 값, `overlay.frame`.
// - 시트별 칸 번호의 합집합. `reuse`(앞 칸 다시 잇기)·효과 anim(칸 없음)은 저절로 0칸이다.
// 분류 검사(3절): 물건 시트의 모든 칸은 기본 칸이나 반응 칸이어야 한다. 아니면 **실패**다. 빼는 칸 목록은 시트 형식에
// 묶인 손 목록이라, 시트에 새 키가 생겨 목록이 틀리면 여기서 드러난다. 실패하면 같은 PR에서 위 목록을 고친다.

import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { SceneArtMeta } from '../../src/core/sceneArt';
import type { SpriteMeta } from '../../src/core/sprite';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { eachStep } from './each-step';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const characters = load('content', 'characters.json') as CharactersData;

/** R1' 상한(ADR-0422 2절): 12개 × 4프레임. 넘으면 경고(실패 아님). PR에 이유를 적고 머지할 수 있다. */
const R1_CELL_CAP = 48;

/**
 * 화면별 장부: 새 칸 N, 기본 칸 K. 그림·화면 데이터가 바뀌어 숫자가 달라지면 그 PR이 이 줄을 고친다.
 * 리뷰어가 diff에서 "이 PR이 반응 그림 몇 칸을 늘렸나"를 바로 읽게 하려는 것이다. 48을 넘는 건 막지 않는다(경고).
 */
const LEDGER: Record<string, { cells: number; base: number }> = {
  // 쭉 7(launch_to_hook 4 + reach_hang_up 3), 삑 8(launch_to_hook 4 + hide_in_basket 4), 묵직 0(seesaw_stomp는 reuse), 물건 35.
  // 50 > 48 경고: U10 클리어 반전 컷 magpie.twist 4칸(#763). 설계 7절 계획 34칸에 들어 있던 칸이고, 날기·바닥 자세 7칸은 재사용(0칸).
  magpie_nest: { cells: 50, base: 17 },
  // 물건 41(효과 water_off·water_burst 0칸, guest.soaked는 상태 칸 11이라 0칸), 쭉 4(take_up 3 + take_off 1), 묵직 3(sit_corner).
  // S2(#802, PR #815 그림 + 화면 JSON): 54 > 48 경고. 비둘기가 돌우산까지 165px를 나는 길(R3 칸당 ≤ 21px) 때문이다.
  // 손 그림 칸은 0(있는 비둘기 모양을 자리만 바꿔 찍음). 물건 −7 옛 pigeons_up + 12 perch 칸, 기본 +1 꼭대기 멈춘 모습(Luna 계산 53/13),
  // 그리고 재킷 대기 움찔 loop를 빼서(설계 6절) 움찔 칸이 기본 칸 → 반응 칸(jacket.slide 첫 칸)으로 옮겼다(+1/−1).
  // 동상 미끼(#802 PR #827): 기본 +1 동상 멈춘 모습(배경 동상과 같은 그림 + 외곽선, 새로 그린 칸 0). 시트에 없으면 임시 상자가 덮는다.
  // v2 JSON PR(#1499): 기본 +5(봉지 등받이·바닥, 부스러기 바닥·테두리, 꼭대기 부스러기), 반응 +2(N2 떨어지는 중·N4 터짐). 새로 그린 칸 0(#1486·#1488에 이미 있음).
  // T6 `crumbs_rim.drop`(Luna #1499): 반응 +4(N6을 장대 끝 → 테두리 사이 네 높이에 찍음, 새로 그린 칸 0. 끝 칸은 테두리 멈춘 모습과 같은 칸).
  // 6번 `crumbs_rim.rise`(Luna #1499): 반응 +4(N6을 테두리 → 꼭대기 사이 여섯 높이에 찍음, 그중 (199,153)·(200,132) 두 자리는 T6 떨어짐 칸과 같은 칸이라 +0.
  // 끝 칸은 꼭대기 멈춘 모습 N7과 같은 칸). 바람 기둥 N8·N9는 prop-fx 공통 시트라 이 장부 밖. 새로 그린 칸 0.
  // T8 `crumbs.toss`(Luna #1499): 반응 +7(N6을 바닥 → 꼭대기 높이 사이 일곱 높이에 찍음. 떨어지기는 같은 일곱 자리를 거꾸로 다시 써서 +0,
  // 끝 칸은 바닥 멈춘 모습). 새로 그린 칸 0. 71 > 48 경고: 설계 6절 셈(약 65)은 T8을 바람 기둥만으로 셌다. 빵이 꼭대기 높이까지 가야
  // "바람은 꼭대기까지"(6번 예고)가 읽혀서 G3 21px/칸으로 일곱 칸이 든다. 칸은 많아도 손그림 0이고 시트만 는다.
  // T5 `crumbs.head`(Luna #1499): 반응 +4(바닥 더미 N6을 머리 위 anim으로 날아 앉는 네 자리에 찍음. 머리 위 칸은 제자리 칸과 안 합친다, 형식 16절).
  // `crumbs_rim.head`는 같은 칸 번호라 +0. 새로 그린 칸 0. 털어 내는 칸은 안 그림(대기열이 비면 사라짐).
  // 옛 S2 칸이 빠지고 T7·T9 칸이 붙으면 다시 맞춘다.
  // T7 `pigeons_lunge`(Luna #1499): 반응 +2(무리 칸 a·b, 있는 놀람·날개 든 모양을 ノビー 쪽으로 돌려 옮겨 찍음). `pigeons_miss`는 a·hop·쉼 재사용이라 +0. 새로 그린 칸 0.
  // #802 K2 ②(Luna 12/13, 바닥 더미 (389,196) → (389,205)): 반응 +2. `bag.pop` 가운데 쏟아짐 칸(N6을 y 200에 찍음) +1, T8 `crumbs.toss`가
  // 바닥이 9px 내려가 21px 안으로 여덟 높이가 되어 +1. 옛 바닥 자리 칸은 새 바닥 자리 칸으로 바뀌어 +0. 새로 그린 칸 0(N6 색 고침은 같은 칸).
  // #802 K1 B(Luna 12/13, PR #1556): T3 `bag.squish` 바닥 눌림 칸 +1. 손으로 새로 그린 칸 1(v2 새 칸 장부 10/10).
  park_fountain: { cells: 80, base: 18 },
  // 스테이지 4(#1584): 화면 JSON만 먼저(결정 5e098725 방식). 시트 1/2(멈춘 모습만): 반응 0, 기본 24 = 스카프 S1·S2 세 자리 6 + S3 1 + 장대 끝 S3 1,
  // 수건 건조대 1·바닥 셋(마름·젖음·흠뻑) 3·장대 끝 둘 2, 깔판 셋 3, 대야 넷(탱크 위·바닥 빔·참·뜬 공) 4 + 둥둥 1, 관 둘 2. 손으로 새로 그린 칸 0.
  // 2/2-a(물 고리 anim 9개, `basin.fill`은 R2 짝으로 새로): 반응 +28(빌드가 같은 픽셀 칸을 합친 뒤 수). 기본 +3 = 관 T7 뒤 멈춘 모습(웅덩이 + 공)과
  // 그 똑똑 반복 2칸(prop `wet`이 웅덩이 밑에 붙어서 칸으로 그림). 손으로 새로 그린 칸 0(전부 S4·S5·빈 대야·관을 자리·색·1px만 바꿈).
  // 2/2-b(스카프 5 · 수건 3 · 깔판 3): 반응 +45. 날기 셋이 자리 사이를 G3 21px/칸으로 6·6·12걸음 = 21(끝 칸은 멈춘 모습이라 0),
  // flap_hard 세 자리 × 3 = 9(1px 떤 S1·S2), droop 2, towel 5(펄럭 1 · 튐 4), T5 긴 물 튐 2, 깔판 lay 2 · lift 4 · splash 2, 그 밖 합친 칸 −2.
  // 73 > 48 경고: 공원 분수(80)와 같은 까닭이다. 날아가는 길이 길어서 칸이 늘고, 손으로 새로 그린 칸은 0이다(설계 6-1 상한 7 = S1~S7 그대로).
  // 묶음 1 고침(#1584 8-1절 M3 ①): 관 떨림 ±2px 칸 +2(막힌 관을 2px 옮겨 찍은 두 장, `pop_fill`·`pop_spill`이 같이 씀). 스테이지 5 우체통 떨림
  // 2칸과 같은 셈이다. 공 솔기·반짝(X3)과 막힌 공 1px 기울이기(M3 ②)는 있는 칸을 다시 칠한 것이라 +0. 손으로 새로 그린 칸 0.
  rooftop_scarf: { cells: 75, base: 27 },
  // 스테이지 5(#1585): 시트 1/2는 멈춘 모습·든 칸만(결정 5e098725 방식). 기본 17 = 트리 2(기본·회전 뒤) · 우체통 2 · 투입구 양말 1 ·
  // 물통 4(기운·N6'·N9·N9', N9는 두 줄이 한 칸) · 줄 3(기본·N4·N5) · 차양 위 양말 1 · 플러그 2(바닥·든) · 바닥 양말 2(바닥·든).
  // 반응 0: 화면 JSON이 부르는 물건 anim 18개는 2/2가 붙인다(설계 6-1절 새 칸 상한 12).
  // 2/2-a(트리 쪽 7개): 반응 +13 = 회전 N1·N2·N3 3(spin_more는 같은 칸이라 +0) + flipAx 1(tug_spin·jolt 같이) + 뽀잉 1px 좌우 2
  // + 장식 튐 fly 2 · short 2 + 줄 당김 3(N4 함수로 끝점만). 손으로 새로 그린 칸 0(전부 #1647·#1649·#1653·#1656 칸).
  // 2/2-b(물통·우체통·양말·플러그 11개): 반응 +34 = 물통 낙하 2 + 받기 쏙 2(N9·N9' 1px) + 우체통 떨림 2 + 플러그 뱉기 5
  // + 투입구 양말 떨림 2(`sock_floor.pop` 0·1번 칸과 같은 픽셀이라 합쳐짐) + 바닥 양말 낙하 3 + 차양 양말 튐 2 · 미끄러짐 7
  // + 양말 날기 A 4 · B 5(flySock 자리 옮김, 끝 칸 N8·N10은 멈춘 모습과 합쳐짐). 손으로 새로 그린 칸 0.
  // 47 ≤ 48: 경고선 1칸 앞이다. 다음 칸을 더하는 PR(T2 `short` 셋째 자리 등)은 같은 칸 재사용부터 본다.
  // #1711 G2·G3(묶음 1 고칠 안): 반응 +1 = T2 `tree.burst_short` 셋째 칸(인도에 내려앉은 공). 둘째까지 두 칸은 굵은 공(4×4)으로
  // 다시 그렸지만 같은 칸이라 +0. R5 `sock_awning.slide` 첫머리 튀기 두 칸은 T6 `rattle` 두 장과 같은 픽셀이라 합쳐져 +0. 손으로 새로 그린 칸 0.
  // 48 = 경고선. 다음 칸을 더하는 PR은 경고가 뜨니 PR에 이유를 적는다.
  shop_tree: { cells: 48, base: 17 },
  // 시트 1/2(#764): 삑 hide_in_basket 4(화면 1 U9 재사용) + 물건 29. 물건은 손그림 칸(틈 속 머리 2, 내려다보기 1, 부리에 문 열쇠 1, 혹 3)과
  // 재사용·자리 옮김 칸(창 안 날기 4, 뒤집기 1, 부르르·털썩·웅크림, nudge 잘린 열쇠 2, 혹 자리 복사, 둥지 반짝, 클리어 둥지가 후드 속으로 쏙 2)이다. 기본 15(멈춘 모습·대기 반복).
  // 시트 2/2-a(건조기): 반응 +11 = burst 5(열린 문 1장 + 양말·병뚜껑 자리) + burst#2 1 + door_bang 1(열린 문만) + sock_head 4(머리 위 양말 비행 3 + 얹힘 1).
  //   손그림은 열린 문·양말·병뚜껑 3장이고 나머지는 자리 옮김·뒤집기다. 기본 +2 = 드럼 회전 칸 0°·40°·80° 중 멈춘 그림을 대신한 0° 말고 둘.
  // 시트 2/2-b(머리 위 물건): 반응 +10 = feather_puff 2 + feather_head 2(새로 그린 건 꽂힌 깃털 1장, 나머지는 같은 깃털 자리 옮김)
  //   + nest_hat 3(열쇠 든 둥지 O2 재사용, 16 → 8 → 0px 자리만) + hat_perch 3(창 안 날기·puff·smug 재사용). 손그림 1칸.
  //   54 > 48 경고: anchor 칸은 제자리 칸과 픽셀이 같아도 안 합쳐진다(형식 16절). 이 넘침 10칸 중 9칸이 그 재사용이다.
  // 시트 2/2-c1(정답 길): 반응 +6 = gap.glint 2(작은 별·큰 별, 둥지 반짝 별 재사용, 마지막 칸은 멈춘 모습과 합쳐짐)
  //   + shutter.roll_up 4(잠김·올라감 그림을 섞어 판을 21px씩 올린 칸, 마지막 칸은 key.back 멈춘 모습과 합쳐짐). 손그림 0칸.
  //   60 > 48: 2/2-b·2/2-c1이 더한 16칸 중 손그림은 1칸(꽂힌 깃털)이고 나머지는 anchor 재사용·자리 옮김·섞은 칸이다.
  // 시트 2/2-c2(곁가지 실패, 폴백·장난감): 반응 +15 = duct.warm_puff 2(분홍 물결 선) + suck_pole 2(관 오므림 1·2px + lav 줄)
  //   + dryer_3.gulp_pole 1(회전은 대기 반복 칸을 50ms로 재사용, 들썩 2px만 새 칸) + soap_vending.spill_boxes 5(진열창 상자 그림을 자리만 옮김)
  //   + spill_coin 5(은색 동전 서기·눕기 2모양이 손그림, 나머지 자리 옮김). 손그림 2칸.
  //   75 > 48: 2/2-b부터 붙은 31칸(44 → 75) 중 손그림은 3칸(깃털·동전 2모양)이다. 칸 수는 많아도 그리는 시간은 거의 0이고, 시트 크기만 는다.
  // #764 후속(Mia #935 1-1): 반응 +2 = ズッシー shutter_grab 2(잡기·끙, 손그림 2칸). 💥 셔터에서 실루엣(주황 몸)이 나와 "걷다 넘어짐"으로 읽혀서 그렸다.
  //   77 > 48: 이 2칸은 처음부터 설계(3절 10번 "손잡이 잡고 2칸")에 있던 칸이고, 시트 2/2에서 빠뜨린 것이다(Luna).
  // #935 S3(묶음 1 어려움, PM 결정 (나)): 반응 +7 = duct.sock_through 7(말랑한 양말 혹 가로 1·세로 1 손그림 2칸을
  //   lump_travel 길 + lump_pop 꼬리 자리에 찍음, 꼬리는 2자리). 각진 열쇠 혹을 그대로 쓰면 S5(패가 넓다)가 흐려져서 모양만 새로 그렸다.
  // v2(#1031 화면 JSON PR #1086, 칸 #1067): 옛 판 시트를 갈아엎었다. 84/17 → 55/23. 뺀 것: 덕트 혹·양말 혹, 열쇠 든 둥지·빨림, 틈 속 머리,
  //   까치 내려다보기·부리 열쇠·뒤돌기·날아 듦·털썩, 둥지 모자·깃털, 역회전 시작, 덕트 바람·빨림(설계 9-3). 남긴 것: 부르르·날아 나감, glint·nudge,
  //   roll_up, 건조기 burst·sock_head·gulp_pole, 자판기 spill_boxes·spill_coin(+2칸: 동전이 `coin` 상자 안까지 더 굴러감), ズッシー shutter_grab 2, プピ 4.
  //   더한 것: washer.spin 6(N6 두 칸 × 1px 흔들기), towel.fall 4(N7 뒤집음 자리), burst_out 2(N7 젖음 자리), gap.towel_slip 2·towel_cover 1(N8).
  //   이 PR에서 새로 그린 손그림은 0칸이다(전부 #1067 칸 자리 옮김·색 바꿈). 기본 23 = 멈춘 모습·대기 반복·든 칸(조는 까치 z 떠오름,
  //   수건 덕트 두 모습·바닥 두 모습·N10 두 장, 세탁기 세 모습 + 동전 떨림, 바닥 동전, 셔터·틈·둥지·건조기 회전·자판기). 든 칸은 이 PR부터 기본 칸으로 센다. 55 > 48 경고: 반응 칸 대부분이 옛 판에서 남긴 장난감(건조기·자판기 22칸)이다.
  // #1067 N9: 반응 +4 = gap.towel_drag 4(뭉치 20×8 손그림 1칸 + O1 열쇠를 자리·출렁·반짝만 바꿔 네 자리). 쭉이 `pull_back`은 stretch 칸 재사용이라 0.
  // #1067 N11: 반응 +5 = towel.face 3(얼굴 덮은 수건 손그림 1칸을 내려앉기·멈춤·흘러내림 세 자리, 머리 위 anchor) + towel.slide 3(N7 뒤집음 자리)
  //   − towel.fall 1(떨어짐 끝 두 칸 "가슴 앞·바닥 더미"를 빼고 머리 위에서 멈춤). 이 PR 손그림은 N11 1칸이다.
  // #1136 C3 다시 짜기(설계 16-6): 반응 −4 = towel.face 3·towel.slide 3·옛 towel.fall 3을 빼고 ① towel.fall 5(N7 뒤집음 덕트 → 바닥 더미 자리).
  //   기본 그대로 23 = 덕트 위 늘어짐(N1 loose, 까치 간 뒤 덕트 위 수건 상태가 없음) −1 + 흠뻑 더미(N12 웅덩이 + N3 젖음, burst_out 끝 칸과 같음) +1. 손그림 0칸.
  // #1093 C7 ⓒ: 반응 +2 = washer.coin_pop 2(N5 낀 동전을 3px·1px 올린 자리. 홈 속 아래 2줄로 원판을 닫은 것만 다르고 손그림 0칸).
  // v3(#1181 화면 JSON PR): 시트를 v3 정적 모습으로 갈았다. 66/23 → 36/31. 뺀 것: 수건·1번 세탁기 물건과 anim 전부(towel.*, washer.*),
  //   까치 부르르·날아 나감, gap.towel_*. 남긴 것: gap.glint·nudge, roll_up, 건조기·자판기 장난감. 기본 31 = 자는 까치 + 문 옷걸이 z 4,
  //   둥지 + 병뚜껑 별 4, 걸린 옷걸이 까딱 3 + 바닥 세모·납작 + 든 칸 둘, 선반 까치 셋, 쓰러진 옷걸이, 바닥 열쇠 둘 + 든 칸, 100엔 든 칸,
  //   반환구 100엔 자판기 등. 이 PR 손그림 0칸(전부 #1212~#1226 칸). v3 새 anim은 다음 시트 PR에서 반응 칸으로 더한다.
  // v3 시트 PR 1/3(R1~R3 anim): 36 → 51(> 48 경고). +15 = ギャッ 둥지 1, fall_hook 반쯤 떨어진 옷걸이 1(까딱 칸은 반복 칸과 같음),
  //   fly_shelf 날기 9(화면 1 날기 두 포즈 옮겨 찍기·뒤집기, 둥지 → 옷걸이 오른쪽 밖 → 바구니 길이 약 150px라 R3 칸당 ≤ 21px),
  //   hanger.drop 떨어지는 세모 4(H1 옮겨 찍기). flatten은 멈춘 모습 칸 둘이라 0. 손그림 0칸.
  // v3 시트 PR 2/3(R4·R4'·R6·T7 anim): 51 → 76(> 48 경고). +25: hook_drag 4(#1230), lean 챔질 자리 4·반짝 2(#1235),
  //   peek 뒤집은 내려다보기 1·snatch 날기 3 + 채 감 1·fly_basket 날기 3(#1240), key_fall 세운 열쇠 2·key_drop 부리 열쇠 3(옮겨 찍기),
  //   gya_basket 1·snub 뒤집은 열쇠 문 칸 1. 끝 칸(바닥 열쇠·바구니 까치·쓰러진 옷걸이)은 멈춘 모습 칸이라 0. 손그림 0칸.
  // v3 시트 PR 3/3(진입 + 날기 길): 76 → 89(> 48 경고). +13: key_slip 11(든 칸 떨어짐 3 + O1 바닥 미끄러짐 7 + 셔터 밑 1, 끝 칸은 gap 멈춘 모습),
  //   intro_carry 장대 끝 든 칸 1, fly_shelf 시계 비켜 가는 날기 +1(9 → 10자리, Luna #1241 리뷰). intro_open(올라감 그림)·roll_down(roll_up 칸
  //   거꾸로 + 잠김)은 있는 칸과 같아 0. 손그림 0칸.
  // R2 덕트 흔들림(#1181 10-2 K1 그림 조건): 89 → 93(> 48 경고). +4 = dryer_3.duct_shake 4(배경 덕트를 옮겨 찍은 칸, 손그림 0칸).
  // R2 덕트 먼지(#1181 진마씨 선택지 A, R2 단서): 93 → 94(> 48 경고). +1 = duct_shake ⑤ 혹 가라앉음 + 흩어진 먼지(공용 puff 색 바꿈, 손그림 0칸).
  // R1·R2 고칠 안 K7·K8(#1243, 설계 13절): 반응 칸 94 그대로. 옷걸이 칸 10개에 깃털을 합성(다시 칠함, 칸 수 0)하고 빈 부리 멈춘 모습을
  //   smug → ギャッ(gya_basket과 같은 칸)으로. 기본 칸 31 → 33: 집은 뒤(`hanger.picked`) 깃털 없는 바닥 세모·납작 2. 손그림 0칸.
  // 새 R1 거꾸로 문 옷걸이(#1323, 설계 14절, 진마씨 Ⓒ): 94 → 95(> 48 경고). +1 = fall_hook ③ 옆으로 누운 칸(H5를 90° 돌림, 손그림 0칸).
  //   ① 문 칸(z 반복 4칸)·② 빠진 칸은 같은 칸을 180° 돌려 다시 구움(칸 수 0).
  // 새 R1 ② 깔고 자는 까치(#1323, 설계 15절): 반응 칸 95 그대로(ギャッ 칸 33 자리만 y −8, 새 칸 0).
  // 새 R1 ② + 세로 덕트 쿵 R2(#1323, 설계 15-5·15-8 ①): 기본 칸 33 → 34. +1 = `duct` 멈춘 모습(배경 세로 덕트를 옮겨 찍은 칸, 손그림 0칸).
  // R3 T4 세모 걸림(#1243 묶음 6 고칠 안 ②, 설계 16-7): 95 → 96(> 48 경고). +1 = gap.triangle_jam J2(바닥 세모 칸 12를 틈 자리 82,219에 옮겨 찍기 + O1, 손그림 0칸).
  // #1574 p2-2 동전 사이 칸: 96 → 97(> 48 경고). +1 = spill_coin 서 있는 동전을 429와 396 사이 411에 한 번 더 찍음(손그림 0칸, 120ms → 60 + 60).
  laundromat: { cells: 97, base: 34 },
};

/** 캐릭터 시트에서 반응 비용이 아닌 anim(가만히·걷기·올라서기·들기·공용). */
const CHAR_BASE = new Set(['idle', 'walk', 'step_up', 'hold']);
const isCharBase = (name: string): boolean => CHAR_BASE.has(name) || name.startsWith('common.');

type AnimRef = [target: string, name: string];

/** 화면 데이터가 부르는 `common.*` 아닌 `anim` 참조. `uniqueReactions`(코어)와 같은 자리를 본다. */
function animRefs(screen: ScreenData): AnimRef[] {
  const out = new Map<string, AnimRef>();
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') {
      const a = (v as Record<string, unknown>).anim;
      if (Array.isArray(a) && typeof a[0] === 'string' && typeof a[1] === 'string' && !a[1].startsWith('common.'))
        out.set(`${a[0]}\0${a[1]}`, [a[0], a[1]]);
      Object.values(v).forEach(walk);
    }
  };
  walk([screen.rules, screen.fallbacks, screen.onEnter, screen.spots]);
  return [...out.values()];
}

/** 진짜 `step`이 캐릭터에게 준 `common.*` 아닌 연출: 이름 → 캐릭터들. `@자리`·`self`를 풀 때 쓴다. */
function playedBy(screen: ScreenData, chars: CharactersData): Map<string, Set<string>> {
  const who = new Set(Object.keys(screen.start.at));
  const out = new Map<string, Set<string>>();
  eachStep(screen, chars, (_s, _a, r) => {
    for (const e of r.events) {
      if (e.type !== 'anim' || !who.has(e.target) || e.name.startsWith('common.')) continue;
      if (!out.has(e.name)) out.set(e.name, new Set());
      out.get(e.name)!.add(e.target);
    }
  });
  return out;
}

interface R1Input {
  screen: ScreenData;
  objects: SceneArtMeta | null;
  sheets: Record<string, SpriteMeta>;
  /** `@자리`·`self` 연출 이름 → 그 연출을 실제로 받은 캐릭터. */
  played: Map<string, Set<string>>;
}

interface R1Result {
  /** 새 칸 N(모든 시트 합). */
  cells: number;
  /** 시트별 새 칸: 캐릭터 이름 또는 `objects`. */
  bySheet: Record<string, number>;
  /** 물건 시트 기본 칸 K. */
  base: number;
  /** `common.*` 아닌 이름 수 M(하한 판정은 코어 `uniqueReactions`). */
  names: number;
  /** 물건 시트에서 기본 칸도 반응 칸도 아닌 칸 번호. 비어 있어야 한다. */
  unclassified: number[];
}

function r1Cells({ screen, objects, sheets, played }: R1Input): R1Result {
  const refs = animRefs(screen);
  const charCells = new Map<string, Set<number>>();
  const objCells = new Set<number>();
  const addChar = (char: string, name: string): void => {
    const sheet = sheets[char];
    const anim = sheet?.anims[name];
    if (!anim || isCharBase(name)) return;
    if (!charCells.has(char)) charCells.set(char, new Set());
    for (const f of anim.frames) charCells.get(char)!.add(f);
  };
  for (const [target, name] of refs) {
    if (target in sheets || target in screen.start.at) addChar(target, name);
    else if (target.startsWith('@') || target === 'self') {
      const who = played.get(name) ?? new Set(Object.keys(sheets).filter((c) => sheets[c]!.anims[name]));
      for (const c of who) addChar(c, name);
    } else {
      // n번째 변형(`이름#k`, #765)도 같은 줄이 부른다. 두 번째부터 나오는 짧은 판(`burst#2`)의 칸도 반응 칸이다.
      const key = `${target}.${name}`;
      for (const [k, anim] of Object.entries(objects?.anims ?? {})) {
        if (k !== key && !k.startsWith(`${key}#`)) continue;
        for (const f of anim.frames) objCells.add(f);
        for (const v of anim.variants ?? []) for (const f of v.frames) objCells.add(f);
      }
    }
  }
  // 캐릭터 기본 칸은 시트 안에서 뺀다(같은 칸 번호를 기본 anim이 쓰면 반응 비용이 아니다. seesaw_stomp 16 = step_up).
  for (const [char, set] of charCells) {
    for (const [name, a] of Object.entries(sheets[char]!.anims)) if (isCharBase(name)) for (const f of a.frames) set.delete(f);
  }
  const objBase = new Set<number>();
  for (const o of objects?.objects ?? []) {
    if (o.effect !== undefined) continue;
    const pics = [o.default, ...(o.states ?? [])];
    for (const p of pics) {
      if (p.frame !== null) objBase.add(p.frame);
      if (p.carry !== undefined) objBase.add(p.carry);
      for (const f of p.loop?.frames ?? []) objBase.add(f);
    }
    for (const f of Object.values(o.tilt?.frames ?? {})) objBase.add(f);
    if (o.overlay) objBase.add(o.overlay.frame);
  }
  for (const f of objBase) objCells.delete(f);
  const bySheet: Record<string, number> = {};
  for (const [char, set] of [...charCells].sort(([a], [b]) => a.localeCompare(b))) bySheet[char] = set.size;
  bySheet.objects = objCells.size;
  const total = objects?.frames.length ?? 0;
  const unclassified: number[] = [];
  for (let i = 0; i < total; i++) if (!objBase.has(i) && !objCells.has(i)) unclassified.push(i);
  return {
    cells: Object.values(bySheet).reduce((a, b) => a + b, 0),
    bySheet,
    base: objBase.size,
    names: new Set(refs.map(([, n]) => n)).size,
    unclassified,
  };
}

const sheets: Record<string, SpriteMeta> = Object.fromEntries(
  readdirSync(join(ROOT, 'public', 'sprites'))
    .filter((f) => f.endsWith('-base.json'))
    .map((f) => [f.replace(/-base\.json$/, ''), load('public', 'sprites', f) as SpriteMeta]),
);

const objectsOf = (id: string): SceneArtMeta | null => {
  const p = join(ROOT, 'public', 'scenes', `${id}-objects.json`);
  return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as SceneArtMeta) : null;
};

const screens = readdirSync(join(ROOT, 'content', 'screens'))
  .filter((f) => f.endsWith('.json') && f !== 'order.json')
  .map((f) => load('content', 'screens', f) as ScreenData);

const inputOf = (screen: ScreenData): R1Input => ({
  screen,
  objects: objectsOf(screen.id),
  sheets,
  played: playedBy(screen, characters),
});

describe('R1 새 칸 예산 (ADR-0422)', () => {
  it.each(screens.map((s) => [s.id, s] as const))('%s: 장부와 같고 분류 안 된 칸이 없다', (id, screen) => {
    const r = r1Cells(inputOf(screen));
    const parts = Object.entries(r.bySheet).map(([k, v]) => `${k} ${v}`).join(', ');
    console.info(`[${id}] R1 새 칸 ${r.cells}/${R1_CELL_CAP}, 이름 ${r.names}, 기본 칸 ${r.base} (${parts})`);
    if (r.cells > R1_CELL_CAP) console.warn(`[${id}] 경고: R1 새 칸 ${r.cells} > ${R1_CELL_CAP}. PR에 이유를 적어 주세요(ADR-0422 2절)`);
    // 분류 안 된 칸: 시트에 새 키가 생겼거나, 화면 데이터가 안 부르는 물건 anim이 있다(코드가 직접 부르는 anim 포함).
    expect(r.unclassified, `${id}: 물건 시트에서 기본 칸도 반응 칸도 아닌 칸`).toEqual([]);
    expect({ cells: r.cells, base: r.base }, `LEDGER['${id}']를 이 숫자로 맞춰 주세요`).toEqual(LEDGER[id]);
  });

  it('LEDGER에 없는 화면 이름이 없다', () => {
    const ids = new Set(screens.map((s) => s.id));
    for (const id of Object.keys(LEDGER)) expect(ids.has(id), id).toBe(true);
  });

  const nest = screens.find((s) => s.id === 'magpie_nest')!;

  it('시트별로 ADR-0422 손 계산과 같다 (magpie_nest)', () => {
    // `@seesaw_left` launch_to_hook은 쭉·삑 둘 다 받는다. 묵직이 seesaw_stomp는 step_up·common.stomp 칸을 다시 이어 0칸.
    expect(r1Cells(inputOf(nest)).bySheet).toEqual({ jjuk: 7, mukjik: 0, ppik: 8, objects: 35 });
  });

  it('물건 anim의 variants 칸을 센다', () => {
    const objects = structuredClone(objectsOf('magpie_nest')!);
    for (const a of Object.values(objects.anims)) delete a.variants;
    const r = r1Cells({ ...inputOf(nest), objects });
    // 땅 위 까치 peck 3칸 + ruffle 3칸이 빠지고, 그 칸은 분류 안 된 칸이 된다.
    expect(r.bySheet.objects).toBe(35 - 6);
    expect(r.unclassified).toEqual([32, 33, 34, 38, 39, 40]);
  });

  it('기울기·앞면 칸은 기본 칸이다', () => {
    const objects = structuredClone(objectsOf('magpie_nest')!);
    const seesaw = objects.objects.find((o) => o.key === 'seesaw')!;
    const basket = objects.objects.find((o) => o.key === 'basket')!;
    delete seesaw.tilt;
    delete basket.overlay;
    const r = r1Cells({ ...inputOf(nest), objects });
    // 13·14는 plank_bounce 첫 칸이라 반응으로 넘어가고(+2), 16은 아무 데도 안 잡힌다.
    expect(r.base).toBe(17 - 3);
    expect(r.bySheet.objects).toBe(35 + 2);
    expect(r.unclassified).toEqual([16]);
  });

  it('화면 데이터가 안 부르는 물건 anim이 있으면 분류 검사가 잡는다', () => {
    // 화면 데이터의 `long_johns.flutter`를 시트에 없는 이름으로 바꾸면, 시트의 flutter 칸 49~51을 아무도 안 부른다.
    const screen = JSON.parse(JSON.stringify(nest).replaceAll('"long_johns","flutter"', '"long_johns","flutter_gone"')) as ScreenData;
    expect(animRefs(screen).some(([t, n]) => t === 'long_johns' && n === 'flutter_gone')).toBe(true);
    const r = r1Cells({ ...inputOf(nest), screen });
    expect(r.unclassified).toEqual([49, 50, 51]);
  });

  it('`@자리` 연출을 아무도 안 받으면 그 이름을 가진 캐릭터 모두로 센다', () => {
    const r = r1Cells({ ...inputOf(nest), played: new Map() });
    // launch_to_hook은 쭉·삑 시트에만 있다. 묵직이 시트에는 없어 0칸 그대로다.
    expect(r.bySheet).toEqual({ jjuk: 7, mukjik: 0, ppik: 8, objects: 35 });
  });
});
