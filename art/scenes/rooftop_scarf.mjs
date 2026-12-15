// 스테이지 4 `rooftop_scarf`(가칭) 배경 그림 원본 (#1584, 설계 docs/design/screens/rooftop_scarf.md, 형식: docs/decisions/2026-11-16-scene-art-format-v1.md).
// 배경(bg)에는 만질 수 없는 것만 그린다. ink(0)·hint(31) 금지(ADR-0007 3-1), 광원은 왼쪽 위 하나(맑은 한낮, 해가 높다).
// 구도·자리는 구도 시안(docs/design/screens/rooftop_scarf-bg-sketch.mjs, #1593·#1595)에서 정한 그대로 옮기고, 밀도를 화면 2만큼 올렸다.
//   시안에서 정한 것: 하늘 명도 218 이상(마른 수건이 안 녹게), 스카프 세 자리는 왼쪽 → 오른쪽(안테나 → 건조대 → 환기관),
//   먼 지붕은 스카프 자리 뒤로 높이 오지 않게, 바닥 콘크리트 lint, 깔판·관·대야·수건·스카프는 물건(이 파일 밖).
//   설계 C7: 물탱크 몸·안테나·건조대·환기관은 배경이다. 핫스팟은 관(+공)·대야·깔판·수건·스카프 다섯.
// 빌드(art/build.mjs)에는 물건 시트 1/2(#1584)부터 들어간다. SCENE은 순환 import를 피해 rooftop_scarf.objects.mjs에 있다(bg = 이 파일 bgDraw).
//   고치면 `node art/build.mjs`로 public/scenes/rooftop_scarf-bg.png를 다시 만들어 같이 커밋한다.
// 미리보기·검사: node docs/design/screens/rooftop_scarf-bg-preview.mjs

import { C } from '../lib/pixel.mjs';
import { hash, rng, bay, fill, ellipse, line, stamp } from '../lib/texture.mjs';

export const W = 480, H = 270;
/** 옥상 바닥 시작(걷기 영역 위 끝 200보다 2px 위). */
export const FLOOR_TOP = 198;
/** 난간 벽 윗갓 y. 그 위는 하늘·먼 동네. */
export const WALL_TOP = 166;

// ───────────── 자리 (시안 rooftop_scarf-bg-sketch.mjs와 같은 숫자, 화면 JSON이 생기면 그쪽이 진실) ─────────────
/** 스카프 걸린 점(hook). 스카프는 이 점에서 오른쪽으로 날린다(S1·S2, 그림 약 22×7). */
export const SPOT = {
  antenna: [104, 108], // 안테나 가운데 가로대 오른쪽 끝(#1589 Q7: 낮추면 이 숫자와 가로대가 같이 내려간다)
  rack: [184, 178], //    낮은 건조대 위 봉 오른쪽 끝
  vent: [284, 118], //    물탱크 환기관 꼭지
};
export const ANTENNA_X = 80;
export const RACK = { x0: 140, x1: 198, bar: 178, foot: 204 };
/** 물탱크 몸 [x, y, w, h] (배경). 관은 왼쪽 옆구리 y 166에서 나간다(물건). */
export const TANK = [236, 136, 60, 40];
/** 세 사람 시작 자리(발 기준점). 오른쪽 계단실 앞, 왼쪽을 본다. */
export const START = { jjuk: [348, 244], mukjik: [392, 244], ppik: [436, 244] };
/** 바닥 바랜 점(cotton)을 안 찍는 x 구간. 깔판(x 162~211)·대야·물탱크 밑은 물 퍼즐 자리라 흰 점 무리가 "물 자국"으로 읽힌다(Kai #1597 리뷰). 양 끝 16px은 옅게 줄여 경계선이 안 보이게 한다. */
export const BLEACH_GAP = [112, 312];

const R = (img, x, y, w, h, c) => img.rect(x, y, w, h, c);

