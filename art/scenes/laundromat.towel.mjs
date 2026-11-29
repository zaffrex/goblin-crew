// 빨래방 v2 (`docs/design/screens/laundromat-v2.md` 9-2절, #1031) 수건 사슬 물건 칸.
// 이번 조각: N4 세탁기 1번 열린 통 속 마른 수건, N5 세탁기 윗선 투입 홈에 반쯤 낀 동전, N3 바닥 수건 더미, N10 장대 끝 접힌 수건,
// N6 문 닫힌 세탁기 유리 너머 도는 수건 2칸, N7 펼쳐져 나는 수건, N11 묵직이 얼굴 덮은 수건(머리 위 anchor).
// 물건 시트(`laundromat.mjs`)가 `washer`·`towel`·`coin` 물건과 anim에 붙여 쓴다(화면 JSON v2 #1086 뒤).
//
// 세탁기 몸(`laundromat.washer.mjs`)은 배경이라 ink를 안 쓰지만, 수건·동전은 쭉이가 집는 물건이라 ink 외곽선을 두른다(ADR-0007 결정 3-1).
// 색: 마른 수건 tealL(Y188) 몸 + tealM(Y132) 접힌 골 + aqua(Y233) 형광등 반사(왼쪽 위). 젖으면 한 단씩 내린다(N 칸 0, 색 바꿈):
//   tealL → teal(Y86), tealM → tealD(Y53), aqua → tealM. 마름 ↔ 젖음 명도 차 102(#1061 리뷰).
//   통 속은 dusk(Y87)·plum(Y54)이라 마른 수건과 101 이상 떨어진다. 젖은 수건은 통 속에 안 남는다(`washer_go`가 `washer.towel`을 끈다).
// 미리보기·검사: node docs/design/screens/laundromat-v2-washer-preview.mjs (N4·N5), laundromat-v2-towel-item-preview.mjs (N3·N10),
//   laundromat-v2-spin-preview.mjs (N6), laundromat-v2-fly-preview.mjs (N7)

import { C, EMPTY, Image } from '../lib/pixel.mjs';
import { stamp, outlined, bay } from '../lib/texture.mjs';
import { WASHER_W, WASHER_DOOR } from './laundromat.washer.mjs';

const DRY = { L: C.tealL, M: C.tealM, A: C.aqua };
const WET = { L: C.teal, M: C.tealD, A: C.tealM };

// N4 통 속 수건 더미. 세탁기 몸 기준(dx, dy) 10,30에 찍는다. 통 안쪽 원(가운데 18.5,30.5, 반지름 10.5) 아래 반쪽에 앉고,
// 한 자락이 통 입구 왼쪽 아래 테두리 너머(열린 문 쪽)로 비스듬히 늘어져 세탁기 앞판(grnL Y155, 마른 수건과 33 차 + ink)까지 내려온다.
// 자락을 가운데로 내리면 더미와 합쳐 티셔츠·버섯 실루엣이 돼서(둘째 시안) 한쪽으로 비켜 기울였다.
// 1배에서 더미만 있으면 "하늘색 구름·만두"로 읽혀서(첫 시안), 늘어진 자락의 네모 끝과 단 줄(M 한 줄)로 "천, 수건"을 말한다.
// 위 윤곽은 울퉁불퉁(구겨짐), 골(M)은 오른쪽 아래로 흐르고, 반사(A)는 왼쪽 위 몇 점뿐이다.
const DRUM_TOWEL_AT = { dx: 10, dy: 30 };
const DRUM_TOWEL_ROWS = [
  '......LL.........',
  '...AALLLL..LL....',
  '..ALLLLLMLLLLL...',
  '.ALLLMLLLLLLLLL..',
  '.LLLLLMMLLLLMLL..',
  'LLLMLLLLLLLMLLLL.',
  'LLLLMMLLLLLLMLLL.',
  '.LLLLLLLMLLLLLL..',
  '..LLLLLLLLLLL....',
  '..ALLLLLM........',
  '.ALLLLLM.........',
  '.LLLLLLM.........',
  'LLLLLLM..........',
  'MMMMMMM..........',
  'LLLLLM...........',
];

/**
 * N4 세탁기 1번(문 열림) 통 속 마른 수건. (x, y) = 세탁기 몸 왼쪽 위(`washer()`에 준 자리와 같다).
 * 문 열린 세탁기를 먼저 그린 뒤 위에 얹는다. 외곽선은 통 속 어두운 색 위에서도 둘러서 물건 테두리를 지킨다.
 * @param {object} [o]
 * @param {boolean} [o.wet] 젖은 색(테스트·미리보기용. 정답 길에서는 젖은 수건이 통에 안 남는다)
 */
