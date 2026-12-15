// 스테이지 5 `shop_tree` 트리 물건: 기본 모습(장면 몫) · 받침대째 뒤집힌 모습(T1·T4, 시트 +1) · 회전 뒤(합성 0칸) · 회전 N1~N3 (#1585).
// 설계: docs/design/screens/shop_tree.md 6-1절(새 칸 N1~N3 = 3, 기본 트리 flipAx = 1), 6-3절(감김은 트리 기본 모습에 굽는다), 3-1절(B').
//
// 자리·크기는 구도 시안(docs/design/screens/shop_tree-bg-sketch.mjs, #1628·#1629·#1640)과 같다. 트리 축 x 196, 꼭대기 y 88,
// 줄이 나가는 점 EXIT (196, 132)(결정 493b31bd), 받침대 ▷·◁ 무늬 모두 시안 그대로 옮기고 칠만 올렸다. 대롱 양말은 종이 시험 B0 뒤 Q11로 시안보다 키웠다(10×13, 자리는 걸린 실 SOCK_HANG 기준).
//
// B' 웃음의 몸(설계 3-1): 셋업 "트리 꼭대기에 양말 두 짝이 장식처럼 대롱" → 반전 "트리가 팽이처럼 핑, 양말이 수평으로 쭉 펴져 프로펠러".
//   - N1 정면 · N2 눌림(옆에서 본 듯 폭 0.5) · N3 = N1의 원뿔·양말을 축으로 뒤집은 것. 재생 순서 N1 → N2 → N3 → N2(TREE_SPIN_ORDER).
//   - **수평 양말은 세 칸에 다 있다**(설계 6-1: 눌림 칸에만 있으면 깜빡여 버그로 보임). N1·N3은 대롱 자리에서 바깥으로 쭉 뻗은 12×6,
//     N2는 앞 짝이 원뿔 앞을 가로지르는 짧은 8×6, 뒤 짝은 원뿔 뒤에서 발끝만 나온다(두 짝 다 가로로 긺).
//   - 뻗는 점은 대롱 양말이 걸려 있던 실 자리 그대로다(왼 185,97 · 오 206,105). 셋업 → 반전이 같은 자리에서 이어진다.
//   - 회전 중에는 감긴 줄이 없다: 쿵 끝 66틱에 줄이 N4 → N5(물통 쪽으로 풀림)로 바뀌는 틱이 회전 시작이다(설계 2-4·3-3).
//   - 받침대·화분은 안 뒤집는다(N3도). 받침대 ▷·◁는 돌아도 같은 방향이어야 "돈다"가 읽힌다. 축 대칭 뒤집기를 통째로 하면 ▷가 ◁로 바뀐다.
//   - 속도 선: 원뿔 옆 짧은 lav 호 2개(연출 효과라 외곽선 없음, ADR-0007 3-1). 칸마다 자리가 달라 "휙휙"이 된다.
// 회전 뒤 모습(`tree.spun`): 기본 원뿔·장식에서 양말·감긴 줄만 뺀 합성(설계 6-1 "0칸").
// 분홍(pink·pinkL)은 양말에만 쓴다(B' 셋업 = 트리 위 분홍 두 점).
//
// 색: 원뿔 grn(Y105) 몸 + grnL 왼쪽 빛 + grnD 오른쪽·단 밑 그늘(광원 왼쪽 위, 3-3). 단 아래 끝은 잎 끝 톱니.
// 만질 수 있는 물건이라 바깥 1px ink 외곽선(3-1)은 outlined()가 두른다. 양말은 따로 외곽선을 둘러 원뿔 위에 얹는다(초록 위 분홍이 끊겨 보이지 않게).
//
// 아직 빌드(art/build.mjs)에 넣지 않는다: 화면 JSON(content/screens/shop_tree.json)과 물건 시트가 같이 들어가는 PR에서 붙인다.
// 미리보기·검사: node docs/design/screens/shop_tree-tree-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { hash, ellipse, fill, line, stamp, outlined } from '../lib/texture.mjs';
import { W, H } from './shop_tree.mjs';

