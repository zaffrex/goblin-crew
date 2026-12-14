// 스테이지 5 `shop_tree`(가칭) 배경 그림 원본 (#1585, 설계 docs/design/screens/shop_tree.md, 형식: docs/decisions/2026-11-16-scene-art-format-v1.md).
// 배경(bg)에는 만질 수 없는 것만 그린다. ink(0)·hint(31) 금지(ADR-0007 3-1), 광원은 왼쪽 위 하나(맑은 겨울 낮).
// 구도·자리는 구도 시안(docs/design/screens/shop_tree-bg-sketch.mjs, #1628·#1629·#1640)에서 정한 그대로 옮기고, 밀도를 스테이지 4 옥상만큼 올렸다.
//   시안에서 정한 것: 왼쪽 회벽 건물(우체통 뒤 cotton), 가운데 먼 건물들(트리 뒤 밝게), 오른쪽 차양 가게(물통 뒤 tan),
//   차양은 배경이고 끝 x 294·윗면 y 138, 쇠봉 + 끝 마개(물통이 받친 데 없이 떠 보이던 것, Sam #1585), 인도 lint 타일.
//   분홍(pink·pinkL)은 양말에만 쓴다(B' 셋업 = 트리 위 분홍 두 점). 배경 전구 줄은 두지 않는다: 바닥 줄 N4·N5(전구 없음)와 헷갈리지 않게.
//   노랑(yel·yelL·yelD)은 줄의 두 끝 둘레에 안 쓴다: 트리 둘레(③)와 물통 손잡이·오른쪽 가게(④, x 280~). 줄이 손잡이에서
//   가게 모서리 빛·창턱 빛을 타고 계속 가는 것처럼 보이면 "물통이 걸쳐만 있다"가 흐려진다(Kai #1643).
//   진열창에 천(목도리·옷)은 두지 않는다: "날아간 손님 빨래" 세계라 천 더미는 단서로 읽힌다(Kai #1643).
//   우체통·투입구 토막·트리·대롱 양말·물통·바닥 줄은 물건(이 파일 밖).
// 아직 빌드(art/build.mjs)에 넣지 않는다: 화면 JSON(content/screens/shop_tree.json)과 물건 시트가 같이 들어가는 PR에서 SCENE을 더해 넣는다.
//   그 전까지 이 파일은 배포 번들에 안 들어간다.
// 미리보기·검사: node docs/design/screens/shop_tree-bg-preview.mjs

import { C } from '../lib/pixel.mjs';
import { hash, rng, bay, fill, ellipse, line, stamp } from '../lib/texture.mjs';

export const W = 480, H = 270;
/** 인도 시작(걷기 영역 위 끝 200보다 4px 위). 시안과 같다. */
export const FLOOR_TOP = 196;
/** 왼쪽 건물 오른쪽 끝(x 149가 그늘 모서리). */
export const LEFT_X1 = 150;
/** 오른쪽 가게 왼쪽 끝. */
export const SHOP_X0 = 292;
/** 차양(배경). x0 = 차양 끝(물통이 반 걸친 곳). 시안 AWN과 같은 숫자. */
export const AWN = { x0: 294, x1: 479, top: 138, bot: 158 };
/** 차양 쇠봉이 천 끝보다 왼쪽으로 삐져나온 길이(끝 마개). */
export const ROD_OUT = 2;

const R = (img, x, y, w, h, c) => img.rect(x, y, w, h, c);

// ═════════════ ① 하늘 ═════════════
/** 상점가 지붕 사이로 좁게 보이는 맑은 낮. aqua → cotton. 구름 둘(왼쪽 건물 위·가운데). */
function sky(bg) {
  fill(bg, 0, 0, W, 60, (x, y) => (y < 22 ? C.aqua : bay(x, y, (y - 22) / 38, C.aqua, C.cotton)));
  const cloud = (cx, cy, parts) => {
    for (const [dx, dy, rx, ry] of parts) ellipse(bg, cx + dx, cy + dy, rx, ry, (x, y, ex, ey) => (ey > 0.55 ? (hash(x, y, 3) < 0.3 ? C.lint : C.cotton) : C.white));
  };
  cloud(250, 18, [[0, 1, 26, 4], [-9, -2, 10, 4], [7, -3, 11, 5]]);
  cloud(96, 14, [[0, 1, 18, 3], [-5, -1, 8, 3.5], [6, -2, 7, 3]]);
  cloud(408, 12, [[0, 1, 12, 2.5], [3, -1, 6, 3]]);
}

