// 스테이지 3 `laundromat` 빨래방 화면 그림 (#764, 설계 docs/design/screens/laundromat-v2.md, 형식 docs/decisions/2026-11-16-scene-art-format-v1.md).
// 이 파일이 배경 + 물건 시트를 묶는다. 칸 그림은 laundromat.*.mjs에 있고, 여기서는 자리·상태·anim만 정한다.
//
// v3 물건 시트(#1181 화면 JSON PR, 설계 docs/design/screens/laundromat-v3.md, 칸은 #1212~#1226): 「カササギとハンガー」.
//   `nest` 옷걸이로 엮은 둥지(덕트 위, 장식) + 병뚜껑 별 반복. `magpie` 자는 까치 + 문 세모 옷걸이 → 선반 바구니 위(빈 부리 / 열쇠 / 100엔).
//   `hanger` 덕트에 걸린 세모(까딱 반복) → 바닥 세모 → 납작, 든 칸 둘. `hanger_used` R4 뒤 쓰러진 납작 옷걸이(장식).
//   `key` 가게 바닥 열쇠 두 자리, 든 칸은 O1 잘라 쓰기. `coin` 바닥 100엔, 든 칸은 100엔 앞면. `soap_vending` 반환구에 걸친 100엔.
//   정적 모습은 화면 JSON PR(#1233), v3 anim 21개는 시트 PR 1/3·2/3·3/3.
// v2 수건·1번 세탁기 물건과 그 anim은 v3에서 뺐다(세탁기 줄은 배경, 설계 1절). 칸 코드는 laundromat.towel.mjs 등에 남아 있다(미리보기 스크립트가 쓴다).
//
// 배경 물건(셔터·건조기·자판기·1번 세탁기)은 ink 없이 그린 그림이다. 시트에서는 그림 상자(아래 `*_ART_BOX`) **안** 픽셀만 물건으로 떼어 바깥 ink 외곽선을 두르고
// (ADR-0007 결정 3-1, park_fountain 동상과 같은 방식), 상자 **밖** 픽셀(셔터 통, 바닥 빛 띠, 바닥 그림자 줄)은 배경에 굽는다(#882 Theo 리뷰).
// 바닥 쪽 외곽선은 안 두른다: 아래 끝이 바닥 그림자·빛 띠 줄과 붙어 있어서 ink 줄이 그 줄을 덮는다.
// 1번 세탁기는 v3에서 다시 배경이다(핫스팟 없음, 설계 1절). v2 `washer.spin` 때문에 물건으로 뺐던 것을 되돌렸다.
//
// 그리는 순서(엔진은 층마다 objects 순서대로, tests/art/draw-order.test.ts): duct < nest < hanger_used < hanger < magpie < shutter < gap < key.
//   둥지 → 걸린 옷걸이 → 그 앞 까치(R1 뒤 날기가 옷걸이 앞), 틈 속 열쇠는 셔터 판 위(#917).

import { Image, EMPTY, C } from '../lib/pixel.mjs';
import { outlined } from '../lib/texture.mjs';
import { room, W, H, duct as ductPic, DUCT } from './laundromat.room.mjs';
import { washer } from './laundromat.washer.mjs';
import { shutter, SHUTTER, gapLift } from './laundromat.shutter.mjs';
import { dryer, DRYER_DOOR_SWING, DRUM_STEP } from './laundromat.dryer.mjs';
import { vending, soapBox, VEND_BUTTON_Y, VEND_BOX as SOAP_BOX, VEND_CHUTE, VEND_COIN_RETURN } from './laundromat.vending.mjs';
import { keyTag, keyCarry, KEY_CARRY, KEY_ON_STREET, magpieSitKey, flySock, bottleCap, sparkStar, coin } from './laundromat.objects.mjs';
import { drumTowel, slotCoin, flyLint, FLY_LINT_STEPS, WASHER_OPEN_SPAN } from './laundromat.towel.mjs';
import { hookedHanger, turnedHanger, HELD_TURN_DEG, SIDE_TURN_DEG, HOOKED_AT, HOOKED_LOOP_MS, triHangerFloor, flatHangerFloor, triHangerCarry, flatHangerCarry } from './laundromat.hanger.mjs';
import { magpieDozeHanger, DOZE_HANGER_LOOP_MS, DOZE_ON_NEST, HELD_PIVOT } from './laundromat.magpie-doze-hanger.mjs';
import { magpieGya } from './laundromat.magpie-gya.mjs';
import { MAGPIE_FLY, MAGPIE_LEGEND } from './magpie_nest.objects.mjs';
import { stamp } from '../lib/texture.mjs';
import { NEST_V3_LOOP } from './laundromat.nest-v3.mjs';
import { coinFace, coinInReturn, magpieSitCoin } from './laundromat.coin-face.mjs';
import { ANCHOR_ORIGIN } from '../scene-build.mjs';
import { GAP_HOOK_DRAG } from './laundromat.gap-hook.mjs';
import { LEAN_ANIM, leanKeyOnly, leanFallen } from './laundromat.lean-hanger.mjs';
import { SNATCH_ANIM } from './laundromat.magpie-snatch.mjs';
import { BEAK_KEY_ROWS, BEAK_KEY_LEGEND } from './laundromat.objects.mjs';
import { ductShakeFrame, DUCT_SHAKE_POSES, DUCT_SHAKE_MS } from './laundromat.duct-shake.mjs';