export function drumTowel(img, x, y, { wet = false } = {}) {
  const t = new Image(img.w, img.h);
  stamp(t, x + DRUM_TOWEL_AT.dx, y + DRUM_TOWEL_AT.dy, DRUM_TOWEL_ROWS, wet ? WET : DRY);
  img.blit(outlined(t), 0, 0);
}

/** N4 수건 그림이 차지하는 상자(외곽선 포함, 세탁기 몸 기준). 검사·물건 상자 계산용. */
export const DRUM_TOWEL_BOX = {
  dx: DRUM_TOWEL_AT.dx - 1,
  dy: DRUM_TOWEL_AT.dy - 1,
  w: DRUM_TOWEL_ROWS[0].length + 2,
  h: DRUM_TOWEL_ROWS.length + 2,
};

// N5 반쯤 낀 동전. 세탁기 윗선(몸 dy 0)에 난 투입 홈에 은색 동전이 세로로 서서 윗부분이 윗선 위로 솟는다(저금통 투입구처럼).
// 둘째 시안(#1068)은 조작판 lav 판 홈 위 반달 5×3이었는데, 블라인드 두 번(PM·Theo, 1배)에서 동전 언급이 0이었고 3배로 봐도
// ink 아치가 "세탁기에 걸린 자물쇠 고리"로 읽혔다. 원인은 둘: 몸이 13px로 작고, 뒤가 밝은 조작판(cotton Y222)이라 은색(lint Y178)이 묻히고
// 어두운 ink 아치만 남았다. 그래서 (1) 윗선 위로 올려 실루엣을 깨고(눈은 윤곽이 튀어나온 데로 먼저 간다),
// (2) 뒤를 기계 줄 뒤 아래 벽 띠 plum(Y54, 명도 띠 결정)으로 바꿔 은색 몸이 어두운 배경 위에 서게 하고, (3) 몸을 13px에서 47px로 키웠다.
// ink 외곽선은 plum 위에서 거의 안 보여서 아치로 읽히지 않는다. 몸이 먼저 보인다.
// (3)에서 지름 8 원의 위 6줄 + 오른쪽 두께 1줄(9×6)로 키웠다. 위 4·5줄 반달은 공처럼 음영이 져서 "종·돌·버튼"으로 읽혔다.
// 그래서 공 음영 대신 동전 문법을 쓴다: lav 테두리 한 바퀴 + lint 면 + 왼쪽 위에서 내려오는 white 사선 반사(납작한 금속) + 오른쪽 dusk 두께(원판 옆면).
// 바닥 동전(`COIN` 5×3)보다 크게 그렸다. 낀 동전은 읽는 것이 목적이라 크기 맞춤보다 먼저다.
// 색: 면 lint(Y178), 반사 white(Y249), 테두리 lav(Y131), 두께 dusk(Y87). 금색은 열쇠 전용이라 은색(100円玉)을 지킨다.
// 투입 홈은 윗선 위 dusk 9px 한 줄이다. 배경 세탁기에는 없고 동전과 같이만 그린다(`coin.stuck`이 꺼지면 홈도 같이 사라진다. 1px 줄이라 눈에 안 띈다).
// 가로 자리는 조작판 동전 투입구(dx 6 세로 홈) 바로 위라 "여기에 넣는 기계"로 이어 읽힌다.
const SLOT_COIN_AT = { dx: 2, dy: -6 };
const SLOT_COIN_ROWS = ['..rrrr...', '.rcWccrd.', 'rcWccccrd', 'rWcccccrd', 'rccccccrd', 'rcccccrrd'];
const SLOT_COIN_LEGEND = { c: C.lint, W: C.white, r: C.lav, d: C.dusk };
const COIN_SLIT = { dx: 1, dy: 0, w: 11 };

/** N5 세탁기 윗선 홈에 반쯤 낀 동전. (x, y) = 세탁기 몸 왼쪽 위. 동전은 몸 위로 6줄(외곽선 7줄) 나간다. `nudge`는 1px 떨림(0칸, 시트 anim이 쓴다)으로 가로만 민다. */
export function slotCoin(img, x, y, { nudge = 0 } = {}) {
  const t = new Image(img.w, img.h);
  const cx = x + SLOT_COIN_AT.dx + nudge, cy = y + SLOT_COIN_AT.dy;
  stamp(t, cx, cy, SLOT_COIN_ROWS, SLOT_COIN_LEGEND);
  const o = outlined(t);
  // 외곽선 중 몸 아래 줄보다 아래(홈 속)는 지우고, 그 자리에 투입 홈을 긋는다(홈은 떨리지 않는다)
  for (let px = cx - 1; px <= cx + SLOT_COIN_ROWS[0].length; px++) o.set(px, cy + SLOT_COIN_ROWS.length, EMPTY);
  for (let i = 0; i < COIN_SLIT.w; i++) o.set(x + COIN_SLIT.dx + i, y + COIN_SLIT.dy, C.dusk);
  img.blit(o, 0, 0);
}

