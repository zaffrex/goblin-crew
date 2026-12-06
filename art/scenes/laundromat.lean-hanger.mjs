// 빨래방 v3 「カササギとハンガー」 R4 벽에 기댄 납작 옷걸이 + 갈고리 끝 대롱 열쇠 1칸 (#1181, docs/design/screens/laundromat-v3-story.md 7-1·7-2절).
// 15칸 중 14칸째. 장식 물건 `hanger_used`(`ids: []`)의 그림이다. anim 키는 `gap.lean` / `gap.lean_glint` / `gap.lean_fall`(결정 82501dad).
//
// 그림: 셔터 오른쪽 밖 벽(아래 벽 띠 plum, y 172~235) 앞에 납작 옷걸이가 거의 똑바로 서 있다. 발은 가게 바닥(y 240), 머리는 y 206.
//   머리의 "?" 갈고리 끝이 열쇠 고리 구멍으로 들어가 열쇠가 대롱 매달린다(G1·G2 끌어오기 칸과 같은 물림, laundromat.gap-hook.mjs).
//   열쇠는 고리가 위, 몸과 이가 아래로 늘어지고(O1 고리·몸·이를 대각선으로 뒤집어 세움 = 빛은 그대로 왼쪽 위),
//   나무 패는 빨간 끈에 매달려 몸 오른쪽에 나란히 늘어진다. 세운 패도 O1 패를 대각선으로 뒤집은 것이라 새 픽셀은 끈 4px(red)뿐이다.
//   갈고리 끝 철사는 고리 앞테 뒤로 지나가고 구멍 2×2 안에서만 white로 보인다("꿰였다"가 1배에서도 읽히게).
// 쓰러짐(`gap.lean_fall`)은 H3 납작 옷걸이 바닥 칸을 158,240에 찍는다(0칸, Luna #1228 리뷰 5절: 기댄 자리에서 앞으로 눕힘).
//
// 철사 색은 H3·H4와 같다(laundromat.hanger.mjs): 왼쪽 줄(빛) white, 오른쪽 줄 lint, 꼬인 목 lav·lint. 아래 벽 띠 plum(Y54)과 lint 124 차.
//   가게 바닥(y ≥ 236, woodL Y149)에 닿는 줄은 lint가 29 차라 둘 다 white로 칠한다(결정 fac85337 띠 규칙, H3과 같은 처리).
// 바깥 1px ink 외곽선(쭉이가 집던 물건, ADR-0007 결정 3-1).
// 아직 빌드(art/build.mjs)에 연결하지 않았다. v3 화면 JSON이 `hanger_used` 장식 물건을 만들면 물건 시트에 붙인다(결정 90a1246f).
// 미리보기·검사: node docs/design/screens/laundromat-v3-lean-preview.mjs

import { C, Image, EMPTY } from "../lib/pixel.mjs";
import { outlined } from "../lib/texture.mjs";
import { keyTag, sparkStar, KEY_TAG } from "./laundromat.objects.mjs";
import { flatHangerFloor } from "./laundromat.hanger.mjs";

const WIRE = { W: C.white, l: C.lint, v: C.lav };
const FLOOR_Y = 236; // 가게 바닥 첫 줄(laundromat.room.mjs, 아래 벽 띠 끝 235 다음)

/** 목 꼭대기 열(N)과 갈고리 꼭대기 줄(T). 열쇠·패·별 자리는 전부 여기서 센다. */
export const LEAN = { N: 182, T: 206, foot: 240 };
/** 열쇠 고리 왼쪽 위(세운 열쇠 8×17 상자). 갈고리 끝이 고리 구멍(고리 상자 기준 3~4, 3~4)을 지난다. */
export const LEAN_KEY = { x: LEAN.N + 2, y: LEAN.T + 1, w: 8, h: 17 };
/** 세운 나무 패 왼쪽 위(외곽선 포함 6×9). 몸 오른쪽 외곽선(x + 5)과 1px 띄운다. */
export const LEAN_TAG = { x: LEAN_KEY.x + 7, y: LEAN_KEY.y + 8, w: 6, h: 9 };
/** 고리 구멍(2×2) 왼쪽 위, 화면 좌표. */
export const LEAN_HOLE = { x: LEAN_KEY.x + 3, y: LEAN_KEY.y + 3 };
/** 반짝 별 가운데: 고리 오른쪽 위(G2 끌려옴 별처럼 고리 오른쪽 위, 갈고리·끈과 안 겹침). */
export const LEAN_STAR = { x: LEAN_KEY.x + 8, y: LEAN_KEY.y - 3 };
/** 쓰러진 납작 옷걸이 자리(H3 40×6). R4_keep 열쇠(204,237)와 6px 띄운다(#1228 Luna 리뷰 5절). */
export const LEAN_FALLEN = { x: 158, y: 240 };