// ── 그림 상자(물건 시트로 떼는 자리). 히트 상자(content/screens/laundromat.json)와 위·왼쪽·폭은 같고, 셔터·건조기·자판기는
//    히트 아래 끝만 235로 짧다(#1432: 터치 여유 8px이 걷기 띠 위 끝 244에 안 닿게). 셔터는 9줄(막대 그늘 1 + 고무 2 + 판 밑 틈 6),
//    건조기·자판기는 바닥에 닿는 1줄이 그림에만 있다. 그림이 히트와 아예 안 겹치면 빌드 picture 검사가 "겹치지 않는다"로 잡는다.
const SHUTTER_ART_BOX = [SHUTTER.x, SHUTTER.y, SHUTTER.w, SHUTTER.h];
const DRYER_ART_BOX = [344, 164, 48, 72];
const VEND_ART_BOX = [436, 148, 40, 88];
const WASHER_BOX = [177, 180, 38, 56];
/** 세탁기 줄(배경). laundromat-bg-sketch.mjs와 같은 값(#853). 1번(i = 0)은 `washer` 물건이라 배경에서 뺀다 */
const ROW = { x0: 176, y: 180, pitch: 40 };
const ROW_DOORS = ['open', 'load', 'load', 'load']; // #1093 H3: 2~4번은 남의 빨래가 든 통(1번만 `空いてる洗濯機`). 통마다 주색이 달라 #985 "옮겨 감"을 막는다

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
const dryerStill = (img) => dryer(img, DRYER_ART_BOX[0], DRYER_ART_BOX[1]);
const vendStill = (img) => vending(img, VEND_ART_BOX[0], VEND_ART_BOX[1]);

// ═════════════ 1번 세탁기 (`washer`) ═════════════
const [WX, WY] = WASHER_BOX;
/** 문 열림 때 몸 왼쪽으로 나오는 문까지 넣은 상자(N4·N5 미리보기와 같은 폭) */
const WASHER_OPEN_BOX = [WX + WASHER_OPEN_SPAN.dx, WY, WASHER_OPEN_SPAN.w, WASHER_BOX[3]];
const washerOpenRaw = (img) => washer(img, WX, WY, { n: 1, door: 'open' });

function drawBg(img, { duct = true } = {}) {
  room(img, { duct });
  for (let i = 0; i < 4; i++) washer(img, ROW.x0 + i * ROW.pitch + 1, ROW.y, { n: i + 1, door: ROW_DOORS[i] });
  outsideOf(img, shutterLocked, SHUTTER_ART_BOX);
  outsideOf(img, dryerStill, DRYER_ART_BOX);
  outsideOf(img, vendStill, VEND_ART_BOX);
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
// `washer.lint_blow`(#1093 C7 B안 ⑥, 설계 16-13-4·16-13-7): プピ 바람에 보풀이 홈에서 날아가고(N13 4자리) 동전이 홈으로 가라앉는다.
//   엔진이 바람 `wind` 첫 칸 + 100ms에 칸 신호로 띄운다(#1157 Theo). 바람과 겹쳐야 원인과 결과가 한 사건으로 보인다(#1156 Luna 조건).
//   보풀 띠는 첫 칸부터 없다(날아가기 시작한 덩이가 그 띠다). 동전은 보풀이 동전 위를 넘는 셋째 칸부터 2px씩 가라앉는다(チャリン, 0칸).
//   마지막 칸은 동전·홈이 사라진 수건 든 통이고 `hold`로 붙든다. 플래그(`coin.stuck`·`washer.towel`)는 닭 연출 끝에 이미 꺼져 있어서,
//   안 붙들면 `fx rattle` 동안 통이 빈 통으로 보였다가 `washer.spin`에서 수건이 다시 생긴다.
//   ms 75×4 + 100 = 400ms. 새 손그림은 N13 1칸(N5'는 멈춘 모습 칸)이다.
// 화면 JSON PR #1161부터 ANIMS에 들어가 ⑥에서 돈다. 미리보기·검사는 내보낸 `LINT_BLOW`를 그대로 읽는다.
/** N13 자리마다 동전 `lift`(음수 = 가라앉음). 미리보기가 같은 값으로 겹침을 잰다. */
export const LINT_BLOW_LIFT = [0, 0, -2, -4];
export const LINT_BLOW = {
  ms: [...FLY_LINT_STEPS.map(() => 75), 100],
  frames: [...LINT_BLOW_LIFT.map((lift, fly) => washerOpen({ towel: true, coin: true, lift, fly })), washerOpen({ towel: true })],
  hold: true,
};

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

// ── 진입 (#1181 시트 PR 3/3, 설계 laundromat-v3.md 4-6, 결정 228e7e0d). 손그림 0칸: 셔터 두 그림·`rolled`·O1·든 칸 잘라 쓰기를 옮겨 찍는다.
// 시작 모습(결정 d85f170a): `shutter.intro_open`·`key.intro_carry`가 onEnter 맨 앞 hold라 판을 만들 때부터 붙든다. 둘 다 1틱이다.
//   `key.intro_carry`는 `gap`을 바꿔 그린다(object gap). 그래야 진입 내내 길바닥 열쇠(gap 멈춘 모습)가 안 보이고, 장대 끝 → 틈 밖이
//   `gap` 한 물건 안에서 이어진다(`gap.key_slip`이 붙든 칸을 바꾼다). `key` 물건은 key.floor 전이라 그동안 안 그린다.
/** 쭉이 시작 자리(240,244 오른쪽 보기) 서 있기 `carry` 점 = 든 물건 아래 가운데. 틱 테스트가 엔진 값과 맞댄다. */
export const INTRO_POLE_TIP = { x: 251, y: 180 };
/** 든 칸(O1 잘라 쓰기 17×8) 왼쪽 위를 받아 그린다. 아래 가운데 = (x + 8.5, y + 8), 엔진 `bottomCenterAt`과 같은 반올림. */
const keyCarryAt = (x, y) => (img) => keyCarry(img, x, y);
const POLE_KEY = { x: Math.round(INTRO_POLE_TIP.x - KEY_CARRY.w / 2), y: INTRO_POLE_TIP.y - KEY_CARRY.h };
const INTRO_OPEN = { ms: [16], frames: [boxed(shutterUp, SHUTTER_ART_BOX)], hold: true };
const INTRO_CARRY = { object: 'gap', ms: [16], frames: [keyCarryAt(POLE_KEY.x, POLE_KEY.y)], hold: true };
// `shutter.roll_down`: `roll_up` 칸을 거꾸로(판이 통에서 21px씩 내려옴) → 잠김 그림(= 멈춘 모습). 29틱(이야기 글 셈 그대로), 새 칸 0.
// `gap.key_slip`: 쭉이 `common.bump_bottom` 칸 1(쿵, 장대 끝 12px 내려감) 신호로 겹쳐 시작한다(Luna PR #1233 리뷰 조건).
//   든 칸이 장대 끝에서 튀어 왼쪽 아래로 떨어지고(떨어짐이라 칸 사이 21px 넘음, R3 예외) → 바닥에 닿는 칸부터 O1(패 달림, 고리 자리 그대로)
//   → 가게 바닥 y 248(G2 끌려온 열쇠와 같은 줄)을 왼쪽으로 20px씩 미끄러짐 → 셔터 밑 → 틈 밖 길바닥(= gap 멈춘 모습).
//   떨어지는 동안 쭉이 몸·장대 앞을 지나서 front. 끝 칸이 멈춘 모습이라 hold 없음(곧바로 `gap.glint`가 같은 물건으로 이어진다).
const slipTag = (x, y) => (img) => {
  const t = new Image(W, H);
  keyTag(t, x, y);
  const bottom = SHUTTER.y + SHUTTER.h;
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const c = t.get(px, py);
    if (c !== EMPTY && py >= bottom - gapLift(px)) img.set(px, py, c); // 판 앞은 지우고(셔터 밑으로 들어감) 틈·가게 바닥만
  }
};
const SLIP_FLOOR_Y = 248;
/** 바닥에 닿은 O1 왼쪽 위 x들(떨어진 든 칸 고리 자리 그대로 = 든 칸 x − 13) */
export const KEY_SLIP_FLOOR_X = [213, 193, 173, 153, 133, 113, 93];
const KEY_SLIP = {
  layer: 'front',
  ms: [40, 40, 40, 60, 40, 40, 50, 50, 60, 60, 60, 100],
  frames: [
    keyCarryAt(POLE_KEY.x - 5, POLE_KEY.y + 8),
    keyCarryAt(POLE_KEY.x - 11, POLE_KEY.y + 28),
    keyCarryAt(KEY_SLIP_FLOOR_X[0] + KEY_CARRY.col, POLE_KEY.y + 50),
    ...KEY_SLIP_FLOOR_X.map((x) => slipTag(x, SLIP_FLOOR_Y)),
    slipTag(KEY_ON_STREET.x, KEY_ON_STREET.y + 6),
    keyStreet(0),
  ],
};

