// `laundromat`(화면 3) v3 「カササギとハンガー」 프레임 사례(#1181, 설계 `docs/design/screens/laundromat-v3.md`, 이야기 글 `laundromat-v3-story.md`).
// 행동·대사는 `cases.test.ts`가 지금 JSON으로 본다. v3 새 물건 anim은 시트 PR 뒤에 그림이 붙는다(그 전에는 그 줄이 그림 없이 지나간다).
// 사례 ID 앞머리: `try-tN-`(이야기 글 T1~T7 그럴듯한 첫 시도), `aha-N-`(설계 3절 정답 길, N = 클릭 번호), `put-`(내려놓기),
// `toy-`(폴백·곁가지), `decoy-`(미끼, ADR-0761 H4). 든 물건 행동(`item`)은 `plan.ts` `planItem`이 HUD 얼굴 칸·대상 탭으로 바꾼다.
// `idle`(대기 loop)은 자는 까치 z 반복(700·500·500·500ms)과 둥지 병뚜껑 별(2600·100·200·100ms)로 잰다. 창 6000ms는 v2 그대로.
import type { Action } from '../../../src/core/puzzle/types.ts';
import type { FrameCase } from './types.ts';

const COIN: Action = { char: 'mukjik', verb: 'stomp', target: 'soap_vending' };
const WAKE: Action = { char: 'ppik', verb: 'squeak', target: 'magpie' };
const STOMP_HANGER: Action = { char: 'mukjik', verb: 'stomp', target: 'hanger' };
const PICK_HANGER: Action = { char: 'jjuk', verb: 'stretch', target: 'hanger' };
const HOOK: Action = { char: 'jjuk', verb: 'item', target: 'gap', item: 'hanger' };
const PICK_COIN: Action = { char: 'jjuk', verb: 'stretch', target: 'coin' };
const TRADE: Action = { char: 'jjuk', verb: 'item', target: 'magpie', item: 'coin' };
const PICK_KEY: Action = { char: 'jjuk', verb: 'stretch', target: 'key' };
const OPEN: Action = { char: 'jjuk', verb: 'item', target: 'shutter', item: 'key' };

/** 설계 3절 `solution` 순서. 단계별 앞 상태(`pre`)를 여기서 자른다. */
const UP_TO_DOWN = [COIN, WAKE, STOMP_HANGER];
const UP_TO_FLAT = [...UP_TO_DOWN, STOMP_HANGER];
const UP_TO_STOLEN = [...UP_TO_FLAT, PICK_HANGER, HOOK];
const UP_TO_TRADED = [...UP_TO_STOLEN, PICK_COIN, TRADE];