/** N5 동전 몸 픽셀 수(외곽선·홈 빼고). 검사용. */
export const SLOT_COIN_BODY_PX = SLOT_COIN_ROWS.join('').replace(/\./g, '').length;

/** N5 동전이 그리는 상자(세탁기 몸 기준, 외곽선·홈 포함, nudge 0). dy가 음수다(몸 위로 나간다). */
export const SLOT_COIN_BOX = {
  dx: Math.min(SLOT_COIN_AT.dx - 1, COIN_SLIT.dx),
  dy: SLOT_COIN_AT.dy - 1,
  w: Math.max(SLOT_COIN_ROWS[0].length + 2, COIN_SLIT.w),
  h: SLOT_COIN_ROWS.length + 2,
};

/** 세탁기 한 대 폭(문 열림 때 왼쪽으로 나오는 8px 포함). 물건 시트에 1번을 자를 때 쓴다. */
export const WASHER_OPEN_SPAN = { dx: -7, w: WASHER_W + 7 };

// ═════════════ N3 바닥 수건 더미 · N10 장대 끝 접힌 수건 ═════════════
// 둘 다 같은 `towel` 물건의 모습이다. 마름 ↔ 젖음은 색만 바꾼다(DRY ↔ WET, 0칸). 젖음의 효과(물방울 `pin: bottom`)는 효과 시트(#1059)가 얹는다.

// N3 바닥 더미. 채움 30×10 + 외곽선 = 32×12. 셔터 오른쪽 바닥(`towel` variants 상자 156,232 32×12, 아래 끝 = 발 기준선 244)에 놓인다.
// 덕트에서 떨어져 바닥에 펼쳐진 수건이다. 가운데가 구겨져 낮은 언덕으로 솟고(사선 주름 M 두 줄), 양 끝은 바닥에 펴져
// 세로 단 띠(M·L·M)와 끝 술(한 줄 걸러 튀어나온 칸)이 보인다. 단 띠·술은 N1(덕트 위 수건)과 같은 말이라 떨어지는 걸 본 사람이 같은 수건으로 이어 읽는다.
// 시안 셋을 버렸다(4배): ① 가운데가 꺼진 두 덩이 = 운동화, ② 왼쪽 덩이 + 오른쪽으로 가늘어지는 꼬리 = 물개,
// ③ 왼쪽 접힌 켜 + 가로 술 줄 = 다시 운동화(높은 뒤꿈치 + 낮은 앞코, 술 줄이 끈 구멍). 한쪽만 높으면 신발이 돼서 좌우 대칭 언덕으로 바꿨고,
// 술은 몸 가운데 가로줄이 아니라 양 끝 세로 가장자리에만 둔다.
// 뒤(y 232~235)는 아래 벽 띠 plum·세탁기 1번 받침 grnL, 앞(y 236~243)은 바닥 wood·woodL이다. 반사(A)는 언덕 왼쪽 위 비탈에만 둔다.
export const PILE_W = 32;
export const PILE_H = 12;
const PILE_ROWS = [
  '...........AALLLLLL...........',
  '........AALLLMLLLLLLLL........',
  '......AALLLLLLMLLLLMLLLL......',
  '....AALLLLLLLLLMLLLLMLLLLL....',
  'LLLMLMLLLLLLLLLLMLLLLMLLMLMLLL',
  '.LLMLMLLLLLLLLLLMLLLLMLLMLMLL.',
  'LLLMLMLLLLLLLLLLLLLLLLLLMLMLLL',
  '.LLMLMLLLLLLLLLLLLLLLLLLMLMLL.',
  'LLLMLMLLLLLLLLLLLLLLLLLLMLMLLL',
  '.MMMMMMMMMMMMMMMMMMMMMMMMMMMM.',
];

/**
 * N3 바닥 수건 더미. (x, y) = 그림 상자(외곽선 포함 32×12) 왼쪽 위. 아래 끝 줄이 y + 11이다.
 * @param {object} [o]
 * @param {boolean} [o.wet] 젖은 색(`towel.wet`)
 */
export function floorTowel(img, x, y, { wet = false } = {}) {
  const t = new Image(img.w, img.h);
  stamp(t, x + 1, y + 1, PILE_ROWS, wet ? WET : DRY);
  img.blit(outlined(t), 0, 0);
}

