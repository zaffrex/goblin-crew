// 빨래방 v3 「カササギとハンガー」 R4 틈 밑 갈고리 → 열쇠 끌려옴 2칸 (#1181, docs/design/screens/laundromat-v3-story.md 2-1절 R4, 7-1·7-2절).
// 15칸 중 12·13칸째. R4 `gap_hook`·`gap_hook_keep` show의 첫 박자 "`gap` 끌어오기"(뒤에 `gap.lean`이 같은 열쇠를 벽으로 챔질한다).
//
// G1 걸림: 납작 옷걸이가 가게 쪽(화면 아래 = 보는 사람 쪽)에서 셔터 아래 끝 밑으로 들어가, 외줄 갈고리 끝이 길바닥 열쇠(O1, 90,236)의
//   **고리 구멍**(106,239 2×2)에 꽂힌다. 원인 낱말 "갈고리 · 열쇠 고리"가 이 한 칸에 같이 있다(R4 정답지).
// G2 끌려옴: 쭉이가 당겨서 열쇠가 셔터 밑을 지나 가게 바닥(y ≥ 244)으로 들어온다. 갈고리는 그대로 고리에 꽂혀 있고,
//   옷걸이는 당겨 올려지는 중이라 G1보다 짧고 더 기운다(앞으로 들려 줄어 보임). 마지막 박자에 고리 위 작은 별(열쇠 약속, 0칸).
//
// 옷걸이를 가로로 눕히지 않은 까닭: 쭉이는 `gap` 왼쪽(발 x 63) 또는 오른쪽(발 x 137)에 서고(scene.ts 바닥 대상), 고정 좌표 anim은
//   어느 쪽인지 모른다. 가로 40px 몸은 어느 쪽이든 한쪽 쭉이 몸(±15)에 덮인다. 그래서 몸을 보는 사람 쪽(아래)으로 뻗고 x 103~118 안에 둔다
//   (v2 N9 열쇠 x 88~117 규칙과 같은 이유). 바닥 대상이라 장대는 위로 서 있고 이어지지 않는다(7-2 "R4 대롱 자리", v2 수건과 같음).
// 철사 색은 H3·H4와 같다(laundromat.hanger.mjs): 외줄 갈고리와 몸 왼쪽 줄은 white(길바닥 lav와 118, 바닥 woodL과 100),
//   몸 오른쪽 줄은 lint, 꼬인 목 lav 1px. 바깥 1px ink 외곽선(쭉이가 집던 물건, ADR-0007 결정 3-1).
// 셔터 판 뒤(gapVisible 거짓) 픽셀은 외곽선까지 잘라 그린다(N8·N9와 같음).
// 아직 빌드(art/build.mjs)에 연결하지 않았다. v3 화면 JSON이 `gap` 규칙을 만들면 물건 시트 `gap` anim으로 붙인다(결정 90a1246f).
// 미리보기·검사: node docs/design/screens/laundromat-v3-hook-drag-preview.mjs

import { C, Image, EMPTY } from '../lib/pixel.mjs';
import { outlined } from '../lib/texture.mjs';
import { keyTag, sparkStar, KEY_ON_STREET, KEY_RING_HOLE } from './laundromat.objects.mjs';
import { gapVisible } from './laundromat.gap-towel.mjs';

const WIRE = { W: C.white, l: C.lint, v: C.lav };

/**
 * 갈고리 + 납작 몸 철사 심(외곽선 빼고)을 화면 좌표 점 목록으로 만든다.
 * @param {{ x: number, top: number, shank: number, body: number, every: number }} s
 *   x = 외줄 갈고리 열(고리 구멍 오른쪽 열), top = 갈고리 끝 y(구멍 윗줄), shank = 외줄 길이(끝 포함),
 *   body = 두 겹 몸 줄 수, every = 몸이 오른쪽으로 1px 기우는 줄 간격(작을수록 많이 기움 = 들려서 짧아 보임).
 */
function wire({ x, top, shank, body, every }) {
  // 갈고리 머리: 외줄이 구멍을 지나 고리 윗테 위로 올라와(top − 3) 왼쪽으로 말리고, 끝이 고리 왼쪽 윗테로 내려와 문다("?" 모양).
  //   첫 시안(곧은 외줄 끝을 구멍에 꽂기)은 4배에서 "고리에 꽂힌 막대"로 읽혀 갈고리가 안 보였다.
  //   머리 폭 4px(입 2px)를 줄이지 않는다: 2px 좁히면 입이 0이라 다시 막대, 1px는 외곽선이 입을 메운다(묶음 6 고칠 안 ④ 안 함, #1243).
  const px = [[x, top - 3, 'W'], [x - 1, top - 3, 'W'], [x - 2, top - 3, 'W'], [x - 3, top - 2, 'l'], [x - 3, top - 1, 'l']];
  for (let i = -2; i < shank; i++) px.push([x, top + i, 'W']);
  const twist = top + shank; // 꼬인 목: 외줄이 두 겹 몸으로 갈라지는 줄
  px.push([x, twist, 'v'], [x + 1, twist, 'l']);
  for (let j = 0; j < body; j++) {
    const off = Math.floor(j / every);
    px.push([x + off, twist + 1 + j, 'W'], [x + 1 + off, twist + 1 + j, 'l']);
  }
  // 접힌 끝: 오른쪽(lint) 줄만 한 줄 더 내려와 둥글게 닫힌다(H3 오른쪽 끝과 같은 처리)
  const endOff = Math.floor(body / every);
  px.push([x + 1 + endOff, twist + 1 + body, 'l']);
  return px;
}