export const TREE_X = 196; //                  트리 축 x(원뿔은 이 픽셀을 가운데로 좌우 대칭)
export const TREE_TOP = 88; //                 꼭대기 y
export const CONE_BOTTOM = 196; //             아래 단 끝
export const POT = { y0: 202, y1: 216, w: 26 }; // 화분
export const BASE = { y0: 216, y1: 225, w: 46 }; // 돌아가는 받침대
export const EXIT = [TREE_X, 132]; //          줄이 트리에서 나가는 점(결정 493b31bd)
/** 대롱 양말 두 짝 stamp 자리 [x, y, 왼 짝]. 고무단 가운데가 걸린 실 자리(SOCK_HANG) 바로 밑에 오게 둔다(Q11, 시안 8×10 자리에서 x 1px 옮김). */
export const SOCK_TREE = [[179, 98, true], [203, 106, false]];
/** 양말이 걸린 실 자리(대롱 → 수평으로 뻗을 때 이 점에서 뻗는다). */
export const SOCK_HANG = [[185, 97], [206, 105]];
/** 트리 칸 상자(화면 좌표). 모든 트리 모습이 이 안에 든다(검사). */
export const TREE_BOX = { x: 144, y: 84, w: 104, h: 144 };
/** 회전 한 바퀴 칸 순서와 칸 시간(ms, 50ms 배수). 설계 3-3 `tree.spin` 100×4 = 24틱. */
export const TREE_SPIN_ORDER = ['N1', 'N2', 'N3', 'N2'];
export const TREE_SPIN_MS = [100, 100, 100, 100];

const TIERS = [[TREE_TOP, 126, 0, 20], [114, 162, 8, 29], [150, CONE_BOTTOM, 14, 37]];
const TIER_ENDS = [126, 162, CONE_BOTTOM];

/** 세 단 톱니 원뿔의 반폭(px). 원뿔 밖이면 -1. */
export function coneHalf(y) {
  let hw = -1;
  for (const [a, b, h0, h1] of TIERS) if (y >= a && y <= b) hw = Math.max(hw, h0 + (h1 - h0) * (y - a) / (b - a));
  return hw;
}

// 유리 장식(3×3 공): [축에서 dx, y, 색]. 시안 ORN과 같은 자리. 분홍은 안 쓴다.
const ORN = [[-18, 140, C.aqua], [18, 150, C.white], [-10, 174, C.yel], [26, 182, C.aqua], [-28, 188, C.white], [4, 120, C.yel], [-20, 158, C.white]];

// 대롱 양말(세로, 10×13, Q11 #1585): 흰 고무단 7px이 위, 다리 5px이 길게 내려오고, 뒤꿈치 불룩, 발끝이 옆으로 꺾인 L.
// 8×10 첫 판은 다리(6줄)와 발(3줄)이 비슷해 1배에서 "분홍 작은 새"로 읽혔다(종이 시험 B0, 12/15). 다리를 발의 두 배로 늘려
// 장화·새가 아니라 "늘어진 양말" 실루엣이 먼저 오게 했다. 긴 쪽 13 ≤ 수평 양말 12 + 1(R4로 바뀔 때 1px 안).
const SOCK_V = [
  'wwwwwww...',
  'wPwPwPw...',
  '.ppppP....',
  '.ppppP....',
  '.ppppP....',
  '.ppppP....',
  '.ppppP....',
  '.ppppP....',
  '.pppppP...',
  'ppppppppP.',
  'pppppppppP',
  '.ppppppppP',
  '..PPPPPPP.',
];
// 왼 짝(발끝이 왼쪽): SOCK_V를 뒤집되 그늘(P)은 그대로 오른쪽·아래에 둔다(광원 왼쪽 위, ADR-0007 3-3). 그냥 뒤집으면 그늘이 왼쪽으로 간다.
const SOCK_V_L = [
  '...wwwwwww',
  '...wPwPwPw',
  '....ppppP.',
  '....ppppP.',
  '....ppppP.',
  '....ppppP.',
  '....ppppP.',
  '....ppppP.',
  '...pppppP.',
  '.ppppppppP',
  'pppppppppP',
  'ppppppppP.',
  '.PPPPPPP..',
];
// 수평 양말(12×6, 오른쪽으로 뻗음): 왼쪽 끝 고무단(결이 세로 줄), 다리가 가로로 쭉, 끝에서 발이 아래로 꺾임.
// 회전 바람에 다리가 펴져 판판하다. 빛은 왼쪽 위라 윗줄 pinkL, 밑면·발끝 pink.
const SOCK_H = [
  'wwppppppp...',
  'wPpppppppp..',
  'wwpppppppPp.',
  'wPPPPPpppppP',
  '......pppppP',
  '.......PPPP.',
];
// 앞으로 다가오는 짝(N2): 다리가 짧아 보임(8×6). 모양 말은 같다.
const SOCK_H_SHORT = [
  'wwpppp..',
  'wPppppp.',
  'wwpppPp.',
  'wPPPpppP',
  '....pppP',
  '.....PP.',
];
const SOCK_KEY = { w: C.white, p: C.pinkL, P: C.pink };
const flipRows = (rows) => rows.map((r) => [...r].reverse().join(''));