// ═════════════ ② 왼쪽 건물(우체통 뒤) ═════════════
/** 2층 회벽 건물. 우체통 빨강(Y104)이 cotton(Y222) 면 위에서 뜨게, 우체통 뒤(x 60~90, y 148~196)는 맨 회벽만 둔다. */
function leftBuilding(bg) {
  const x1 = LEFT_X1 - 1;
  fill(bg, 0, 34, LEFT_X1, FLOOR_TOP - 34, (x, y) => {
    if (y === 34) return C.lav; // 난간 윗선(하늘과 가름)
    if (y === 35) return C.white; // 난간 윗면 빛
    if (y < 39) return y === 38 ? bay(x, y, 0.5, C.lint, C.lav) : C.lint; // 난간 앞면 + 밑 그늘
    if (x === x1) return C.lint; // 오른쪽 그늘 모서리
    if (x === x1 - 1) return bay(x, y, 0.5, C.cotton, C.lint);
    if (y === 39) return hash(x, y, 4) < 0.5 ? C.lint : C.cotton; // 난간 그늘 흐림
    if (y >= FLOOR_TOP - 5) return y === FLOOR_TOP - 5 ? C.lint : bay(x, y, 0.3, C.cotton, C.lint); // 밑동 걸레받이
    return hash(x >> 1, y >> 1, 5) < 0.05 ? C.lint : C.cotton; // 회벽 얼룩
  });
  // 층 띠(2층 바닥): 얇은 몰딩
  R(bg, 0, 92, x1, 1, C.lint); R(bg, 0, 93, x1, 1, C.white);
  // 2층 창 둘(왼쪽: 커튼 반쯤, 오른쪽: 창 화분)
  for (const [x, kind] of [[16, 'curtain'], [92, 'box']]) {
    R(bg, x, 56, 34, 28, C.lav);
    fill(bg, x + 2, 58, 30, 24, (xx, y) => (y < 61 ? C.white : y > 76 ? bay(xx, y, 0.5, C.aqua, C.tealL) : C.aqua));
    for (let i = 0; i < 6; i++) bg.set(x + 6 + i, 64 + i, C.white); // 유리 비침 사선(왼쪽 위 빛)
    R(bg, x + 16, 58, 2, 24, C.lav); bg.set(x + 16, 58, C.lint); // 가운데 살
    R(bg, x - 1, 84, 36, 1, C.lint); R(bg, x - 1, 85, 36, 1, C.white); R(bg, x, 86, 35, 1, C.lint); // 창턱(빛은 위)
    if (kind === 'curtain') {
      fill(bg, x + 2, 58, 10, 24, (xx) => ((xx - x) % 4 === 3 ? C.pur : C.purL)); // 왼쪽 반 커튼 주름
      R(bg, x + 2, 58, 10, 1, C.pur);
      for (let y = 66; y < 82; y++) if (hash(x, y, 9) < 0.7) bg.set(x + 12 + ((y - 66) >> 3), y, C.purL); // 커튼 끝 처짐
    } else {
      // 창 화분: 나무 상자 + 잎(grn) + 흰·노랑 꽃(분홍 안 씀)
      R(bg, x + 2, 79, 30, 5, C.wood); R(bg, x + 2, 79, 30, 1, C.woodL); R(bg, x + 2, 83, 30, 1, C.woodD);
      for (let i = 0; i < 30; i += 3) {
        const h = 2 + Math.floor(hash(x + i, 0, 10) * 3);
        R(bg, x + 3 + i, 79 - h, 2, h, hash(x + i, 1, 10) < 0.5 ? C.grn : C.grnL);
        if (hash(x + i, 2, 10) < 0.45) bg.set(x + 3 + i, 78 - h, hash(x + i, 3, 10) < 0.5 ? C.white : C.yelL);
      }
    }
  }
  // 실외기(두 창 사이, 받침 쇠 + 날개 동그라미 + 배관이 벽을 타고 내려감)
  R(bg, 56, 62, 26, 16, C.lint); R(bg, 56, 62, 26, 1, C.white); R(bg, 81, 62, 1, 16, C.lav); R(bg, 56, 77, 26, 1, C.lav);
  ellipse(bg, 64, 70, 5, 5, (x, y, dx, dy) => (dx * dx + dy * dy > 0.55 ? C.lav : (x + y) % 2 ? C.lint : C.lav));
  for (let y = 65; y < 76; y += 2) R(bg, 73, y, 6, 1, C.lav); // 옆 그릴
  R(bg, 57, 78, 2, 2, C.lav); R(bg, 79, 78, 2, 2, C.lav); // 받침 다리
  R(bg, 82, 70, 4, 1, C.lav); R(bg, 85, 70, 1, 22, C.lav); R(bg, 84, 70, 1, 22, C.lint); // 배관(창턱 위에서 끊김)
  // 빈 간판(글씨 없음): tan 판 + woodL 테 + 모서리 볼트
  R(bg, 10, 104, 128, 16, C.tan); R(bg, 10, 104, 128, 1, C.woodL); R(bg, 10, 119, 128, 1, C.woodL);
  R(bg, 10, 104, 1, 16, C.woodL); R(bg, 137, 104, 1, 16, C.woodL);
  R(bg, 11, 105, 126, 1, C.yelL); // 윗변 빛
  for (const [bx, by] of [[13, 107], [134, 107], [13, 116], [134, 116]]) bg.set(bx, by, C.wood);
  for (let x = 12; x < 136; x++) if (hash(x, 120, 11) < 0.5) bg.set(x, 120, C.lint); // 간판 밑 그늘
  // 1층 처마 + 처마 밑 그늘
  R(bg, 0, 126, x1, 1, C.lav); R(bg, 0, 127, x1, 2, C.lint);
  fill(bg, 0, 129, x1, 2, (x, y) => bay(x, y, y === 129 ? 0.5 : 0.25, C.cotton, C.lint));
  // 1층 왼쪽: 작은 가게 유리문(닫힘, 낮은 대비). 우체통(x 60~)과 8px 넘게 뗀다.
  R(bg, 10, 140, 40, FLOOR_TOP - 5 - 140, C.lav);
  fill(bg, 12, 142, 36, FLOOR_TOP - 5 - 142, (x, y) => (x === 29 || x === 30 ? C.lav : y === 166 ? C.lav : y < 144 ? C.white : C.aqua));
  for (let i = 0; i < 8; i++) { bg.set(15 + i, 147 + i, C.white); bg.set(33 + i, 147 + i, C.white); } // 비침
  R(bg, 26, 169, 1, 5, C.lav); R(bg, 33, 169, 1, 5, C.lav); // 손잡이(lav: dusk 점이면 투입구와 같은 높이라 "틈이 또 있나?", Kai #1643)
  R(bg, 12, 176, 36, 14, C.tealL); R(bg, 12, 176, 36, 1, C.white); // 아래 판(문 밑 반은 흐린 유리)
  R(bg, 8, 138, 44, 2, C.lav); R(bg, 8, 138, 44, 1, C.lint); // 문 위 차양 테
  // 셔터(닫힘): 위 셔터 상자 + 살 + 바닥 막대 + 손잡이
  const sx0 = 100, sw = 46;
  R(bg, sx0 - 2, 132, sw + 4, 5, C.lint); R(bg, sx0 - 2, 132, sw + 4, 1, C.white); R(bg, sx0 - 2, 136, sw + 4, 1, C.lav);
  fill(bg, sx0, 137, sw, FLOOR_TOP - 3 - 137, (x, y) => {
    if ((y - 137) % 5 === 4) return C.lint; // 살 이음
    if ((y - 137) % 5 === 0) return C.white; // 살 윗빛
    if (x >= sx0 + sw - 2) return C.lint; // 오른쪽 그늘
    return hash(x >> 2, y, 12) < 0.04 ? C.lint : C.cotton;
  });
  R(bg, sx0, FLOOR_TOP - 4, sw, 2, C.lav); R(bg, sx0 + 20, FLOOR_TOP - 7, 6, 2, C.lav); // 바닥 막대 + 손잡이
  R(bg, sx0 - 2, 137, 2, FLOOR_TOP - 137, C.lint); R(bg, sx0 + sw, 137, 2, FLOOR_TOP - 137, C.lav); // 레일
  // 빗물받이(왼쪽 끝): 처마에서 바닥까지
  R(bg, 3, 39, 3, FLOOR_TOP - 39, C.lint); R(bg, 3, 39, 1, FLOOR_TOP - 39, C.white);
  for (let y = 52; y < FLOOR_TOP; y += 28) R(bg, 2, y, 5, 1, C.lav);
}