// ═════════════ ① 하늘 ═════════════
/** 맑은 한낮. 위 aqua(Y233) → cotton → 지평선 쪽 yelL. 셋 다 명도 218 이상. 구름은 스카프 자리(y 100~130) 위로만. */
function sky(bg) {
  fill(bg, 0, 0, W, WALL_TOP, (x, y) => (y < 56 ? C.aqua : y < 116 ? bay(x, y, (y - 56) / 60, C.aqua, C.cotton) : bay(x, y, (y - 116) / 50, C.cotton, C.yelL)));
  // 구름: 윗면 흰색, 아래 cotton. 해가 높아 그늘은 얕다(lint 점 몇 개만).
  const cloud = (cx, cy, parts) => {
    for (const [dx, dy, rx, ry] of parts) {
      ellipse(bg, cx + dx, cy + dy, rx, ry, (x, y, ex, ey) => (ey > 0.6 ? (hash(x, y, 3) < 0.25 ? C.lint : C.cotton) : C.white));
    }
  };
  cloud(168, 30, [[0, 2, 26, 4], [-10, -1, 11, 5], [6, -4, 10, 6], [18, 0, 8, 4]]);
  cloud(418, 50, [[0, 2, 32, 4], [-12, -2, 12, 5], [6, -5, 13, 6], [20, -1, 9, 4]]);
  cloud(36, 62, [[0, 1, 14, 2.5], [-4, -1, 7, 3]]); // 작은 조각(안테나 x 56~108 밖)
  cloud(330, 20, [[0, 1, 10, 2], [3, -1, 5, 2.5]]);
}

// ═════════════ ② 먼 동네(난간 너머 이웃 지붕) ═════════════
/** 하늘보다 한 단만 어둡게. 스카프 세 자리 뒤(x 104~126, 184~206, 284~306)에는 y 146 위로 안 온다. */
function town(bg) {
  const blocks = [
    // [x0, w, top, 모양]
    [0, 48, 148, 'flat'], [48, 30, 144, 'flat'], [116, 46, 152, 'roof'], [206, 26, 150, 'flat'],
    [312, 40, 146, 'flat'], [352, 40, 140, 'tank'],
  ];
  for (const [x0, w, top, kind] of blocks) {
    fill(bg, x0, top, w, WALL_TOP - top, (x, y) => {
      if (x === x0 + w - 1) return C.lint; // 오른쪽 그늘
      if (y === top) return C.white; // 윗면 빛
      return hash(x >> 2, y >> 2, x0) < 0.07 ? bay(x, y, 0.5, C.cotton, C.lint) : C.cotton;
    });
    for (let y = top + 4; y < WALL_TOP - 4; y += 8) {
      for (let x = x0 + 3; x < x0 + w - 5; x += 7) {
        const lit = hash(x, y, 5) < 0.25;
        R(bg, x, y, 3, 3, lit ? C.yelL : C.lint);
        if (!lit && hash(x, y, 6) < 0.4) R(bg, x + 1, y, 2, 1, C.purL); // 블라인드 내린 창
      }
    }
    if (kind === 'roof') for (let i = 0; i < 5; i++) R(bg, x0 + i * 2, top - 1 - i, w - i * 4, 1, i === 0 ? C.lint : C.purL); // 낮은 박공
    if (kind === 'tank') { // 이웃 옥상 작은 물탱크(우리 물탱크와 같은 동네라는 것). 다리 둘 + 몸
      R(bg, x0 + 12, top - 12, 14, 9, C.lint); R(bg, x0 + 12, top - 12, 14, 1, C.cotton); R(bg, x0 + 25, top - 12, 1, 9, C.purL);
      R(bg, x0 + 13, top - 3, 1, 3, C.purL); R(bg, x0 + 24, top - 3, 1, 3, C.purL);
    }
  }
  // 먼 전깃줄 한 가닥(왼쪽 지붕 사이, 안테나에 안 닿게 x 0~56)
  for (let x = 0; x < 56; x++) if (hash(x, 0, 7) < 0.85) bg.set(x, 136 + Math.round(((x - 28) / 28) ** 2 * 3), C.lint);
}

