// 빨래방 v3 「カササギとハンガー」 철사 옷걸이 4칸 (#1181, docs/design/screens/laundromat-v3-story.md 2-1절 R3·R4, 7-1절).
// 이번 조각(이야기가 바뀌어도 안 바뀌는 고리): H1 세모 옷걸이 바닥 40×26, H2 세모 장대 끝 carry 20×18,
//   H3 납작 옷걸이 바닥 40×6, H4 납작 장대 끝 carry 20×7(배지 = carry 그대로). 15칸 중 4칸.
// 덕트에 걸려 대롱(2칸)·자는 까치가 문 옷걸이(합성 1칸)는 둥지 자리가 설계 문서에 들어간 뒤 따로 그린다.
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

const WIRE = { W: C.white, l: C.lint, v: C.lav };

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
const TRI_FLOOR_ROWS = triangleCore(38, 24, TRI_FLOOR_HOOK, 19);

/** H1 세모 옷걸이(바닥). (x, y) = 그림 상자(외곽선 포함 40×26) 왼쪽 위. 밑변 외곽선이 y + 25다. */
export function triHangerFloor(img, x, y) {
  const t = new Image(img.w, img.h);
  stamp(t, x + 1, y + 1, TRI_FLOOR_ROWS, WIRE);
  img.blit(outlined(t), 0, 0);
}

// ═════════════ H2 세모 옷걸이(장대 끝 carry) ═════════════
// 심 18×16 + 외곽선 = 20×18(`CARRY_MAX` 20 안). 틈 14px보다 4px 높다(T4). 바닥 칸을 줄인 같은 모양: 갈고리가 위에 서 있다.
// 배지: #1181 (가) 위 10줄(갈고리 + 꼭짓점) 잘라 쓰기를 그려 봤더니 4배에서 "갈고리 + 발톱"으로 읽혀서(세모 변이 잘려 다리처럼 남음),
// 그림 쪽 추천은 (라) 이 칸 통째(배지 자리 26×24, Theo 0칸 대안)다. `triHangerBadge`는 미리보기 비교용으로만 남긴다.
export const TRI_CARRY = { w: 20, h: 18 };
export const TRI_BADGE_ROWS = 10;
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

/** H2 배지: 장대 끝 칸의 위 10줄(외곽선 포함). (x, y) = 배지 칸 왼쪽 위. */
export function triHangerBadge(img, x, y) {
  const full = new Image(TRI_CARRY.w, TRI_CARRY.h);
  triHangerCarry(full, 0, 0);
  for (let j = 0; j < TRI_BADGE_ROWS; j++)
    for (let i = 0; i < TRI_CARRY.w; i++) {
      const c = full.get(i, j);
      if (c >= 0) img.set(x + i, y + j, c);
    }
}

// ═════════════ H3 납작 옷걸이(바닥) ═════════════
// 심 38×4 + 외곽선 = 40×6. ズッシー가 밟아 세모가 두 겹 긴 철사로 눌렸다: 윗줄 white(빛), 아랫줄 lint.
// 왼쪽 끝 갈고리도 밟혀 옆으로 누운 작은 고리(구멍 1px)가 됐다. 밑변이 접힌 오른쪽 끝은 둥글게 1px 처진다.
// 위 4줄이 세모 배지와 다르다(세모는 갈고리가 서 있고, 이건 누워 있다. #1181 그림 조건).
export const FLAT_FLOOR = { w: 40, h: 6 };
const FLAT_FLOOR_ROWS = [
  '.WWl..................................',
  'l..vWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.',
  'l..vllllllllllllllllllllllllllllllllll',
  '.ll...................................',
];

/** H3 납작 옷걸이(바닥). (x, y) = 그림 상자(외곽선 포함 40×6) 왼쪽 위. R4 뒤 쓰러진 옷걸이도 이 칸이다(7-1). */
export function flatHangerFloor(img, x, y) {
  const t = new Image(img.w, img.h);
  stamp(t, x + 1, y + 1, FLAT_FLOOR_ROWS, WIRE);
  img.blit(outlined(t), 0, 0);
}

// ═════════════ H4 납작 옷걸이(장대 끝 carry) ═════════════
// 심 18×5 + 외곽선 = 20×7. 두 겹 철사 몸(왼쪽 = 장대 쪽) 끝에서 철사가 올라갔다가 오른쪽으로 말려 아래로 내려온 갈고리(J).
// 열린 곳은 아래 왼쪽을 본다(틈 밑으로 밀어 넣으면 열쇠 고리에 걸리는 방향). 높이 7 < 틈 14라 "이건 들어간다"가 칸 크기로 보인다.
// 갈고리 끝은 몸 쪽으로 다 말지 않고 한 칸에서 멈춘다(끝까지 말면 1배에서 닫힌 고리 = 바늘귀로 읽힌다, 첫 시안).
// 배지 칸은 이 칸 그대로(`badge` 키 없음 → `carry ?? frame`). 20×7 ≤ 22×10.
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