// ═════════════ ③ 가운데(트리 뒤) 먼 건물들 ═════════════
/** 골목 너머 먼 건물. 트리 초록(Y105)과 멀게 lint/cotton만. 창은 purL, 몇 개만 cotton(커튼 친 창).
 * 노랑(yel·yelL)은 안 쓴다: 트리에 감긴 전구 줄이 노랑이라, 트리 뒤 노란 점이 "줄이 어디로 가나"를 흐린다. 1층은 먼 가게 줄. */
function farStreet(bg) {
  fill(bg, LEFT_X1, 46, SHOP_X0 - LEFT_X1, FLOOR_TOP - 46, (x, y) => (hash(x >> 2, y >> 2, 6) < 0.04 ? C.lint : C.cotton));
  const blocks = [[150, 40, 70, 'flat'], [190, 34, 58, 'tank'], [224, 44, 76, 'flat'], [268, 24, 64, 'antenna']];
  for (const [x0, w, top, kind] of blocks) {
    fill(bg, x0, top, w, 176 - top, (x, y) => {
      if (x === x0 + w - 1) return C.purL; // 오른쪽 그늘
      if (y === top) return C.white; // 옥상 윗선 빛
      if (y === top + 1) return C.cotton;
      return hash(x >> 2, y >> 2, x0) < 0.06 ? bay(x, y, 0.5, C.lint, C.purL) : C.lint;
    });
    for (let y = top + 6; y < 168; y += 12) {
      for (let x = x0 + 4; x < x0 + w - 6; x += 9) {
        const lit = hash(x, y, 7) < 0.18;
        R(bg, x, y, 4, 5, lit ? C.cotton : C.purL);
        if (!lit) R(bg, x, y, 4, 1, C.lav); // 창 위 그늘
        if (!lit && hash(x, y, 8) < 0.3) R(bg, x + 1, y + 2, 2, 1, C.cotton); // 내린 블라인드
      }
    }
    if (kind === 'tank') { R(bg, x0 + 8, top - 9, 14, 7, C.lint); R(bg, x0 + 8, top - 9, 14, 1, C.white); R(bg, x0 + 21, top - 9, 1, 7, C.purL); R(bg, x0 + 10, top - 2, 1, 2, C.purL); R(bg, x0 + 19, top - 2, 1, 2, C.purL); }
    if (kind === 'antenna') { R(bg, x0 + 12, top - 14, 1, 14, C.lav); for (const [dy, hw] of [[-12, 4], [-8, 6]]) R(bg, x0 + 12 - hw, top + dy, hw * 2 + 1, 1, C.lav); }
  }
  // 먼 가게 줄(1층): 낮은 차양 띠 + 유리. 해가 높아 그늘은 얕다.
  fill(bg, LEFT_X1, 176, SHOP_X0 - LEFT_X1, FLOOR_TOP - 176, (x, y) => {
    if (y < 180) return Math.floor((x - LEFT_X1) / 5) % 2 ? C.lint : C.cotton; // 먼 차양 줄무늬
    if (y === 180) return C.purL; // 차양 밑 그늘
    if ((x - LEFT_X1) % 34 === 0) return C.purL; // 가게 칸 기둥
    return y < 190 ? bay(x, y, 0.35, C.cotton, C.aqua) : C.lint; // 진열창 / 밑동
  });
  // 깃발 줄(상점가 장식, 낮은 대비). 전구는 없다(바닥 줄 N4·N5와 안 헷갈리게).
  line(bg, LEFT_X1, 50, SHOP_X0, 44, C.lav);
  for (let x = 156; x < 290; x += 12) {
    const y = 50 - Math.round((x - LEFT_X1) * 6 / 142);
    const k = Math.floor(x / 12) % 3;
    stamp(bg, x, y + 1, ['###', '.#.'], { '#': k === 0 ? C.purL : k === 1 ? C.aqua : C.white }); // 노랑 안 씀(오른쪽 끝 깃발이 손잡이 위 x 288)
  }
}