// ═════════════ ③ 옥상 난간 벽 ═════════════
/** cotton(Y222) 블록 면 + 흰 윗갓 + 갓 그늘. 건조대 스카프(red)·마른 수건(tealL) 뒤가 이 면이다. */
function wall(bg) {
  fill(bg, 0, WALL_TOP, W, FLOOR_TOP - WALL_TOP, (x, y) => {
    if (y < WALL_TOP + 3) return y === WALL_TOP ? C.white : C.cotton; // 윗갓 위·앞면
    if (y === WALL_TOP + 3) return C.lint; // 갓 아래 그늘 한 줄
    if (y === WALL_TOP + 4) return hash(x, y, 8) < 0.5 ? C.lint : C.cotton; // 그늘 흐림
    const row = Math.floor((y - WALL_TOP - 5) / 9), off = row % 2 ? 20 : 0;
    if ((y - WALL_TOP - 5) % 9 === 8) return C.lint; // 블록 가로 줄눈
    if ((x + off) % 40 === 39) return C.lint; // 세로 줄눈
    if (y >= FLOOR_TOP - 3) return hash(x, y, 9) < 0.35 ? C.lint : C.cotton; // 밑동 먼지
    return hash(x >> 1, y >> 1, 3) < 0.04 ? C.lint : C.cotton; // 얼룩
  });
  // 빗물 자국: 윗갓에서 흘러내린 옅은 줄 몇 개(해가 높아 그늘이 아니라 묵은 때)
  for (const x of [22, 66, 214, 318, 372]) for (let y = WALL_TOP + 5; y < WALL_TOP + 5 + 6 + (x % 7); y++) if (hash(x, y, 10) < 0.7) bg.set(x, y, C.lint);
  // 배수 구멍 둘(난간 밑동): 옥상 물이 빠지는 곳
  for (const x of [52, 340]) { R(bg, x, FLOOR_TOP - 6, 6, 4, C.lav); R(bg, x + 1, FLOOR_TOP - 5, 4, 2, C.dusk); R(bg, x, FLOOR_TOP - 7, 6, 1, C.lint); }
}

// ═════════════ ④ 계단실(오른쪽 끝) ═════════════
/** 세 사람이 올라온 문. 문은 닫혀 있다(나가는 곳 아님). 처마·작은 환기창·문등·빗물받이. */
function stairhouse(bg) {
  const x0 = 392, x1 = 472, top = 112;
  fill(bg, x0, top, x1 - x0, FLOOR_TOP - top, (x, y) => {
    if (x >= x1 - 6) return (y - top) % 12 === 11 ? C.purL : C.lint; // 오른쪽 그늘 면
    if (x === x0) return C.white; // 왼쪽 빛 모서리
    if ((y - top) % 12 === 11) return C.lint; // 패널 줄
    return hash(x >> 1, y >> 1, 11) < 0.03 ? C.lint : C.cotton;
  });
  // 처마 + 처마 그늘
  R(bg, x0 - 4, top - 6, x1 - x0 + 8, 6, C.lav); R(bg, x0 - 4, top - 6, x1 - x0 + 8, 1, C.lint);
  R(bg, x0, top, x1 - x0, 2, C.lint);
  // 빗물받이: 처마 왼쪽 끝에서 벽을 타고 바닥까지
  R(bg, x0 - 3, top, 3, FLOOR_TOP - top + 2, C.lint); R(bg, x0 - 3, top, 1, FLOOR_TOP - top + 2, C.cotton);
  for (let y = top + 20; y < FLOOR_TOP; y += 26) R(bg, x0 - 4, y, 5, 1, C.lav); // 고정쇠
  R(bg, x0 - 5, FLOOR_TOP, 6, 2, C.lav);
  // 철문(닫힘): 연보라 문 + 문틀 + 손잡이 + 아래 환기 살
  R(bg, 410, 140, 30, FLOOR_TOP - 140, C.lav);
  fill(bg, 412, 142, 26, FLOOR_TOP - 142, (x, y) => (x === 412 || y === 142 ? C.white : x >= 435 ? C.pur : C.purL));
  for (let y = 184; y < 194; y += 2) R(bg, 416, y, 18, 1, C.pur);
  R(bg, 432, 166, 3, 3, C.dusk); bg.set(432, 166, C.lint);
  // 문 위 등(낮이라 꺼짐) + 갓
  R(bg, 420, 128, 10, 2, C.lav); R(bg, 422, 130, 6, 4, C.yelL); R(bg, 422, 133, 6, 1, C.lint);
  // 작은 환기창(살 셋)
  R(bg, 450, 124, 12, 10, C.lav);
  fill(bg, 451, 125, 10, 8, (x, y) => ((y - 125) % 3 === 2 ? C.lav : y === 125 ? C.white : C.aqua));
  // 문 앞 한 계단(바닥보다 한 단 밝게, 높이 0이라 걷기 그대로)
  R(bg, 406, FLOOR_TOP, 38, 4, C.cotton); R(bg, 406, FLOOR_TOP + 3, 38, 1, C.lint);
}

