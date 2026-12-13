// `park_fountain`(화면 2) 사례(#466 2부, #468 단서 프레임 대조).
// v2(#802, 설계 `docs/design/screens/park_fountain-v2.md`) 기준: 1절 정답 길 1~7, 4절 첫 시도 T1~T9, 4-1절 새 물건 반응 + 9절 진입·대기.
// 사례 ID 앞머리: `aha-N`(1절 정답 길 N번, `frames.ts --only aha`), `try-tN`(4절 첫 시도), `rim-`·`held-`(4-1절 새 물건 칸),
// `clue-`(S2에서 그대로 남은 단서 줄, 설계 0절 "물 끄기 그대로"), `decoy-`(미끼 규칙, ADR-0761 H4), `toy-`(장난감·폴백 반응), `enter`·`idle`.
import type { Action } from '../../../src/core/puzzle/types.ts';
import type { FrameCase } from './types.ts';

/** 1절 정답 길(= 화면 JSON `solution`). 사례마다 앞 N개를 `pre`로 쓴다. */
const STEP: Action[] = [
  { char: 'ppik', verb: 'squeak', target: 'bag' },
  { char: 'mukjik', verb: 'stomp', target: 'bag' },
  { char: 'ppik', verb: 'squeak', target: 'duck' },
  { char: 'jjuk', verb: 'stretch', target: 'crumbs' },
  { char: 'jjuk', verb: 'item', target: 'fountain', item: 'crumbs' },
  { char: 'ppik', verb: 'squeak', target: 'crumbs_rim' },
  { char: 'jjuk', verb: 'stretch', target: 'jacket' },
];
/** 정답 길 앞 n개. */
const upTo = (n: number): Action[] => STEP.slice(0, n);
/** 봉지를 터뜨리고(1·2) 부스러기를 든(4) 판. 물은 켜진 채다. */
const HOLD_WET: Action[] = [STEP[0]!, STEP[1]!, STEP[3]!];
const held = (target: string): Action => ({ char: 'jjuk', verb: 'item', target, item: 'crumbs' });

