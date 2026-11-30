// 스테이지 3 `laundromat` 빨래방 화면 그림 (#764, 설계 docs/design/screens/laundromat-v2.md, 형식 docs/decisions/2026-11-16-scene-art-format-v1.md).
// 이 파일이 배경 + 물건 시트를 묶는다. 칸 그림은 laundromat.*.mjs에 있고, 여기서는 자리·상태·anim만 정한다.
//
// v2 물건 시트(#1031 화면 JSON PR #1086, 칸은 #1067): 젖은 수건 사슬.
//   `magpie` 조는 까치(N2) + 대기 z 떠오름 → プピッ에 부르르·날아감(창 안 날기 재사용).
//   `towel` 덕트 위 수건(N1 귀퉁이 눌림) → 바닥 더미(N3 마름/젖음, 흠뻑 = N12 웅덩이 + N3 젖음), 든 칸 N10(마름/젖음).
//   `towel.fall`(① 까치와 같이 떨어짐, N7 뒤집음 덕트 → 바닥 더미), `towel.burst_out`(N7 젖음 → 흠뻑 더미).
//   `washer` 1번 세탁기: 빈 통(문 열림) / 수건 든 통(N4) / 동전 낌(N5, 1px 떨림 반복). `washer.spin`(N6 두 칸 + 1px 부르르).
//   `coin` 바닥 동전(자판기 `spill_coin` 끝 자리, 이 anim이 동전 물건을 그린다).
//   `gap` 길바닥 열쇠 + `gap.towel_slip`(N8 들뜸) / `gap.towel_cover`(N8 젖음, 들뜸 0).
//   `gap.towel_drag`(N9 수건 뭉치 끝에 대롱 매달린 패, 쭉이 `pull_back`과 같이 돈다).
// 옛 판 그림(드럼 역회전 O4, 덕트 혹 O6·양말 혹, 열쇠 든 둥지 O2, 내려다보기·틈 속 머리·부리 열쇠 O3, 둥지 모자 O7, 깃털 O8)은
//   설계 9-3절대로 시트에서 뺐다. 칸 코드는 laundromat.objects.mjs에 남아 있다(미리보기 스크립트가 쓴다).
//
// 배경 물건(셔터·건조기·자판기·1번 세탁기)은 ink 없이 그린 그림이다. 시트에서는 히트 상자 **안** 픽셀만 물건으로 떼어 바깥 ink 외곽선을 두르고
// (ADR-0007 결정 3-1, park_fountain 동상과 같은 방식), 상자 **밖** 픽셀(셔터 통, 바닥 빛 띠, 바닥 그림자 줄)은 배경에 굽는다(#882 Theo 리뷰).
// 바닥 쪽 외곽선은 안 두른다: 아래 끝이 바닥 그림자·빛 띠 줄과 붙어 있어서 ink 줄이 그 줄을 덮는다.
// 1번 세탁기는 배경에서 뺐다: 문이 닫히는 칸(`washer.spin`)에서 배경의 열린 문(x 170~176)이 비쳐 남으면 안 된다.
//
// 그리는 순서(엔진은 층마다 objects 순서대로, tests/art/draw-order.test.ts): nest < towel < magpie < shutter < gap.
//   둥지 → 수건(귀퉁이 띠가 둥지 윗줄에 눕는다) → 그 위 조는 까치(몸이 띠를 덮어 "깔고 있다"), 까치 날기는 셔터보다 뒤(E3), 틈 속 열쇠는 셔터 판 위(#917).

import { Image, EMPTY, C } from '../lib/pixel.mjs';
import { outlined, stamp, line } from '../lib/texture.mjs';
import { room, W, H, TRANSOM } from './laundromat.room.mjs';
import { washer } from './laundromat.washer.mjs';
import { shutter, SHUTTER, gapLift } from './laundromat.shutter.mjs';
import { dryer, DRYER_DOOR_SWING, DRUM_STEP } from './laundromat.dryer.mjs';
import { vending, soapBox, VEND_BUTTON_Y, VEND_BOX as SOAP_BOX, VEND_CHUTE, VEND_COIN_RETURN } from './laundromat.vending.mjs';
import { keyTag, KEY_ON_STREET, nestEmpty, magpieSit, flySock, bottleCap, sparkStar, coin } from './laundromat.objects.mjs';
import { ductTowel, magpieDoze } from './laundromat.duct-towel.mjs';
import { drumTowel, slotCoin, flyLint, spinTowel, floorTowel, poleTowel, flyTowel, soakedPile, SLOT_COIN_BOX, SLOT_LINT_BOX, FLY_LINT_STEPS, WASHER_OPEN_SPAN } from './laundromat.towel.mjs';
import { gapTowel, GAP_TOWEL_POSE, gapBundle, GAP_BUNDLE_POSE } from './laundromat.gap-towel.mjs';
import { ANCHOR_ORIGIN } from '../scene-build.mjs';
import { MAGPIE_FLY, MAGPIE_LEGEND, feather } from './magpie_nest.objects.mjs';