// ═════════════ ⑤ 안테나(스카프 자리 1) ═════════════
/** TV 안테나: 난간 위에 볼트로 선 기둥 + 가로대 셋(위로 갈수록 짧음, 짧은 살 돌기). 회색 쇠, 외곽선 없음. */
function antenna(bg) {
  const ax = ANTENNA_X, [hx, hy] = SPOT.antenna;
  const top = hy - 24;
  R(bg, ax, top, 2, WALL_TOP - top, C.lav); R(bg, ax, top, 1, WALL_TOP - top, C.lint); // 기둥(왼쪽 빛)
  R(bg, ax - 1, top - 2, 4, 2, C.dusk); // 꼭지 캡
  // 받침 쇠 + 볼트 + 녹 자국(갓 위)
  R(bg, ax - 5, WALL_TOP - 3, 12, 3, C.dusk); R(bg, ax - 5, WALL_TOP - 3, 12, 1, C.lav);
  bg.set(ax - 4, WALL_TOP - 2, C.lint); bg.set(ax + 5, WALL_TOP - 2, C.lint);
  for (let y = WALL_TOP + 1; y < WALL_TOP + 9; y++) if (hash(ax, y, 12) < 0.75) bg.set(ax + 2, y, C.tan);
  // 가로대 셋: 가운데 줄 오른쪽 끝이 스카프 걸린 점
  for (const [dy, l, r] of [[-12, ax - 14, ax + 16], [0, ax - 20, hx], [14, ax - 24, ax + 28]]) {
    const y = hy + dy;
    R(bg, l, y, r - l + 1, 1, C.dusk);
    for (let x = l + 2; x <= r; x += 5) { bg.set(x, y - 1, C.lav); bg.set(x, y + 1, C.lav); } // 짧은 살
  }
  bg.set(hx, hy - 1, C.dusk); bg.set(hx + 1, hy, C.dusk); // 걸린 점 끝 갈고리(스카프 매듭이 걸리는 곳)
  // 동축 줄: 기둥을 따라 내려와 갓 위로 늘어진다
  for (let y = top + 6; y < WALL_TOP - 3; y += 3) bg.set(ax + 2, y, C.dusk);
  line(bg, ax + 2, WALL_TOP - 3, ax + 26, WALL_TOP - 1, C.dusk);
  // 지지 줄(왼쪽 아래 갓으로)
  line(bg, ax + 1, hy + 24, ax - 38, WALL_TOP - 1, (x, y) => (hash(x, y, 13) < 0.85 ? C.lav : undefined));
}

// ═════════════ ⑥ 낮은 빨래 건조대(스카프 자리 2) ═════════════
/** 기둥 둘 + 위 봉 + 십자 발. 빨래집게는 없다: 수건은 봉에 반 접혀 걸쳐서 안 날아간다(T10 이유 바꿈, #1584 이름 맞히기 판정). */
function rack(bg) {
  const { x0, x1, bar, foot } = RACK;
  for (const x of [x0, x1]) {
    R(bg, x, bar, 2, foot - bar, C.lav); R(bg, x, bar, 1, foot - bar, C.lint);
    R(bg, x - 3, foot - 1, 8, 1, C.dusk); R(bg, x - 2, foot - 2, 6, 1, C.lav); // 발
    R(bg, x + 2, foot, 6, 1, C.purL); // 발 그늘(오른쪽 아래)
  }
  R(bg, x0 - 2, bar, x1 - x0 + 6, 2, C.dusk); R(bg, x0 - 2, bar, x1 - x0 + 6, 1, C.lav); // 위 봉
  bg.set(x0 - 3, bar, C.dusk); bg.set(x1 + 4, bar, C.dusk); // 봉 끝 마개
  bg.set(SPOT.rack[0], bar - 1, C.dusk); // 걸린 점 매듭 턱
}