// ═════════════ v3 까치·옷걸이·열쇠 (#1181, 설계 laundromat-v3.md, 그림 #1212~#1226) ═════════════
// 정적 모습은 화면 JSON PR, R1~R3 anim은 시트 PR 1/3, R4·R4'·R6·T7은 2/3, 진입(intro_open·intro_carry·roll_down·key_slip)은 3/3.
// 자는 까치 + 거꾸로 문 세모 옷걸이(새 R1, 결정 ab81d66f): z만 떠오르는 대기 반복(v2 `DOZE_LOOP`와 같은 ms).
const DOZE_HANGER_LOOP = { ms: DOZE_HANGER_LOOP_MS, frames: [0, 1, 2, 3].map((zLift) => (img) => magpieDozeHanger(img, { zLift })) };
/** 선반 빈 바구니 위 앉은 까치 상자 왼쪽 위(결정 584e8abb·58832d3a) */
const SHELF_SIT = { x: 231, y: 134 };
// 빈 부리로 깨어 있는 동안은 ギャッ(놀라서 벌린 부리) 그대로 멈춘다(K7-1, 설계 13-2). R1 원인(놀람·부리를 벌림)이 정지 화면에 남는다.
//   "벌린 부리 = 빈 부리"가 화면 전체 규칙: 열쇠를 물면 열쇠 칸, 100엔이면 100엔 칸(부리 닫음). 결정 584e8abb의 딴청 smug 멈춤을 바꾼다.
const gyaShelf = (img) => magpieGya(img, SHELF_SIT.x, SHELF_SIT.y);
// 벌린 부리·입속(MAGPIE_GYA 머리 열 15~18 = x 246~249, 칸 상자 오른쪽 끝까지)을 말풍선이 단서 무게로 피한다(결정 2a6853af). T5 둘째 줄 M3에서 히트 박스 끝 6%였던 자리.
const KEEP_SHELF_GYA = [246, 134, 4, 7];
const sitShelfKey = (img) => magpieSitKey(img, SHELF_SIT);
const sitShelfCoin = (img) => magpieSitCoin(img, SHELF_SIT.x, SHELF_SIT.y);
// keep 상자(결정 2a6853af): 부리 + 문 물건. 바구니 위 까치가 사람 말풍선 높이(y 128~186)라 R6 대사가 동전·열쇠를 덮지 않게.
//   100엔 줄은 Luna PR #1228 리뷰 2 제안값 그대로. 열쇠 줄은 제안 [246, 133, 10, 13]이 칸 상자 231,134 24×18 밖(19절)이라
//   부리 열쇠 외곽선 자리(BEAK_KEY 5×10 + 외곽선, 바구니 자리로 옮김)로 줄였다. 스크린샷 확정은 Luna.
const KEEP_SHELF_KEY = [248, 134, 7, 12];
const KEEP_SHELF_COIN = [247, 130, 11, 9];