// ── 히트 상자(content/screens/laundromat.json과 같은 값. 다르면 빌드 picture 검사가 "겹치지 않는다"로 잡는다)
const SHUTTER_BOX = [SHUTTER.x, SHUTTER.y, SHUTTER.w, SHUTTER.h];
const DRYER_BOX = [344, 164, 48, 72];
const VEND_BOX = [436, 148, 40, 88];
const WASHER_BOX = [177, 180, 38, 56];
/** 세탁기 줄(배경). laundromat-bg-sketch.mjs와 같은 값(#853). 1번(i = 0)은 `washer` 물건이라 배경에서 뺀다 */
const ROW = { x0: 176, y: 180, pitch: 40 };
const ROW_DOORS = ['open', 'load', 'load', 'load']; // #1093 H3: 2~4번은 남의 빨래가 든 통(1번만 `空いてる洗濯機`). 통마다 주색이 달라 #985 "옮겨 감"을 막는다
/** 바닥 수건 더미 자리(`towel` variants 상자 156,220 32×24 안, 아래 끝 = 발 기준선 244) */
const PILE_AT = { x: 156, y: 232 };

const inside = ([bx, by, bw, bh], x, y) => x >= bx && x < bx + bw && y >= by && y < by + bh;

/** 배경 물건 그림에서 상자 안 픽셀만 떼어 외곽선을 두른다. 상자 아래 끝 줄 밑(바닥 쪽) 외곽선은 뺀다. */
const boxed = (draw, box) => (img) => {
  const t = new Image(W, H);
  draw(t);
  const o = new Image(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside(box, x, y)) o.set(x, y, t.get(x, y));
  const ol = outlined(o);
  const bottom = box[1] + box[3];
  for (let y = 0; y < bottom; y++) for (let x = 0; x < W; x++) { const c = ol.get(x, y); if (c !== EMPTY) img.set(x, y, c); }
};
/** 같은 그림의 상자 밖 픽셀만 배경에 굽는다(셔터 통·빛 띠, 바닥 그림자 줄). */
function outsideOf(img, draw, box) {
  const t = new Image(W, H);
  draw(t);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = t.get(x, y); if (c !== EMPTY && !inside(box, x, y)) img.set(x, y, c); }
}
/** 그림 + 얹는 것들(각자 외곽선) */
const withItems = (base, ...items) => (img) => { base(img); for (const f of items) f(img); };

const shutterLocked = (img) => shutter(img, 'locked');
const shutterUp = (img) => shutter(img, 'up');
const dryerStill = (img) => dryer(img, DRYER_BOX[0], DRYER_BOX[1]);
const vendStill = (img) => vending(img, VEND_BOX[0], VEND_BOX[1]);

// ═════════════ 1번 세탁기 (`washer`) ═════════════
const [WX, WY] = WASHER_BOX;
/** 문 열림 때 몸 왼쪽으로 나오는 문까지 넣은 상자(N4·N5 미리보기와 같은 폭) */
const WASHER_OPEN_BOX = [WX + WASHER_OPEN_SPAN.dx, WY, WASHER_OPEN_SPAN.w, WASHER_BOX[3]];
const washerOpenRaw = (img) => washer(img, WX, WY, { n: 1, door: 'open' });

function drawBg(img) {
  room(img);
  for (let i = 1; i < 4; i++) washer(img, ROW.x0 + i * ROW.pitch + 1, ROW.y, { n: i + 1, door: ROW_DOORS[i] });
  outsideOf(img, washerOpenRaw, WASHER_OPEN_BOX);
  outsideOf(img, shutterLocked, SHUTTER_BOX);
  outsideOf(img, dryerStill, DRYER_BOX);
  outsideOf(img, vendStill, VEND_BOX);
}

/** 문 열린 빈 통(멈춘 모습). towel = N4 통 속 마른 수건, coin = N5 투입 홈에 반쯤 낀 동전(nudge = 1px 떨림, 0칸).
 *  lint = 동전과 같이 홈에 낀 N5' 보풀 띠(설계 16-13-7, `true` | `'pressed'`), fly = N13 날아가는 보풀 자리(0~3, 동전 낌과 따로). */
const washerOpen = ({ towel = false, coin: stuck = false, nudge = 0, lift = 0, lint = false, fly = -1 } = {}) => (img) => {
  boxed((t) => { washerOpenRaw(t); if (towel) drumTowel(t, WX, WY); }, WASHER_OPEN_BOX)(img);
  // 동전은 세탁기 윗선 위로 솟아(상자 밖) 자기 외곽선을 가진다(laundromat.towel.mjs N5)
  if (stuck) slotCoin(img, WX, WY, { nudge, lift, lint });
  // 날아가는 보풀은 동전보다 앞에 찍는다(겹치는 픽셀은 0이다, laundromat-v2-lint-preview.mjs)
  if (fly >= 0) flyLint(img, WX, WY, fly);
};
// 낀 동전 모습은 늘 보풀 띠와 같이 그린다(16-13: 동전이 보풀 위에 걸려 멈췄다). 보풀 없는 낀 동전 칸은 이제 시트에 없다.
const stuckWith = (o = {}) => washerOpen({ towel: true, coin: true, lint: true, ...o });
// N5 대기 반복: 낀 동전이 1px 떨렸다 멈춘다(설계 9-2 N5 "1px 떨림 반복으로 눈을 끈다"). 첫 칸 = 멈춘 모습. 보풀 띠는 홈에 붙어 안 떨린다.
const COIN_JITTER = { ms: [1400, 90, 90], frames: [stuckWith(), stuckWith({ nudge: 1 }), stuckWith()] };
// 말풍선이 단서로 피할 낀 동전 상자(형식 19절, #1093 C7). 세탁기 상자 38×64에 대한 비율로는 몇 %라 말풍선이 동전 위를 덮었다
// (3-1 #17, PR #1142 Luna). 폭 +1 = 떨림 칸(nudge 1)까지 덮는다. N5' 보풀 띠가 원인 그림이라 오른쪽으로 띠 끝까지 넓힌다
// (설계 16-13-7, 12 → 23). 위·아래는 동전 상자 그대로다(띠는 동전 상자 높이 안).
const COIN_KEEP_X = WX + SLOT_COIN_BOX.dx;
const COIN_KEEP = [
  COIN_KEEP_X,
  WY + SLOT_COIN_BOX.dy,
  Math.max(SLOT_COIN_BOX.dx + SLOT_COIN_BOX.w + 1, SLOT_LINT_BOX.dx + SLOT_LINT_BOX.w) - SLOT_COIN_BOX.dx,
  SLOT_COIN_BOX.h,
];