// ═════════════ ⑦ 물탱크(배경 몸) + 환기관(스카프 자리 3) ═════════════
/** 회색 플라스틱 탱크(lint 몸 + 가로 테). 외곽선 없이 하늘(Y233·237)·벽(Y222)과 명도로 떨어진다. 관·대야는 물건. */
function tank(bg) {
  const [x0, y0, w, h] = TANK;
  // 받침 다리 넷 + 틀, 그늘은 오른쪽 아래
  for (const x of [x0 + 4, x0 + w - 8]) { R(bg, x, y0 + h, 4, 204 - (y0 + h), C.lav); R(bg, x, y0 + h, 1, 204 - (y0 + h), C.lint); R(bg, x + 4, 202, 5, 2, C.purL); }
  for (const x of [x0 + 18, x0 + w - 22]) R(bg, x, y0 + h, 3, FLOOR_TOP + 2 - (y0 + h), C.dusk); // 뒤 다리(어둡게)
  R(bg, x0 + 2, y0 + h, w - 4, 3, C.lav); R(bg, x0 + 2, y0 + h, w - 4, 1, C.lint);
  line(bg, x0 + 7, y0 + h + 3, x0 + w - 8, 200, C.lav); // 대각 버팀
  // 몸: 왼쪽 위 빛, 오른쪽 그늘 면, 가로 테 셋
  fill(bg, x0, y0, w, h, (x, y) => {
    // 윗변 테(lav): 윗면 빛(white·cotton)만 두면 뒤 하늘 디더(Y222~237)에 녹아 윗변이 2px 내려가 보이고,
    // 그 위에 걸친 대야가 떠 보였다(#1584 1배 흑백 이름 맞히기 4번). 테가 윗변을 긋고, 빛은 그 밑 한 줄.
    if (y === y0) return C.lav;
    if (y === y0 + 1) return C.white; // 윗면 빛
    if (x >= x0 + w - 7) return (y - y0) % 10 === 9 ? C.lav : bay(x, y, 0.5, C.lint, C.lav); // 그늘 면
    if ((y - y0) % 10 === 9) return C.lav; // 테
    if ((y - y0) % 10 === 8) return C.lint;
    // 왼쪽 빛 띠(cotton)는 뺐다: 뒤 벽(Y222)과 같은 명도라 관과 탱크 사이에 밝은 틈 2px이 생겨 관이 "옆 장대"로 읽혔다(#1584 5번).
    return hash(x >> 1, y, 14) < 0.05 ? C.lav : C.lint;
  });
  // 뚜껑(왼쪽 위 둥근 맨홀) + 사다리 자국(오른쪽)
  ellipse(bg, x0 + 16, y0 + 1, 7, 1.5, (x, y) => (y <= y0 ? C.lav : y === y0 + 1 ? C.cotton : C.lav)); // 윗변 테는 끊지 않는다
  for (let y = y0 + 4; y < y0 + h; y += 4) R(bg, x0 + w - 5, y, 3, 1, C.dusk);
  // 환기관: 탱크 위 오른쪽, 꼭지 버섯 덮개 (걸린 점 = 덮개 오른쪽 끝)
  const [vx, vy] = SPOT.vent;
  R(bg, vx - 3, vy + 2, 4, y0 - vy - 2, C.lav); R(bg, vx - 3, vy + 2, 1, y0 - vy - 2, C.lint);
  R(bg, vx - 5, y0 - 2, 8, 2, C.lav); // 관 밑 받침
  R(bg, vx - 6, vy, 10, 3, C.dusk); R(bg, vx - 6, vy, 10, 1, C.lav); bg.set(vx - 6, vy + 2, C.lav);
  // 관 이음·와셔 테는 관 물건이 탱크 옆벽 위에 그린다(rooftop_scarf.water.mjs 엘보).
}

