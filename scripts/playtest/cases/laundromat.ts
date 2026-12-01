// `laundromat`(화면 3) v2 「젖은 수건 사슬」 프레임 사례(#1031, 설계 `docs/design/screens/laundromat-v2.md`).
// 행동·대사는 `cases.test.ts`가 지금 JSON으로 본다. 그림은 시트(`public/scenes/laundromat-objects.json`)가 v2 states·anim을 붙인 뒤 찍는다.
// 사례 ID 앞머리: `try-tN-`(1절 그럴듯한 첫 시도 T1~T7), `aha-N-`(7절 정답 길 박자, N = 클릭 번호), `put-`(내려놓기),
// `toy-`(폴백·곁가지), `decoy-`(미끼, ADR-0761 H4). 든 물건 행동(`item`)은 `plan.ts` `planItem`이 HUD 얼굴 칸·대상 탭으로 바꾼다.
// `idle`(대기 loop)은 시트 1/2(#937)의 `magpie` loop(2500·150·300ms)로 잰다. 로컬 캡처(2026-11-25)에서 첫 loop 움직임은
// 카드 닫고 4350~4800ms였다. 그래서 창을 6000ms로 둔다.
import type { Action } from '../../../src/core/puzzle/types.ts';
import type { FrameCase } from './types.ts';

const WAKE: Action = { char: 'ppik', verb: 'squeak', target: 'magpie' };
const COIN: Action = { char: 'mukjik', verb: 'stomp', target: 'soap_vending' };
const STOMP_TOWEL: Action = { char: 'mukjik', verb: 'stomp', target: 'towel' };
const PICK_TOWEL: Action = { char: 'jjuk', verb: 'stretch', target: 'towel' };
const LOAD: Action = { char: 'jjuk', verb: 'item', target: 'washer', item: 'towel' };
const PICK_COIN: Action = { char: 'jjuk', verb: 'stretch', target: 'coin' };
const STICK: Action = { char: 'jjuk', verb: 'item', target: 'washer', item: 'coin' };
const GO: Action = { char: 'ppik', verb: 'squeak', target: 'washer' };
const DRAG: Action = { char: 'jjuk', verb: 'item', target: 'gap', item: 'towel' };

/** 설계 16-2절 `solution` 순서(C3 B: 수건은 까치와 같이 떨어지고 ⑧ 쿵은 짜기). 단계별 앞 상태(`pre`)를 여기서 자른다. */
const UP_TO_TOWEL_HELD = [WAKE, PICK_TOWEL];
const UP_TO_STUCK = [WAKE, COIN, PICK_TOWEL, LOAD, PICK_COIN, STICK];
const UP_TO_SOAKED = [...UP_TO_STUCK, GO];
const UP_TO_WET = [...UP_TO_SOAKED, STOMP_TOWEL];