// N10 장대 끝 접힌 수건. 채움 16×8 + 외곽선 = 18×10(ADR-1031 5절 ≤ 20×20). 아래 가운데가 쭉이 `carry` 점(갈고리 위)에 온다.
// 바닥 더미(32×12)를 그대로 달면 높은 대상(y 200 위)과 겹쳐서 작은 그림을 따로 둔다(ADR-1031 5절 "20×20을 넘는 물건만").
// 9-2절 추정은 16×12였는데, 그 비율(둥근 위 + 가로 띠)은 쭉이 머리 위에서 털모자로 읽혔다(첫 시안). 그래서 납작하게 개켜 얹은
// 수건(왼쪽 끝 둥근 접힘, 가로 켜 선 두 줄, 오른쪽 끝 켜가 갈라진 홈 + 세로 단 띠)으로 바꾸고 18×10이 됐다. 아래 줄은 다 채워 갈고리 위에 뜨지 않는다.
export const POLE_TOWEL_W = 18;
export const POLE_TOWEL_H = 10;
const POLE_TOWEL_ROWS = [
  '..AALLLLLLLLLLM.',
  '.ALLLLLLLLLLLML.',
  'ALLLLLLLLLLLLMLL',
  'LMMMMMMMMMMMMMM.',
  'LLLLLLLLLLLLLMLL',
  'LMMMMMMMMMMMMMM.',
  'LLLLLLLLLLLLLMLL',
  '.MMMMMMMMMMMMMM.',
];

/**
 * N10 장대 끝 접힌 수건. (x, y) = 그림 상자(외곽선 포함 18×10) 왼쪽 위.
 * @param {object} [o]
 * @param {boolean} [o.wet] 젖은 색(`towel.wet`)
 */
export function poleTowel(img, x, y, { wet = false } = {}) {
  const t = new Image(img.w, img.h);
  stamp(t, x + 1, y + 1, POLE_TOWEL_ROWS, wet ? WET : DRY);
  img.blit(outlined(t), 0, 0);
}

/** 검사용: 채움 줄(외곽선 빼고). */
export const TOWEL_ITEM_ROWS = { pile: PILE_ROWS, pole: POLE_TOWEL_ROWS };

// ═════════════ N12 흠뻑 수건 밑 물웅덩이 (16-6절, C3 다시 짜기 B #1132) ═════════════
// ⑦ 탈수 전에 문이 벌컥 열려 나온 흠뻑 수건(`towel.soaked`) 밑에 고인 물. 짜면(`weight.wring`, ズッシー 쿵) 웅덩이만 사라지고 N3 젖음이 남는다.
// 흠뻑 ↔ 짠 뒤를 가르는 그림은 이 칸 하나다. 수건 색은 둘 다 N3 젖음(WET)이고, 성질 효과 시트(prop-fx 물방울)는 아직 엔진에 안 붙었다.
// 물방울 있음/없음으로 가르지 않는 이유: 물방울은 `ぬれた` 표시라(결정 ecaf5e6b·682a4a40) 이 화면에서만 뜻이 한 단 올라가면 안 된다.
//
// 크기 44×6(설계 표 "약 36×4"에서 키움, #1132 Luna 리뷰 4번). 더미(32×12) 아래 끝에 36×4를 맞추면 양옆 2px만 보여 눈에 안 들어온다.
// 그래서 더미 아래로 4줄(y 244~247)을 내민다. 캐릭터는 발 기준선 위로만 그려지니(시트 anchor 아래 끝 = 발 y), 동료가 더미 앞에 서도
// 이 앞쪽 띠는 남는다. ⑦은 プピ가 세탁기를 울려 일어나고, 왼쪽(까치 쪽)에서 오면 プピ는 세탁기 왼쪽 x 156에 서서 더미 왼쪽을 가린다.
// 그래서 웅덩이를 오른쪽으로 치우쳤다(더미 왼쪽 밖 4px, 오른쪽 밖 8px). 왼쪽 끝 x 152는 틈 상자 오른쪽 끝 120에서 32px 떨어져 수건 → 틈을 미리 잇지 않는다.
//
// 색: 몸 teal(Y86) + 형광등 반사 tealL(Y188) 가로 줄 + 반짝 white 1점, 가장자리 tealD(Y53). 바닥 woodL(Y149)과 63·39·96 차.
// 가장자리를 tealD로 두른 건 바닥 판자 이음매 wood(Y103, y 244·252)와 teal 차가 17뿐이라서다(tealD는 50). tealM(Y132)은 woodL과 17 차라 안 쓴다(띠 결정 fac85337).
// 외곽선(ink)은 없다: 만지는 물건은 수건이고 물은 바닥이다(ADR-0007 결정 3-1). 그리는 순서는 웅덩이 → 더미(더미가 위).
export const PUDDLE_W = 44;
export const PUDDLE_H = 6;
/** N12 자리: N3 더미 그림 상자(외곽선 포함 32×12) 왼쪽 위 기준. 더미 아래 끝 줄(dy 11) 위 2줄 + 아래 4줄 */
export const PUDDLE_AT = { dx: -4, dy: 10 };
const PUDDLE_ROWS = [
  '...DLLLLLTTTTTTTTTTTTTTTTTTTTTTTTTTTLLLTTD..',
  '.DLLTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTD',
  'DTTTTTTTTTTTTTTTTTTTTLLLWLLLTTTTTTTTTTTTTTTD',
  'DTTTTTLLLLLTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTD.',
  '..DTTTTTTTTTTTTTTTTTTTTTTTTTTTLLLLTTTTTTD...',
  '.......DTTTTTTTTTTTTTTTTTTTTTTTTTTTD........',
];
const PUDDLE_LEGEND = { T: C.teal, L: C.tealL, W: C.white, D: C.tealD };