/** 축(TREE_X 픽셀 가운데) 기준 좌우 뒤집기. x' = 2·TREE_X − x. */
function mirror(src) {
  const out = new Image(src.w, src.h);
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const c = src.get(x, y);
    if (c >= 0) out.set(2 * TREE_X - x, y, c);
  }
  return out;
}

/**
 * 원뿔(바늘잎 세 단)을 그린다. squash = 폭 배율(1 정면, 0.5 눌림).
 * 단 아래 끝 1줄은 잎 끝 톱니(2px 걸러 비움), 그 위 2줄은 grnD 그늘. 왼쪽 빛 grnL(hash로 성기게), 오른쪽 그늘 grnD, 가운데 grn에 잎결 점.
 */
function cone(t, squash = 1) {
  for (let y = TREE_TOP; y <= CONE_BOTTOM; y++) {
    const hw0 = coneHalf(y);
    if (hw0 < 0) continue;
    const hw = hw0 * squash;
    const x0 = Math.round(TREE_X - hw), x1 = Math.round(TREE_X + hw);
    const tier = TIER_ENDS.findIndex((b) => y <= b && y > b - 3);
    for (let x = x0; x <= x1; x++) {
      if (tier >= 0 && y === TIER_ENDS[tier] && (x + tier) % 3 === 0 && x !== TREE_X) continue; // 잎 끝 톱니
      const u = (x - TREE_X) / Math.max(hw, 1);
      let c = C.grn;
      if (tier >= 0) c = C.grnD;
      else if (u > 0.55) c = C.grnD;
      else if (u < -0.45 && hash(x, y, 7) < 0.6) c = C.grnL;
      else if (u < 0.2 && hash(x, y, 11) < 0.07) c = C.grnL; // 잎결 빛 점
      else if (u > 0.1 && hash(x, y, 13) < 0.08) c = C.grnD; // 잎결 그늘 점
      t.set(x, y, c);
    }
  }
}

/** 감긴 전구 줄(기본 모습만): 아래 단에서 EXIT까지 왼쪽 위로 비스듬한 띠 5개, 굵기 2, 전구 7px마다(aqua·yelD 번갈아). */
function bands(t) {
  const list = [[192, 182], [180, 170], [168, 158], [156, 146], [144, EXIT[1]]];
  list.forEach(([yl, yr], i) => {
    const xl = Math.round(TREE_X - coneHalf(yl)) + 1, xr = Math.round(TREE_X + coneHalf(yr)) - 1;
    const end = i === list.length - 1 ? EXIT[0] : xr;
    const ye = i === list.length - 1 ? EXIT[1] : yr;
    line(t, xl, yl, end, ye, (x, y) => { t.set(x, y + 1, C.yel); return C.yelL; });
    for (let k = 4; k < end - xl; k += 7) {
      const x = xl + k, y = Math.round(yl + (ye - yl) * k / Math.max(end - xl, 1));
      t.set(x, y + 2, k % 14 < 7 ? C.aqua : C.yelD);
    }
  });
}

