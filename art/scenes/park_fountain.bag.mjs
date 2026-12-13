// 화면 2 `park_fountain` v2 빵 봉지 칸 (#802, 설계 docs/design/screens/park_fountain-v2.md 6절 N1~N4·N6, 드래프트 PR #1437).
//
// 설계 6절 9칸 중 봉지 줄 5칸을 먼저 그린다. N5 `パン！`(소리 글자 fx)·N7 꼭대기 부스러기·N8·N9 바람 기둥은 이 파일 밖이다.
//   N1 등받이에 걸친 부푼 봉지 · N2 떨어지는 중 · N3 바닥에 선 봉지 · N4 터짐(납작하게 찢어진 종이) · N6 부스러기 더미(종이 조각 섞임)
//
// 봉지는 **종이**다(설계 2절 "종이 터지는 소리", 1-2절 N6 "찢어진 종이와 섞여"). 빵집 크라프트 봉지라 주색 tan(Y195)이고,
// 벤치 위 흰 신문(white·lint·cotton, 380,181)과 색으로 갈린다(신문과 4px 떨어짐, 설계 G4).
// 윗부분은 꼬아 접어 묶었다(빨간 끈 1줄). 몸 왼쪽 위 white 하이라이트 3px는 "속이 공기로 빵빵하다"(설계 G2 `sound.puff` 성질 칸).
// 몸 아래쪽 woodL 그늘 줄은 크라프트 접힘 바닥이다. 빵은 종이 속이라 안 보인다. 부스러기는 터진 뒤 N6에서 처음 보인다.
//
// 만질 수 있는 물건이라 바깥 1px ink 외곽선(ADR-0007 3-1). 떨어짐 줄·터짐 살은 효과 픽셀이라 외곽선 밖·ink 없음.
// 광원 왼쪽 위(3-3): 하이라이트 왼쪽 위, 그늘 오른쪽·아래.
//
// 아직 빌드(art/build.mjs)에 연결하지 않았다. 설계 머지 뒤 화면 JSON이 `bag`·`crumbs_*` 핫스팟을 만들면 물건 시트에 붙인다(결정 90a1246f).
// 미리보기·검사: node docs/design/screens/park_fountain-bag-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { stamp, outlined } from '../lib/texture.mjs';

/** 외곽선 포함 크기. 몸 10×12 + 외곽선. 설계 1-2절 G1 "N1 약 12×14". */
export const BAG = { w: 12, h: 14 };

/**
 * 몸 10×12. t tan(종이) · W white(공기 하이라이트) · c cotton(빛 받은 종이) · l woodL(그늘) · d wood(접힌 바닥 깊은 그늘) · r red(끈)
 * 0~1줄: 꼬아 접은 꼭지(왼쪽으로 살짝 꺾임) / 2줄: 빨간 끈 / 3줄: 묶인 목 / 4~11줄: 빵빵한 몸(어깨가 둥글고 아래가 넓다)
 */
export const BAG_ROWS = [
  '...ct.....',
  '....tl....',
  '...rrrr...',
  '...ctll...',
  '..cWWttl..',
  '.cWWttttl.',
  'cWtttttttl',
  'ctttttttll',
  'tttttttttl',
  'ttttttttll',
  'tlllllllld',
  '.llllllld.',
];
export const BAG_LEGEND = { t: C.tan, W: C.white, c: C.cotton, l: C.woodL, d: C.wood, r: C.red };

// ───────────── 자리 (화면 좌표, 외곽선 포함 상자 왼쪽 위) ─────────────
/** N1 등받이 오른쪽(설계 G4 고침 2: x 약 388~400). 아래 끝 y 177 = 등받이 윗판(176~177) 앞에 걸쳐 앉는다. */
export const BAG_BENCH_AT = [388, 164];
/** N3 바닥(설계 G4: 상자 아래 끝 y 201 이상). 몸 아래 끝 200 + 외곽선 201. 가로는 N1과 같은 x라 "그대로 떨어졌다". */
export const BAG_FLOOR_AT = [388, 188];
/** N2 떨어지는 중: N1과 N3 사이 가운데(위 끝 176). 오른쪽으로 1px 밀리고 기운다. 칸 사이 떨어짐 12px씩(N1 → N2 → N3 합 24px)이라 설계 G3 "21px/칸 안"을 지킨다. */
export const BAG_FALL_AT = [389, 176];
/** N4 터짐 상자(16×9). 가운데 x 394 = N3 가운데. 아래 끝 201 = N3과 같다. */
export const BAG_BURST_AT = [386, 193];
export const BAG_BURST = { w: 16, h: 9 };
/** N6 부스러기 더미 상자(외곽선 포함 11×6). 장대 끝 carry·테두리·T8도 같은 칸. */
export const CRUMBS = { w: 11, h: 6 };
/**
 * 바닥 더미: N3 가운데 x 그대로, 경계선 아래 맨 흙으로 9px 앞(위 끝 205, 아래 끝 210). 2026-12-13 고침(#802 K2 ②, 결정 기록
 * docs/decisions/2026-12-13-park-fountain-v2-bundle1-fix-pick.md). 옛 자리 (389,196)은 풀 끝(197)·경계 어두운 줄(198, wood)에 걸쳐
 * 외곽선이 경계 줄과 섞이고, 뒤가 벤치 다리·쓰레기통·풀꽃이라 "주울 물건"으로 안 읽혔다(Mia 묶음 1 두 회차 ノビー × 부스러기 0번).
 */