/**
 * 철사 심 점(화면 좌표, 문자 W/l/v). 갈고리 머리 → 목 → 꼬임 → 두 겹 몸(3줄에 1px 왼쪽으로 기움) → 접힌 발.
 * 앞 4점이 갈고리 끝(고리 앞테 뒤로 숨는 줄)이고 그중 마지막 2점이 구멍 안에서 보이는 철사다.
 */
function wire() {
  const { N, T, foot } = LEAN;
  const tip = [
    [N + 4, T + 1, "l"],
    [N + 4, T + 2, "l"],
    [N + 4, T + 3, "l"],
    [N + 5, T + 4, "W"],
    [N + 6, T + 4, "W"],
  ];
  const head = [
    [N + 1, T, "W"],
    [N + 2, T, "W"],
    [N + 3, T, "l"],
  ];
  const neck = [
    [N, T + 1, "W"],
    [N, T + 2, "l"],
    [N, T + 3, "l"],
    [N, T + 4, "v"],
    [N, T + 5, "l"],
    [N, T + 6, "v"],
  ];
  const body = [];
  const top = T + 7;
  for (let y = top; y < foot; y++) {
    const x = N - Math.floor((y - top + 1) / 3);
    const floor = y >= FLOOR_Y;
    body.push([x, y, "W"], [x + 1, y, floor ? "W" : "l"]);
  }
  // 접힌 발: 오른쪽 줄만 한 줄 더 내려와 둥글게 닫힌다(H3 오른쪽 끝과 같은 처리). 바닥이라 white.
  const fx = N - Math.floor((foot - top) / 3);
  body.push([fx + 1, foot, "W"]);
  return { tip, rest: [...head, ...neck, ...body] };
}

/** 검사용: 철사 심 점. tip = 갈고리 끝(고리 뒤로 지나는 줄), rest = 나머지. */
export const leanWire = () => wire();

// O1 열쇠(30×8)를 그려 놓고 칸을 대각선으로 뒤집어(x ↔ y) 세운다. 고리·몸·이는 열 13~29, 패는 열 0~8.
// 대각선 뒤집기는 왼쪽 위 빛(고리 white, 패 tan)을 그대로 왼쪽 위에 둔다(90° 돌리면 오른쪽 위로 간다).
function keyPieces() {
  const o = new Image(KEY_TAG.w, KEY_TAG.h);
  keyTag(o, 0, 0);
  const transpose = (x0, x1, y0, y1) => {
    const t = new Image(y1 - y0 + 1, x1 - x0 + 1);
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) t.set(y - y0, x - x0, o.get(x, y));
    return t;
  };
  return { key: transpose(13, 29, 0, 7), tag: transpose(1, 9, 2, 7) };
}
const PIECES = keyPieces();
// 끈: 고리 오른쪽 외곽선 옆에서 패 위 가운데 외곽선까지 4px. O1 끈(redD, Y69)은 plum(Y54) 앞에서 15 차라 안 보여서
//   한 단 밝은 red(Y104, 차 50)로 칠한다. 길바닥 O1은 lav 앞이라 redD 그대로다.
const STRING = [
  [LEAN_KEY.x + 8, LEAN_KEY.y + 4],
  [LEAN_KEY.x + 8, LEAN_KEY.y + 5],
  [LEAN_KEY.x + 9, LEAN_KEY.y + 6],
  [LEAN_KEY.x + 9, LEAN_KEY.y + 7],
];
export const LEAN_STRING = STRING;

/** 검사용: 세운 열쇠·패만(옷걸이 없이) (dx, dy)에 그린다. */
export function leanKeyOnly(img, dx = 0, dy = 0) {
  img.blit(PIECES.key, LEAN_KEY.x + dx, LEAN_KEY.y + dy);
  img.blit(PIECES.tag, LEAN_TAG.x + dx, LEAN_TAG.y + dy);
  for (const [x, y] of STRING) img.set(x + dx, y + dy, C.red);
}

/**
 * 벽에 기댄 납작 옷걸이 + 대롱 열쇠(1칸). (dx, dy) = 기댄 자리에서 통째로 옮김(챔질 포물선·튕김, 0칸).
 * 순서: 옷걸이(외곽선 포함) → 열쇠·끈·패(고리 앞테가 갈고리 끝을 덮음) → 구멍 안 철사 → 별.
 * @param {{ dx?: number, dy?: number, glint?: 'small'|'big'|null }} [opt]
 */