// `washer.coin_pop`(#1093 C7 ⓒ, 0칸): ノビー가 낀 동전을 장대로 누른 뒤(`washer_poke_coin`) 동전이 홈에서 톡 튀어나왔다가 다시 낀다.
//   3px(원판이 다 나옴) → 1px → 끝나면 멈춘 모습(`coin.stuck` 떨림 반복)으로. "밀어도 돌아온다"를 세탁기 1 위 그 자리에서 보인다.
//   말풍선보다 먼저 돈다(show에서 say 앞). 홈 줄과 세탁기 몸은 안 움직인다.
//   보풀 띠는 첫 칸에서 털 줄이 눌렸다가(쿠션, 16-13-1) 둘째 칸에서 돌아온다. 0칸(같은 함수 인자).
const COIN_POP = { ms: [140, 100], frames: [stuckWith({ lift: 3, lint: 'pressed' }), stuckWith({ lift: 1 })] };

// `washer.lint_blow`(#1093 C7 B안 ⑥, 설계 16-13-4·16-13-7): プピ 바람에 보풀이 홈에서 날아가고(N13 4자리) 동전이 홈으로 가라앉는다.
//   엔진이 바람 `wind` 첫 칸 + 100ms에 칸 신호로 띄운다(#1157 Theo). 바람과 겹쳐야 원인과 결과가 한 사건으로 보인다(#1156 Luna 조건).
//   보풀 띠는 첫 칸부터 없다(날아가기 시작한 덩이가 그 띠다). 동전은 보풀이 동전 위를 넘는 셋째 칸부터 2px씩 가라앉는다(チャリン, 0칸).
//   마지막 칸은 동전·홈이 사라진 수건 든 통이고 `hold`로 붙든다. 플래그(`coin.stuck`·`washer.towel`)는 닭 연출 끝에 이미 꺼져 있어서,
//   안 붙들면 `fx rattle` 동안 통이 빈 통으로 보였다가 `washer.spin`에서 수건이 다시 생긴다.
//   ms 75×4 + 100 = 400ms. 새 손그림은 N13 1칸(N5'는 멈춘 모습 칸)이다.
// 화면 JSON PR 전까지는 ANIMS에 안 넣고 내보내기만 한다(아래 ANIMS 주석, 미리보기·검사가 칸을 읽는다).
/** N13 자리마다 동전 `lift`(음수 = 가라앉음). 미리보기가 같은 값으로 겹침을 잰다. */
export const LINT_BLOW_LIFT = [0, 0, -2, -4];
export const LINT_BLOW = {
  ms: [...FLY_LINT_STEPS.map(() => 75), 100],
  frames: [...LINT_BLOW_LIFT.map((lift, fly) => washerOpen({ towel: true, coin: true, lift, fly })), washerOpen({ towel: true })],
  hold: true,
};

// `washer.spin`(⑦ プピッ에 부르르 → 돈다): 문 닫힘 + 유리 너머 수건 N6 A·B를 번갈아, 몸을 1px 좌우로 흔든다(0칸, 9-2 N6).
//   열림 → 닫힘은 두 그림으로 바로 넘긴다(9-2 N6). 끝나면 물건 그림이 빈 통(문 열림)으로 돌아가 "문이 벌컥" 열린 게 된다.
//   유리 너머는 마른 색이다(결정 ecaf5e6b). 젖은 색은 바로 다음 `towel.burst_out`(N7 젖음)부터.
const washerSpinPic = (frame, dx) => boxed((t) => { washer(t, WX + dx, WY, { n: 1, door: 'empty' }); spinTowel(t, WX + dx, WY, frame); }, [WX + dx, WY, WASHER_BOX[2], WASHER_BOX[3]]);
const WASHER_SPIN = {
  ms: [110, 110, 110, 110, 110, 130],
  frames: [washerSpinPic(0, -1), washerSpinPic(1, 1), washerSpinPic(0, -1), washerSpinPic(1, 1), washerSpinPic(0, 0), washerSpinPic(1, 0)],
};

