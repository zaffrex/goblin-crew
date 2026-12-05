// 빨래방 v3 「カササギとハンガー」 철사 옷걸이 4칸 (#1181, docs/design/screens/laundromat-v3-story.md 2-1절 R3·R4, 7-1절).
// 이번 조각(이야기가 바뀌어도 안 바뀌는 고리): H1 세모 옷걸이 바닥 40×26, H2 세모 장대 끝 carry 20×18,
//   H3 납작 옷걸이 바닥 40×6, H4 납작 장대 끝 carry 20×7(배지 = carry 그대로). 15칸 중 4칸.
// 다음 조각(PR #1181 덕트 대롱): H5 덕트에 걸린 세모 똑바름 + H6 기움(반대 기움은 뒤집기 0칸). 15칸 중 6칸.
// 자는 까치가 문 옷걸이(합성 1칸)는 이 H5를 12px 위로 옮겨 찍고 부리 끝을 갈고리 목(x 229)에 맞춘다(laundromat.magpie-doze-hanger.mjs).
// 아직 빌드(art/build.mjs)에 연결하지 않았다. v3 화면 JSON이 `hanger` 핫스팟을 만들면 물건 시트에 붙인다
// (시트가 있는 화면은 핫스팟을 전부 그려야 해서, 핫스팟보다 먼저 시트에 넣으면 순서가 꼬인다. 결정 90a1246f).
//
// 쭉이가 집는 물건이라 바깥 1px ink 외곽선(ADR-0007 결정 3-1). 철사는 심 1px + 양옆 ink = 획 3px(설계 2-1절).
// 심 색은 빛 방향(왼쪽 위)으로 나눈다:
//   W white(Y249): 위를 보는 가로 철사(세모 밑변·납작 몸 윗줄)와 갈고리 꼭대기. 바닥 woodL(Y149)과 100 떨어진다.
//   l lint(Y178): 비스듬한 철사·갈고리 옆. 벽 cotton(Y222)과 44, 아래 벽 띠 plum(Y54)과 124.
//   v lav(Y131): 목 꼬임 그늘 1px씩(꼬인 철사로 읽히게).
// lint는 바닥 woodL과 29라 30에 1 모자라서, 바닥에 닿는 가로 철사는 전부 white로 둔다(결정 fac85337 띠 규칙. 미리보기가 놓인 자리 뒤 픽셀로 잰다).
// 세모 안은 비워 뒤가 비친다(G2 "속이 빈 세모"). 세모 높이는 T4 "틈 14px보다 높다"가 그림에서 참이 되게 바닥 칸 20, 장대 끝 칸 18이다.
// 미리보기·검사: node docs/design/screens/laundromat-v3-hanger-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { stamp, outlined } from '../lib/texture.mjs';
import { HEAD_FEATHER_ROWS, HEAD_FEATHER_LEGEND } from './laundromat.objects.mjs';

const WIRE = { W: C.white, l: C.lint, v: C.lav };