/** N12 물웅덩이만. (x, y) = 웅덩이 상자(44×6) 왼쪽 위. 외곽선 없음. */
export function soakPuddle(img, x, y) {
  stamp(img, x, y, PUDDLE_ROWS, PUDDLE_LEGEND);
}

/**
 * 흠뻑 수건 멈춘 모습 = N12 웅덩이 + N3 젖음. (x, y) = N3 더미 그림 상자 왼쪽 위(`floorTowel`과 같은 자리).
 * 물건 시트 `towel`의 `towel.soaked` 줄과 `towel.burst_out` 마지막 칸이 쓴다(화면 JSON PR에서 붙임).
 */
export function soakedPile(img, x, y) {
  soakPuddle(img, x + PUDDLE_AT.dx, y + PUDDLE_AT.dy);
  floorTowel(img, x, y, { wet: true });
}

/** 검사용: N12 채움 줄과 색 */
export const PUDDLE = { rows: PUDDLE_ROWS, legend: PUDDLE_LEGEND };

// ═════════════ N6 문 닫힌 세탁기 유리 너머 도는 수건 (2칸) ═════════════
// ⑥ チャリン 뒤 문이 닫히고(열림 → 닫힘 두 그림을 바로 넘김, 0칸) ⑦ 통이 돈다. 칸 A(가라앉음)와 B(오른쪽 벽으로 들림)를 번갈아 놓으면 수건이 통 속에서 뒤집힌다.
// 세탁기는 방향이 정답과 상관없어서 2칸이면 된다(건조기 O4는 정·역회전을 갈라야 해서 3칸이었다).
// 문 닫힌 세탁기(`washer({ door: 'empty' })`)를 먼저 그리고 이 함수가 유리 안만 덧칠한다. 유리 너머라 ink 외곽선을 두르지 않는다(N4 열린 통과 다르다).
// 청록 겹침(#1067 완료 조건): 유리는 tealD(Y53)·teal(Y86), 반사 tealM(Y132)이다. 젖은 수건 색(teal)은 유리 teal과 명도 차 0이라 묻힌다.
//   그래서 유리 너머 수건은 마른 색(tealL Y188, 유리와 102 이상)으로 두고, 젖은 색은 문이 벌컥 열린 뒤(N7 젖음·N3 젖음)부터 쓴다.
//   "물에 들어갔다"는 통 아래쪽 물(teal·tealM 섞음)과 거품(white 점)이 말한다. 물결 높이가 두 칸에서 다르게 기울어 출렁인다.
// 반사 띠(왼쪽 위 사선)는 수건 뒤에 둔다. 수건 위에 aqua로 얹었더니 B칸 수건 머리만 하얗게 떠서 갈고리·물음표로 읽혔다(8배). 수건은 반지름 8.6 안만 칠해 유리 가장자리 tealD 테가 남는다.
// 단 띠(M 세 칸 줄)가 N3·N4와 같은 말이라 "아까 넣은 그 수건"으로 이어 읽는다.
// 격자 21×21의 (0,0)은 유리 왼쪽 위(몸 기준 dx 8, dy 20). 물 윗선은 칸마다 줄 번호(왼쪽 끝 → 오른쪽 끝)로 기울인다.
const SPIN_GRID = { dx: Math.round(WASHER_DOOR.cx - 10.5), dy: Math.round(WASHER_DOOR.cy - 10.5), n: 21 };
const SPIN_FRAMES = [
  {
    // A 가라앉음: 수건이 통 바닥 왼쪽에 뭉쳐 물 위로 등이 솟고, 단 띠 쪽 끝(M 세로줄)이 왼쪽 벽에 기댄다. 오른쪽으로 물과 거품이 보인다. 물은 오른쪽이 높다(B와 반대 기울기).
    // 첫 시안은 수건이 통 폭을 다 채워서 "하늘색 물이 반 찼다"로 읽혔다(8배). 폭을 10칸으로 줄이고 오른쪽에 물을 남겼다.
    water: [14, 12],
    foam: [[15, 11], [17, 12], [3, 12], [13, 10]],
    rows: [
      '.....................',
      '.....................',
      '.....................',
      '.....................',
      '.....................',
      '.....................',
      '.....................',
      '.....................',
      '.....................',
      '.....................',
      '.......LL............',
      '....MLLLLL...........',
      '....MLLLLLLL.........',
      '....MLLMLLLLL........',
      '.....LLLLMMLLL.......',
      '.....LLMLLLLLL.......',
      '......LLLLLML........',
      '........LLL..........',
      '.....................',
      '.....................',
      '.....................',
    ],
  },
  {
    // B 들림: 통이 돌아 수건이 오른쪽 벽에 넓게 붙어 올라가고, 끝자락(단 띠 M)이 세로로 늘어져 물 위로 떨어지려 한다. 물은 왼쪽으로 쏠린다.
    // 첫 시안은 끝자락이 왼쪽 아래로 비스듬해서 유리 반사 띠와 나란히 붙어 한 줄 띠로 읽혔다. 둘째 시안은 몸이 가늘어 갈고리로 읽혀서 벽 쪽 몸을 넓혔다.
    water: [13, 16],
    foam: [[4, 12], [7, 13], [9, 14], [14, 15]],
    rows: [
      '.....................',
      '.....................',
      '.....................',
      '..........LLLL.......',
      '.........LLLLLL......',
      '.........LLLLMLL.....',
      '..........LLLLML.....',
      '..........LLLLMLL....',
      '.........LLLLLMLL....',
      '.........LLLMLLLL....',
      '.........LLLLLLL.....',
      '..........LLL.L......',
      '..........LLL........',
      '..........MMM........',
      '.....................',
      '.....................',
      '.....................',
      '.....................',
      '.....................',
      '.....................',
      '.....................',
    ],
  },
];