// ═════════════ 수건 (`towel`) ═════════════
// 멈춘 모습: 덕트 위(N1, 귀퉁이가 둥지로 끌려감). 까치가 날아가면 같이 떨어져 바닥 더미(N3)다. 젖으면 같은 칸 색만,
//   흠뻑(`towel.soaked`, 세탁 직후)이면 그 밑에 N12 웅덩이. 흠뻑·젖음 둘 다 `towel.down`이 참이라 줄 순서가 흠뻑 → 젖음 → 마름이어야 한다.
// 든 칸(형식 17절): 그림 있는 줄 전부 N10. 덕트 위 줄은 못 집지만 17절 규칙대로 둔다.
const towelCarry = (wet = false) => (img) => poleTowel(img, 1, 1, { wet });
const pile = (wet = false) => (img) => floorTowel(img, PILE_AT.x, PILE_AT.y, { wet });
const fly = (x, y, o) => (img) => flyTowel(img, x, y, o);
/** 흠뻑 더미(N12 웅덩이 + N3 젖음, 결정 3a41f633). 짜면(`towel_wring`) 상태가 바뀌는 순간 웅덩이가 같이 꺼진다(따로 anim 없음) */
const soaked = (img) => soakedPile(img, PILE_AT.x, PILE_AT.y);
// ① `towel.fall`(설계 16-1 C3'): プピッ에 까치가 날아가면 깔고 있던 수건이 같이 떨어진다. `magpie.fly_out`(hold) 뒤에 돈다.
//   덕트 위(N1 자리 119,47) → 셔터 오른쪽 바닥 더미(N3 156,232). 진행 방향이 오른쪽 아래라 N7을 뒤집어 쓴다(결정 87e298d6).
//   처음 칸은 덕트 위에서 막 미끄러진 자리(가장 느림), 가운데는 떨어지며 빨라지고, 마지막 칸은 바닥 바로 위에서 펴진다. 그다음 멈춘 모습이 더미다.
//   사람 앞(front)이다: 셔터 통·덕트·밑에 선 동료 앞을 지나간다.
//   옛 판(③ ズッシー 쿵)의 얼굴 덮기(N11 `towel.face`)·미끄러짐(`towel.slide`)은 지웠다(16-6). プピ 머리로 옮기려 했지만
//   プピッ은 제자리에서 울려서(걸어가지 않음) プピ가 어디 서 있든 같은 화면 좌표 길로는 머리에 못 닿는다. 덕트 위 늘어짐(N1 `towel.loosen`)도
//   까치가 간 뒤 덕트 위 수건 상태가 없어져 지웠다.
const TOWEL_FALL = {
  layer: 'front',
  ms: [80, 60, 60, 60, 90],
  frames: [
    fly(118, 54, { flip: true }),
    fly(125, 88, { flip: true }),
    fly(134, 132, { flip: true }),
    fly(144, 180, { flip: true }),
    fly(151, 214, { flip: true }),
  ],
};
// ⑧ `towel.burst_out`: 문이 열린 통에서 젖은 수건이 N7(젖음, 안 뒤집음)로 왼쪽 아래로 튀어나와 바닥에 철퍽.
//   `washer.spin` 뒤에 둬서 바닥 수건이 회전보다 먼저 나타나지 않는다(#1084 검사, 4-2 (a)).
//   나오는 건 흠뻑 수건이라(`towel.soaked`, 설계 16-1) 마지막 칸이 N12 웅덩이 + N3 젖음(`soaked`)이다. 멈춘 모습과 같은 그림이라 이어서 튀지 않는다.
const TOWEL_BURST_OUT = { ms: [90, 110, 160], frames: [fly(168, 190, { wet: true }), fly(156, 208, { wet: true }), soaked] };

// ═════════════ 틈 속 열쇠 (`gap`) ═════════════
/** 그림을 셔터 찌그러진 틈(판 아래 끝 244 − gapLift 위로는 판) 안만 남긴다. 판 앞에 열쇠가 그려지지 않게(PR #929 Theo 리뷰). */
function inGap(img, draw) {
  const t = new Image(W, H);
  draw(t);
  const bottom = SHUTTER.y + SHUTTER.h;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const c = t.get(x, y);
      if (c !== EMPTY && y >= bottom - gapLift(x) && y < bottom) img.set(x, y, c);
    }
}
const keyStreet = (dx = 0) => (img) => inGap(img, (t) => keyTag(t, KEY_ON_STREET.x + dx, KEY_ON_STREET.y));

// 5-1 `gap.nudge`(T1 빈손 쿡): 열쇠가 오른쪽으로 6px 밀려 삼각 틈을 벗어남 → 스르르 제자리. 손그림 0, 시트 칸 2(+6·+3).
const NUDGE = { ms: [100, 520, 160, 140], frames: [keyStreet(0), keyStreet(6), keyStreet(3), keyStreet(0)] };

// 진입 연출 `gap.glint`: 셔터 `ガタン` 바로 뒤 찌그러진 틈 너머 열쇠가 반짝(작은 별 → 큰 별 → 작은 별 → 멈춘 모습). 합 500ms.
const GLINT_AT = { x: 110, y: 234 };
const keyGlint = (size) => (img) => inGap(img, (t) => {
  keyTag(t, KEY_ON_STREET.x, KEY_ON_STREET.y);
  sparkStar(t, GLINT_AT.x, GLINT_AT.y, size);
  if (size === 'big') t.set(114, 239, C.white);
});
const GLINT = { ms: [80, 200, 100, 120], frames: [keyGlint('small'), keyGlint('big'), keyGlint('small'), keyStreet(0)] };