const CASES: FrameCase[] = [
  // 진입·대기
  { id: 'enter', why: '진입: 셔터 ガタン → 틈 너머 길바닥 열쇠 반짝 → プピ enter. 목표(열쇠)와 덕트 위 수건 깔고 조는 까치가 첫 3초에 같이 보이는가' },
  { id: 'idle', why: '대기: 창 너머 까치가 가끔 갸웃(멈춘 모습 loop). 다른 물건은 가만히 있는가', minMs: 6000, every: 150 },

  // 1절 그럴듯한 첫 시도 T1~T7
  { id: 'try-t1-poke', action: { char: 'jjuk', verb: 'stretch', target: 'gap' }, says: 'laundromat.gap_poke', why: 'T1 핵심 빗나감: 집게가 패를 밀어 열쇠가 톡 멀어졌다 돌아옴 → 엉덩방아(-1). "장대로는 밀기만"이 읽히는가. 비켜 선 사람이 틈을 가리지 않는가(#1086)' },
  {
    id: 'try-t1-poke-again',
    pre: [{ char: 'jjuk', verb: 'stretch', target: 'gap' }],
    action: { char: 'jjuk', verb: 'stretch', target: 'gap' },
    says: 'laundromat.gap_poke_again',
    why: 'T1 두 번째 「いてて…つつくと逃げるわ」. 게이지가 두 칸 줄었는가',
  },
  { id: 'try-t2-shutter', action: { char: 'mukjik', verb: 'stomp', target: 'shutter' }, says: 'laundromat.shutter_stomp', why: 'T2: ズッシー × 셔터. 열쇠가 있어야 한다(목표 확인)' },
  {
    id: 'try-t2-shutter-again',
    pre: [{ char: 'mukjik', verb: 'stomp', target: 'shutter' }],
    action: { char: 'mukjik', verb: 'stomp', target: 'shutter' },
    says: 'laundromat.shutter_stomp_again',
    why: 'T2 두 번째. 목표를 다시 말하는가',
  },
  { id: 'try-t3-reach-towel', action: PICK_TOWEL, says: 'laundromat.towel_reach', why: 'T3: 장대가 천장 덕트 위 수건까지 못 닿아 부들부들. "높다"까지만 읽히는가(16-7)' },
  { id: 'try-t4-towel-held', action: STOMP_TOWEL, says: 'laundromat.towel_held', why: 'T4: 까치가 앉은 채 쿵 → 수건이 출렁하는데 까치가 꽉 붙듦(-1). "까치를 먼저 비켜야"가 읽히는가' },
  { id: 'try-t5-dry-towel', pre: UP_TO_TOWEL_HELD, action: DRAG, says: 'laundromat.gap_towel_slip', why: 'T5 핵심 빗나감: 마른 수건이 열쇠 위를 팔랑 지나쳐 빈 수건만 돌아옴(N8 마른 색). "가볍다"가 읽히는가' },
  {
    id: 'try-t5-dry-towel-again',
    pre: [...UP_TO_TOWEL_HELD, DRAG],
    action: DRAG,
    says: 'laundromat.gap_towel_slip_again',
    why: 'T5 두 번째 「ペラペラやもんな」. 세탁기 줄로 눈이 가는가',
  },
  { id: 'try-t6-coin-empty', pre: [COIN, PICK_COIN], action: STICK, says: 'laundromat.washer_coin_wait', why: 'T6: 빈 통에 동전을 넣으려다 멈칫, 동전은 손에 그대로. 막다른 상태 막기' },
  { id: 'try-t7-washer-stomp', pre: UP_TO_STUCK, action: { char: 'mukjik', verb: 'stomp', target: 'washer' }, says: 'laundromat.washer_thud', why: 'T7: 낀 동전이 1px 떨렸다 멈춤, 발 저림(-1). "바깥 쿵으로는 모자라다"가 읽히는가' },

  // 7절 정답 길 박자
  { id: 'aha-1-wake', action: WAKE, says: 'laundromat.magpie_startle', why: '클릭 1: 조는 까치가 プピッ에 공중으로 튀었다가 날아감, 깔고 있던 수건이 같이 떨어져 바닥 더미로(16-1 C3\'). 덕트 위에 수건이 안 남는가' },
  { id: 'aha-1-wake-towel', action: { char: 'ppik', verb: 'squeak', target: 'towel' }, says: 'laundromat.magpie_startle', why: '클릭 1 다른 길(towel_wake): 까치 옆 수건에 プピッ = 같은 결과' },
  { id: 'aha-2-coin', action: COIN, says: 'laundromat.soap_stomp', why: '클릭 2: spill_coin + 동전이 바닥에(재사용). 동전 그림(5×3)이 1배에서 보이는가' },
  { id: 'aha-4-load', pre: UP_TO_TOWEL_HELD, action: LOAD, says: 'laundromat.washer_load', why: '클릭 4: 든 수건을 문 열린 통에(N4). 손의 수건이 통으로 옮겨 가는가(두 장 안 됨)' },
  { id: 'aha-6-stick', pre: UP_TO_STUCK.slice(0, -1), action: STICK, says: 'laundromat.washer_coin_stick', why: '클릭 6: 동전이 반쯤 들어가다 카칫 멈춤(N5 떨림 loop)' },
  { id: 'aha-7-go', pre: UP_TO_STUCK, action: GO, says: 'laundromat.washer_puff_go', every: 150, why: '클릭 7(16-13): プピ가 세탁기 오른쪽 옆까지 걸어감(walkUp) → 보풀이 홈에서 날아가고 동전이 가라앉음(lint_blow) → 짧은 부르르 → 문 닫힘·유리 너머 수건 회전(N6) → 탈수 전에 문 벌컥, 흠뻑 수건 철퍽(N7 젖은 색) + 웅덩이(N12). 바닥 수건이 회전보다 먼저 나타나지 않는가(#1084)' },
  { id: 'aha-8-wring', pre: UP_TO_SOAKED, action: STOMP_TOWEL, says: 'laundromat.towel_wring', why: '클릭 8(16-8): ズッシー가 흠뻑 수건을 밟자 물이 バシャッ, 웅덩이가 꺼지고 이름이 ぬれたタオル로. 짜기로 읽히는가' },
  {
    id: 'aha-10-clear',
    pre: [...UP_TO_WET, PICK_TOWEL],
    action: DRAG,
    says: 'laundromat.clear_key',
    every: 150,
    why: '클리어(7-1절, H6 8초 안): 젖은 수건이 열쇠를 덮고(N8 젖은 색) → 끌어옴, 패가 수건 끝에 대롱(N9) → ノビー 「取ったで！」 → 셔터 roll_up. 비켜 선 ズッシー가 틈을 가리지 않는가(#1086). 클리어 카드 프레임은 진마씨께 보이는 자료에서 뺀다',
  },

  // 내려놓기(HUD 쭉이 얼굴 칸)
  { id: 'put-towel', pre: UP_TO_TOWEL_HELD, action: { char: 'jjuk', verb: 'item', target: 'towel', item: 'towel' }, why: '내려놓기: 수건이 쭉이 몸 앞 바닥에 놓임(#1066). 장대 끝에서 바닥으로 튀지 않는가' },
  { id: 'pick-coin', pre: [COIN], action: PICK_COIN, every: 100, why: '집기(#1098): 장대 끝에 동전이 얹히는 틱에 쭉이 얼굴 칸 왼쪽 배지(2배, 0.5초 hint 테두리), 집기 연출이 끝나면 라벨 자리에 `100円玉を持った`' },
  { id: 'put-coin', pre: [COIN, PICK_COIN], action: { char: 'jjuk', verb: 'item', target: 'coin', item: 'coin' }, why: '내려놓기: 동전(24px 상자)이 순간이동처럼 보이지 않는가(#1075 Luna 우려)' },

  // 곁가지·폴백
  { id: 'toy-reach', action: { char: 'jjuk', verb: 'stretch', target: 'magpie' }, says: 'laundromat.reach', why: 'ノビー × 까치: 높은 창까지 못 닿음' },
  { id: 'toy-reach-again', pre: [{ char: 'jjuk', verb: 'stretch', target: 'magpie' }], action: { char: 'jjuk', verb: 'stretch', target: 'magpie' }, says: 'laundromat.reach_again', why: '두 번째 「タオルの上で寝てるやん」. 수건 깔고 자는 게 그림과 같이 읽히는가' },
  { id: 'toy-towel-stomp-floor', pre: [WAKE], action: STOMP_TOWEL, says: 'laundromat.towel_stomp', why: '바닥 마른 수건 쿵: 툭 튐, 「乾いてると軽いな」' },
  { id: 'toy-towel-puff', pre: [WAKE], action: { char: 'ppik', verb: 'squeak', target: 'towel' }, says: 'laundromat.towel_puff', why: '마른 수건이 プピッ에 들썩: 가볍다(T5 앞 단서)' },
  { id: 'toy-towel-stomp-wet', pre: UP_TO_WET, action: STOMP_TOWEL, says: 'laundromat.towel_stomp_wet', why: '짠 수건을 또 쿵(16-4-1): 더 안 나오고 1px만 떤다. 물 튐이 없는가(막다른 상태 막기 확인)' },
  { id: 'try-soaked-pick', pre: UP_TO_SOAKED, action: PICK_TOWEL, says: 'laundromat.towel_heavy', why: 'C8\' A: 흠뻑 수건을 집으려다 못 듦. 집는 시늉 + 수건 1px 떨기. "무겁다"까지만 읽히는가' },
  {
    id: 'try-soaked-pick-again',
    pre: [...UP_TO_SOAKED, PICK_TOWEL],
    action: PICK_TOWEL,
    says: 'laundromat.towel_heavy_again',
    why: 'C8\' A 두 번째 「水、吸いすぎやで」. 웅덩이와 같이 "물을 빼야"로 읽히는가',
  },
  { id: 'try-soaked-washer', pre: UP_TO_SOAKED, action: { char: 'jjuk', verb: 'stretch', target: 'washer' }, says: 'laundromat.washer_after_soak', why: 'C8\' C: 흠뻑 수건이 나온 뒤 빈 통을 찌름. 빈 통 폴백(何か入れなあかんな)이 안 나오는가' },
  { id: 'toy-towel-puff-soaked', pre: UP_TO_SOAKED, action: { char: 'ppik', verb: 'squeak', target: 'towel' }, says: 'laundromat.towel_puff_wet', why: 'C8\' D: 흠뻑 수건도 꿈쩍 안 함' },
  { id: 'toy-towel-puff-wet', pre: UP_TO_WET, action: { char: 'ppik', verb: 'squeak', target: 'towel' }, says: 'laundromat.towel_puff_wet', why: '젖은 수건은 꿈쩍 안 함: 무겁다' },
  { id: 'toy-towel-in-wet', pre: [...UP_TO_WET, PICK_TOWEL], action: LOAD, says: 'laundromat.washer_wet_again', why: '젖은 수건을 또 빨려 함' },
  { id: 'toy-washer-puff-empty', action: GO, says: 'laundromat.washer_puff_empty', why: 'T8 빈 통(16-13-4): 원거리 그대로, 통은 안 떨고 「風が出ただけです」' },
  { id: 'toy-washer-poke-full', pre: [...UP_TO_TOWEL_HELD, LOAD], action: { char: 'jjuk', verb: 'stretch', target: 'washer' }, says: 'laundromat.washer_poke_full', why: '수건 든 통을 빈손으로 찌름(`washer_poke_full`, #1112 C6 길 B): 「お金入れな回らへん」. 빈 통 줄이 안 나오는가' },
  { id: 'toy-washer-poke-coin', pre: UP_TO_STUCK, action: { char: 'jjuk', verb: 'stretch', target: 'washer' }, says: 'laundromat.washer_poke_coin', why: '낀 동전을 장대로 누름 → 다시 튀어나옴' },
  { id: 'toy-washer-stretch', action: { char: 'jjuk', verb: 'stretch', target: 'washer' }, says: 'laundromat.washer_stretch', why: '폴백: 빈손으로 통을 찌름' },
  { id: 'toy-vend-empty', pre: [COIN], action: COIN, says: 'laundromat.soap_stomp_empty', why: '동전이 더 안 나옴(-1)' },
  { id: 'toy-coin-stomp', pre: [COIN], action: { char: 'mukjik', verb: 'stomp', target: 'coin' }, says: 'laundromat.coin_stomp', why: '폴백: 동전 쿵, 톡 튐' },
  { id: 'toy-coin-squeak', pre: [COIN], action: { char: 'ppik', verb: 'squeak', target: 'coin' }, says: 'laundromat.coin_squeak', why: '폴백: 동전에 プピッ' },
  { id: 'toy-item-miss', pre: [COIN, PICK_COIN], action: { char: 'jjuk', verb: 'item', target: 'shutter', item: 'coin' }, says: 'laundromat.hands_full', why: 'ⓕ 든 물건을 엉뚱한 데 씀 → 부들부들 + 「サオがふさがってる」(공용 item_miss 대신, #1093 2-3). 동전이 손에 그대로인가' },
  { id: 'toy-hands-full-towel', pre: [WAKE, COIN, PICK_COIN], action: { char: 'jjuk', verb: 'item', target: 'towel', item: 'coin' }, says: 'laundromat.hands_full', why: 'ⓕ 2-2·2-3 공통 벽: 동전을 든 채 바닥 수건. 장대를 못 쓰는 이유가 보이는가' },
  { id: 'toy-nest-reach', pre: [WAKE], action: { char: 'jjuk', verb: 'stretch', target: 'magpie' }, says: 'laundromat.nest_reach', why: 'H1 빈 둥지: 까치가 간 뒤 ノビー × 둥지. 까치 그림이 다시 안 나오고 빈 둥지만 남는가' },
  { id: 'toy-nest-stomp', pre: [WAKE], action: { char: 'mukjik', verb: 'stomp', target: 'magpie' }, says: 'laundromat.nest_stomp', why: 'H1 빈 둥지 쿵: 수건이 이미 같이 떨어져 아무것도 안 흔들림' },
  { id: 'toy-gap-stomp', action: { char: 'mukjik', verb: 'stomp', target: 'gap' }, says: 'laundromat.gap_stomp', why: '폴백: 틈 앞 쿵 → 셔터 덜컹 + 열쇠 톡' },
  { id: 'toy-gap-squeak', action: { char: 'ppik', verb: 'squeak', target: 'gap' }, says: 'laundromat.gap_squeak', why: '폴백: 틈 밖 메아리만' },
  { id: 'toy-shutter-hook', action: { char: 'jjuk', verb: 'stretch', target: 'shutter' }, says: 'laundromat.shutter_hook', why: 'ノビー × 셔터' },
  { id: 'toy-shutter-squeak', action: { char: 'ppik', verb: 'squeak', target: 'shutter' }, says: 'laundromat.shutter_squeak', why: 'プピ × 셔터' },
  { id: 'toy-magpie-stomp', action: { char: 'mukjik', verb: 'stomp', target: 'magpie' }, says: 'laundromat.magpie_stomp', why: '폴백: 가게가 흔들려도 까치는 안 깸' },
  { id: 'toy-dryer-stomp', action: { char: 'mukjik', verb: 'stomp', target: 'dryer_3' }, says: 'laundromat.dryer_stomp', why: '장난감(X자 테이프 건조기): 쿵' },
  { id: 'toy-dryer-stretch', action: { char: 'jjuk', verb: 'stretch', target: 'dryer_3' }, says: 'laundromat.dryer_stretch', why: '장난감: ノビー × 건조기' },
  { id: 'toy-dryer-squeak', action: { char: 'ppik', verb: 'squeak', target: 'dryer_3' }, says: 'laundromat.dryer_squeak', why: '장난감: プピ × 건조기' },

  // 미끼(ADR-0761 H4): 자판기 둘(쿵은 정답 클릭 2)
  { id: 'decoy-soap-stretch', action: { char: 'jjuk', verb: 'stretch', target: 'soap_vending' }, says: 'laundromat.soap_stretch', why: '미끼: ノビー × 자판기' },
  { id: 'decoy-soap-squeak', action: { char: 'ppik', verb: 'squeak', target: 'soap_vending' }, says: 'laundromat.soap_squeak', why: '미끼: プピ × 자판기' },
];

export default CASES;