/** N6 칸 수(그림 블라인드·검사용). */
export const SPIN_FRAME_COUNT = SPIN_FRAMES.length;

/**
 * N6 문 닫힌 세탁기 유리 너머 물·거품·수건. (x, y) = 세탁기 몸 왼쪽 위. 먼저 `washer(img, x, y, { door: 'empty' })`를 그린다.
 * @param {number} frame 0 = A 가라앉음, 1 = B 들림
 */
export function spinTowel(img, x, y, frame) {
  const f = SPIN_FRAMES[frame];
  const gx = x + SPIN_GRID.dx, gy = y + SPIN_GRID.dy;
  const cx = x + WASHER_DOOR.cx, cy = y + WASHER_DOOR.cy, RI = WASHER_DOOR.ri;
  const at = (px, py) => {
    const ex = (px + 0.5 - cx) / RI, ey = (py + 0.5 - cy) / RI;
    return { r: Math.hypot(ex, ey), band: ex + ey < -0.55 && ex + ey > -0.95 && Math.hypot(ex, ey) > 0.35 };
  };
  const N = SPIN_GRID.n;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const px = gx + i, py = gy + j;
      const { r, band } = at(px, py);
      if (r * RI > 8.6) continue; // 유리 가장자리 tealD 테는 그대로
      const surf = Math.round(f.water[0] + ((f.water[1] - f.water[0]) * i) / (N - 1));
      const ch = f.rows[j][i];
      if (ch === 'L' || ch === 'M') img.set(px, py, ch === 'L' ? C.tealL : C.tealM); // 반사는 수건 뒤(건조기 O4와 같다)
      else if (j === surf) img.set(px, py, C.tealM); // 물 윗선
      else if (j > surf) img.set(px, py, band ? C.tealM : bay(px, py, 0.5, C.teal, C.tealM));
    }
  for (const [i, j] of f.foam) {
    const px = gx + i, py = gy + j;
    if (at(px, py).r * RI <= 8.6 && f.rows[j][i] === '.') img.set(px, py, C.white);
  }
}

/** 검사용: N6 칸의 수건 줄·물 윗선·거품 자리(격자 기준)와 격자 왼쪽 위(몸 기준). */
export const SPIN_TOWEL = { grid: SPIN_GRID, frames: SPIN_FRAMES };