// N8 틈 밖 수건(결정 acd4190b): 셔터 판 뒤는 gapTowel이 잘라 그린다. 열쇠는 그 밑에 먼저 그린다.
const keyAndTowel = (pose) => (img) => { keyStreet(0)(img); gapTowel(img, pose); };
// T5 `gap.towel_slip`: 마른 수건이 열쇠 위를 아치로 들떠 지나침 → 빈 수건이 가게 바닥으로 돌아옴 → 열쇠 그대로(멈춘 모습).
const TOWEL_SLIP = { ms: [380, 300, 80], frames: [keyAndTowel(GAP_TOWEL_POSE.slip), keyAndTowel(GAP_TOWEL_POSE.back), keyStreet(0)] };
// 클리어 첫 박자 `gap.towel_cover`: 젖은 수건이 들뜸 0으로 열쇠를 다 덮는다. 다음 `gap.towel_drag`(N9)가 끌어온다.
//   hold(형식 13절): 장대 뻗기가 끝나고 쭉이 `pull_back`이 시작될 때까지(약 13틱) 덮은 칸을 붙든다. 같은 물건의 다음 anim(towel_drag)이
//   넘겨받아서, 덮은 수건이 사라졌다 다시 나오는 깜빡임이 없다.
const TOWEL_COVER = { hold: true, ms: [420], frames: [keyAndTowel(GAP_TOWEL_POSE.cover)] };
// 클리어 둘째 박자 `gap.towel_drag`(N9): 쭉이 `pull_back` 0번 칸 신호로 시작한다. 뭉침 → 셔터 아래 끝 넘음 → 가게 바닥(출렁) → 멈춤 + 반짝.
//   900ms = 대롱 3박(위·아래·멈춤). `pull_back`(900ms)이 대기열을 막아서 클리어 대사가 끌어오기 **뒤에** 뜬다.
//   hold: `key.back`이 켜져 멈춘 모습은 그리지 않으므로(열쇠가 틈에서 빠짐), 대사·셔터 roll_up 동안 끌려온 뭉치 + 열쇠를 붙든다.
const TOWEL_DRAG = { hold: true, ms: [150, 250, 250, 250], frames: GAP_BUNDLE_POSE.map((p) => (img) => gapBundle(img, p)) };

// ═════════════ 까치 (`magpie`) ═════════════
const sit = (pose, opt) => (img) => magpieSit(img, pose, opt);
// N2 조는 까치 대기 반복: z만 1px씩 떠오른다(코드 이동 0칸, 9-2 N2). 첫 칸 = 멈춘 모습.
const DOZE_LOOP = { ms: [700, 500, 500, 500], frames: [0, 1, 2, 3].map((zLift) => (img) => magpieDoze(img, { zLift })) };

/** 들창 왼쪽 칸 안(하늘)만 남긴다. 까치는 창 밖에서 날고, 창틀·판자 밖은 벽이라 안 보인다(E3). */
const PANE = { x0: TRANSOM.paneL.x, x1: TRANSOM.paneL.x + TRANSOM.paneL.w, y0: TRANSOM.inY, y1: TRANSOM.inY + TRANSOM.inH };
function inPane(img, draw) {
  const t = new Image(W, H);
  draw(t);
  for (let y = PANE.y0; y < PANE.y1; y++) for (let x = PANE.x0; x < PANE.x1; x++) { const c = t.get(x, y); if (c !== EMPTY) img.set(x, y, c); }
}
/** 창 안 날기 한 장(magpie_nest 날기 포즈 재사용, 0칸) + 속도선. 올라가면 속도선이 몸 아래에 남는다. */
const flyPane = (pose, x, y) => (img) => inPane(img, (t) => {
  const b = new Image(W, H);
  stamp(b, x, y, MAGPIE_FLY[pose], MAGPIE_LEGEND);
  t.blit(outlined(b), 0, 0);
  for (const [dx, len] of [[6, 3], [12, 4], [17, 2]]) line(t, x + dx, y + 15, x + dx, y + 15 + len, C.lint);
});

/** 부르르(magpie_nest와 같은 박자): 깬 까치가 부풀린 채 좌우 2px → 깃털 셋 튐 → 하나 떨어짐. 깃털은 창 칸 안 */
const RUFFLE = {
  ms: [100, 150, 100, 80],
  frames: [
    sit('puff', { dx: -2 }),
    (img) => { magpieSit(img, 'puff', { dx: 2 }); feather(img, 61, 30); feather(img, 79, 25); feather(img, 66, 24); },
    (img) => { magpieSit(img, 'puff'); feather(img, 61, 38); },
    sit('puff'),
  ],
};
// ① 날아 나감: 부풀림 → 날개 위로 → 창 위로 빠져나감(아래 절반만 보임). 끝나면 `magpie.gone`이라 물건이 없다.
//   창 아래(후드 쪽)로 내려가지 않는다: 바깥 후드보다 먼 곳을 나는 새가 후드 앞에 그려지면 앞뒤가 틀린다.
const FLY_OUT = { ms: [100, 90, 110], frames: [sit('puff'), flyPane('up', 60, 20), flyPane('down', 57, 8)] };

// ═════════════ 셔터 (`shutter`, 시트 2/2-c1) ═════════════
// 클리어 마지막 박자(설계 4절 6, 12절 4) `shutter.roll_up`: 잠긴 판이 통 속으로 감겨 올라가고 그 밑으로 새벽 거리가 드러난다.
//   rolled(rise) = 올라감 그림(거리·레일·통 밑 손잡이) 위에 잠김 그림의 판을 rise px 끌어올려 덮는다. 판 아래 끝의 찌그러진 틈 모양은
//   그대로 따라 올라간다(찌그러진 슬랫이 펴지지는 않는다). 판 맨 위 rise줄은 통 속으로 사라진다. 손그림 0칸.
//   한 칸에 21px씩(R3), 마지막 칸은 올라감 그림(= key.back 멈춘 모습)이라 끝나도 안 튄다. 새 칸 4.
//   설계는 1.0초라 적었지만 엔진 폴백(0.5초)보다 길면 클리어가 늘어난다(H6 8초를 이미 넘김, #802 (d)). 그래서 합 480ms로 둔다.
const SHUTTER_RAIL = 6;
function rolled(rise) {
  return (img) => {
    const lock = new Image(W, H);
    shutter(lock, 'locked');
    const up = new Image(W, H);
    shutter(up, 'up');
    const { x, y, w, h } = SHUTTER;
    const bottom = y + h;
    for (let py = y; py < bottom; py++) for (let px = x; px < x + w; px++) img.set(px, py, up.get(px, py));
    for (let px = x + SHUTTER_RAIL; px < x + w - SHUTTER_RAIL; px++) {
      const e = bottom - gapLift(px);
      for (let py = y; py < e - rise; py++) img.set(px, py, lock.get(px, py + rise));
    }
  };
}
const ROLL_STEP = 21;
const ROLL_UP = {
  ms: [90, 90, 90, 90, 120],
  frames: [...[1, 2, 3, 4].map((k) => boxed(rolled(k * ROLL_STEP), SHUTTER_BOX)), boxed(shutterUp, SHUTTER_BOX)],
};