export const CRUMBS_FLOOR_AT = [389, 205];
/** `bag.pop` 가운데 50ms 칸 자리: 터진 종이(N4, 아래 끝 201)에서 바닥 더미(205)로 가는 사이. "터져서 앞으로 쏟아짐". */
export const CRUMBS_SPILL_AT = [389, 200];
/**
 * `パン！`(`pan_text@bag`) 고정 점 계획값: N3 위 끝 가운데. 고정 점은 상자를 안 봐서(결정 2de40f9d) 봉지가 같은 규칙에서 사라져도 뜬다.
 * 설계 6절 계획값 (394, 187)에서 1px 내려 N3 그림 위 끝(188)에 맞춘다. ズッシー 머리와 닿는지는 JSON PR 실측으로 본다(설계 3절).
 */
export const PAN_TEXT_SPOT = { x: 394, y: 188 };

// ───────────── 그리기 ─────────────
function body(rows, legend, w, h, ox = 1, oy = 1) {
  const t = new Image(w, h);
  stamp(t, ox, oy, rows, legend);
  return outlined(t);
}

/** N1·N3: 서 있는 부푼 봉지. (x, y) = 외곽선 포함 12×14 상자 왼쪽 위. */
export function bagStand(img, x, y) {
  img.blit(body(BAG_ROWS, BAG_LEGEND, BAG.w, BAG.h), x, y);
}

/** N1 등받이 봉지. */
export function bagOnBench(img) { bagStand(img, ...BAG_BENCH_AT); }

/** N3 바닥 봉지 + 발밑 그늘 1줄(흙 woodL 위 wood, 효과 픽셀이라 외곽선 밖, y 202). */
export function bagOnFloor(img) {
  const [x, y] = BAG_FLOOR_AT;
  for (let i = 2; i < BAG.w - 1; i++) img.set(x + i, y + BAG.h, C.wood);
  bagStand(img, x, y);
}

/**
 * T3 B 눌림(#802 K1 B, 결정 2026-12-13-park-fountain-v2-bundle1-fix-pick, PR #1556 Luna 판정): 바닥 N3을 ノビー 집게가 왼쪽 아래에서 쿡 눌렀다.
 * 집게가 닿는 왼쪽 아래는 집게 그림에 덮여 안 보인다(첫 판 "왼쪽 2px 쏙"은 사진에서 0으로 읽혔다). 그래서 **반대쪽으로** 읽히게 한다:
 * 봉지가 1줄 납작해지고(몸 12 → 11줄), 오른쪽 배가 2px 볼록, 꼭지는 오른쪽으로 2px 밀린다 = 공기가 집게 반대로 밀려났다.
 * 속이 공기라 눌렸다 튕기는 게 "빵빵해서 못 집었다"의 그림 쪽 원인이다. 새 칸 1(v2 장부 10/10).
 * 몸 12×11 + 외곽선 = 14×13. 아래 끝은 N3과 같은 201(바닥에 붙은 채 눌림). 왼쪽 끝 x는 N3과 같다. 발밑 그늘은 N3보다 2px 길다.
 * 등받이 N1은 집게가 약 4px 못 닿아(PR #1556 사진) 눌림이 없다(결정 "등받이 톡 → 떪").
 */
export const BAG_SQUISH_ROWS = [
  '.....ct.....',
  '.....tl.....',
  '....rrrr....',
  '...cWWtll...',
  '..cWWttttl..',
  '.cWtttttttl.',
  '.ctttttttttl',
  '..tttttttttl',
  '..ltttttttll',
  '.lllllllllld',
  '..llllllldd.',
];
export function bagSquishFloor(img) {
  const [x, y] = BAG_FLOOR_AT;
  for (let i = 2; i < BAG.w + 1; i++) img.set(x + i, y + BAG.h, C.wood);
  img.blit(body(BAG_SQUISH_ROWS, BAG_LEGEND, BAG.w + 2, BAG.h - 1), x, y + 1);
}

/**
 * N2 떨어지는 중. 같은 몸을 아래로 갈수록 왼쪽으로 1px씩(4줄마다) 밀어 오른쪽으로 기울이고, 꼭지는 위로 젖혀 바람을 받는다.
 * 위쪽에 떨어짐 줄 2개(lint, 효과 픽셀, 외곽선 밖): 봉지가 위에서 왔다.
 */