const CASES: FrameCase[] = [
  // 9절 진입: 물줄기 `シャーッ` 글자 + プピ `enter`.
  { id: 'enter', why: '9절 진입: 물소리 글자, プピ 첫마디. 재킷·관리인·자명종·오리·손님·등받이 봉지가 처음부터 다 보이는가(X4)' },
  // 9절 대기 동작: 관리인 꾸벅(15000~15400ms), 손님 동동. 한 번씩은 나오게 17초 찍는다.
  // 16초였을 때 꾸벅 뒤 여유가 0.6초뿐이라 느린 PC(화면 시계가 늦게 감, #286)에서 빠질 수 있었다. 창·간격은 cases.test.ts가 그림 loop로 잰다(#477).
  { id: 'idle', why: '9절 대기: 관리인 꾸벅 + 고개가 자명종 쪽, 손님 시계·동동. 재킷은 가만히 있는가(움찔 loop 없음)', minMs: 17_000, every: 200 },

  // 1절 정답 길. 원인 낱말(Mia "왜" 관문 정답지 초안)이 말풍선을 꺼도(`--no-bubble`) 그림으로 보이는지 본다.
  { id: 'aha-1-bag-puff', action: STEP[0], says: 'park_fountain.bag_puff', why: '1번(바람·걸쳐짐): プピ가 봉지 오른쪽(발 433)에 걸어가 위로 부는 바람 `wind_up` → 봉지가 등받이에서 떨어져 바닥에. 바람 줄 끝이 봉지 밑에 닿는가, ズッシー 가슴에 안 꽂히는가' },
  { id: 'aha-1-bag-shake', action: { char: 'mukjik', verb: 'stomp', target: 'bag' }, says: 'park_fountain.bag_shake', why: '1번 다른 길(`bag_shake`): 벤치 옆 쿵 → 봉지가 흔들려 떨어짐. 같은 결과로 읽히는가' },
  { id: 'aha-2-bag-pop', pre: upTo(1), action: STEP[1], why: '2번 ★(부풂·무게, B\'): 쿵 신호 칸에 봉지 터짐 + `ドスン`·`パン！` + 곁 놀람(`startle` ノビー·プピ). 터지는 칸이 ノビー 머리에 안 가리는가(#1499 `17f1e77`), 부스러기가 깜빡 사라지지 않는가' },
  { id: 'aha-3-duck-alarm', pre: upTo(2), action: STEP[2], says: 'park_fountain.fountain_off', why: '3번(계속 우는 소리·못 끔): プピッ → 오리 クワッ → 관리인이 자면서 탁 → 또 クワッ → 벌떡 → 물줄기 꺼짐(S2 그대로). "오리 소리가 관리인을 깨웠다"가 읽히는가' },
  { id: 'aha-4-crumbs-pick', pre: upTo(3), action: STEP[3], why: '4번 집기: 장대 끝 `carry`에 부스러기(N6). 집은 뒤 바닥에 부스러기가 안 남는가, 배지가 뜨는가' },
  { id: 'aha-5-crumbs-rim', pre: upTo(4), action: STEP[4], why: '5번(물 꺼짐·꼭대기 바로 밑): 마른 테두리에 부스러기를 둠(`crumbs_rim`). 손 물건이 테두리로 옮겨 가는 동안 둘로 안 보이는가' },
  { id: 'aha-6-crumbs-puff-top', pre: upTo(5), action: STEP[5], says: 'park_fountain.drop', why: '6번(바람·가벼움 / 빵을 따라감): プピ 발 220 → 세로 바람 기둥 → 빵이 기둥 안에서 꼭대기(N7)로 → 비둘기 셋이 꼭대기로 → 재킷이 밀려 손으로. 기둥 안에서 빵이 솟는가, 비둘기가 빵을 따라간 걸로 읽히는가' },
  {
    id: 'aha-7-take',
    pre: upTo(6),
    action: STEP[6],
    // 클리어 컷 안에 말풍선이 없다(#781, 끝 한마디는 엔진 clearLine). 12초 컷이라 120ms로는 100칸 상한에 걸린다
    every: 150,
    why: '7번 클리어(#781 그대로): 손 위 재킷을 장대로 집기 → 재회 만세 → 늦은 자명종 → 관리인 꾹 → 물 솟음·손님 흠뻑. 클리어 카드 프레임은 진마씨께 보이는 자료에서 뺀다',
  },

  // 4절 첫 시도 T1~T9. ⓐ: "무엇이 일어나나"가 "아무 일 없음"인 줄이 없는지 본다.
  { id: 'try-t1-wet', action: { char: 'jjuk', verb: 'stretch', target: 'jacket' }, says: 'park_fountain.wet', why: 'T1 💥: 물이 뿜는 동안 재킷에 장대 → 물벼락(S2 그대로), "물부터"가 그림으로 읽히는가' },
  { id: 'try-t2-snooze', action: { char: 'ppik', verb: 'squeak', target: 'keeper' }, says: 'park_fountain.snoozed', why: 'T2·S2 단서 ①: 관리인이 눈도 안 뜨고 자명종을 탁 → 계속 졺. 탁 뒤에 오리가 고개만 돌리는가' },
  { id: 'try-t3-bag-poke', action: { char: 'jjuk', verb: 'stretch', target: 'bag' }, says: 'park_fountain.bag_poke', why: 'T3 등받이(#802 K1 B): 집게가 봉지 밑을 톡(약 4px 못 닿음) → 봉지가 부르르 떪(`rattle`, 그림 칸 변화 0), 장대만 접힘, ノビー는 서 있음. "봉지가 빵빵해서 안 잡혔다"가 읽히는가(`standX.stretch` 414)' },
  { id: 'try-t3-bag-poke-ground', pre: upTo(1), action: { char: 'jjuk', verb: 'stretch', target: 'bag' }, says: 'park_fountain.bag_poke', why: 'T3 바닥 봉지(#802 K1 B, 같은 줄): 접는 칸(`pull_back` 1)에 집게가 봉지 왼쪽 아래에 닿으면 봉지가 납작·오른쪽으로 밀렸다(`bag.squish` 300ms) 튕겨 돌아오는가. `rattle`이 닿기 300ms 전(`pull_back` 0)부터 떠서 "닿기 전에 혼자 떪"으로 안 읽히는가(`standX.stretch` 374)' },
  { id: 'try-t4-bag-puff-ground', pre: [{ char: 'mukjik', verb: 'stomp', target: 'bag' }], action: { char: 'ppik', verb: 'squeak', target: 'bag' }, says: 'park_fountain.bag_puff_ground', why: 'T4: 1번을 쿵으로 한 사람이 바닥 봉지에 プピ → 바람이 튕겨 돌아와 プピ 엉덩방아. 바닥 봉지는 바람으로 안 움직인다(→ 무게)가 읽히는가' },
  { id: 'try-t5-crumbs-stomp', pre: upTo(2), action: { char: 'mukjik', verb: 'stomp', target: 'crumbs' }, says: 'park_fountain.crumbs_stomp', why: 'T5(가벼움): 쿵에 부스러기가 ズッシー 머리에 → 비둘기 셋이 일제히 쳐다봄 → 털려 제자리. 머리 위 부스러기가 보이는가(T5 그림 붙기 전에는 비둘기만)' },
  { id: 'try-t6-crumbs-drop-rim', pre: upTo(4), action: held('jacket'), says: 'park_fountain.crumbs_drop_rim', why: 'T6 = 5번 다른 길: 물 꺼짐에 든 부스러기를 꼭대기 재킷으로 → 장대가 짧아 부들부들 → 테두리에 툭. 장대 끝 1개 → 떨어짐 → 테두리 멈춤으로 둘로 안 보이는가(#1499 Luna 50ms 사진)' },
  { id: 'try-t7-crumbs-pigeons', pre: HOLD_WET, action: held('pigeons'), says: 'park_fountain.crumbs_pigeons', why: 'T7(빵을 따라감): 든 부스러기를 비둘기에 → 셋이 장대 끝에 펄쩍 → ノビー가 홱 뺌(`pull_back`), 부스러기 무사' },
  { id: 'try-t8-crumbs-puff-ground', pre: upTo(2), action: { char: 'ppik', verb: 'squeak', target: 'crumbs' }, says: 'park_fountain.crumbs_puff_ground', why: 'T8(꼭대기 높이까지): プピ가 부리를 바닥 빵 가운데에 맞춰 섬(`walkUpBeak`) → 기둥 안에서 빵이 y 49까지 솟았다가 제자리로. 기둥과 빵이 나란히 두 줄로 안 보이는가' },
  { id: 'try-t9-pigeons-round', pre: [STEP[2]!], action: { char: 'mukjik', verb: 'stomp', target: 'jacket' }, says: 'park_fountain.pigeons_round', why: 'T9(위에는 먹을 게 없다): S2 정답(물 끄고 쿵)이 일부러 빗나감. 비둘기가 꼭대기까지 갔다가 안 앉고 돌아옴. 재킷이 1px도 안 움직이는가' },

  // 4-1절 새 물건 칸(T 번호 없는 줄).
  { id: 'rim-poke', pre: upTo(5), action: { char: 'jjuk', verb: 'stretch', target: 'crumbs_rim' }, says: 'park_fountain.crumbs_rim_poke', why: '4-1 `crumbs_rim_poke`: 테두리 빵에 장대 → 비둘기 셋이 ノビー 장대를 노려봄 → 홱 뺌. `pull_back` 첫 칸이 "집었다"로 안 읽히는가, 테두리 빵이 그대로인가' },
  { id: 'rim-stomp', pre: upTo(5), action: { char: 'mukjik', verb: 'stomp', target: 'crumbs_rim' }, says: 'park_fountain.crumbs_stomp', why: '4-1 `crumbs_rim_stomp`(T5와 같음): 테두리 빵 아래 쿵. ズッシー 몸이 흙길 비둘기를 반 넘게 안 가리는가(#1499 `sceneReactCover` 48%)' },
  { id: 'held-put', pre: HOLD_WET, action: { char: 'jjuk', verb: 'item', target: 'crumbs', item: 'crumbs' }, why: '내려놓기(`crumbs_put`, 설계 2절): 든 부스러기를 바닥에 놓음. 놓인 빵이 동료 몸에 안 가리는가' },
  { id: 'held-wet-fountain', pre: HOLD_WET, action: held('fountain'), says: 'park_fountain.wet', why: '4절 C8 거의 맞음: 물 켜진 채 분수에 부스러기 → T1과 같은 물벼락 −1, 부스러기는 장대 끝에 그대로' },
  { id: 'held-duck', pre: HOLD_WET, action: held('duck'), says: 'park_fountain.duck_peck', why: '4-1 든 부스러기 × 오리: 오리가 장대 끝을 콕 쪼음' },
  { id: 'held-keeper', pre: HOLD_WET, action: held('keeper'), says: 'park_fountain.crumbs_keeper', why: '4-1 든 부스러기 × 관리인: 자면서 손이 장대 끝으로 쓱 + 잠꼬대' },
  { id: 'held-guest', pre: HOLD_WET, action: held('guest'), says: 'park_fountain.crumbs_guest', why: '4-1 든 부스러기 × 손님: 손사래' },

  // S2에서 그대로 남은 단서 줄(설계 0절 "물 끄기 그대로", 4-1절 "S2 그대로").
  { id: 'clue-main-1-pigeons-wet', action: { char: 'mukjik', verb: 'stomp', target: 'jacket' }, says: 'park_fountain.pigeons_wet', why: 'S2 T4·단서 ⑤(S2 3절 7번, 16절 S7, v2 4-1 "물 켜짐 S2 그대로"): 물 켜짐에 흙길 쿵 → 비둘기가 돌우산 꼭대기로 날았다가 물보라에 맞고 쫓겨 옴. 대사 「ハト、てっぺんで水に追い返された」가 비행을 놓쳐도 혼자 읽히는가. 재킷은 1px도 안 움직이는가' },
  {
    id: 'clue-main-2-seat',
    pre: [{ char: 'mukjik', verb: 'stomp', target: 'jacket' }],
    action: { char: 'mukjik', verb: 'stomp', target: 'jacket' },
    says: 'park_fountain.pigeons_wet_again',
    why: '단서 ⑥(S2 3절 7번 두 번째, v2 7절 바뀜): 같은 쿵 두 번째 → 「…水さえ、止まればな」. 비둘기를 쫓아낸 게 물이라는 것이 그림(물보라에 맞고 돌아옴)과 같이 읽히는가, 꼭대기 = 비둘기 자리로 읽히지 않는가',
  },
  {
    id: 'clue-main-3-high-again',
    pre: [{ char: 'ppik', verb: 'squeak', target: 'duck' }, { char: 'jjuk', verb: 'stretch', target: 'jacket' }],
    action: { char: 'jjuk', verb: 'stretch', target: 'jacket' },
    says: 'park_fountain.high_again',
    why: '단서 ⑦(3절 6번 두 번째): 물을 끈 뒤 꼭대기 재킷에 장대 → 부들부들 툭, "조금만 내려와 주면" 혼잣말',
  },
    {
    id: 'clue-aux-2-snooze-again',
    pre: [{ char: 'ppik', verb: 'squeak', target: 'keeper' }],
    action: { char: 'ppik', verb: 'squeak', target: 'keeper' },
    says: 'park_fountain.snoozed_again',
    // 대사 두 번째는 규칙 ID별로 센다(scene.ts variantKey). 관리인 → 자명종 순이면 `keeper_snooze_clock`의 첫 번째(snoozed)가 다시 뜬다.
    why: '단서 ②(3절 1번 두 번째, 16절 S4): 「目覚まし扱い…ずっと鳴る音なら…」. 탁 뒤에 오리가 돌아보고(길 A), "계속 울리는 소리"를 찾게 하는 혼잣말이 읽히는가',
  },
  { id: 'clue-aux-3-poke', action: { char: 'jjuk', verb: 'stretch', target: 'keeper' }, says: 'park_fountain.keeper_poke', why: '단서 ④(폴백 그대로): 창 톡톡 → 커튼, 잠꼬대에 닭 울음과 "5분만"(스누즈 버릇을 미리 보여 줌)' },


  // 미끼 규칙(ADR-0761 H4). 그럴듯한 첫 시도가 빗나가고 아무 상태도 안 바뀌는지 본다.
  { id: 'decoy-sit-wet', action: { char: 'mukjik', verb: 'stomp', target: 'fountain' }, says: 'park_fountain.sit_wet', why: 'T3·3절 10번: 테두리에 털썩 → 젖은 돌이라 엉덩이만 젖음, 분수대는 꿈쩍 안 함, 비둘기는 돌아보기만(단서 ⑧)' },
  {
    id: 'decoy-sit-dry',
    pre: [{ char: 'ppik', verb: 'squeak', target: 'duck' }],
    action: { char: 'mukjik', verb: 'stomp', target: 'fountain' },
    says: 'park_fountain.sit_dry',
    why: '16절 S7 길 C: 물을 끈 뒤 분수대에 쿵(흔들어 떨어뜨리기) → 털썩, 돌은 꿈쩍 안 하고 땅 비둘기만 돌아봄 「ハトだけ落ち着かない」. 비둘기가 다음 대상으로 읽히는가',
  },
  {
    id: 'decoy-statue-step',
    pre: [{ char: 'ppik', verb: 'squeak', target: 'duck' }, { char: 'jjuk', verb: 'stretch', target: 'jacket' }],
    action: { char: 'mukjik', verb: 'stomp', target: 'statue' },
    says: 'park_fountain.statue_sit_dry',
    why: '18절 S7 길 F: 물을 끈 뒤 장대가 짧아서(high) ズッシー를 발판으로 동상 밑에 앉힘(像をドスン) → 땅 비둘기가 쿵에 놀라 돌아봄 「踏み台でも届かない。てっぺんは、遠いな」(#1528). 발판 생각이 "꼭대기는 멀다"로 닫히고 눈이 꼭대기 재킷으로 가는가(비둘기 쪽으로 안 꺾이는가), ノビー 몸이 땅 비둘기를 가리지 않는가',
  },
  { id: 'decoy-tap', action: { char: 'jjuk', verb: 'stretch', target: 'fountain' }, says: 'park_fountain.tap', why: '3절 12번: 장대로 테두리 カーン → 비둘기만 돌아봄(단서 ⑧). 재킷 움찔이 없는가(예고편 뺌)' },
  {
    id: 'decoy-tap-left',
    pre: [{ char: 'jjuk', verb: 'stretch', target: 'alarm_clock' }],
    action: { char: 'jjuk', verb: 'stretch', target: 'fountain' },
    says: 'park_fountain.tap',
    why: '#530: 쭉이가 자명종 쪽(테두리 왼쪽 x 111)에서 칠 때 カーン이 왼쪽 끝 장대 옆에 뜨는가, ニューッ과 안 겹치는가',
  },
  {
    id: 'decoy-squeak-seated',
    pre: upTo(6),
    action: { char: 'ppik', verb: 'squeak', target: 'jacket' },
    says: 'park_fountain.jacket_squeak_seated',
    why: '3절 14번(S2 그대로): 6번 뒤 꼭대기 비둘기는 プピッ에도 꿈쩍 안 함. 땅 칸으로 순간이동하지 않는가(Luna #810 리뷰 A), 클릭이 안 먹은 것처럼 보이지 않는가',
  },

  // 폴백 반응. 단서가 아니라서 블라인드 대조 대상은 아니다.
  { id: 'toy-clock-spring', action: { char: 'jjuk', verb: 'stretch', target: 'alarm_clock' }, says: 'park_fountain.clock_broken', why: '폴백: 장대로 태엽 → 용수철 ビヨーン, 자명종은 고장' },
  { id: 'toy-clock-fall', action: { char: 'mukjik', verb: 'stomp', target: 'alarm_clock' }, says: 'park_fountain.clock_fall', why: '폴백: 자명종이 화단으로 굴러떨어져도 관리인은 안 깸' },
  // 오리 × ノビー·ズッシー 폴백(4절, 7절 P9). 오리는 S2에서 정답 대상(프피)이 됐지만 이 둘은 폴백 그대로다. 그림이 물 위에 떠 있는지, 서로 다른 반응으로 읽히는지 본다(#529).
  { id: 'toy-duck-peck', action: { char: 'jjuk', verb: 'stretch', target: 'duck' }, says: 'park_fountain.duck_peck', why: '4절 오리 × ノビー: 집게를 콕 → いてっ → 왼쪽으로 헤엄쳐 갔다가 제자리' },
  { id: 'toy-duck-flap', action: { char: 'mukjik', verb: 'stomp', target: 'duck' }, says: 'park_fountain.duck_splash', why: '4절 오리 × ズッシー: 쿵에 놀라 퍼덕 → 물벼락 → 젖은 ズッシー' },
  {
    id: 'toy-duck-flap-high',
    pre: [{ char: 'mukjik', verb: 'move', target: 'floor' }],
    floor: [400, 205],
    action: { char: 'mukjik', verb: 'stomp', target: 'duck' },
    says: 'park_fountain.duck_splash',
    why: '#575: 위쪽 바닥(발 y 205)에서 쿵 → x 187에서 발 y 242까지 앞으로 내려선 뒤 퍼덕. 오리가 ズッシー 몸 뒤에 가리지 않고, 머리와 오리 사이에 틈이 남는다(CLEAR_GAP)',
  },
  {
    id: 'toy-duck-flap-mid',
    pre: [{ char: 'mukjik', verb: 'move', target: 'floor' }],
    floor: [400, 236],
    action: { char: 'mukjik', verb: 'stomp', target: 'duck' },
    says: 'park_fountain.duck_splash',
    why: '#585: 바닥 가운데(발 y 236, 재판정 4 ❌ 자리)에서 쿵 → 반만 안 가려도 머리가 오리에 붙으니 발 y 242까지 내려선 뒤 퍼덕. 머리와 오리 사이에 틈이 남는다',
  },
];

export default CASES;