// ═════════════ 3번 건조기 (`dryer_3`, 시트 2/2-a) ═════════════
// 드럼: 같은 세 장(0°·40°·80°)을 정회전 0 → 40 → 80으로 잇는다(v2 장난감이라 역회전 상태는 없다, 9-3절).
// 대기 반복 첫 칸 = 멈춘 모습(0°)이라 상태가 바뀌거나 anim이 끝난 순간 튀지 않는다(형식 4절 개정 3).
const [DX, DY] = DRYER_BOX;
const spinPic = (k) => boxed((img) => dryer(img, DX, DY, { spin: k * DRUM_STEP }), DRYER_BOX);
const SPIN = [spinPic(0), spinPic(1), spinPic(2)];
// 한 바퀴 약 1.35초. 빨래방 건조기 실제 속도(1초 남짓)에 가깝고, 빨래방 idle 사례 간격 150ms(scripts/playtest/cases.test.ts)보다 짧으면 칸 사이로 빠진다
const SPIN_MS = 150;
const FORWARD_LOOP = { ms: SPIN_MS, frames: [SPIN[0], SPIN[1], SPIN[2]] };
// O5 문 벌컥: 열린 문이 몸 왼쪽 밖으로 나가서 그만큼 넓힌 상자로 잘라 외곽선을 두른다
const OPEN_BOX = [DX - DRYER_DOOR_SWING, DY, DRYER_BOX[2] + DRYER_DOOR_SWING, DRYER_BOX[3]];
const doorOpen = boxed((img) => dryer(img, DX, DY, { door: 'open' }), OPEN_BOX);
const sockAt = (x, y, flip = false) => (img) => flySock(img, x, y, { flip });
const capAt = (x, y) => (img) => bottleCap(img, x, y);

// 1-1 첫 판 행렬(설계 8-3 "물건 셋까지"): 문 벌컥 → 양말이 튀어 올랐다 역회전에 도로 빨려 듦 → 병뚜껑이 튀어 올라 한 박자 떠 있다(S3 A 단서, `ビンのフタ？`)
//   → 도로 빨려 듦 → 마지막 양말이 높이 날아가고 문이 쾅(닫힌 문 = 역회전 반복 첫 칸, 도로 빨려 든 양말이 문틈에 다시 낀다).
// 높이 날아간 양말은 바로 다음 줄 `sock_head`가 받아 ズッシー 머리로 데려간다. 그래서 머리로 가는 양말이 행렬의 마지막이다.
// 입 가운데 368,197. 위로 튄 것은 건조기 위 끝(164) 근처까지만 가고, 덕트(x 360~373)보다 앞에 그린다(그리는 순서 duct < dryer_3).
// 병뚜껑만 한 칸 더 높이(378,152) 튄다: 벽 cotton(Y222) 앞이라 ink 외곽선과 은색 몸이 같이 읽힌다. 덕트(lint)와 겹치지 않게 오른쪽으로 비킨다.
const BURST = {
  ms: [90, 110, 110, 150, 110],
  frames: [
    withItems(doorOpen, sockAt(362, 192)),
    withItems(doorOpen, sockAt(358, 171, true), capAt(365, 193)),
    withItems(doorOpen, sockAt(362, 185), capAt(378, 152)), // 병뚜껑 꼭대기: 덕트 오른쪽 벽(cotton) 앞. 윗판(364,172)에선 다이얼과 같은 회색 동그라미로 묻혔다(#935 후보 15)
    withItems(doorOpen, capAt(365, 189), sockAt(362, 190)),
    withItems(SPIN[0], sockAt(368, 150, true)),
  ],
};
// 두 번째부터(#765 `burst#2`, 8-3 짧은 판): 양말 하나만 바로 높이
const BURST_2 = { ms: [90, 110], frames: [withItems(doorOpen, sockAt(362, 190)), withItems(SPIN[0], sockAt(368, 150, true))] };

// 머리 위 양말(anchor ズッシー, 형식 16절): ANCHOR_ORIGIN = 얼굴 상자 위 가운데, 오른쪽을 본 모습 기준.
// ズッシー는 쿵을 하고 건조기를 보고 서 있어서 건조기는 늘 "앞쪽(+x)"이다(왼쪽을 보면 엔진이 뒤집는다).
// 그래서 양말이 앞쪽 위(행렬 마지막 칸 자리 근처)에서 날아와 정수리에 떨어지는 길을 머리 기준으로 그린다.
// 정수리(털모자 꼭대기)는 얼굴 상자 위 끝보다 4px 아래, x −8~+1. 양말 목이 정수리를 가로지르고 발은 앞쪽(얼굴 쪽 이마 위)으로 늘어진다. 눈(+14 아래)은 안 가린다.
// 칸 사이 이동은 21px 안(R3, 행렬 마지막 칸 → 첫 칸도 머리 기준 약 16px).
const [AX, AY] = ANCHOR_ORIGIN;
const SOCK_HEAD = {
  ms: [60, 60, 70, 140],
  frames: [sockAt(AX + 30, AY - 30, true), sockAt(AX + 15, AY - 24), sockAt(AX + 2, AY - 9), sockAt(AX - 6, AY + 2)],
};