// ═════════════ ④ 오른쪽 가게(차양 집) ═════════════
/** tan 판벽 2층 가게. 처음 물통(tealM Y132)은 차양 위 tan 면(Y195) 앞에 있다. 차양은 배경, 끝 x 294. */
function shop(bg) {
  const x0 = SHOP_X0;
  // 처마(지붕 끝) + 판벽
  R(bg, x0 - 2, 27, W - x0 + 2, 1, C.lav); R(bg, x0 - 2, 28, W - x0 + 2, 2, C.woodL); R(bg, x0 - 2, 30, W - x0 + 2, 1, C.wood);
  fill(bg, x0, 31, W - x0, AWN.top - 31, (x, y) => {
    if (x === x0) return C.woodL; // 왼쪽 모서리 기둥
    if (x === x0 + 1) return C.cotton; // 모서리 빛(왼쪽 위). 노랑이면 손잡이(294,123)에서 줄이 위로 꺾여 보인다
    if (y < 34) return bay(x, y, 0.5, C.woodL, C.tan); // 처마 밑 그늘
    if ((y - 34) % 14 === 13) return C.woodL; // 판 이음(가로)
    if ((y - 34) % 14 === 0) return hash(x, y, 13) < 0.6 ? C.cotton : C.tan; // 판 윗빛
    const row = Math.floor((y - 34) / 14);
    if ((x + row * 37) % 61 === 0) return C.woodL; // 판 맞댐(세로, 엇갈림)
    return hash(x >> 1, y, 14) < 0.04 ? C.woodL : C.tan; // 나뭇결
  });
  // 빈 간판(글씨 없음) + 받침 쇠
  R(bg, 330, 54, 120, 22, C.cotton); R(bg, 330, 54, 120, 1, C.white); R(bg, 330, 75, 120, 1, C.woodL);
  R(bg, 330, 54, 1, 22, C.white); R(bg, 449, 54, 1, 22, C.lint);
  R(bg, 333, 57, 114, 1, C.lint); R(bg, 333, 72, 114, 1, C.lint); // 안쪽 테
  for (const bx of [340, 438]) { R(bg, bx, 76, 2, 3, C.wood); R(bg, bx + 2, 78, 2, 1, C.woodL); } // 받침 쇠 그늘
  // 2층 창 둘(왼쪽: 커튼, 오른쪽: 화분)
  for (const [x, kind] of [[316, 'curtain'], [420, 'pot']]) {
    R(bg, x, 90, 28, 34, C.woodL);
    fill(bg, x + 2, 92, 24, 30, (xx, y) => (y < 95 ? C.white : y > 114 ? bay(xx, y, 0.5, C.aqua, C.tealL) : C.aqua));
    for (let i = 0; i < 7; i++) bg.set(x + 5 + i, 98 + i, C.white);
    R(bg, x + 13, 92, 2, 30, C.woodL); R(bg, x + 2, 106, 24, 1, C.woodL); // 십자 살
    R(bg, x - 2, 124, 32, 2, C.wood); R(bg, x - 2, 124, 32, 1, C.tan); // 창턱(y 124 = 손잡이 높이라 노랑 금지)
    if (kind === 'curtain') fill(bg, x + 15, 92, 11, 30, (xx) => ((xx - x) % 4 === 0 ? C.lav : C.purL));
    else { for (let i = 0; i < 4; i++) { const px = x + 4 + i * 6; R(bg, px, 119, 4, 5, C.wood); R(bg, px, 119, 4, 1, C.woodL); R(bg, px + 1, 116, 2, 3, i % 2 ? C.grn : C.grnL); } }
  }
  // 1층 벽(차양 밑): 차양 그늘 띠 + 판벽 + 걸레받이
  fill(bg, x0, AWN.bot, W - x0, FLOOR_TOP - AWN.bot, (x, y) => {
    if (x === x0) return C.woodL;
    if (y < AWN.bot + 3) return C.woodL; // 차양 바로 밑 그늘(짙음)
    if (y < AWN.bot + 6) return bay(x, y, (AWN.bot + 6 - y) / 4, C.tan, C.woodL); // 그늘 옅어짐
    if (y >= FLOOR_TOP - 4) return y === FLOOR_TOP - 4 ? C.wood : C.woodL; // 걸레받이
    return hash(x >> 1, y, 15) < 0.03 ? C.woodL : C.tan;
  });
  // 진열창: 나무 틀 + 유리 + 진열(왼쪽 통조림 더미 lint, 오른쪽 찻주전자·찻잔 wood) + 유리 비침.
  //   천은 안 둔다(손님 빨래로 읽힘). 노랑·tealM(물통)·분홍(양말)·red(우체통)도 안 쓴다.
  R(bg, 304, 166, 84, 28, C.woodL); R(bg, 304, 166, 84, 1, C.tan);
  fill(bg, 306, 168, 80, 24, (x, y) => (y < 171 ? C.white : C.aqua));
  R(bg, 346, 168, 1, 24, C.woodL);
  R(bg, 306, 186, 80, 6, C.cotton); R(bg, 306, 186, 80, 1, C.white); // 진열대
  const can = (x, y) => { R(bg, x, y, 6, 7, C.lint); R(bg, x, y, 6, 1, C.white); R(bg, x + 5, y, 1, 7, C.lav); R(bg, x, y + 3, 5, 2, C.purL); }; // 통조림(라벨 띠)
  for (const x of [313, 320, 327]) can(x, 179);
  for (const x of [316, 323]) can(x, 172);
  // 찻주전자(몸·뚜껑·꼭지·손잡이) + 찻잔 둘
  R(bg, 355, 178, 11, 8, C.wood); R(bg, 356, 177, 9, 1, C.wood); R(bg, 358, 175, 5, 2, C.woodD); bg.set(360, 174, C.woodD);
  R(bg, 356, 178, 3, 1, C.woodL); R(bg, 365, 178, 1, 8, C.woodD);
  line(bg, 366, 181, 369, 177, C.wood); R(bg, 353, 179, 1, 4, C.woodD); bg.set(354, 179, C.woodD); bg.set(354, 182, C.woodD);
  for (const cx of [373, 380]) { R(bg, cx, 181, 5, 5, C.woodL); R(bg, cx, 181, 5, 1, C.tan); R(bg, cx + 4, 182, 1, 4, C.wood); bg.set(cx + 5, 182, C.wood); bg.set(cx + 5, 183, C.wood); }
  for (let i = 0; i < 9; i++) { bg.set(312 + i, 172 + i, C.white); bg.set(356 + i, 172 + i, C.white); } // 비침 사선
  // 문: 나무 틀 + 유리 위 반 + 흰 빈 팻말 + 손잡이 + 문턱
  R(bg, 400, 164, 34, 32, C.woodL);
  fill(bg, 402, 166, 30, 30, (x, y) => (y < 180 ? (y < 168 ? C.white : C.aqua) : x === 402 ? C.cotton : C.purL));
  R(bg, 402, 180, 30, 1, C.lav); R(bg, 403, 186, 28, 1, C.pur); R(bg, 403, 191, 28, 1, C.pur); // 아래 판 골
  R(bg, 410, 170, 14, 7, C.white); R(bg, 410, 176, 14, 1, C.lint); line(bg, 413, 170, 417, 166, C.lav); line(bg, 421, 170, 417, 166, C.lav); // 걸린 빈 팻말
  R(bg, 426, 182, 2, 3, C.dusk); bg.set(426, 182, C.lav); // 손잡이
  R(bg, 398, FLOOR_TOP - 2, 38, 2, C.lint); R(bg, 398, FLOOR_TOP - 2, 38, 1, C.cotton); // 문턱
  R(bg, x0, AWN.top, W - x0, AWN.bot - AWN.top, C.woodL); // 차양 물결 골 사이로 보이는 그늘 벽
  // 차양: 연보라·흰 세로 줄무늬 천, 아래 끝 물결. 윗면 2줄은 white(R4 뒤 차양 위 양말 자리 대비).
  fill(bg, AWN.x0, AWN.top, AWN.x1 - AWN.x0 + 1, AWN.bot - AWN.top, (x, y) => {
    if (y < AWN.top + 2) return C.white; // 윗면
    const sc = (x - AWN.x0) % 8;
    if (y >= AWN.bot - 1 && (sc === 0 || sc === 7)) return undefined; // 물결 골
    if (y === AWN.top + 2) return C.lav; // 윗면 아래 접힘 그늘
    const purple = Math.floor((x - AWN.x0) / 8) % 2 === 0;
    if (purple) return sc === 7 ? C.pur : C.purL; // 보라 줄 오른쪽 끝 접힘 그늘
    if (y >= AWN.bot - 4) return bay(x, y, 0.5, C.white, C.cotton); // 흰 줄 아래쪽 흐림(앞으로 숙은 면)
    return sc === 7 ? C.cotton : C.white;
  });
  R(bg, AWN.x0, AWN.top + 2, 1, AWN.bot - AWN.top - 3, C.lav); // 차양 끝 옆 솔기
  fill(bg, AWN.x0, AWN.bot, AWN.x1 - AWN.x0 + 1, 3, (x) => (((x - AWN.x0) % 8 > 1 && (x - AWN.x0) % 8 < 6) ? C.lav : undefined)); // 물결 그늘
  for (let x = AWN.x0 + 12; x < AWN.x1; x += 40) { R(bg, x, AWN.bot + 3, 1, 6, C.wood); bg.set(x, AWN.bot + 9, C.woodD); } // 차양 받침 팔(벽 쪽)
  // 차양 쇠 테: 윗면 앞 1줄 dusk 쇠봉 + 끝에서 2px 삐져나온 끝 마개(물통 밑면 오른쪽이 이 봉 위에 놓인 게 보이게, 시안 #1640과 같다)
  R(bg, AWN.x0 - ROD_OUT, AWN.top, AWN.x1 - AWN.x0 + 1 + ROD_OUT, 1, C.dusk);
  R(bg, AWN.x0 - ROD_OUT, AWN.top - 1, ROD_OUT, 3, C.dusk); R(bg, AWN.x0 - ROD_OUT, AWN.top - 1, 1, 1, C.lav);
  // 화분 둘(가게 앞 벽 밑, 시작 자리 뒤라 바닥에는 안 나온다): 벽에 붙은 낮은 화분
  for (const px of [390, 440]) { R(bg, px, FLOOR_TOP - 8, 8, 6, C.wood); R(bg, px, FLOOR_TOP - 8, 8, 1, C.woodL); R(bg, px + 7, FLOOR_TOP - 8, 1, 6, C.woodD); for (let i = 0; i < 4; i++) R(bg, px + 1 + i * 2, FLOOR_TOP - 12 + (i % 2), 1, 4 - (i % 2), i % 2 ? C.grnL : C.grn); }
}