// 덕트에 걸린 세모 옷걸이(H5·H6, 결정 58832d3a): 대부분 멈춤 + 짧게 까딱(이야기 글 7-2, PM #1216).
// R1 뒤 옷걸이 칸에는 다 놀란 까치 깃털이 걸려 있다(K7·K8, laundromat.hanger.mjs). 장대 끝·배지 칸과 자는 까치가 문 칸은 없음.
const FEATHER = { feather: true };
const hooked = (tilt) => (img) => hookedHanger(img, HOOKED_AT.x, HOOKED_AT.y, tilt, FEATHER);
const HOOKED_LOOP = { ms: HOOKED_LOOP_MS, frames: [hooked(0), hooked(-1), hooked(0), hooked(1)] };
/** R2로 떨어진 바닥 자리(걸린 그림 x 209~249에서 곧장 떨어짐, 아래 끝 246, Luna PR #1228 리뷰 4) */
const HANGER_FLOOR = { tri: { x: 209, y: 220 }, flat: { x: 209, y: 240 } };
const triFloor = (img) => triHangerFloor(img, HANGER_FLOOR.tri.x, HANGER_FLOOR.tri.y, FEATHER);
const flatFloor = (img) => flatHangerFloor(img, HANGER_FLOOR.flat.x, HANGER_FLOOR.flat.y, FEATHER);
// 쭉이가 한 번 집은 뒤(`hanger.picked`)는 깃털 없는 바닥 칸. 장대 끝·배지 칸에 깃털이 없으니 내려놓아도 없다.
//   단서 일(R1·R2 정지 사진)은 집기 전에 끝난다. 깃털이 있으면 놓인 옷걸이 가운데 픽셀이 늘어 동료가 서면 반 넘게 덮인다(placed-visible 50%).
const triFloorPicked = (img) => triHangerFloor(img, HANGER_FLOOR.tri.x, HANGER_FLOOR.tri.y);
const flatFloorPicked = (img) => flatHangerFloor(img, HANGER_FLOOR.flat.x, HANGER_FLOOR.flat.y);
const triCarry = (img) => triHangerCarry(img, 1, 1);
const flatCarry = (img) => flatHangerCarry(img, 1, 1);

// 가게 바닥 열쇠(O1 그대로): 기본 = R4_keep 벽 밑, key.stolen = R6 바구니 밑(Luna PR #1228 리뷰 5).
const KEY_FLOOR = { keep: { x: 204, y: 237 }, stolen: { x: 226, y: 237 } };
// 집은 열쇠 장대 끝·배지 칸: O1에서 고리·몸·이 17×8(결정 53feb211)
const keyCarryPic = (img) => keyCarry(img, 1, 1);