// 건조기 × 장대(`dryer_stretch` 폴백): 드럼이 장대 끝을 물고 반 바퀴 우적우적 → 퉤 하고 몸이 2px 들썩 → 멈춘 모습. 뒤에 ノビー 엉덩방아.
//   회전 칸은 대기 반복 칸(0°·40°·80°)을 50ms로 빨리 돈다(평소 150ms의 세 배, 새 칸 0). v2에서는 정회전만 있다.
//   들썩 칸만 새 칸 1이다: 상자를 2px 위로 옮겨 잘라서 몸 아래 2줄에 벽 띠가 비친다. 위 끝 덕트 목이 덕트 아래 끝에 쿵 닿는다.
const hopPic = boxed((img) => dryer(img, DX, DY - 2, { spin: 0 }), [DX, DY - 2, DRYER_BOX[2], DRYER_BOX[3]]);
const GULP_MS = [50, 50, 50, 50, 50, 50, 120, 90];
const gulp = (order) => ({ ms: GULP_MS, frames: [...[0, 1, 2, 3, 4, 5].map((i) => SPIN[order[i % 3]]), hopPic, SPIN[0]] });
const GULP_POLE = gulp([0, 1, 2]);

// 자판기(장난감, ADR-0761 H4 미끼). 진열창 상자는 견본이라 그대로 두고, 쏟아지는 건 기계 속 재고다(끝나도 진열창이 안 비어 튀지 않는다).
// 자판기 앞(왼쪽) 설 곳 x 415~419. 쏟아진 상자·동전은 캐릭터 **앞**(layer front)에 그려서 납작해진 ノビー를 상자가 덮는다.
const [VX, VY] = VEND_BOX;
/** 버튼 여섯 개가 다 눌려 들어간 모습(2×2가 어두워짐) */
function buttonsIn(img) {
  for (const by of VEND_BUTTON_Y)
    for (const cx0 of SOAP_BOX.cols) {
      const bx = VX + cx0 + 2, y = VY + by;
      img.set(bx, y, C.lav); img.set(bx + 1, y, C.dusk); img.set(bx, y + 1, C.dusk); img.set(bx + 1, y + 1, C.plum);
    }
}
/** 상자 여럿을 각자 외곽선 둘러 그린다. list: [x, y, 색 번호] */
const flyBoxes = (list) => (img) => {
  for (const [x, y, k] of list) {
    const t = new Image(W, H);
    soapBox(t, x, y, k);
    img.blit(outlined(t), 0, 0);
  }
};
const vendBase = boxed(vendStill, VEND_BOX);
const vendPressed = (img) => { vendBase(img); buttonsIn(img); };
const CH = { x: VX + VEND_CHUTE.x, y: VY + VEND_CHUTE.y };
// `soap_vending.spill_boxes`: 집게가 버튼 줄을 한꺼번에 → 꺼내는 곳에 상자 셋이 꽉 끼어 튀어나옴 → 여섯 개가 ノビー 머리 위로 →
//   쏟아져 → 바닥에 쌓여 납작한 ノビー를 덮는다(hold: 엉덩방아·대사 끝까지). 상자마다 칸 사이 이동 21px 안(R3).
//   새 칸 5(손그림 0: 진열창 상자 그림 재사용).
const BOX_PATHS = [
  // [색 번호, 칸별 자리(없으면 null = 아직 기계 속)]
  [0, [[CH.x + 2, CH.y + 3], [430, 199], [416, 196], [406, 214], [402, 234]]],
  [3, [[CH.x + 10, CH.y + 2], [440, 200], [426, 192], [416, 210], [410, 229]]],
  [4, [[CH.x + 18, CH.y + 4], [447, 203], [434, 198], [424, 216], [417, 235]]],
  [1, [null, [445, 212], [432, 206], [428, 222], [424, 239]]],
  [5, [null, [453, 212], [440, 208], [433, 226], [431, 238]]],
  [2, [null, null, [446, 212], [430, 214], [413, 226]]],
];
const boxesAt = (f) => flyBoxes(BOX_PATHS.filter(([, at]) => at[f]).map(([k, at]) => [...at[f], k]));
const SPILL_BOXES = {
  layer: 'front',
  hold: true,
  ms: [120, 100, 100, 100, 200],
  frames: [0, 1, 2, 3, 4].map((f) => withItems(f === 0 ? vendPressed : vendBase, boxesAt(f))),
};
// `soap_vending.spill_coin`(원본 object `coin`): 쿵에 반환구에서 은색 동전이 톡 → 떨어져 바닥에 튐 → 세워 굴러 왼쪽으로 → 납작.
//   v2에서는 이 동전이 `coin` 물건이다(쭉이가 집는다). 그래서 동전 물건 anim으로 두어 쿵 몸짓 끝이 아니라 톡 나올 때 나타나고(#1084),
//   끝 칸 = `coin` 멈춘 모습이라 끝나도 안 튄다. 끝 자리는 `coin` 상자(386,221 24×24) 안, 아래 끝 y 243(발 기준선 위).
//   동전 서기·눕기 2모양이 손그림이고 칸은 7(옛 판 5 + 더 굴러가는 2). 반짝은 white 점 하나(금색 별은 열쇠 전용이라 안 쓴다).
//   자판기는 자기 물건이 그대로 그리니 칸에 안 넣는다. 사람 앞(layer front)에 굴러간다.
const CR = { x: VX + VEND_COIN_RETURN.x, y: VY + VEND_COIN_RETURN.y };
const COIN_REST = { x: 396, y: 240 };
const coinAt = (x, y, pose, glint = false) => (img) => { coin(img, x, y, pose); if (glint) img.set(x + 3, y - 2, C.white); };
const coinRest = coinAt(COIN_REST.x, COIN_REST.y, 'flat');
const SPILL_COIN = {
  layer: 'front',
  ms: [90, 80, 90, 100, 90, 120, 140],
  frames: [
    coinAt(CR.x + 1, CR.y + 1, 'stand'),
    coinAt(CR.x - 1, 214, 'stand'),
    coinAt(CR.x - 10, 233, 'stand'),
    coinAt(CR.x - 24, 238, 'stand'),
    coinAt(CR.x - 38, 238, 'stand'),
    coinAt(COIN_REST.x, COIN_REST.y, 'flat', true),
    coinRest,
  ],
};
/** 검사·미리보기용: 상자 길 */
export const SPILL_BOX_PATHS = BOX_PATHS;