// ═════════════ 옷걸이에 걸린 까치 깃털 (K7·K8, 설계 laundromat-v3.md 13-2·13-3, #1310 Luna 리뷰) ═════════════
// R1 ギャッ에 놀란 까치 깃털 한 장이 옷걸이 목 꼬임에 걸려 R1 뒤 정지 화면에 "까치가 물던 옷걸이 · 놀랐다"를 남기고,
//   R2에 옷걸이와 같이 바닥으로 떨어져 "덕트의 그 옷걸이"를 잇는다. 장식 물건이 아니라 옷걸이 칸에 합성한다(새 칸 0, 엔진 0):
//   따로 물건이면 다른 물건 anim이 차례로만 돌아 옷걸이와 같이 못 떨어지고, 까딱 반복에서 목과 어긋나 떠 보인다.
// 그림은 O8 꽂힌 깃털(5×10, 깃 끝 tealD = 까치 꼬리 색)을 위아래로 뒤집어 깃대를 위로 걸고 깃을 세모 안쪽으로 늘어뜨린다.
//   깃털 심을 철사 심과 같은 판에 찍고 한 번에 외곽선을 둘러, 깃대와 목 사이에 ink 줄이 안 생긴다(걸려 있다로 읽힘).
// 자리: 깃대 끝 = 목 꼬임 첫 줄 오른쪽 옆. 덕트에 걸렸을 때와 바닥 세모에서 "옷걸이에 대한 자리"가 같다(사진 두 장이 같은 물건으로 겹침).
// 납작(R3)은 깃털도 같이 밟혀 눕는다(대각선 뒤집기, 손그림 0). 장대 끝·배지 칸과 R4 뒤 칸(기댐·끌어오기)에는 안 그린다.
// 자는 까치가 문 옷걸이(R1 전)에도 안 그린다. 기본값이 `feather: false`라 그 그림은 바뀌지 않는다.
// 깃대를 1줄 늘려(3 → 4) 깃이 세모 꼭짓점 밑 빈 곳에 떨어져 걸리게 한다. 꼭짓점에 붙이면 1배에서 "철사 매듭 혹"으로 읽혔다(첫 시안).
const FEATHER_HANG = ['...m.', ...[...HEAD_FEATHER_ROWS].reverse()];
/** 깃대 열(뒤집어도 같은 열) */
const FEATHER_QUILL_COL = 3;
/** 거꾸로 매단 깃털 심을 찍는다. (qx, qy) = 깃대 맨 윗점 */
function featherHang(t, qx, qy) {
  stamp(t, qx - FEATHER_QUILL_COL, qy, FEATHER_HANG, HEAD_FEATHER_LEGEND);
}
// 밟혀 누운 깃털: 꽂힌 깃털을 대각선으로 뒤집고(x↔y) 좌우를 뒤집어 깃대가 왼쪽(갈고리 쪽)을 본다. 10×5.
const FEATHER_LIE = Array.from({ length: HEAD_FEATHER_ROWS[0].length }, (_, i) =>
  HEAD_FEATHER_ROWS.map((row) => row[i]).reverse().join(''));
/** 누운 깃털 심. (x, y) = 몸 왼쪽 위(깃대 끝이 왼쪽) */
function featherLie(t, x, y) {
  stamp(t, x, y, FEATHER_LIE, HEAD_FEATHER_LEGEND);
}
/** 검사용: 깃털 심 줄 */
export const FEATHER_ROWS = { hang: FEATHER_HANG, lie: FEATHER_LIE };

// ═════════════ H1 세모 옷걸이(바닥) ═════════════
// 심 38×24 + 외곽선 = 40×26. 갈고리는 위 가운데, 끝이 오른쪽으로 말려 아래를 본다(열린 곳 3px).
// 목은 lav·lint가 번갈아 꼬임. 세모 꼭짓점(19,7)에서 두 변이 내려와 밑변 y 23에서 만난다. 변 기울기 16/19.
export const TRI_FLOOR = { w: 40, h: 26 };
function triangleCore(w, h, hookRows, neck) {
  const rows = Array.from({ length: h }, () => Array(w).fill('.'));
  hookRows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') rows[j][i] = ch; }));
  const apexY = hookRows.length;
  const last = h - 1;
  // 왼쪽 변(밝은 쪽 바깥은 lint, 빛이 안 닿는 오른쪽 변도 lint). 가로 밑변은 white.
  for (let y = apexY; y < last; y++) {
    const t = (y - apexY) / (last - apexY);
    const xl = Math.round(neck - t * neck);
    const xr = Math.round(neck + 1 + t * (w - 2 - neck));
    rows[y][xl] = 'l';
    rows[y][xr] = 'l';
    // 기울기가 1보다 완만해서 생기는 계단 틈을 메운다(획이 끊겨 점선으로 안 보이게)
    if (y > apexY) {
      const pl = Math.round(neck - ((y - 1 - apexY) / (last - apexY)) * neck);
      for (let x = xl + 1; x < pl; x++) rows[y][x] = 'l';
      const pr = Math.round(neck + 1 + ((y - 1 - apexY) / (last - apexY)) * (w - 2 - neck));
      for (let x = pr + 1; x < xr; x++) rows[y][x] = 'l';
    }
  }
  for (let x = 0; x < w; x++) rows[last][x] = 'W';
  return rows.map((r) => r.join(''));
}