/**
 * 두 칸의 손그림 자리. key = 열쇠 왼쪽 위(O1 30×8), wire = 철사 심.
 * G1: 열쇠는 길바닥 자리 그대로. 갈고리 열 x 107(구멍 106~107 중 오른쪽, 틈 꼭짓점 쪽). 머리는 고리 윗테 위 y 236에서
 *     x 105까지 말려 끝이 x 104, y 237~238(고리 왼쪽 윗테)로 내려온다. 외줄은 237~246(구멍·고리 아랫테·셔터 아래 끝 줄을 지남)
 *     → 목 247 → 몸 18줄(3줄에 1px 기움) → 끝 266. 몸 x 107~114.
 * G2: 열쇠가 12px 끌려와 가게 바닥 89,248(금색 전부 y ≥ 248). 갈고리 열 x 106, 외줄 5줄 → 몸 8줄(2줄에 1px) → 끝 265. 몸 x 106~111.
 */
export const GAP_HOOK = {
  catch: { key: { ...KEY_ON_STREET }, wire: { x: KEY_ON_STREET.x + KEY_RING_HOLE.x + 1, top: KEY_ON_STREET.y + KEY_RING_HOLE.y, shank: 8, body: 18, every: 3 } },
  in: { key: { x: 89, y: 248 }, wire: { x: 89 + KEY_RING_HOLE.x + 1, top: 248 + KEY_RING_HOLE.y, shank: 5, body: 8, every: 2 } },
};

/** 검사용: 칸의 철사 심 점(화면 좌표, 문자 W/l/v). 앞 다섯 점이 갈고리 머리, 그다음이 구멍을 지나는 외줄이다. */
export const gapHookWire = (cell) => wire(GAP_HOOK[cell].wire);

/**
 * G1·G2를 그린다. 열쇠 → 옷걸이(외곽선 포함, 열쇠 위) 순서. 셔터 판 뒤 픽셀은 잘린다.
 * @param {'catch'|'in'} cell
 * @param {{ dy?: number, glint?: boolean }} [opt] dy = 칸 통째 아래로 옮김(당기기 시작 자리, 0칸), glint = 고리 위 작은 별(0칸)
 */
export function gapHook(img, cell, { dy = 0, glint = false } = {}) {
  const { key } = GAP_HOOK[cell];
  const t = new Image(img.w, img.h);
  keyTag(t, key.x, key.y + dy);
  const w = new Image(img.w, img.h);
  for (const [x, y, ch] of gapHookWire(cell)) w.set(x, y + dy, WIRE[ch]);
  t.blit(outlined(w), 0, 0);
  if (glint) sparkStar(t, key.x + 20, key.y + dy - 2, 'small'); // v2 N9 멈춤 별과 같은 자리(고리 오른쪽 위)
  for (let py = 0; py < img.h; py++) for (let px = 0; px < img.w; px++) {
    const c = t.get(px, py);
    if (c !== EMPTY && gapVisible(px, py)) img.set(px, py, c);
  }
}

/**
 * `gap` 끌어오기 anim 칸 순서(키 이름·hold는 v3 JSON PR에서 Theo. 제안: `gap.hook_drag`, `hold: true`).
 * 0 걸림(G1) → 1 첫 당김(G1 통째 3px 아래, 열쇠가 셔터 아래 끝 줄에 걸침) → 2 끌려옴(G2) → 3 끌려옴 + 작은 별.
 * ms는 v2 `gap.towel_drag`와 같은 900ms(쭉이 `pull_back` 900ms 동안 돈다). R4 show에 `pull_back`을 안 쓰면 Theo가 줄인다.
 */
export const GAP_HOOK_DRAG = {
  ms: [250, 150, 250, 250],
  frames: [
    (img) => gapHook(img, 'catch'),
    (img) => gapHook(img, 'catch', { dy: 3 }),
    (img) => gapHook(img, 'in'),
    (img) => gapHook(img, 'in', { glint: true }),
  ],
};