// ═════════════ 물건 ═════════════
const OBJECTS = {
  // 장식 둥지(대상 없음). v2에서는 늘 빈 둥지다(열쇠 든 둥지 O2는 9-3절대로 뺐다).
  nest: { ids: [], draw: nestEmpty },
  towel: {
    draw: (img) => ductTowel(img, { corner: 'pinned' }),
    carry: towelCarry(),
    states: [
      // 흠뻑은 못 집지만(`towel_heavy`) 그림 있는 줄이라 든 칸을 둔다(형식 17절)
      { when: { flags: { 'towel.soaked': true } }, draw: soaked, carry: towelCarry(true), prop: 'wet' },
      { when: { flags: { 'towel.wet': true } }, draw: pile(true), carry: towelCarry(true), prop: 'wet' },
      { when: { flags: { 'towel.down': true } }, draw: pile(), carry: towelCarry() },
    ],
  },
  // 날아간 뒤에도 핫스팟은 남는다(빈 둥지 H1, #1093 묶음 2). 그림은 까치만 빠지고 장식 nest가 남는다.
  magpie: {
    draw: (img) => magpieDoze(img),
    loop: DOZE_LOOP,
    states: [{ when: { flags: { 'magpie.gone': true } }, draw: null }],
  },
  shutter: {
    draw: boxed(shutterLocked, SHUTTER_BOX),
    states: [{ when: { flags: { 'key.back': true } }, draw: boxed(shutterUp, SHUTTER_BOX) }],
  },
  gap: { draw: keyStreet(0), states: [{ when: { flags: { 'key.back': true } }, draw: null }] },
  washer: {
    draw: washerOpen(),
    states: [
      // coin.stuck은 washer.towel이 켜져 있을 때만 켜진다(coin_stick 조건). 앞 줄이 이긴다.
      { when: { flags: { 'coin.stuck': true } }, draw: COIN_JITTER.frames[0], loop: COIN_JITTER, keep: [COIN_KEEP] },
      { when: { flags: { 'washer.towel': true } }, draw: washerOpen({ towel: true }) },
    ],
  },
  coin: { draw: coinRest },
  // 장난감(9-3절 O5 재사용): 정회전만 돈다
  dryer_3: { draw: SPIN[0], loop: FORWARD_LOOP },
  // 머리 위 양말(장식 물건, 평소 안 보임 · 형식 16절). `dryer_3.sock_head`가 anchor로 그린다
  sock: { ids: [], draw: null },
  soap_vending: { draw: boxed(vendStill, VEND_BOX) },
};

const ANIMS = {
  'magpie.ruffle': RUFFLE,
  'magpie.fly_out': FLY_OUT,
  'towel.fall': TOWEL_FALL,
  'towel.burst_out': TOWEL_BURST_OUT,
  'washer.spin': WASHER_SPIN,
  'washer.coin_pop': COIN_POP,
  // ⑥ 보풀 날림은 화면 JSON이 `["washer", "lint_blow"]`를 부르는 PR(Kai, 16-13-11 3번)에서 이 줄을 켠다:
  //   'washer.lint_blow': LINT_BLOW,
  // 안 부르는 anim이 시트에 있으면 R1 장부 검사(tests/art/r1-cells.test.ts)가 "분류 안 된 칸"으로 막는다. 켜면 장부 반응 +5(62 → 67).
  'gap.glint': GLINT,
  'gap.nudge': NUDGE,
  'gap.towel_slip': TOWEL_SLIP,
  'gap.towel_cover': TOWEL_COVER,
  'gap.towel_drag': TOWEL_DRAG,
  'shutter.roll_up': ROLL_UP,
  'dryer_3.burst': BURST,
  'dryer_3.burst#2': BURST_2,
  'dryer_3.sock_head': { object: 'sock', anchor: { char: 'mukjik', point: 'head' }, hold: true, ...SOCK_HEAD },
  'dryer_3.gulp_pole': GULP_POLE,
  'soap_vending.spill_boxes': SPILL_BOXES,
  // 동전 물건이 이 anim으로 나타난다(원본 object coin, 4-2 (a)): 쿵 몸짓 끝이 아니라 동전이 반환구에서 톡 나올 때.
  'soap_vending.spill_coin': { object: 'coin', ...SPILL_COIN },
};

export const SCENE = {
  id: 'laundromat',
  draft: false,
  bg(img) { drawBg(img); },
  objects: OBJECTS,
  anims: ANIMS,
};