// ═════════════ N7 펼쳐져 나는 수건 (1칸) ═════════════
// 한 칸을 두 자리에서 쓴다(색·자리·뒤집기는 코드, 새 칸 0):
//   ③ 쿵으로 덕트에서 떨어질 때(마름): 덕트 위(116,40) → 바닥 더미(156,232)로 오른쪽 아래로 내려간다. 진행 방향이 오른쪽이라 `flip`으로 뒤집어 쓴다.
//   ⑧ 문이 벌컥 열린 뒤 튀어나올 때(젖음): 1번 세탁기 문(왼쪽 경첩, x 169까지 열림)에서 왼쪽 아래 바닥 띠(156~188)로 철퍽. 원래 방향 그대로.
//   7절 3번 웃음(N11 얼굴 덮은 수건)에서 미끄러져 내리는 것도 이 칸을 옮긴다(9-2절).
// 펼친 수건을 비스듬히(왼쪽이 처지고 오른쪽이 들림) 본 모습이다. 1배에서 "수건"으로 읽히게 하는 것 둘:
//   ① 양 끝 세로 단 띠(M·L·M)와 끝 술(한 줄 걸러 비움). N1 덕트 위 수건·N3 바닥 더미와 같은 말이라 "아까 그 수건"으로 이어 읽는다.
//   ② 긴 쪽이 짧은 쪽의 2배 안쪽(채움 29×19, 외곽선 포함 31×21). 첫 시안(30×9 띠)은 술 달린 **목도리**로 읽혔고, 끝이 둘 다 들린 초승달은 날개(박쥐·콧수염)로 읽혔다.
// 가운데 접힘 골(M + 오른쪽 A 능선)은 **윗선에서 아랫선까지 이어야** 한다. 몸 가운데에 떠 있는 선은 유리 반사·금으로 읽혀서(셋째 시안) 판처럼 보였다.
//   윗선 골 자리에 1px 홈, 아랫선은 골 왼쪽이 1px 더 처져서 천이 꺾인 게 보인다. 윗선이 크게 꺼지면 엄지가 생겨 **벙어리장갑**이 된다(둘째 시안).
// 오른쪽 아래 끝은 아랫면(M)이 말려 올라온 입술이라 얇은 천이 펄럭이는 두께를 말한다.
// 젖은 색(teal Y86)은 아래 벽 띠 plum(Y54)과 32 차라 1배에서 단 띠가 묻힌다. 실루엣 + 윗선 반사(tealM)로 읽고, 바로 다음 박자가 바닥 더미(N3 젖음)라 이어진다.
export const FLY_TOWEL_W = 31;
export const FLY_TOWEL_H = 21;
const FLY_TOWEL_ROWS = [
  '................AALLLLL......',
  '...........AA.AALLLLLLLLML...',
  '.........AALLMALLLLLLLLLMLMLL',
  '.......AALLLLMALLLLLLLLLMLML.',
  '.....ALLLLLLLMALLLLLLLLLMLMLL',
  '...LLLLLLLLLLMALLLLLLLLLMLML.',
  'LLMLMLLLLLLLMALLLLLLLLLLMLMLL',
  '.LMLMLLLLLLLMALLLLLLLLLLMLML.',
  'LLMLMLLLLLLLMALLLLLLLLLLMLMLL',
  '.LMLMLLLLLLMALLLLLLLLLLLMLML.',
  'LLMLMLLLLLLMALLLLLLLLLLLMLMLL',
  '.LMLMLLLLLLMALLLLLLLLLLLMLML.',
  'LLMLMLLLLLMALLLLLLLLLLLLMLMLL',
  '.LMLMLLLLLMALLLLLLLLLLLMMMML.',
  'LLMLMLLLLLMLLLLLLLLLMMMM.ML..',
  '.LMLMLLLLLMLLLLLMMMM.........',
  'LLMLMLLLLMMMMMMM.............',
  '.LMLMLLLLM...................',
  '..MMMMMM.....................',
];

/**
 * N7 펼쳐져 나는 수건. (x, y) = 그림 상자(외곽선 포함 31×21) 왼쪽 위.
 * @param {{ wet?: boolean, flip?: boolean }} [o] wet = 젖은 색(`towel.wet`), flip = 좌우 뒤집기(덕트에서 오른쪽으로 떨어질 때)
 */
export function flyTowel(img, x, y, { wet = false, flip = false } = {}) {
  const rows = flip ? FLY_TOWEL_ROWS.map((r) => [...r].reverse().join('')) : FLY_TOWEL_ROWS;
  const t = new Image(img.w, img.h);
  stamp(t, x + 1, y + 1, rows, wet ? WET : DRY);
  img.blit(outlined(t), 0, 0);
}

/** 검사용: N7 채움 줄(외곽선 빼고). */
export const FLY_TOWEL_ROWS_RAW = FLY_TOWEL_ROWS;