// ── R1~R3 anim (#1181 시트 PR 1/3, 이야기 글 7-2 R1·R2, 결정 5be7be0e·58832d3a). 손그림 0칸(전부 #1212~#1226 칸 옮겨 찍기).
// R1 `magpie.gya`: 둥지 자리(자는 까치 상자 210,26)에 ギャッ 빈 부리 1칸, hold. 같은 대상(magpie)의 다음 anim `fly_shelf`가 시작될 때 풀린다.
//   그래서 옷걸이가 떨어지고 까딱이는 동안(`fall_hook`, object hanger) 까치는 입 벌린 채 둥지에 남는다. 16ms = 1틱(결정 efe78680와 같은 셈).
//   새 R1 ②(#1323, 설계 15-4 ⓒ): 까치가 깔고 자던 옷걸이 위로 펄쩍 떠오른다. 칸 자리만 y 26 → 18(새 칸 0, 틱 0).
//   펄쩍 칸 까치 픽셀 y 18~35 · `fall_hook` ② 칸 맨 위 y 41 → 빈 줄 5. 이 칸은 `fly_shelf` 칸 0으로도 쓰여 같이 따라온다.
export const GYA_JUMP_DY = 8;
const GYA_ON_NEST = { ms: [16], frames: [(img) => magpieGya(img, DOZE_ON_NEST.x, DOZE_ON_NEST.y - GYA_JUMP_DY)], hold: true };
// R1 `magpie.fall_hook`(object hanger, 새 R1 설계 14-4, 결정 ab81d66f): 부리에서 빠진 거꾸로 옷걸이 → 옆으로 누움(90°) → 갈고리가 덕트 윗면에 걸림 →
//   크게 까딱 두 번 잦아들고 똑바름(= `hanger` 멈춘 모습·반복 첫 칸이라 끝나도 안 튐). 첫 칸이 부리 밑에서 5px 빠진 자리라 부리와 한 틱 두 개로 안 보인다.
//   ③ 옆 칸은 몸이 오른쪽(+90°): 왼쪽(−90°)은 둥지 상자(196,41 29×12)와 ギャッ 까치를 덮는다. 오른쪽은 둥지 0, 걸이 줄(x 236, 덕트 윗면 위) 앞 0(x 236을 지나는 건 덕트 앞 목 철사). 걸이 줄 앞을 지나는 건 ① 문 칸(7px)이다.
//   까딱 칸 순서는 코드 그대로 H6 → H6' → H6 → H5(마지막이 똑바름이어야 멈춘 모습과 같음), 첫 까딱만 120 → 60ms. 합 500ms 그대로라 R1 틱 변화 0(Theo #1326).
//   깃털은 첫 칸(빠짐)부터 붙어 있다: ギャッ과 옷걸이가 빠지는 같은 틱에 생겨 "놀라서 같이 빠졌다"로 읽힌다(따로 안 날림, 틱 0). 자리만 돌고 늘 아래로 처진다.
const hookedAt = (dy, tilt) => (img) => hookedHanger(img, HOOKED_AT.x, HOOKED_AT.y + dy, tilt, FEATHER);
/** ② 빠진 거꾸로 칸이 문 칸보다 내려간 px, ③ 옆으로 누운 칸의 축 */
const SLIP_DY = 5;
const SIDE_PIVOT = { x: HELD_PIVOT.x, y: 62 };
const FALL_HOOK = {
  ms: [40, 60, 60, 140, 120, 80],
  frames: [
    (img) => turnedHanger(img, HELD_PIVOT.x, HELD_PIVOT.y + SLIP_DY, HELD_TURN_DEG, FEATHER),
    (img) => turnedHanger(img, SIDE_PIVOT.x, SIDE_PIVOT.y, SIDE_TURN_DEG, FEATHER),
    hookedAt(0, 1), hookedAt(0, -1), hookedAt(0, 1), hookedAt(0, 0),
  ],
};
// R1 `magpie.fly_shelf`: 멍한 ギャッ 한 박자 → 둥지에서 오른쪽으로 옷걸이 밖(x ≥ 256)까지 → 옷걸이 아래 끝(y 87)보다 낮게 내려와 →
//   왼쪽 아래 바구니(231,134)로(결정 58832d3a 3). 날기 두 포즈(화면 1 `MAGPIE_FLY`)를 번갈아, 왼쪽으로 갈 땐 뒤집어 찍는다(결정 7eddc391).
//   칸 사이 이동 ≤ 21px(R3). 마지막 칸 = 빈 바구니 위 ギャッ 까치(= 멈춘 모습 gyaShelf, K7-1. smug면 착지 때 한 칸 튐).
const FLY_W = 24;
const flyAt = (pose, x, y, flip = false) => (img) => {
  const t = new Image(FLY_W, 13);
  stamp(t, 0, 0, MAGPIE_FLY[pose], MAGPIE_LEGEND);
  img.blit(t, x, y, flip ? { flipAx: FLY_W / 2 } : {});
};
/** 날기 자리(칸 왼쪽 위). 검사·틱 테스트가 읽는다. */
//   벽시계(x 259~278 · y 91~109)를 오른쪽으로 비켜 밑으로 돈다(Luna PR #1241 리뷰): 꺾이며 뒤집히는 칸이 흰 시계 판에 묻히지 않게.
export const FLY_SHELF_PATH = [
  ['up', 214, 20], ['down', 232, 24], ['up', 248, 32], ['down', 261, 47],
  ['up', 266, 66], ['down', 279, 82], ['up', 281, 99, true], ['down', 265, 111, true],
  ['up', 249, 119, true], ['down', 236, 125, true],
];
const FLY_SHELF = {
  ms: [200, ...FLY_SHELF_PATH.map(() => 60), 80],
  frames: [GYA_ON_NEST.frames[0], ...FLY_SHELF_PATH.map(([pose, x, y, flip]) => flyAt(pose, x, y, flip)), gyaShelf],
};
// R2 `hanger.drop`: 쿵에 덕트가 흔들려 기운 칸 한 번 → 갈고리가 빠져 같은 x로 바닥 세모 자리까지 곧장(코드 이동, 설계 330ms).
//   떨어지는 칸은 바닥 세모(H1) 그대로 옮겨 찍는다(빨라지게 칸 사이 33~47px. 21px 넘는 칸 사이는 떨어짐뿐이다).
//   깃털도 같은 함수로 같이 떨어진다(K8). 덕트 자리는 옷걸이도 깃털도 없이 빈다.
const triAt = (y) => (img) => triHangerFloor(img, HANGER_FLOOR.tri.x, y, FEATHER);
//   `hold`(K8, 결정 fda406f4): 마지막 칸 상자가 `heldLowBoxes`에 들어가 건조기 길(K1)에서 떨어진 옷걸이 위에 선 동료가 비킨다.
//   마지막 칸 = 멈춘 모습 `hanger.down` 칸이라 픽셀 변화 0, 대기열이 비면 놓는다.
const HANGER_DROP = { ms: [60, 40, 40, 40, 40, 110], frames: [hooked(1), triAt(80), triAt(118), triAt(165), triAt(212), triFloor], hold: true };
// R3 `hanger.flatten`: 쿵 → 세모가 한 박자 버티다 납작(H3). 두 칸 다 멈춘 모습 칸이라 새 칸 0.
// 집었다 내려놓은 세모(`hanger.picked`)를 밟으면 깃털 없는 두 칸으로 납작해진다. 이 갈래가 없으면 183ms 동안 깃털이 다시 나타났다 사라진다(Theo #1312 리뷰). 새 칸 0.
const HANGER_FLATTEN = {
  ms: [60, 120],
  frames: [triFloor, flatFloor],
  variants: [{ when: { flags: { 'hanger.picked': true } }, ms: [60, 120], frames: [triFloorPicked, flatFloorPicked] }],
};
// R2 `dryer_3.duct_shake`(object duct): 건조기 덜컹 → 세로 덕트 → 가로 덕트 혹이 걸린 옷걸이 밑까지(laundromat.duct-shake.mjs).
//   `hanger.drop` 바로 앞. 손그림 0칸(배경 덕트 옮겨 찍기 + 공용 puff 색 바꿈 먼지), 5칸 370ms. 끝나면 `duct`가 다시 안 그려져 배경 덕트 그대로다.
const bgNoDuct = (img) => drawBg(img, { duct: false });
const DUCT_SHAKE = { ms: DUCT_SHAKE_MS, frames: DUCT_SHAKE_POSES.map((p) => ductShakeFrame(bgNoDuct, p)) };
// 세로 덕트 멈춘 모습(`duct` 핫스팟, 설계 v3 15-5·15-8 ①, #1323). 손그림 0칸: 배경(drawBg) 덕트 픽셀 중 핫스팟 상자 안만 그대로
//   옮겨 찍어 화면 변화 0이다. 핫스팟이 붙은 물건은 `draw: null`을 못 써서(1184dab2, 90a1246f) 이 칸이 든다. 칸은 화면 JSON `duct.box` 안이다.
//   가로 구간(꺾임 왼쪽, x < DUCT.x 이고 y < runY + runH)은 뺀다. 넣으면 호버 외곽선이 가로 덕트를 x 355에서 자른 꼭지로 튀어나온다(Luna #1335 리뷰).
//   그래서 칸은 세로 구간 + 고정 밴드만, 16×112 @ (359,52). 클릭 상자 24px은 그대로(ADR-0007).
export const DUCT_STILL_BOX = [355, 52, 24, 112];
const inVerticalRun = (x, y) => x >= DUCT.x || y >= DUCT.runY + DUCT.runH;
const ductStill = (img) => {
  const bg = new Image(W, H);
  drawBg(bg);
  const mask = new Image(W, H);
  ductPic(mask);
  const [bx, by, bw, bh] = DUCT_STILL_BOX;
  for (let y = by; y < by + bh; y++) for (let x = bx; x < bx + bw; x++) if (mask.get(x, y) !== EMPTY && inVerticalRun(x, y)) img.set(x, y, bg.get(x, y));
};