const TRI_FLOOR_HOOK = [
  '....................WWll..............',
  '...................W....l.............',
  '...................l....l.............',
  '...................l....l.............',
  '...................v..................',
  '...................l..................',
  '...................v..................',
];
const TRI_FLOOR_NECK = 19;
const TRI_FLOOR_ROWS = triangleCore(38, 24, TRI_FLOOR_HOOK, TRI_FLOOR_NECK);

/** H1 세모 옷걸이(바닥). (x, y) = 그림 상자(외곽선 포함 40×26) 왼쪽 위. 밑변 외곽선이 y + 25다. */
export function triHangerFloor(img, x, y, { feather = false } = {}) {
  const t = new Image(img.w, img.h);
  stamp(t, x + 1, y + 1, TRI_FLOOR_ROWS, WIRE);
  if (feather) featherHang(t, x + 1 + TRI_FLOOR_NECK, y + 1 + TRI_FLOOR_HOOK.length + 1);
  img.blit(outlined(t), 0, 0);
}

// ═════════════ H2 세모 옷걸이(장대 끝 carry) ═════════════
// 심 18×16 + 외곽선 = 20×18(`CARRY_MAX` 20 안). 틈 14px보다 4px 높다(T4). 바닥 칸을 줄인 같은 모양: 갈고리가 위에 서 있다.
// 배지 칸은 이 칸 통째다(`badge` 키 없음 → `carry ?? frame`). 배지 상자 (274,7) 24×22, 자리 26×24 안(#1181 (라), PR #1213).
// 위 10줄만 잘라 쓰는 (가)는 4배에서 "갈고리 + 발톱"으로 읽혀서(세모 변이 잘려 다리처럼 남음) 버렸다(PR #1212).
export const TRI_CARRY = { w: 20, h: 18 };
const TRI_CARRY_HOOK = [
  '.........WWll.....',
  '........W....l....',
  '........l....l....',
  '........v.........',
  '........l.........',
];
const TRI_CARRY_ROWS = triangleCore(18, 16, TRI_CARRY_HOOK, 8);

/** H2 세모 옷걸이(장대 끝). (x, y) = 그림 상자(외곽선 포함 20×18) 왼쪽 위. 밑변 가운데 아래가 쭉이 `carry` 점(갈고리 위)에 온다. */
export function triHangerCarry(img, x, y) {
  const t = new Image(img.w, img.h);
  stamp(t, x + 1, y + 1, TRI_CARRY_ROWS, WIRE);
  img.blit(outlined(t), 0, 0);
}

// ═════════════ H3 납작 옷걸이(바닥) ═════════════
// 심 38×4 + 외곽선 = 40×6. ズッシー가 밟아 세모가 두 겹 긴 철사로 눌렸다: 윗줄 white(빛), 아랫줄 lint.
// 왼쪽 끝 갈고리도 밟혀 옆으로 누운 작은 고리(구멍 1px)가 됐다. 밑변이 접힌 오른쪽 끝은 둥글게 1px 처진다.
// 위 4줄이 세모 장대 끝 칸(= 세모 배지)과 다르다(세모는 갈고리가 서 있고, 이건 누워 있다. #1181 그림 조건).
export const FLAT_FLOOR = { w: 40, h: 6 };
/** 누운 깃털 자리(심 기준): 누운 갈고리 바로 오른쪽, 철사 윗줄 위에 얹힘(깃 아래 끝 줄이 철사 윗줄에 닿음) */
const FLAT_FEATHER = { dx: 4, dy: -4 };
const FLAT_FLOOR_ROWS = [
  '.WWl..................................',
  'l..vWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.',
  'l..vllllllllllllllllllllllllllllllllll',
  '.ll...................................',
];

/** H3 납작 옷걸이(바닥). (x, y) = 그림 상자(외곽선 포함 40×6) 왼쪽 위. R4 뒤 쓰러진 옷걸이도 이 칸이다(7-1). */
export function flatHangerFloor(img, x, y, { feather = false } = {}) {
  const t = new Image(img.w, img.h);
  if (feather) featherLie(t, x + 1 + FLAT_FEATHER.dx, y + 1 + FLAT_FEATHER.dy);
  stamp(t, x + 1, y + 1, FLAT_FLOOR_ROWS, WIRE);
  img.blit(outlined(t), 0, 0);
}