export function leanHanger(img, { dx = 0, dy = 0, glint = null } = {}) {
  const { tip, rest } = wire();
  const w = new Image(img.w, img.h);
  for (const [x, y, ch] of [...tip, ...rest]) w.set(x + dx, y + dy, WIRE[ch]);
  const t = new Image(img.w, img.h);
  t.blit(outlined(w), 0, 0);
  leanKeyOnly(t, dx, dy);
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 2; x++) {
      const px = LEAN_HOLE.x + x + dx,
        py = LEAN_HOLE.y + y + dy;
      const c = w.get(px, py);
      t.set(px, py, c !== EMPTY ? c : C.ink); // 구멍 윗줄 = 철사 white, 아랫줄 = 철사 아래 외곽선
    }
  if (glint) sparkStar(t, LEAN_STAR.x + dx, LEAN_STAR.y + dy, glint);
  img.blit(t, 0, 0);
}

/** 쓰러진 납작 옷걸이(H3 재사용, 0칸). `hanger_used` 멈춘 모습이자 `gap.lean_fall` 칸. */
export const leanFallen = (img) =>
  flatHangerFloor(img, LEAN_FALLEN.x, LEAN_FALLEN.y);

/**
 * 챔질 포물선 자리(기댄 자리 기준 옮김). 7-2 조건 1(Luna가 쭉이 시트에 대 보고 정함):
 *   p1 틈 앞: 고리가 G2 끌려옴 열쇠(89,248) 바로 위 오른쪽(x 104, y 225)으로 막 뜬 자리.
 *   p2 꼭대기: x 137에 선 쭉이(칸 48×64, 발 y 244~252 → 머리 위 끝 y 180~188) 머리 위를 지난다. 칸 아래 끝 y 178 < 180.
 *     이 80ms 한 자리만 열쇠가 벽 cotton(y < 172) 앞에 뜬다(금색과 명도 차 14). ink 외곽선이 가르고, 멈춘 자리는 전부 plum 앞이다.
 *   p3 = 기댄 자리(벽에 닿음) → 위로 1px 튕김 → 기댄 자리(hold로 붙듦).
 */
export const LEAN_FLIGHT = [
  { dx: -80, dy: 18 },
  { dx: -46, dy: -63 },
  { dx: 0, dy: 0 },
  { dx: 0, dy: -1 },
  { dx: 0, dy: 0 },
];

/**
 * 붙든 기댄 칸의 말풍선 keep 상자(형식 19-1절 개정 18, 결정 9d92b8b7). R4 「釣れた！」가 갈고리 끝을 2.4초 덮었다(묶음 7-1 Luna 대조, #1243).
 *   갈고리 머리 외곽선(목 열 N, 윗줄 T − 1) ~ 열쇠 고리·몸 아래(LEAN_KEY 밑에서 한 줄 위) = x 182~191 · y 205~222(10×18).
 *   "갈고리 끝이 고리 구멍에 꿰였다"(R4 원인 낱말)가 이 상자 안에 다 있다. 옷걸이 몸·패는 넣지 않는다(상자가 커지면 비율이 묻힌다, 19절).
 */
export const LEAN_KEEP = [LEAN.N, LEAN.T - 1, LEAN_KEY.x + LEAN_KEY.w - LEAN.N, LEAN_KEY.y + LEAN_KEY.h - 1 - (LEAN.T - 1)];

/**
 * `hanger_used` anim 세 줄(키·hold는 결정 82501dad, 최종 ms는 v3 JSON replay에서 Theo).
 *   lean: 챔질 80 × 3 + 튕김 50 + 내려앉음 40 = 330ms(7-2 "합 약 330ms"). hold.
 *   lean_glint: 기댄 칸 + 작은 별 100, + 큰 별 200, 별 없음 16(1틱) = 316ms(19틱). hold.
 *   lean_fall: 쓰러진 납작 칸 16ms(1틱). R4_keep은 이 뒤에 열쇠 자기 떨어짐 anim이 오니, 길면 그동안 열쇠가 어디에도 안 보인다.
 *     끝나면 멈춘 모습(같은 쓰러진 칸)으로 넘어가니 1틱이어도 끊김이 없다.
 */
export const LEAN_ANIM = {
  lean: {
    ms: [80, 80, 80, 50, 40],
    frames: LEAN_FLIGHT.map((o) => (img) => leanHanger(img, o)),
    hold: true,
    keep: [LEAN_KEEP],
  },
  lean_glint: {
    ms: [100, 200, 16],
    frames: [
      (img) => leanHanger(img, { glint: "small" }),
      (img) => leanHanger(img, { glint: "big" }),
      (img) => leanHanger(img),
    ],
    hold: true,
  },
  lean_fall: { ms: [16], frames: [leanFallen] },
};

/** 검사용: 열쇠·패 조각(세운 것). */
export const LEAN_PIECES = PIECES;