/** 유리 장식. squash면 축 쪽으로 모인다. 위에 1px lav 고리. */
function ornaments(t, squash = 1) {
  for (const [dx, y, c] of ORN) {
    const x = TREE_X + Math.round(dx * squash) - 1;
    stamp(t, x, y, ['.#.', '###', '.#.'], { '#': c });
    t.set(x + 1, y + 1, c === C.white ? C.cotton : c === C.aqua ? C.tealL : C.yelD); // 공 가운데 한 단 어둡게(오른쪽 아래가 그늘)
    t.set(x, y + 1, c === C.yel ? C.yelL : C.white); // 왼쪽 빛
    t.set(x + 1, y - 1, C.lav);
  }
}

/** 줄기·화분·받침대(안 뒤집음). 받침대 옆면 ▷, 윗판 뒤 ◁ 2개는 시안 그대로(#1640). */
function potAndBase(t) {
  t.rect(TREE_X - 3, CONE_BOTTOM + 1, 6, POT.y0 - CONE_BOTTOM - 1, C.woodD);
  t.set(TREE_X - 3, CONE_BOTTOM + 2, C.wood);
  fill(t, TREE_X - POT.w / 2, POT.y0, POT.w, POT.y1 - POT.y0, (x, y) => {
    const inset = Math.floor((y - POT.y0) / 5);
    if (x < TREE_X - POT.w / 2 + inset || x >= TREE_X + POT.w / 2 - inset) return undefined;
    if (y < POT.y0 + 2) return C.woodL; // 테
    if (y === POT.y0 + 6) return C.woodD; // 화분 띠
    return x < TREE_X - 6 ? C.wood : C.woodD;
  });
  ellipse(t, TREE_X, BASE.y0 + 3, BASE.w / 2, 3.5, (x, y) => (y < BASE.y0 + 2 ? C.lint : C.lav)); // 윗판
  t.rect(TREE_X - BASE.w / 2 + 1, BASE.y0 + 5, BASE.w - 2, BASE.y1 - BASE.y0 - 5, C.dusk); // 옆면
  for (let x = TREE_X - BASE.w / 2 + 5; x < TREE_X + BASE.w / 2 - 6; x += 9) stamp(t, x, BASE.y0 + 5, ['#..', '.##', '#..'], { '#': C.white });
  for (const x of [TREE_X - 14, TREE_X + 11]) stamp(t, x, BASE.y0 + 1, ['..#', '##.', '..#'], { '#': C.plum });
}

/** 양말 하나를 따로 외곽선 둘러 얹는다. */
function sockOn(img, rows, x, y) {
  const s = new Image(W, H);
  stamp(s, x, y, rows, SOCK_KEY);
  img.blit(outlined(s), 0, 0);
}

/** 속도 선: (x, y)에서 dir(±1) 쪽으로 len px, 양 끝 1px 처짐(호). 외곽선 없음. */
function streak(img, x, y, len, dir) {
  for (let i = 0; i < len; i++) {
    const dy = i === 0 || i === len - 1 ? 1 : 0;
    img.set(x + dir * i, y + dy, C.lav);
  }
}

// ───────────── 모습 조립 (화면 크기 그림) ─────────────

/** 기본 모습(장면 몫): 원뿔 + 감긴 줄 + 장식 + 대롱 양말 두 짝 + 화분·받침대. */
function drawDefault({ flip = false } = {}) {
  const tree = new Image(W, H);
  cone(tree); bands(tree); ornaments(tree);
  let top = outlined(tree);
  // 걸린 실: 고무단 위 걸린 점에서 원뿔 가장자리(3줄 위)까지 plum 1px 사선(외곽선 없음, 실은 만지는 물건이 아니다).
  // 실이 원뿔에 안 닿으면 왼 짝이 트리 옆 허공에 떠서 "앉은 새"로 읽힌다(종이 시험 B0). 닿게 해서 "매달림"을 그림이 말한다.
  for (const [hx, hy] of SOCK_HANG) {
    const ey = hy - 3, half = Math.round(coneHalf(ey));
    const ex = hx < TREE_X ? TREE_X - half : TREE_X + half;
    line(top, hx, hy, ex, ey, C.plum);
  }
  const socks = new Image(W, H);
  for (const [x, y, f] of SOCK_TREE) sockOn(socks, f ? SOCK_V_L : SOCK_V, x, y);
  top.blit(socks, 0, 0);
  if (flip) top = mirror(top);
  const out = new Image(W, H);
  const base = new Image(W, H);
  potAndBase(base);
  out.blit(outlined(base), 0, 0);
  out.blit(top, 0, 0);
  return out;
}