const CASES: FrameCase[] = [
  // 진입·대기
  { id: 'enter', every: 150, why: '진입(결정 228e7e0d): 열린 셔터 · 장대 끝 열쇠 → ズッシー 시코 ドスン → ピッ → 셔터 내려옴 → ノビー 놀람 → 열쇠가 틈 밖으로 → 반짝 → プピ·ズッシー 두 줄. 움직임이 대사보다 먼저인가, 10초 안인가' },
  { id: 'idle', why: '대기: 둥지 위 자는 까치 z, 병뚜껑 별. 다른 물건은 가만히 있는가', minMs: 6000, every: 100 },

  // 이야기 글 T1~T7 그럴듯한 첫 시도
  { id: 'try-t1-poke', action: { char: 'jjuk', verb: 'stretch', target: 'gap' }, says: 'laundromat.gap_blame', why: 'T1: 집게가 열쇠를 밀기만 함 → ノビー 탓 → ズッシー 받아치기. 두 말풍선이 이어지는가' },
  {
    id: 'try-t1-poke-again',
    pre: [{ char: 'jjuk', verb: 'stretch', target: 'gap' }],
    action: { char: 'jjuk', verb: 'stretch', target: 'gap' },
    says: 'laundromat.gap_blame_again',
    why: 'T1 두 번째: 「先の曲がった細いもん…」 + ズッシー 같은 탓 또(결정 0170c4d1)',
  },
  { id: 'try-t2-reach', action: { char: 'jjuk', verb: 'stretch', target: 'magpie' }, says: 'laundromat.reach', why: 'T2: 덕트 위 자는 까치까지 장대가 못 닿음' },
  {
    id: 'try-t2-reach-again',
    pre: [{ char: 'jjuk', verb: 'stretch', target: 'magpie' }],
    action: { char: 'jjuk', verb: 'stretch', target: 'magpie' },
    says: 'laundromat.reach_again',
    why: 'T2 두 번째 「落としてもらわな」',
  },
  { id: 'try-t3-stomp-magpie', action: { char: 'mukjik', verb: 'stomp', target: 'magpie' }, says: 'laundromat.magpie_stomp', why: 'T3: 쿵에 까치 + 문 옷걸이가 같이 떨려도 안 놓음. "쿵 = 덕트가 흔들린다"가 먼저 보이는가' },
  {
    id: 'try-t3-stomp-magpie-again',
    pre: [{ char: 'mukjik', verb: 'stomp', target: 'magpie' }],
    action: { char: 'mukjik', verb: 'stomp', target: 'magpie' },
    says: 'laundromat.magpie_stomp_again',
    why: 'T3 두 번째 「寝たまま、くわえてる」 → 깨우기 쪽',
  },
  { id: 'try-t4-triangle', pre: [...UP_TO_DOWN, PICK_HANGER], action: HOOK, says: 'laundromat.gap_hook_triangle', every: 100, why: 'T4: 세모 옷걸이가 틈에 걸림 + 셔터 덜컹. 배지 깜빡임(putHint)이 3클릭 안 내려놓기로 이어지는가(#1196)' },
  { id: 'try-t5-squeak-awake', pre: [WAKE], action: WAKE, says: 'laundromat.magpie_squeak', why: 'T5: 깬 까치는 プピッ에 안 놀람. 글자 fx 없음' },
  {
    id: 'try-t5-squeak-awake-again',
    pre: [WAKE, WAKE],
    action: WAKE,
    says: 'laundromat.magpie_squeak_again',
    why: 'T5 두 번째: プピ 「さっきは口を開けて落としましたよね…」(R1 그림 뒤에 짚는 줄)',
  },
  { id: 'try-t6-coin-high', pre: [COIN, PICK_COIN], action: TRADE, says: 'laundromat.reach', why: 'T6: 100엔 든 채 자는 까치에 내밂, 안 닿음. 배지 안 깜빡임(결정 4c6e0105)' },
  { id: 'try-t7-snub', pre: UP_TO_STOLEN, action: { char: 'jjuk', verb: 'stretch', target: 'magpie' }, says: 'laundromat.magpie_snub', why: "T7: 열쇠 문 까치를 찌르면 홱 등 돌림 + カチカチ. R4' 뒤 \"우리 거야\"" },
  {
    id: 'try-t7-snub-again',
    pre: [...UP_TO_STOLEN, { char: 'jjuk', verb: 'stretch', target: 'magpie' }],
    action: { char: 'jjuk', verb: 'stretch', target: 'magpie' },
    says: 'laundromat.magpie_snub_again',
    why: 'T7 두 번째 「タダやと無理か…」 → 거래 쪽',
  },

  // 설계 3절 정답 길
  { id: 'aha-1-coin', action: COIN, says: 'laundromat.vend_coin', why: 'R5: 반환구에 걸친 100엔이 굴러 떨어짐. 행동 전 화면에 거스름돈이 보였는가' },
  { id: 'aha-2-wake', pre: [COIN], action: WAKE, says: 'laundromat.magpie_wake', every: 100, why: 'R1: ギャッ 부리 벌림 → 옷걸이가 덕트에 걸려 잦아듦 → 까치가 옷걸이 오른쪽 밖으로 돌아 선반 바구니로. 옷걸이가 한 틱 두 개로 안 보이는가' },
  { id: 'aha-3-shake', pre: [COIN, WAKE], action: STOMP_HANGER, says: 'laundromat.hanger_shake', every: 100, why: 'R2: 쿵 → 덜컹 → 옷걸이 떨어짐(330ms). 쿵 → 떨어짐 사이 400ms 안인가' },
  {
    id: 'aha-3-shake-dryer',
    pre: [COIN, WAKE],
    action: { char: 'mukjik', verb: 'stomp', target: 'dryer_3' },
    says: 'laundromat.hanger_shake',
    every: 100,
    why: 'K1(hanger_shake_dryer): R2 다른 길, 건조기 쿵 → 덕트 흔들림 → 옷걸이 떨어짐. aha-3과 같은 줄을 ズッシー가 건조기 앞에서 말한다. 말풍선이 깬 까치·떨어진 옷걸이를 가리지 않는가. 6자 줄(#1269)은 말풍선이 자판기 쪽으로 가서 D1·D4 soap_vending ❌ 9%가 뜨는데, 100엔이 떨어진 뒤 빈 자판기라 가린 단서는 없다(#1181)',
  },
  {
    id: 'aha-3-shake-duct',
    pre: [COIN, WAKE],
    action: { char: 'mukjik', verb: 'stomp', target: 'duct' },
    says: 'laundromat.hanger_shake',
    every: 100,
    why: 'duct_shake(설계 15-8 ①): R2 셋째 길, 세로 덕트 쿵 → 덕트 흔들림 → 옷걸이 떨어짐. 쿵 → 떨어짐이 한 사건으로 보이는가. 말풍선이 깬 까치·떨어진 옷걸이를 가리지 않는가',
  },
  { id: 'aha-4-flatten', pre: UP_TO_DOWN, action: STOMP_HANGER, says: 'laundromat.hanger_flatten', why: 'R3: 세모가 납작해짐. ズッシー가 옷걸이 양 끝을 다 가리지 않는가(G5)' },
  { id: 'aha-6-hook', pre: [...UP_TO_FLAT, PICK_HANGER], action: HOOK, says: 'laundromat.gap_hook', every: 100, why: "R4 + R4': 끌어옴 → 벽에 기댐 ピシッ → 「釣れた！狙い通りやで」 → 반짝 → 까치 peek → 채 감 → 옷걸이 カシャン → 바구니로. 반짝 → 고개 돌림이 끊김 없이 붙는가" },
  {
    id: 'aha-6-hook-mia71',
    pre: [{ char: 'jjuk', verb: 'stretch', target: 'gap' }, WAKE, { char: 'mukjik', verb: 'stomp', target: 'duct' }, PICK_HANGER, HOOK, { char: 'jjuk', verb: 'item', target: 'hanger', item: 'hanger' }, STOMP_HANGER, PICK_HANGER],
    action: HOOK,
    says: 'laundromat.gap_hook',
    every: 100,
    why: "R4를 묶음 7-1 Mia 순서(T1 → R1 → 세로 덕트 쿵 → T4 → 내려놓기 → 납작 → 집기)로: 이 길에서 「釣れた！」가 ノビー 오른쪽에 떠 갈고리 끝을 2.4초 덮었다(Luna 7-1 대조). `gap.lean` keep(`hanger_used:keep`) 0인가",
  },
  { id: 'aha-8-trade', pre: [...UP_TO_STOLEN, PICK_COIN], action: TRADE, says: 'laundromat.magpie_trade', every: 100, why: 'R6: 부리 벌림 → 열쇠 チャリン 바닥에 → 100엔 문 까치 + カチカチ. 말풍선이 동전·열쇠를 가리지 않는가(keep)' },
  { id: 'aha-10-clear', pre: [...UP_TO_TRADED, PICK_KEY], action: OPEN, says: 'laundromat.clear_key', every: 150, why: 'R7 클리어: 열쇠 구멍 → 「開いたで！」 → 셔터 roll_up → 카드 펀치라인. 클리어 카드 프레임은 진마씨께 보이는 자료에서 뺀다' },

  // 선제 순서(100엔을 먼저 준 판)
  { id: 'aha-bribe', pre: [COIN, WAKE, PICK_COIN], action: TRADE, says: 'laundromat.magpie_bribe', why: '선제: 도둑질 전에 100엔을 주면 그냥 뺏김' },
  {
    id: 'aha-hook-keep',
    pre: [COIN, WAKE, PICK_COIN, TRADE, STOMP_HANGER, STOMP_HANGER, PICK_HANGER],
    action: HOOK,
    says: 'laundromat.gap_hook',
    every: 100,
    why: 'R4_keep: 까치가 안 와서 열쇠가 벽 밑 바닥으로. 쓰러진 옷걸이와 열쇠가 안 겹치는가',
  },

  // 내려놓기(HUD 쭉이 얼굴 칸)
  { id: 'put-hanger', pre: [...UP_TO_DOWN, PICK_HANGER], action: { char: 'jjuk', verb: 'item', target: 'hanger', item: 'hanger' }, why: '내려놓기: 세모 옷걸이(덜 편 채 든 막다른 상태 방지)' },
  { id: 'pick-coin', pre: [COIN], action: PICK_COIN, every: 100, why: '집기: 장대 끝 100엔 앞면 + 배지(13×13)' },
  { id: 'put-coin', pre: [COIN, PICK_COIN], action: { char: 'jjuk', verb: 'item', target: 'coin', item: 'coin' }, why: '내려놓기: 100엔' },
  // 가장자리 놓기(#1428): 알림 판이 비킬 때 화면 안에 들어가는 쪽만 남는다.
  { id: 'put-coin-edge', pre: [COIN, PICK_COIN, { char: 'jjuk', verb: 'move', target: 'floor' }], floor: [24, 252], action: { char: 'jjuk', verb: 'item', target: 'coin', item: 'coin' }, why: '내려놓기: 100엔, 왼쪽 끝에서(알림 판 비키기)' },
  { id: 'put-key', pre: [...UP_TO_TRADED, PICK_KEY], action: { char: 'jjuk', verb: 'item', target: 'key', item: 'key' }, why: '내려놓기: 열쇠' },

  // 곁가지·폴백
  { id: 'toy-hanger-reach', pre: [WAKE], action: PICK_HANGER, says: 'laundromat.hanger_reach', why: '덕트에 걸린 옷걸이는 안 닿음' },
  { id: 'toy-hanger-reach-again', pre: [WAKE, PICK_HANGER], action: PICK_HANGER, says: 'laundromat.hanger_reach_again', why: '두 번째 「揺らしたらどうや？」' },
  { id: 'toy-hanger-squeak', pre: [WAKE], action: { char: 'ppik', verb: 'squeak', target: 'hanger' }, says: 'laundromat.hanger_squeak', why: '폴백: 옷걸이는 안 놀람' },
  { id: 'toy-hanger-stomp-flat', pre: UP_TO_FLAT, action: STOMP_HANGER, says: 'laundromat.hanger_stomp_flat', why: '납작한 옷걸이를 또 쿵' },
  { id: 'toy-offer-hanger', pre: [...UP_TO_DOWN, PICK_HANGER], action: { char: 'jjuk', verb: 'item', target: 'magpie', item: 'hanger' }, says: 'laundromat.magpie_offer_hanger', why: '틀린 물건으로 거래' },
  { id: 'toy-show-key', pre: [...UP_TO_TRADED, PICK_KEY], action: { char: 'jjuk', verb: 'item', target: 'magpie', item: 'key' }, says: 'laundromat.magpie_show_key', why: '열쇠 든 채 까치 앞. 다시 안 뺏김' },
  { id: 'toy-magpie-poke', pre: [WAKE], action: { char: 'jjuk', verb: 'stretch', target: 'magpie' }, says: 'laundromat.magpie_poke', why: '빈 부리 깬 까치 찌르기' },
  { id: 'toy-magpie-poke-coin', pre: UP_TO_TRADED, action: { char: 'jjuk', verb: 'stretch', target: 'magpie' }, says: 'laundromat.magpie_poke_coin', why: '100엔 문 까치 찌르기' },
  { id: 'toy-magpie-stomp-awake', pre: [WAKE], action: { char: 'mukjik', verb: 'stomp', target: 'magpie' }, says: 'laundromat.magpie_stomp_awake', why: '깬 까치는 쿵에 안 내려옴' },
  { id: 'toy-vend-empty', pre: [COIN], action: COIN, says: 'laundromat.soap_stomp_empty', why: '100엔이 더 안 나옴(-1)' },
  { id: 'toy-vend-coin-back', pre: [COIN, PICK_COIN], action: { char: 'jjuk', verb: 'item', target: 'soap_vending', item: 'coin' }, says: 'laundromat.vend_coin_back', why: '「…いや、借りとこ」 펀치라인 복선' },
  { id: 'toy-duct-stomp-doze', pre: [COIN], action: { char: 'mukjik', verb: 'stomp', target: 'duct' }, says: 'laundromat.magpie_stomp', every: 100, why: 'duct_stomp_doze(15-8 ①): R1 전 세로 덕트 쿵. 덕트가 흔들려도 자는 까치가 깔고 있어 옷걸이가 안 떨어지는가(T3와 같은 실패)' },
  { id: 'toy-duct-stomp-after', pre: UP_TO_DOWN, action: { char: 'mukjik', verb: 'stomp', target: 'duct' }, says: 'laundromat.duct_stomp', why: 'duct_stomp(15-8 ①): R2 뒤 세로 덕트 쿵은 흔들리기만 한다. 바닥 옷걸이가 안 움직이는가' },
  { id: 'toy-coin-stomp', pre: [COIN], action: { char: 'mukjik', verb: 'stomp', target: 'coin' }, says: 'laundromat.coin_stomp', why: '폴백: 100엔 쿵' },
  { id: 'toy-coin-squeak', pre: [COIN], action: { char: 'ppik', verb: 'squeak', target: 'coin' }, says: 'laundromat.coin_squeak', why: '폴백: 100엔에 プピッ' },
  { id: 'toy-key-stomp', pre: UP_TO_TRADED, action: { char: 'mukjik', verb: 'stomp', target: 'key' }, says: 'laundromat.key_stomp', why: '폴백: 바닥 열쇠 쿵, 톡 튐' },
  { id: 'toy-key-squeak', pre: UP_TO_TRADED, action: { char: 'ppik', verb: 'squeak', target: 'key' }, says: 'laundromat.key_squeak', why: '폴백: 열쇠에 プピッ' },
  { id: 'toy-item-held', pre: [COIN, PICK_COIN], action: { char: 'jjuk', verb: 'item', target: 'shutter', item: 'coin' }, says: 'char.jjuk.hands_full', why: '든 물건이 안 맞는 대상: 엔진 폴백 ② item_held(결정 4c31dffc). 배지 깜빡임' },
  // 동료가 말할 때 든 물건 keep(형식 19-1절 개정 18). 장대 끝 100엔을 プピ·ズッシー 말풍선도 피하는가(#1354 Luna 리뷰 우려, #1243)
  { id: 'toy-coin-held-ppik', pre: [COIN, PICK_COIN], action: WAKE, says: 'laundromat.magpie_wake', why: '100엔 든 채 プピ가 말함: 장대 끝 동전(`coin:carried:keep`)을 プピ 말풍선이 덮지 않는가, 대신 누구 얼굴로 가는가' },
  { id: 'toy-coin-held-mukjik', pre: [COIN, PICK_COIN], action: { char: 'mukjik', verb: 'stomp', target: 'magpie' }, says: 'laundromat.magpie_stomp', why: '100엔 든 채 ズッシー가 말함: 위와 같음' },
  { id: 'toy-gap-stomp', action: { char: 'mukjik', verb: 'stomp', target: 'gap' }, says: 'laundromat.gap_stomp', why: '폴백: 틈 앞 쿵 → 셔터 덜컹 + 열쇠 톡' },
  { id: 'toy-gap-squeak', action: { char: 'ppik', verb: 'squeak', target: 'gap' }, says: 'laundromat.gap_squeak', why: '폴백: 틈 밖 메아리만' },
  { id: 'toy-shutter-stomp', action: { char: 'mukjik', verb: 'stomp', target: 'shutter' }, says: 'laundromat.shutter_stomp', why: 'ズッシー × 셔터(-1)' },
  { id: 'toy-shutter-hook', action: { char: 'jjuk', verb: 'stretch', target: 'shutter' }, says: 'laundromat.shutter_hook', why: 'ノビー × 셔터' },
  { id: 'toy-shutter-squeak', action: { char: 'ppik', verb: 'squeak', target: 'shutter' }, says: 'laundromat.shutter_squeak', why: 'プピ × 셔터' },
  { id: 'toy-dryer-stomp', action: { char: 'mukjik', verb: 'stomp', target: 'dryer_3' }, says: 'laundromat.dryer_stomp', why: '장난감(X자 테이프 건조기): 쿵' },
  { id: 'toy-dryer-stretch', action: { char: 'jjuk', verb: 'stretch', target: 'dryer_3' }, says: 'laundromat.dryer_stretch', why: '장난감: ノビー × 건조기' },
  { id: 'toy-dryer-squeak', action: { char: 'ppik', verb: 'squeak', target: 'dryer_3' }, says: 'laundromat.dryer_squeak', why: '장난감: プピ × 건조기' },

  // 미끼(ADR-0761 H4): 자판기 둘(쿵은 정답 클릭 1)
  { id: 'decoy-soap-stretch', action: { char: 'jjuk', verb: 'stretch', target: 'soap_vending' }, says: 'laundromat.soap_stretch', why: '미끼: ノビー × 자판기' },
  { id: 'decoy-soap-squeak', action: { char: 'ppik', verb: 'squeak', target: 'soap_vending' }, says: 'laundromat.soap_squeak', why: '미끼: プピ × 자판기' },
];

export default CASES;