// ═════════════ H4 납작 옷걸이(장대 끝 carry) ═════════════
// 심 18×5 + 외곽선 = 20×7. 두 겹 철사 몸(왼쪽 = 장대 쪽) 끝에서 철사가 올라갔다가 오른쪽으로 말려 아래로 내려온 갈고리(J).
// 열린 곳은 아래 왼쪽을 본다(틈 밑으로 밀어 넣으면 열쇠 고리에 걸리는 방향). 높이 7 < 틈 14라 "이건 들어간다"가 칸 크기로 보인다.
// 갈고리 끝은 몸 쪽으로 다 말지 않고 한 칸에서 멈춘다(끝까지 말면 1배에서 닫힌 고리 = 바늘귀로 읽힌다, 첫 시안).
// 배지 칸은 이 칸 그대로(`badge` 키 없음 → `carry ?? frame`). 배지 상자 (274,13) 24×11.
export const FLAT_CARRY = { w: 20, h: 7 };
const FLAT_CARRY_ROWS = [
  '.............WWl..',
  '............W...l.',
  'WWWWWWWWWWWWl....l',
  'llllllllllll.....l',
  '................l.',
];

/** H4 납작 옷걸이(장대 끝). (x, y) = 그림 상자(외곽선 포함 20×8) 왼쪽 위. */
export function flatHangerCarry(img, x, y) {
  const t = new Image(img.w, img.h);
  stamp(t, x + 1, y + 1, FLAT_CARRY_ROWS, WIRE);
  img.blit(outlined(t), 0, 0);
}

/** 검사용: 심 줄(외곽선 빼고). */
export const HANGER_ROWS = { triFloor: TRI_FLOOR_ROWS, triCarry: TRI_CARRY_ROWS, flatFloor: FLAT_FLOOR_ROWS, flatCarry: FLAT_CARRY_ROWS };

// ═════════════ H5·H6 덕트에 걸린 세모 옷걸이(대롱, 똑바른 칸 + 기운 칸) ═════════════
// R1에서 까치 부리에서 떨어진 세모 옷걸이가 덕트 가로 구간(y 52~63, laundromat.room.mjs DUCT)에 갈고리로 걸린 모습.
// R2 `rattle`이 덕트를 흔들면 바닥(H1)으로 떨어진다. 멈춘 모습은 흔들림 반복(똑바름 → 기움 → 똑바름 → 반대로 기움).
//
// 갈고리: 덕트 윗면 위로 말린 머리(H1 갈고리와 같은 모양, 열린 곳 3px)가 보이고, 끝은 덕트 윗면(y 51)에 닿아 멈춘다.
//   첫 시안은 옆에서 본 갈고리(덕트 위로 2px 솟은 막대)였는데 4배에서 "덕트를 뚫은 핀"으로 읽혀 버렸다.
// 몸: 목 철사가 덕트 앞을 세로로 지나 덕트 아래에서 꼬인 목(lav·lint) → 세모. 세모는 바닥 칸(H1)과 같은 높이(꼭짓점 → 밑변 16줄)이고
//   매달린 물건은 무게중심이 걸린 점 바로 밑에 오니 목을 가운데로 둔 좌우 대칭이다(폭 39, H1은 38).
// 심 색은 뒤 띠로 고른다(결정 fac85337): 덕트 앞(lint Y178)은 white(71 차), 벽 cotton(Y222) 앞은 lint(44 차).
//   갈고리 꼭대기만 H1처럼 white(빛, cotton과 27이라 ink 획이 가른다).
// 기운 칸은 몸만 목 맨 윗점(갈고리와 이음)을 축으로 `HOOK_TILT_DEG`만큼 돌려 코드로 그린다(손그림 1칸 = 각도 1개). 갈고리 머리는 세 칸 다 그대로다.
// 반대로 기운 칸은 기운 칸의 몸을 목 세로줄로 좌우 뒤집고 갈고리는 안 뒤집는다(0칸). 빌드에 물건 칸 뒤집기가 없어 여기서 한다.