// ── R4·R4'·R6·T7 anim (#1181 시트 PR 2/3, 이야기 글 7-2). 손그림 0칸: #1230 끌어오기·#1235 벽에 기댐·#1240 낚아채기 칸을 그대로 쓰고,
//   떨어지는 열쇠 두 줄만 있는 칸(세운 열쇠·부리 열쇠·O1)을 옮겨 찍는다.
// R4 `gap.hook_drag`: G1 걸림 → 당김 → G2 끌려옴 → 작은 별(Luna 900ms). 쭉이 `pull_back` 칸 신호로 겹쳐 돈다.
//   hold를 안 건다: 끝나면 `gap`이 비고(key.in) 바로 `gap.lean`(hanger_used) 첫 칸이 틈 앞에서 열쇠를 들어 올린다. hold면 G2 열쇠가 남아 두 개다.
//   당김 칸(G1 3px 아래)은 철사 접힌 끝 외곽선이 화면 맨 아래 줄(269)에 닿는다(빌드 8절 개정 10). 그 줄만 외곽선 없이 철사 몸으로 끝낸다.
const openBottom = (draw) => (img) => {
  const t = new Image(W, H);
  draw(t);
  for (let x = 0; x < W; x++) {
    if (t.get(x, H - 1) !== C.ink) continue;
    const up = t.get(x, H - 2);
    t.set(x, H - 1, up !== C.ink ? up : EMPTY);
  }
  img.blit(t, 0, 0);
};
const HOOK_DRAG = { ...GAP_HOOK_DRAG, frames: GAP_HOOK_DRAG.frames.map(openBottom) };
// R3 T4 `gap.triangle_jam`(설계 v3 16-7 ②, Luna #1340 리뷰): 든 세모를 틈에 밀어 넣으면 밑변은 틈 입구(셔터 아래 끝 줄)까지 가는데
//   세모 몸·갈고리가 셔터 아래 끝보다 위로 솟아 판 앞에 걸려 선다 = "틈보다 높아서 안 들어간다"가 한 칸에 보인다.
//   J2 한 칸만(손그림 0, 시트 +1): 바닥 세모(`hanger.picked`와 같은 깃털 없는 칸 12)를 틈 자리 82,219(밑변 외곽선 y 244)에 + 길바닥 열쇠.
//   J1(4px 밀어 넣기)은 장대 끝에서 틈 앞으로 넘어오는 순간에 묻혀서 뺐다(Luna #1340 리뷰). x 82는 오른쪽 발 137에 선 쭉이 몸(≥ 122)을 피한다.
//   `inGap`으로 자르지 않는다: 셔터 뒤로 들어간 게 아니라 판 앞에 걸린 것이고, 시트 순서상 `gap`이 `shutter` 뒤에 그려져 앞에 선다.
//   hold: 대사 끝까지 붙들고, 대기열이 비면 세모는 장대 끝 carry로 돌아간다(그동안 손 세모는 안 그림, 결정 b3b552df).
/** J2 세모 그림 상자(외곽선 포함 40×26) 왼쪽 위. 미리보기 검사가 읽는다. */
export const TRI_JAM_AT = { x: 82, y: 219 };
const TRIANGLE_JAM = {
  ms: [60],
  frames: [(img) => { keyStreet(0)(img); triHangerFloor(img, TRI_JAM_AT.x, TRI_JAM_AT.y); }],
  hold: true,
};
// R4 `gap.lean`·`gap.lean_glint`·`gap.lean_fall`(object hanger_used): 결정 82501dad 그대로(챔질 330 hold · 반짝 316 hold · 쓰러짐 1틱).
// R4' `magpie.peek`·`snatch`·`fly_basket`: 결정 74ccae8b 그대로(980 · 226 hold · 310).
// R4_keep `gap.key_fall`(object key): 갈고리에서 빠진 세운 열쇠가 바로 밑으로 떨어져 눕는다 → 벽 밑 바닥 열쇠(멈춘 모습 204,237).
//   열쇠 자기 anim이라 바닥 열쇠가 이 anim 시작에 나타난다(형식 4-2 (a)). 틈 앞(x 90~120)에는 안 떨어진다(7-2).
const KEY_FALL = {
  ms: [40, 40, 100],
  frames: [(img) => leanKeyOnly(img, 2, 6), (img) => leanKeyOnly(img, 6, 13), (img) => keyTag(img, KEY_FLOOR.keep.x, KEY_FLOOR.keep.y)],
};
// R6 `magpie.gya_basket`: 바구니 자리 ギャッ 빈 부리 1틱 hold(결정 efe78680). R1 칸을 옮겨 찍기(0칸).
//   K7-1 뒤로는 빈 부리 멈춘 모습과 같은 칸이라 눈에 안 보이지만, bite_coin hold를 받치는 자리라 둔다(Theo #1310 리뷰).
const GYA_BASKET = { ms: [16], frames: [gyaShelf], hold: true };
// R6 `magpie.key_drop`(object key): 부리 열쇠(BEAK_KEY 5×10, 외곽선째)가 바구니 밑으로 곧장 → 바구니 밑 바닥 열쇠(멈춘 모습 226,237).
//   부리 열쇠 자리 = 앉은 까치 상자 + (18, 1) = 249,135. 떨어짐이라 칸 사이 21px를 넘는다(R3 예외, `hanger.drop`과 같음).
//   ①+② ≤ 39틱(결정 efe78680): 1 + 14 = 15틱.
const BEAK_KEY_AT = { x: SHELF_SIT.x + 18, y: SHELF_SIT.y + 1 };
const beakKeyAt = (dy) => (img) => {
  const t = new Image(5, 10);
  stamp(t, 0, 0, BEAK_KEY_ROWS, BEAK_KEY_LEGEND);
  img.blit(outlined(t), BEAK_KEY_AT.x - 1, BEAK_KEY_AT.y - 1 + dy);
};
const KEY_DROP = {
  ms: [40, 40, 40, 100],
  frames: [beakKeyAt(28), beakKeyAt(60), beakKeyAt(88), (img) => keyTag(img, KEY_FLOOR.stolen.x, KEY_FLOOR.stolen.y)],
};
// R6 `magpie.bite_coin`: 100엔 문 앉은 까치(= 멈춘 모습), hold(결정 efe78680 3).
const BITE_COIN = { ms: [100], frames: [sitShelfCoin], hold: true };
// T7 `magpie.snub`: 열쇠 문 채 홱 등 돌림(결정 7eddc391). [열쇠 문 칸, 뒤집은 열쇠 문 칸]. hold라 대사 동안 등 돌린 채다.
const SNUB = { ms: [80, 400], frames: [sitShelfKey, (img) => magpieSitKey(img, { ...SHELF_SIT, flip: true })], hold: true };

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
  frames: [...[1, 2, 3, 4].map((k) => boxed(rolled(k * ROLL_STEP), SHUTTER_ART_BOX)), boxed(shutterUp, SHUTTER_ART_BOX)],
};
const ROLL_DOWN = {
  ms: [90, 90, 90, 90, 120],
  frames: [...[4, 3, 2, 1].map((k) => boxed(rolled(k * ROLL_STEP), SHUTTER_ART_BOX)), boxed(shutterLocked, SHUTTER_ART_BOX)],
};