/** 회전 뒤(합성 0칸): 기본에서 양말·감긴 줄만 뺀다. */
function drawAfter() {
  const tree = new Image(W, H);
  cone(tree); ornaments(tree);
  const base = new Image(W, H);
  potAndBase(base);
  const out = new Image(W, H);
  out.blit(outlined(base), 0, 0);
  out.blit(outlined(tree), 0, 0);
  return out;
}

/** N1: 정면, 양말 두 짝이 걸린 실 자리에서 바깥으로 수평. 속도 선은 왼쪽 위·오른쪽 아래. */
function drawSpinFront() {
  const tree = new Image(W, H);
  cone(tree); ornaments(tree);
  const [[lx, ly], [rx, ry]] = SOCK_HANG;
  // 왼 짝 실: 원뿔 가장자리에서 고무단까지 팽팽한 가로 1px(lav). 없으면 양말이 트리에서 떨어져 떠 보인다.
  for (let x = lx + 1; x < Math.round(TREE_X - coneHalf(ly)); x++) tree.set(x, ly, C.lav);
  const top = outlined(tree);
  sockOn(top, flipRows(SOCK_H), lx - SOCK_H[0].length + 1, ly - 1); // 왼 짝: 고무단이 실 자리, 왼쪽으로 뻗음
  sockOn(top, SOCK_H, rx, ry - 1); //                                  오른 짝: 오른쪽으로 뻗음
  streak(top, TREE_X - Math.round(coneHalf(146)) - 4, 146, 7, -1);
  streak(top, TREE_X + Math.round(coneHalf(184)) + 4, 184, 8, 1);
  return top;
}

/** N2: 옆에서 본 듯 폭 0.5. 뒤 짝은 원뿔 뒤에서 오른쪽으로 발끝만, 앞 짝은 원뿔 앞을 왼쪽으로 짧게 가로지름. 속도 선은 양쪽. */
function drawSpinEdge() {
  const back = new Image(W, H);
  sockOn(back, SOCK_H, TREE_X + 1, 100); // 원뿔 뒤(먼저 그림): 원뿔 밖으로 나온 발끝만 보인다
  const tree = new Image(W, H);
  cone(tree, 0.5); ornaments(tree, 0.5);
  const top = new Image(W, H);
  top.blit(back, 0, 0);
  top.blit(outlined(tree), 0, 0);
  sockOn(top, flipRows(SOCK_H_SHORT), TREE_X - 6, 96); // 앞 짝: 고무단이 축 쪽, 발이 왼쪽
  streak(top, TREE_X - Math.round(coneHalf(166) * 0.5) - 5, 166, 8, -1);
  streak(top, TREE_X + Math.round(coneHalf(140) * 0.5) + 5, 140, 7, 1);
  return top;
}

function withBase(top) {
  const out = new Image(W, H);
  const base = new Image(W, H);
  potAndBase(base);
  out.blit(outlined(base), 0, 0);
  out.blit(top, 0, 0);
  return out;
}

/** 화면 크기 그림 → TREE_BOX 칸으로 자른다. */
function crop(img) {
  const { x, y, w, h } = TREE_BOX;
  const out = new Image(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.set(i, j, img.get(x + i, y + j));
  return out;
}

const spinFront = drawSpinFront();
/** 화면 크기 그림(미리보기·합성용). */
export const TREE_FULL = {
  default: drawDefault(),
  flip: drawDefault({ flip: true }),
  after: drawAfter(),
  N1: withBase(spinFront),
  N2: withBase(drawSpinEdge()),
  N3: withBase(mirror(spinFront)),
};
/** TREE_BOX 칸(시트에 들어갈 모습). default·after는 장면 몫, flip은 시트 +1, N1·N2는 손 2칸, N3은 N1 뒤집기. */
export const TREE_CELLS = Object.fromEntries(Object.entries(TREE_FULL).map(([k, v]) => [k, crop(v)]));