// ═════════════ ⑤ 인도 ═════════════
/** 돌 타일 lint(Y178), 줄눈 purL. 세 사람 주색과 모두 30 이상(미리보기 검사). 건물 밑 그늘, 앞 연석, 맨홀 하나. */
function sidewalk(bg) {
  fill(bg, 0, FLOOR_TOP, W, H - FLOOR_TOP, (x, y) => {
    if (y < FLOOR_TOP + 2) return C.lav; // 건물 밑 그늘
    if (y === FLOOR_TOP + 2) return bay(x, y, 0.5, C.lint, C.purL);
    if (y >= 258) return y === 258 ? C.lav : y === 259 ? C.lint : bay(x, y, 0.4, C.purL, C.lav); // 앞 연석
    const row = Math.floor((y - FLOOR_TOP) / 16), ty = (y - FLOOR_TOP) % 16, tx = (x + (row % 2) * 12) % 24;
    if (ty === 15 || tx === 0) return C.purL; // 줄눈
    if (ty === 0 && tx > 1 && hash(x, y, 31) < 0.35) return C.cotton; // 타일 윗변 빛(왼쪽 위), 드문드문
    return hash(x, y, 30) < 0.03 ? C.purL : C.lint;
  });
  // 타일 금 몇 군데(짧은 사선)
  for (const [x, y] of [[44, 222], [140, 246], [262, 212], [300, 250]]) { bg.set(x, y, C.purL); bg.set(x + 1, y + 1, C.purL); bg.set(x + 2, y + 1, C.purL); }
  // 맨홀(왼쪽, 걷기 띠지만 바닥 세 색 + lav 테만, 낮은 대비)
  ellipse(bg, 32, 246, 11, 4, (x, y, dx, dy) => { const r = dx * dx + dy * dy; return r > 0.7 ? C.lav : (x + y) % 3 === 0 ? C.purL : C.lint; });
  // 연석 배수 격자(걷기 밖)
  R(bg, 236, 261, 16, 4, C.dusk); for (let x = 237; x < 251; x += 2) bg.set(x, 262, C.lav);
  // 모래알
  const r = rng(53);
  for (let i = 0; i < 30; i++) { const x = Math.floor(r() * W), y = 204 + Math.floor(r() * 52); if (bg.get(x, y) === C.lint) bg.set(x, y, C.purL); }
}

export function bgDraw(img) {
  sky(img);
  leftBuilding(img);
  farStreet(img);
  shop(img);
  sidewalk(img);
}