// ═════════════ ⑧ 옥상 바닥 ═════════════
/** 바랜 점 남김 비율: BLEACH_GAP 안 0, 양 끝 16px에서 0 → 1로 옅게, 밖 1. */
function bleachKeep(x) {
  const [a, b] = BLEACH_GAP;
  const d = Math.max(a - x, x - b); // 구간 밖으로 떨어진 거리(안이면 음수)
  return d <= 0 ? 0 : Math.min(1, d / 16);
}
/** 콘크리트 lint(Y178). 세 사람 주색과 모두 30 이상. 신축 줄눈, 난간 밑 그늘, 앞 가장자리, 배수구. */
function floor(bg) {
  fill(bg, 0, FLOOR_TOP, W, H - FLOOR_TOP, (x, y) => {
    if (y === FLOOR_TOP) return C.lav; // 담 밑 선
    if (y <= FLOOR_TOP + 2) return bay(x, y, 0.5, C.lint, C.purL); // 담 밑 얕은 그늘(해가 높다)
    if (y >= 258) return y === 258 ? C.lav : y === 259 ? C.lint : bay(x, y, 0.35, C.purL, C.lav); // 앞 가장자리(낮은 턱)
    if (x % 64 === 0 || (y - FLOOR_TOP) % 30 === 29) return C.purL; // 신축 줄눈
    const n = Math.sin(x / 19 + Math.sin(y / 5)) + Math.sin(y / 7 - x / 27);
    if (n > 1.6 && hash(x, y, 15) < 0.14 * bleachKeep(x)) return C.cotton; // 햇빛에 바랜 곳(옅게 흩뿌림, 물 퍼즐 자리 밖만)
    return hash(x, y, 20) < 0.035 ? C.purL : C.lint;
  });
  // 줄눈 실리콘 갈라짐 몇 군데
  for (const [x, y] of [[64, 232], [192, 214], [320, 240], [448, 220]]) { bg.set(x + 1, y, C.purL); bg.set(x - 1, y + 1, C.purL); }
  // 배수구(뚜껑 살) + 오래된 물 자국(옅게, 퍼즐 물과 헷갈리지 않게 회색만)
  R(bg, 300, 250, 8, 3, C.lav); for (let x = 301; x < 307; x += 2) bg.set(x, 251, C.dusk);
  ellipse(bg, 304, 247, 12, 2, (x, y) => (hash(x, y, 21) < 0.45 ? C.purL : undefined));
  // 앞 턱 위 작은 돌·모래알
  const r = rng(71);
  for (let i = 0; i < 26; i++) { const x = Math.floor(r() * W), y = 204 + Math.floor(r() * 52); if (bg.get(x, y) === C.lint) bg.set(x, y, r() < 0.5 || bleachKeep(x) < 1 ? C.purL : C.cotton); }
}

// ═════════════ ⑨ 볼거리: 화분 하나 ═════════════
/** 왼쪽 끝 난간 밑동 화분(누군가 키우다 잊은 파). 안테나 왼쪽 바닥(x 16~45)은 비워 둔다(세 사람이 선다). */
function pot(bg) {
  stamp(bg, 2, 189, [
    '...g.g....',
    '..g.gg.g..',
    '...ggGg...',
    '....gG....',
    'tttttttttt',
    '.wwwwwwwd.',
    '.wwwwwwwd.',
    '..wwwwwd..',
    '..wwwwwd..',
    '...wwwd...',
  ], { g: C.grn, G: C.grnL, t: C.woodL, w: C.wood, d: C.woodD });
  R(bg, 11, FLOOR_TOP, 3, 1, C.purL); // 화분 그늘(오른쪽)
}

export function bgDraw(img) {
  sky(img);
  town(img);
  wall(img);
  floor(img);
  stairhouse(img);
  antenna(img);
  rack(img);
  tank(img);
  pot(img);
}