// ═════════════ 3번 건조기 (`dryer_3`, 시트 2/2-a) ═════════════
// 드럼: 같은 세 장(0°·40°·80°)을 정회전 0 → 40 → 80으로 잇는다(v2 장난감이라 역회전 상태는 없다, 9-3절).
// 대기 반복 첫 칸 = 멈춘 모습(0°)이라 상태가 바뀌거나 anim이 끝난 순간 튀지 않는다(형식 4절 개정 3).
const [DX, DY] = DRYER_ART_BOX;
const spinPic = (k) => boxed((img) => dryer(img, DX, DY, { spin: k * DRUM_STEP }), DRYER_ART_BOX);
const SPIN = [spinPic(0), spinPic(1), spinPic(2)];
// 한 바퀴 약 1.35초. 빨래방 건조기 실제 속도(1초 남짓)에 가깝고, 빨래방 idle 사례 간격 150ms(scripts/playtest/cases.test.ts)보다 짧으면 칸 사이로 빠진다
const SPIN_MS = 150;
const FORWARD_LOOP = { ms: SPIN_MS, frames: [SPIN[0], SPIN[1], SPIN[2]] };
// O5 문 벌컥: 열린 문이 몸 왼쪽 밖으로 나가서 그만큼 넓힌 상자로 잘라 외곽선을 두른다
const OPEN_BOX = [DX - DRYER_DOOR_SWING, DY, DRYER_ART_BOX[2] + DRYER_DOOR_SWING, DRYER_ART_BOX[3]];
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
const hopPic = boxed((img) => dryer(img, DX, DY - 2, { spin: 0 }), [DX, DY - 2, DRYER_ART_BOX[2], DRYER_ART_BOX[3]]);
const GULP_MS = [50, 50, 50, 50, 50, 50, 120, 90];
const gulp = (order) => ({ ms: GULP_MS, frames: [...[0, 1, 2, 3, 4, 5].map((i) => SPIN[order[i % 3]]), hopPic, SPIN[0]] });
const GULP_POLE = gulp([0, 1, 2]);

// 자판기(장난감, ADR-0761 H4 미끼). 진열창 상자는 견본이라 그대로 두고, 쏟아지는 건 기계 속 재고다(끝나도 진열창이 안 비어 튀지 않는다).
// 자판기 앞(왼쪽) 설 곳 x 415~419. 쏟아진 상자·동전은 캐릭터 **앞**(layer front)에 그려서 납작해진 ノビー를 상자가 덮는다.
const [VX, VY] = VEND_ART_BOX;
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
const vendBase = boxed(vendStill, VEND_ART_BOX);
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
  // 칸 5(411)는 #1574 p2-2: 429 → 396 한 번에 33px를 건너 120ms 동안 사라져 보였다. 서 있는 동전을 가운데에 한 번 더 두고
  //   120ms를 60 + 60으로 나눠 합은 그대로(시간 +0, 손그림 0칸). 뜀 18·15px로 G3(21px) 안.
  ms: [90, 80, 90, 100, 90, 60, 60, 140],
  frames: [
    coinAt(CR.x + 1, CR.y + 1, 'stand'),
    coinAt(CR.x - 1, 214, 'stand'),
    coinAt(CR.x - 10, 233, 'stand'),
    coinAt(CR.x - 24, 238, 'stand'),
    coinAt(CR.x - 38, 238, 'stand'),
    coinAt(CR.x - 56, 238, 'stand'),
    coinAt(COIN_REST.x, COIN_REST.y, 'flat', true),
    coinRest,
  ],
};
/** 검사·미리보기용: 상자 길 */
export const SPILL_BOX_PATHS = BOX_PATHS;