export function bagFalling(img) {
  const [x, y] = BAG_FALL_AT;
  const rows = BAG_ROWS.map((r, j) => {
    const s = Math.floor((BAG_ROWS.length - 1 - j) / 4); // 위로 갈수록 오른쪽
    return ('.'.repeat(s) + r).slice(0, 12).padEnd(12, '.');
  });
  rows[0] = '....tc......'; // 꼭지가 위로 젖힘
  rows[1] = '....tl......';
  const t = new Image(BAG.w + 3, BAG.h);
  stamp(t, 1, 1, rows, BAG_LEGEND);
  img.blit(outlined(t), x - 1, y);
  for (const [lx, ly, n] of [[x + 3, y - 6, 4], [x + 8, y - 5, 3]]) for (let k = 0; k < n; k++) img.set(lx, ly + k, C.lint);
}

/**
 * N4 터짐: 종이가 바닥에 납작하게 찢어져 펼쳐진다(빵빵한 몸 → 너덜한 별 모양). 가운데에 빵 부스러기가 처음 보인다(yelL·yel).
 * 살(효과): 찢어진 자리에서 사방으로 white 짧은 줄 4개, 외곽선 밖. "パン！"과 같은 칸에 뜬다(설계 3절 고침 3).
 */
export const BURST_ROWS = [
  '...t....l...',
  '.tt.t..tl.l.',
  '..tlttyttl..',
  'ttlyYyyYltll',
  '.lllldyllll.',
];
const BURST_LEGEND = { ...BAG_LEGEND, y: C.yel, Y: C.yelL };
export function bagBurst(img) {
  const [x, y] = BAG_BURST_AT;
  img.blit(body(BURST_ROWS, BURST_LEGEND, 14, 7), x + 1, y + 2);
  // 살: 왼쪽 위·오른쪽 위·왼쪽·오른쪽 (외곽선 밖 1px 띄움)
  const rays = [[[x + 1, y + 1], [x, y]], [[x + 14, y + 1], [x + 15, y]], [[x, y + 5], [x - 1, y + 5]], [[x + 15, y + 5], [x + 16, y + 5]]];
  for (const pts of rays) for (const [px, py] of pts) img.set(px, py, C.white);
}

/**
 * N6 부스러기 더미(종이 조각 섞임): 빵 부스러기 yelL·yel(속살) + wood(껍질) 점 무더기, 양쪽에 tan·cotton 종이 조각.
 * 몸 9×4 + 외곽선 = 11×6. 장대 끝 carry(≤20×20)·든 물건 배지에도 이 칸 그대로.
 * 2026-12-13 고침(#802 K2 ①): 종이 조각·아랫줄의 woodL·wood를 tan·cotton으로. 흙길 바탕이 woodL(c48a52)·흙 점이 wood라
 * 몸 26px 중 10px(38%)이 흙과 같은 색이었다. 이제 wood는 노란 속살 사이 껍질 점 4px(15%)뿐이고 흙에 닿지 않는다.
 * 명도(Y): tan 195·cotton 222 vs 흙 woodL 149 = 차 46·73(ADR-0007 3-4의 30 위). 광원 왼쪽 위라 종이 왼쪽 위 모서리가 cotton.
 */
export const CRUMBS_ROWS = [
  '...Yd....',
  '.cyYyYd..',
  'ctYdyyYyc',
  'ttyydyytt',
];
export function crumbs(img, x, y) {
  img.blit(body(CRUMBS_ROWS, BURST_LEGEND, CRUMBS.w, CRUMBS.h), x, y);
}
export function crumbsOnFloor(img) { crumbs(img, ...CRUMBS_FLOOR_AT); }
/** `bag.pop` 가운데 쏟아지는 칸(같은 N6을 y 200에 찍음, 손그림 0). */
export function crumbsSpill(img) { crumbs(img, ...CRUMBS_SPILL_AT); }

/**
 * T5 머리 위 한 줌: N6 더미에서 떼어 낸 작은 덩이(종이 조각 없음). 몸 5×2 + 외곽선 = 7×4.
 * N6 통째(11×6)를 머리에 얹으면 바닥·테두리 더미가 그대로 남아서 "더미가 하나 더 생김"으로 읽혔다(#1499 Luna 사진, rim-stomp f026).
 * 반만 한 크기로 줄여 "더미에서 한 줌 튀었다"로 읽게 한다. 노란 속살 + 외곽선이라 검은 머리카락 위에서도 보인다.
 */
export const CRUMBS_HANDFUL = { w: 7, h: 4 };
export const CRUMBS_HANDFUL_ROWS = [
  '.Yyd.',
  'yYdyY',
];
export function crumbsHandful(img, x, y) {
  img.blit(body(CRUMBS_HANDFUL_ROWS, BURST_LEGEND, CRUMBS_HANDFUL.w, CRUMBS_HANDFUL.h), x, y);
}