/** 목 맨 윗점(갈고리와 몸이 만나는 점, 돌림 축)의 화면 자리.
 *  둥지 계획(x 196~224) 오른쪽, 덕트 걸이 줄(x 236) 왼쪽에 갈고리(외곽선 포함 x 228~234)가 들어가는 자리. */
export const HOOK_PIVOT = { x: 229, y: 49 };
export const HOOK_TILT_DEG = 9;
// 갈고리 머리 심(목 x 기준 0~4열, y 48~51). 목 철사 0열은 몸이 그린다. 끝(4열)은 덕트 윗면에 닿는다.
const HOOK_HEAD = [
  '.WWl.',
  '....l',
  '....l',
  '....l',
];
// 축 기준 몸 뼈대(아래가 +y): 목 철사 0~14줄(y 49~63, 덕트 앞은 52~63) → 꼬인 목 15~17줄 → 꼭짓점 18 → 밑변 34.
const HOOK_BONES = { neckEnd: 17, apex: 18, base: 34, half: 19 };
/** 상자: 축을 dx 25에 두고 기운 칸(좌우 25, 아래 끝 y 87)까지 들어가게 51×41. (x, y) = 왼쪽 위. */
export const HOOKED = { w: 51, h: 41, pivot: { dx: 25, dy: 2 } };
export const HOOKED_AT = { x: HOOK_PIVOT.x - HOOKED.pivot.dx, y: HOOK_PIVOT.y - HOOKED.pivot.dy };
/** 흔들림 반복 제안(ms): 똑바름 → 기움 → 똑바름 → 반대로 기움. 화면 JSON에서 Theo가 replay로 정한다.
 *  대부분 멈춤(1400) + 짧게 까딱: 평소 흔들림이 R2 쿵 `rattle`과 달라 보여야 한다(설계 문서 7-2).
 *  진자처럼 끝(기움)에 오래, 가운데는 빨리 지난다. 기움 칸은 아래 끝이 5~6px 옮겨 가서 120ms면 튐으로 보여 200ms로 둔다. */
export const HOOKED_LOOP_MS = [1400, 200, 120, 200];

// 4연결 선: 대각으로 한 칸 갈 때 가로 칸을 하나 더 찍어 획이 끊긴 점선으로 안 보이게 한다(triangleCore 계단 메움과 같은 뜻).
function line4(set, x0, y0, x1, y1) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  set(x, y);
  while (x !== x1 || y !== y1) {
    const e2 = 2 * err;
    const stepX = e2 >= dy, stepY = e2 <= dx;
    if (stepX) { err += dy; x += sx; }
    if (stepX && stepY) set(x, y); // 가로 먼저 한 칸
    if (stepY) { err += dx; y += sy; }
    set(x, y);
  }
}

function line8(set, x0, y0, x1, y1) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  set(x, y);
  while (x !== x1 || y !== y1) {
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
    set(x, y);
  }
}

// 축 기준 (bx, by)를 deg만큼 돌린 칸. deg > 0이면 아래쪽이 오른쪽으로 간다.
const turn = (bx, by, deg) => {
  const r = (deg * Math.PI) / 180;
  return [Math.round(bx * Math.cos(r) + by * Math.sin(r)), Math.round(-bx * Math.sin(r) + by * Math.cos(r))];
};