// ═════════════ 물건 ═════════════
const OBJECTS = {
  // 세로 덕트(`duct` 핫스팟, v3 15-8 ①). 멈춘 모습은 배경과 같은 픽셀(ductStill)이고, 흔들림 칸은 `dryer_3.duct_shake`가 그린다.
  //   둥지·옷걸이·까치보다 먼저(뒤) 그린다.
  duct: { draw: ductStill },
  // 장식 둥지(대상 없음): 옷걸이로 엮은 v3 둥지 + 병뚜껑 별 반복(결정 c34b360b). 덕트 윗면 y 52에 얹힌다.
  nest: { ids: [], draw: NEST_V3_LOOP.frames[0], loop: NEST_V3_LOOP },
  // R4 뒤 옷걸이(장식, 형식 15절, 결정 ea3021a6). 그 전에는 안 그린다. 기댐·반짝·쓰러짐은 `gap.lean*`(object hanger_used)이 그린다.
  //   멈춘 모습 = `gap.lean_fall` 칸(leanFallen, 158,240)이라 쓰러짐 1틱 뒤 안 튄다.
  hanger_used: { ids: [], draw: null, states: [{ when: { flags: { 'hanger.used': true } }, draw: leanFallen }] },
  // 들 물건 옷걸이: R1 뒤 덕트에 걸림(present가 magpie.awake부터) → 바닥 세모 → 납작. 첫 일치라 납작 줄이 앞, 집은 뒤 줄이 그 앞.
  hanger: {
    draw: HOOKED_LOOP.frames[0],
    loop: HOOKED_LOOP,
    carry: triCarry,
    states: [
      { when: { flags: { 'hanger.flat': true, 'hanger.picked': true } }, draw: flatFloorPicked, carry: flatCarry },
      { when: { flags: { 'hanger.flat': true } }, draw: flatFloor, carry: flatCarry },
      { when: { flags: { 'hanger.down': true, 'hanger.picked': true } }, draw: triFloorPicked, carry: triCarry },
      { when: { flags: { 'hanger.down': true } }, draw: triFloor, carry: triCarry },
    ],
  },
  // R1 전: 덕트 위 둥지에서 세모 옷걸이를 문 채 자는 까치. 깨면 선반 바구니 위(빈 부리 → 열쇠 → 100엔).
  magpie: {
    draw: DOZE_HANGER_LOOP.frames[0],
    loop: DOZE_HANGER_LOOP,
    states: [
      { when: { flags: { 'magpie.coin': true } }, draw: sitShelfCoin, keep: [KEEP_SHELF_COIN] },
      { when: { flags: { 'key.stolen': true, 'key.floor': false } }, draw: sitShelfKey, keep: [KEEP_SHELF_KEY] },
      { when: { flags: { 'magpie.awake': true } }, draw: gyaShelf, keep: [KEEP_SHELF_GYA] },
    ],
  },
  shutter: {
    draw: boxed(shutterLocked, SHUTTER_ART_BOX),
    states: [{ when: { flags: { 'shutter.open': true } }, draw: boxed(shutterUp, SHUTTER_ART_BOX) }],
  },
  gap: { draw: keyStreet(0), states: [{ when: { flags: { 'key.in': true } }, draw: null }] },
  key: {
    draw: (img) => keyTag(img, KEY_FLOOR.keep.x, KEY_FLOOR.keep.y),
    carry: keyCarryPic,
    states: [{ when: { flags: { 'key.stolen': true } }, draw: (img) => keyTag(img, KEY_FLOOR.stolen.x, KEY_FLOOR.stolen.y), carry: keyCarryPic }],
  },
  // 바닥 100엔(자판기 `spill_coin` 끝 자리). 든 칸은 100엔 앞면 7×7(결정 6d00ca5c)
  coin: { draw: coinRest, carry: (img) => coinFace(img, 1, 1) },
  // 장난감(9-3절 O5 재사용): 정회전만 돈다
  dryer_3: { draw: SPIN[0], loop: FORWARD_LOOP },
  // 머리 위 양말(장식 물건, 평소 안 보임 · 형식 16절). `dryer_3.sock_head`가 anchor로 그린다
  sock: { ids: [], draw: null },
  // R5: 반환구 입에 걸친 100엔(`coinInReturn`, 결정 6d00ca5c). 떨어진 뒤엔 빈 반환구
  soap_vending: {
    draw: (img) => { boxed(vendStill, VEND_ART_BOX)(img); coinInReturn(img, VX, VY); },
    states: [{ when: { flags: { 'coin.down': true } }, draw: boxed(vendStill, VEND_ART_BOX) }],
  },
};

const ANIMS = {
  'magpie.gya': GYA_ON_NEST,
  'magpie.fall_hook': { object: 'hanger', ...FALL_HOOK },
  'magpie.fly_shelf': FLY_SHELF,
  'dryer_3.duct_shake': { object: 'duct', ...DUCT_SHAKE },
  'hanger.drop': HANGER_DROP,
  'hanger.flatten': HANGER_FLATTEN,
  'gap.hook_drag': HOOK_DRAG,
  'gap.triangle_jam': TRIANGLE_JAM,
  'gap.lean': { object: 'hanger_used', ...LEAN_ANIM.lean },
  'gap.lean_glint': { object: 'hanger_used', ...LEAN_ANIM.lean_glint },
  'gap.lean_fall': { object: 'hanger_used', ...LEAN_ANIM.lean_fall },
  'gap.key_fall': { object: 'key', ...KEY_FALL },
  'magpie.peek': SNATCH_ANIM.peek,
  'magpie.snatch': SNATCH_ANIM.snatch,
  'magpie.fly_basket': SNATCH_ANIM.fly_basket,
  'magpie.gya_basket': GYA_BASKET,
  'magpie.key_drop': { object: 'key', ...KEY_DROP },
  'magpie.bite_coin': BITE_COIN,
  'magpie.snub': SNUB,
  'shutter.intro_open': INTRO_OPEN,
  'key.intro_carry': INTRO_CARRY,
  'shutter.roll_down': ROLL_DOWN,
  'gap.key_slip': KEY_SLIP,
  'gap.glint': GLINT,
  'gap.nudge': NUDGE,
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