// N11 묵직이(ズッシー) 얼굴을 덮은 수건(설계 7절 3번 웃음, 9-2 N11). 머리 위 anim(`anchor`, 그림 형식 16절)으로 그린다.
// 서 있기 칸(48×64, 오른쪽을 봄) 좌표로 그렸다: 칸 (4, 4)가 이 그림 채움의 왼쪽 위. 얼굴 상자 [12, 2, 24, 24]의 위 가운데 = 칸 (24, 2).
// 모양: 머리띠 윗줄(칸 y 6)보다 2px 위에 얹혀 머리 모양대로 납작하게 눌리고, 뒤(왼쪽)는 머리끈 꽁지만큼 혹이 진다.
//   두 끝이 앞(얼굴 쪽)·뒤로 늘어진다. 앞 자락은 눈 줄(+14)·코·입(+21)을 다 덮고 칸 y 28까지, 뒤 자락은 y 26까지 내려온다.
//   두 자락 사이(칸 x 13~22, y 22~)는 비워서 턱 수염이 보인다("천 밑에 얼굴이 있다").
//   시안 둘을 버렸다: 둘레를 고르게 둥글린 반구는 *헬멧*, 아랫단을 곧게 자른 반구는 *버섯·해파리*로 읽혔다. 늘어진 두 끝이 "천"을 말한다.
//   골(M)은 정수리에서 두 끝으로 퍼지고, 끝마다 단 띠(M·L·M)와 술(한 칸 걸러)을 N1·N3·N7과 같은 모양으로 둔다. 반사(A)는 왼쪽 위 테두리.
// 색은 늘 마른 색이다(③ 쿵에 떨어지는 수건은 아직 안 젖었다).
const FACE_TOWEL_ROWS = [
  '...........AAALLLLLLLLL............',
  '.........AALLLLLLLLLLLLLL..........',
  '........ALLLLLMLLLLMLLLLLL.........',
  '.......ALLLLLMLLLLLMLLLLLLLL.......',
  '......ALLLLLLMLLLLLMLLLMLLLLL......',
  '....AALLLLLLMLLLLLLMLLLLMLLLL......',
  '..AALLLLLLLLMLLLLLLLMLLLMLLLLL.....',
  '.ALLLLLLLLLMLLLLLLLLMLLLLMLLLL.....',
  'ALLLLLLLLLLMLLLLLLLLMLLLLMLLLLL....',
  'LLLLLLLLLLMLLLLLLLLLMLLLLLMLLLL....',
  'LLLLLLLLLLMLLLLLLLLLMLLLLLMLLLLL...',
  '.LLLLLLLLMLLLLLLLLLLMLLLLLLMLLLL...',
  '..LLLLLLLMLLLLLLLLLLLMLLLLLMLLLLL..',
  '..LLLLLLLMLLLLLLLLLLLMLLLLLMLLLLLL.',
  '..LLLLLLMLLLLLLLLLLLLMLLLLLLMLLLLLL',
  '..LLLLLLMLLLLLLLLLLLLMLLLLLLMLLLLLL',
  '..LLLLLMLLLLLLLLLLLLLLMLLLLLMLLLLL.',
  '..LLLLLMLLLLLLLLLLLLLLMLLLLLLMLLL..',
  '..LLLLLLL..........LLLLLLLLLLMLLL..',
  '..MMMMMM...........LLLLLLLLLLLLLLL.',
  '..LLLLL................LLLLLLLLLLL.',
  '..MMMMM.................MMMMMMMMMM.',
  '..L.L.L..................LLLLLLLLL.',
  '..........................MMMMMMM..',
  '..........................L.L.L.L..',
];
/** N11 그림 채움 왼쪽 위의 서 있기 칸 좌표, 얼굴 상자 위 가운데의 칸 좌표. 검사·미리보기가 같은 숫자를 쓴다. */
export const FACE_TOWEL_AT = { x: 4, y: 4 };
export const FACE_TOP_CENTER = { x: 24, y: 2 };

/**
 * N11 얼굴 덮은 수건. (ox, oy) = 얼굴 상자 위 가운데(머리 위 anim이면 `ANCHOR_ORIGIN`), dx·dy = 그 자리에서 옮김(내려앉기·미끄러짐).
 * 오른쪽을 본 모습으로 그린다. 왼쪽을 보면 엔진이 얼굴 상자 가운데 세로줄로 뒤집는다(형식 16절).
 */
export function faceTowel(img, ox, oy, { dx = 0, dy = 0 } = {}) {
  const t = new Image(img.w, img.h);
  stamp(t, ox - FACE_TOP_CENTER.x + FACE_TOWEL_AT.x + dx, oy - FACE_TOP_CENTER.y + FACE_TOWEL_AT.y + dy, FACE_TOWEL_ROWS, DRY);
  img.blit(outlined(t), 0, 0);
}

/** 검사용: N11 채움 줄(외곽선 빼고). */
export const FACE_TOWEL_ROWS_RAW = FACE_TOWEL_ROWS;