// 몸 심을 그린다(축 = (px, py)). 색은 칸의 화면 y로 정한다.
function hookedBody(t, px, py, deg) {
  const { neckEnd, apex, base, half } = HOOK_BONES;
  const duct = (y) => y >= 52 && y <= 63; // DUCT.runY ~ runY + runH − 1
  const seg = (a, b, color, draw = line4) => {
    const [x0, y0] = turn(a[0], a[1], deg), [x1, y1] = turn(b[0], b[1], deg);
    draw((x, y) => t.set(px + x, py + y, color(py + y)), x0, y0, x1, y1);
  };
  seg([0, 0], [0, neckEnd - 3], (y) => (duct(y) ? C.white : C.lint));
  for (let i = 0; i < 3; i++) { // 꼬인 목 lav · lint · lav (H1 목과 같은 약속)
    const [x, y] = turn(0, neckEnd - 2 + i, deg);
    t.set(px + x, py + y, i === 1 ? C.lint : C.lav);
  }
  const L = [-half, base], R = [half, base], A = [0, apex];
  // 변도 덕트 앞이면 white. 걸린 칸(H5·H6)은 꼭짓점이 y 67이라 해당 없고, 새 R1 돌린 칸(`turnedHanger` 문·빠짐·옆)이 덕트 앞을 지난다
  seg(A, L, (y) => (duct(y) ? C.white : C.lint));
  seg(A, R, (y) => (duct(y) ? C.white : C.lint));
  // 밑변은 거의 가로라 8연결(계단 한 칸씩). 4연결로 메우면 기운 칸에서 계단마다 2px 덩어리가 져 두 줄로 보였다(첫 시안).
  seg(L, R, () => C.lint, line8);
}

/**
 * H5·H6 덕트에 걸린 세모 옷걸이. (x, y) = 상자(HOOKED 51×41) 왼쪽 위, 화면에서는 HOOKED_AT.
 * tilt: 0 똑바름(H5), 1 아래가 오른쪽으로 기움(H6), -1 반대로 기움(H6 몸 뒤집기, 0칸).
 * feather: R1 뒤 목 꼬임에 걸린 까치 깃털(K7). 자는 까치가 문 칸은 안 켠다.
 */
export function hookedHanger(img, x, y, tilt = 0, { feather = false } = {}) {
  const px = x + HOOKED.pivot.dx, py = y + HOOKED.pivot.dy;
  const body = new Image(img.w, img.h);
  const deg = tilt === 0 ? 0 : HOOK_TILT_DEG;
  hookedBody(body, px, py, deg);
  if (feather) { // 깃대 끝 = 꼭짓점 바로 밑. 자리만 몸과 같이 돌리고 깃털은 안 돌린다(반대 기움은 몸째 뒤집힘)
    const [fx, fy] = turn(0, HOOK_BONES.apex + 1, deg);
    featherHang(body, px + fx, py + fy);
  }
  const t = new Image(img.w, img.h);
  t.blit(body, 0, 0, tilt === -1 ? { flipAx: px + 0.5 } : {}); // 2·px − x
  stamp(t, px, py - 1, HOOK_HEAD, WIRE);
  img.blit(outlined(t), 0, 0);
}

/** 새 R1(설계 laundromat-v3.md 14절, 결정 ab81d66f)에서 몸째 돌리는 각도: 거꾸로 문 칸·빠진 칸 180°, 옆으로 누운 칸 90°. */
export const HELD_TURN_DEG = 180;
export const SIDE_TURN_DEG = 90;

/**
 * 몸과 갈고리 머리를 같이 돌린 세모 옷걸이(새 R1 문 칸 ①·빠진 칸 ②·옆으로 누운 칸 ③). (px, py) = 목 맨 윗점(축)의 화면 자리.
 * `hookedHanger`의 기운 칸(9°)은 몸만 돌리고 머리는 덕트에 걸린 채 두지만, 여기서는 아무 데도 안 걸려 있어 머리도 `turn()`으로 같이 돌린다.
 * 180°·90°는 딱 떨어지는 각도라 계단이 안 생긴다(손그림 0칸). 색은 칸의 화면 y로 고르니 덕트 앞 심만 white가 된다.
 * 깃털은 자리만 몸과 같이 돌리고 늘 아래로 처진다(결정 3ffe0448). 문 칸 ①은 아직 깃털이 없다.
 */
export function turnedHanger(img, px, py, deg, { feather = false } = {}) {
  const t = new Image(img.w, img.h);
  hookedBody(t, px, py, deg);
  if (feather) {
    const [fx, fy] = turn(0, HOOK_BONES.apex + 1, deg);
    featherHang(t, px + fx, py + fy);
  }
  HOOK_HEAD.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === '.') return;
    const [x, y] = turn(c, r - 1, deg);
    t.set(px + x, py + y, WIRE[ch]);
  }));
  img.blit(outlined(t), 0, 0);
}
