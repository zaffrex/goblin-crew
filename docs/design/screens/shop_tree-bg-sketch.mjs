// 스테이지 5 `shop_tree`(가칭) 배경 **구도 시안** + 종이 시험 "1배 흑백 이름 맞히기" 사진 (#1585). 완성 그림이 아니다.
// 목적: 12/16 종이 시험(정답 모르는 사람에게 흑백 그림만 보여 주기, 이 판 읽는 사람 = Sam)과 화면 JSON 좌표 잡기에 쓸 배치 한 장.
//       설계 초안 3(`shop_tree.md`) 6-3절 배치 제안을 그린다: 왼쪽 우체통 — 가운데 돌아가는 받침대 위 트리 — 오른쪽 가게 차양(끝에 기운 물통).
// 실행: node docs/design/screens/shop_tree-bg-sketch.mjs
// 출력(같은 폴더):
//   shop_tree-bg-sketch-1x.png        시안 1배(480×270)
//   shop_tree-bg-sketch-2x.png        같은 그림 2배
//   shop_tree-bg-sketch-notes-2x.png  물건 글자(A~D) + 자리 표시(N4 사선 줄 · 물통 떨어지는 길 · 떨어진 물통 · 차양 위 양말 · 투입구 양말 · free 자리 · 점 둘)
//   shop_tree-bg-sketch-gray-2x.png   명도(흑백) 버전 (ADR-0007 3-6)
//   shop_tree-name-test-gray-1x.png   종이 시험 사진: 1배 흑백 + 번호 1~6(왼쪽 → 오른쪽). 이름은 안 넣는다
//   shop_tree-name-test-gray-2x.png   같은 픽셀 2배(nearest). 정보는 1배와 같음
// 정답 대조표(번호 → 부분 이름)는 이 파일 KEY에만 둔다. 읽는 사람에게는 name-test 사진 두 장만 준다.
//
// **줄이 트리에서 나가는 점(EXIT)은 줄기 밑동이 아니라 물통 높이다.** 밑동(y 약 200)에서 나가면 차양 위 물통이 떨어질 때
// 트리 ↔ 물통 거리가 줄어 줄이 느슨해진다(당김 0, "알고 나면 당연"이 거짓말). 나가는 점을 물통 손잡이 높이 근처(트리 축 위)에 두면
// 떨어질수록 거리가 늘어 줄이 감긴 쪽을 풀며 트리를 돌린다. 검사로 "늘어나는 길이 ≥ 30px"를 본다.
// 감긴 줄은 트리 아래 단부터 EXIT까지 나선으로 감기고, EXIT에서 풀린 끝이 트리 앞으로 늘어져 바닥 → 우체통 발치 → 투입구로 간다.
//
// 검사(어기면 종료 코드 1):
//   - 배경에 ink(0)·hint(31) 없음 (ADR-0007 3-1)
//   - 바닥 주색과 세 사람 주색 명도 차 ≥ 30 (3-4)
//   - 양말 pinkL vs 트리 초록 ≥ 30, 감긴 줄 vs 트리 ≥ 30, 바닥 줄 vs 바닥 ≥ 30, 우체통 vs 뒤 벽 ≥ 30, 물통 vs 뒤 벽 ≥ 30
//   - 분홍(pink·pinkL)은 양말에만 (B' 셋업 = 트리 위 분홍 두 점)
//   - 물통 떨어지면 줄 길이 +30px 이상 (위 설명)
//   - 차양 끝 x가 처음 물통 가운데와 떨어진 물통 가운데 사이 ±2(세로로 떨어짐), 떨어진 물통이 걷기 영역 안
//   - 차양 위 양말 왼쪽 끝이 차양 끝에서 8px 안(R5 미끄러져 바로 밑 물통으로)
//   - free 자리(우체통 ~ 트리 받침대 사이) 걷기 띠에 핫스팟 그림 없음, 폭 ≥ 32
//   - 떨어진 물통 상자와 시작 세 사람·트리 받침대가 안 겹침
//   - 토막 끝 점이 투입구 안
//   - 번호표가 물건·사람 그림을 덮는 픽셀 0
// 좌표는 아직 화면 JSON이 없어서 이 파일이 임시 원본이다. 화면 JSON PR이 이 숫자를 가져가면 그다음부터는 화면 JSON이 진실이다.
// 빌드에 들어가지 않는 설계 자료다.

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { hash, bay, fill, ellipse, line, stamp, outlined } from '../../../art/lib/texture.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
// 배경 미리보기(shop_tree-bg-preview.mjs)가 물건 층만 가져다 쓸 때는 검사 출력·파일 쓰기·종료를 안 한다.
const RUN_AS_SCRIPT = process.argv[1] === fileURLToPath(import.meta.url);
const ROOT = join(HERE, '../../..');
const W = 480, H = 270;
const FLOOR_TOP = 196; // 인도 시작(걷기 영역 위 끝 200보다 4px 위)
const WALK = { x0: 16, x1: 463, y0: 200, y1: 252 }; // 공통 걷기 영역(결정 5049a733)
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const R = (img, x, y, w, h, c) => img.rect(x, y, w, h, c);

// ───────────── 자리(화면 JSON이 가져갈 숫자) ─────────────
const TREE_X = 196; //                     트리 축 x
const TREE_TOP = 88; //                    꼭대기 y
const CONE_BOTTOM = 196; //                아래 단 끝
const POT = { y0: 202, y1: 216, w: 26 }; //  화분
const BASE = { y0: 216, y1: 225, w: 46 }; // 돌아가는 받침대(화살표 무늬)
const EXIT = [TREE_X, 132]; //             줄이 트리에서 나가는 점(N4·N5가 여기서 나간다)
const MB = { x0: 62, x1: 87, top: 148, foot: 228 }; // 우체통(둥근 지붕 빨강 기둥)
const SLOT = [68, 166, 14, 3]; //           투입구(앞면)
const STUB_END = [81, 167]; //             토막 끝 점 = 플러그 머리 자리(plug.pop 0번 칸 맞춤)
const STUB_X = 80; //                       토막 윗반 x(왼 yelL, 오른 yel). 앞면 오른쪽 그늘(redD x 85~)에서 3px 뗀다(12/15 Kai 리뷰 B)
const STUB_KINK = 198; //                   이 y부터 토막이 1px 왼쪽으로 꺾인다(늘어진 줄로 보이게, 안내판 바로 밑)
const AWN = { x0: 294, x1: 479, top: 138, bot: 158 }; // 차양(배경). x0 = 차양 끝
const ROD_OUT = 2; //                        차양 쇠봉이 천 끝보다 왼쪽으로 삐져나온 길이(끝 마개)
const BUCKET = { x0: 286, w: 16, h: 13 }; // 처음 물통(차양 끝에 반 걸쳐 왼쪽으로 기움). 밑면 = AWN.top
const BUCKET_LANDED = [286, 220, 16, 13]; // 떨어진 뒤(N6', 똑바로 섬). 밑 y 232
const SOCK_AWNING = [298, 131, 12, 7]; //  R4 뒤 차양 위 양말 A(N8, flySock 크기) 자리
const SOCK_TREE = [[180, 98, true], [204, 106, false]]; // 대롱 양말 두 짝(몸 왼쪽 위, 뒤집기). 고무단이 위
const FREE = [118, 244]; //                free 자리(발), 우체통과 트리 받침대 사이
const START = { jjuk: [372, 244], mukjik: [412, 244], ppik: [452, 244] }; // 시작: 가게 앞, 왼쪽을 봄

const bg = new Image(W, H, C.aqua); // 배경(만질 수 없음): ink·hint 금지
const fg = new Image(W, H); //  만질 수 있는 것(핫스팟 물건): 바깥 ink 외곽선
const decor = new Image(W, H); // 장식 물건(핫스팟 아님, 외곽선 없음): 바닥 줄
const decorFront = new Image(W, H); // 같은 장식 물건 중 트리 앞으로 늘어진 토막(트리 그림 위에 얹음). 12/15 Sam 이름 맞히기: 뒤에 두면 줄이 트리에서 안 나와 보였다
const notes = []; // [x, y, 글자]

// ═════════════ 배경 ═════════════

// ① 하늘(좁게): 상점가 지붕들 사이로 보이는 맑은 낮.
fill(bg, 0, 0, W, 60, (x, y) => (y < 24 ? C.aqua : bay(x, y, (y - 24) / 36, C.aqua, C.cotton)));
ellipse(bg, 250, 18, 26, 5, (x, y) => (y < 17 ? C.white : C.cotton));

// ② 왼쪽 건물(우체통 뒤): 밝은 회벽 cotton + 2층 창 둘 + 빈 간판(글씨 없음). 우체통 빨강(Y104)이 이 면 위에서 뜬다.
fill(bg, 0, 34, 150, FLOOR_TOP - 34, (x, y) => (y < 38 ? C.lint : x === 149 ? C.lint : hash(x >> 1, y >> 1, 5) < 0.05 ? C.lint : C.cotton));
for (const x of [16, 92]) { R(bg, x, 56, 34, 28, C.lav); R(bg, x + 2, 58, 30, 24, C.aqua); R(bg, x + 16, 58, 1, 24, C.lav); R(bg, x + 2, 58, 30, 3, C.white); }
R(bg, 10, 104, 128, 16, C.tan); R(bg, 10, 104, 128, 1, C.woodL); R(bg, 10, 119, 128, 1, C.woodL); // 빈 간판
R(bg, 0, 126, 150, 3, C.lint); // 1층 처마 줄
// 1층 가게 셔터(닫힘, 낮은 대비)
fill(bg, 100, 132, 46, FLOOR_TOP - 132, (x, y) => ((y - 132) % 5 === 4 ? C.lint : C.cotton));

// ③ 가운데(트리 뒤): 골목 너머 먼 건물들. 트리 초록(Y105)과 멀게 밝은 lint/cotton.
fill(bg, 150, 46, 142, FLOOR_TOP - 46, (x, y) => (hash(x >> 2, y >> 2, 6) < 0.04 ? C.lint : C.cotton));
for (const [x0, w, top] of [[150, 40, 70], [190, 34, 58], [224, 44, 76], [268, 24, 64]]) {
  fill(bg, x0, top, w, FLOOR_TOP - top, (x, y) => (x === x0 + w - 1 ? C.purL : y === top ? C.white : C.lint));
  for (let y = top + 6; y < FLOOR_TOP - 20; y += 12) for (let x = x0 + 4; x < x0 + w - 6; x += 9) R(bg, x, y, 4, 5, C.purL);
}
// 깃발 줄(상점가 장식, 낮은 대비, 크리스마스 아님): 건물 사이 가로로
line(bg, 150, 50, 292, 44, C.lav);
for (let x = 156; x < 290; x += 12) { const y = 50 - Math.round((x - 150) * 6 / 142); stamp(bg, x, y + 1, ['###', '.#.'], { '#': (x / 12) % 2 < 1 ? C.yelL : C.aqua }); }

// ④ 오른쪽 가게(차양 집): 차양 위 벽 tan(Y195), 차양 밑 큰 유리창 + 문. 처음 물통(tealM Y132)은 이 tan 면 앞에 있다.
fill(bg, 292, 30, 188, AWN.top - 30, (x, y) => (y < 34 ? C.woodL : x === 292 ? C.woodL : (y - 34) % 14 === 13 ? C.woodL : C.tan));
R(bg, 330, 54, 120, 22, C.cotton); R(bg, 330, 54, 120, 1, C.white); R(bg, 330, 75, 120, 1, C.woodL); // 빈 간판
for (const x of [316, 420]) { R(bg, x, 90, 28, 34, C.woodL); R(bg, x + 2, 92, 24, 30, C.aqua); R(bg, x + 2, 92, 24, 3, C.white); } // 2층 창
fill(bg, 292, AWN.bot, 188, FLOOR_TOP - AWN.bot, (x) => (x === 292 ? C.woodL : C.tan)); // 1층 벽
R(bg, 304, 166, 84, 28, C.woodL); R(bg, 306, 168, 80, 26, C.aqua); R(bg, 306, 168, 80, 4, C.white); R(bg, 346, 168, 1, 26, C.woodL); // 진열창
R(bg, 400, 164, 34, 32, C.woodL); R(bg, 402, 166, 30, 30, C.purL); R(bg, 404, 168, 26, 12, C.aqua); R(bg, 426, 182, 2, 3, C.dusk); // 문
// 차양: 연보라·흰 세로 줄무늬 천, 아래 끝 물결. 윗면 2줄(위에 얹힐 양말 자리)은 white.
fill(bg, AWN.x0, AWN.top, AWN.x1 - AWN.x0 + 1, AWN.bot - AWN.top, (x, y) => {
  if (y < AWN.top + 2) return C.white; // 윗면
  const stripe = Math.floor((x - AWN.x0) / 8) % 2 === 0 ? C.purL : C.white;
  const sc = (x - AWN.x0) % 8; // 물결: 줄마다 가운데가 2px 더 내려옴
  if (y >= AWN.bot - 3 && (sc === 0 || sc === 7) && y >= AWN.bot - 1) return undefined;
  if (y === AWN.top + 2) return C.lav; // 윗면 아래 접힘 그늘
  return stripe;
});
R(bg, AWN.x0, AWN.top + 2, 1, AWN.bot - AWN.top - 3, C.lav); // 차양 끝 옆 솔기
fill(bg, AWN.x0, AWN.bot, AWN.x1 - AWN.x0 + 1, 3, (x) => (((x - AWN.x0) % 8 > 1 && (x - AWN.x0) % 8 < 6) ? C.lav : undefined)); // 물결 그늘
// 차양 쇠 테(12/15 다시 칠하기, 0칸): 윗면 앞 1줄 dusk 쇠봉 + 끝에서 2px 삐져나온 끝 마개(2×3). 처음 물통이 "받친 데 없이 떠 보임"(Sam #1585)
// → 물통 밑면 오른쪽이 이 봉 위에 놓인 게 보이게. 봉 밑 white 1줄은 그대로(차양 위 양말 자리 대비). 물통 밑 봉 바로 아래는 접촉 그늘 lav.
R(bg, AWN.x0 - ROD_OUT, AWN.top, AWN.x1 - AWN.x0 + 1 + ROD_OUT, 1, C.dusk);
R(bg, AWN.x0 - ROD_OUT, AWN.top - 1, ROD_OUT, 3, C.dusk); R(bg, AWN.x0 - ROD_OUT, AWN.top - 1, 1, 1, C.lav); // 끝 마개(왼쪽 위 빛)

// ⑤ 인도: 돌 타일 lint(Y178), 줄눈 lav. 세 사람 주색과 모두 30 이상(검사).
fill(bg, 0, FLOOR_TOP, W, H - FLOOR_TOP, (x, y) => {
  if (y < FLOOR_TOP + 2) return C.lav; // 건물 밑 그늘
  if (y >= 258) return y === 258 ? C.lav : C.purL; // 앞 연석
  if ((y - FLOOR_TOP) % 16 === 15 || (x + ((Math.floor((y - FLOOR_TOP) / 16) % 2) * 12)) % 24 === 0) return C.purL;
  return hash(x, y, 30) < 0.03 ? C.purL : C.lint;
});

// ═════════════ 물건 (핫스팟, 외곽선) — 시안 수준 ═════════════
const obj = (body) => { const t = new Image(W, H); body(t); fg.blit(outlined(t), 0, 0); };

// A 우체통: 둥근 지붕 빨강 기둥 + 투입구 + 빈 흰 안내판 + 받침. 투입구로 줄 토막이 올라가 꽂혀 있다(¬plug.out 모습).
obj((t) => {
  const { x0, x1, top, foot } = MB, w = x1 - x0 + 1;
  ellipse(t, x0 + w / 2, top + 7, w / 2, 7, (x, y) => (y < top + 3 ? C.redL : C.red));
  fill(t, x0, top + 7, w, foot - 6 - top - 7, (x) => (x < x0 + 3 ? C.redL : x > x1 - 3 ? C.redD : C.red));
  R(t, x0 - 2, top + 13, w + 4, 2, C.redD); // 지붕 밑 테
  R(t, x0 + 2, 186, w - 4, 10, C.white); R(t, x0 + 3, 188, w - 10, 1, C.lint); R(t, x0 + 3, 191, w - 12, 1, C.lint); // 빈 안내판
  R(t, x0 - 2, foot - 6, w + 4, 6, C.dusk); R(t, x0 - 2, foot - 6, w + 4, 1, C.lav); // 받침
  const [sx, sy, sw, sh] = SLOT;
  R(t, sx - 1, sy - 1, sw + 2, 1, C.redD); R(t, sx, sy, sw, sh, C.plum); // 투입구(속 어둠)
  // 토막: 투입구에서 늘어져 앞면을 타고 내려와 받침돌 앞면까지 덮는다(바닥 줄 D가 받침 밑에서 이어받음). 끝(플러그 머리)은 투입구 안 white 한 점.
  // 12/15 Kai 리뷰 B(#1640, 0칸): 예전 토막(x 84~85, 받침 위에서 끊김)은 그늘에 붙은 곧은 줄이라 테두리 빛으로 읽혔고, Sam은 줄이 "우체통 아래에서 시작"으로 봤다.
  // → 그늘에서 3px 떼고, 가운데 1px 꺾임 하나, 받침돌을 덮어 바닥 줄까지. 흰 안내판 위는 yel·yelD로 한 단 어둡게(yelL은 white와 명도 차 12라 끊겨 보임).
  for (let y = sy + sh; y < foot; y++) {
    const x = y < STUB_KINK ? STUB_X : STUB_X - 1;
    const onBoard = t.get(x, y) === C.white || t.get(x + 1, y) === C.white;
    t.set(x, y, onBoard ? C.yel : C.yelL); t.set(x + 1, y, onBoard ? C.yelD : C.yel);
  }
  t.set(STUB_END[0], STUB_END[1], C.white); t.set(STUB_END[0], STUB_END[1] + 1, C.lint);
});
notes.push([MB.x0 - 8, MB.top + 4, 'A']);

// B 트리: 세 단 원뿔(초록) + 감긴 전구 줄(나선, 아래 단 → EXIT) + 유리 장식 + 화분 + 돌아가는 받침대(화살표).
const coneHalf = (y) => { // 세 단 톱니 가장자리
  const tiers = [[TREE_TOP, 126, 0, 20], [114, 162, 8, 29], [150, CONE_BOTTOM, 14, 37]];
  let hw = -1;
  for (const [a, b, h0, h1] of tiers) if (y >= a && y <= b) hw = Math.max(hw, h0 + (h1 - h0) * (y - a) / (b - a));
  return hw;
};
const treeLayer = new Image(W, H);
{
  const t = treeLayer;
  for (let y = TREE_TOP; y <= CONE_BOTTOM; y++) {
    const hw = coneHalf(y);
    if (hw < 0) continue;
    for (let x = Math.round(TREE_X - hw); x <= Math.round(TREE_X + hw); x++) {
      const u = (x - TREE_X) / Math.max(hw, 1); // -1 왼쪽 ~ 1 오른쪽
      const edge = [126, 162, CONE_BOTTOM].some((b) => y > b - 3 && y <= b); // 단 아래 끝 그늘
      t.set(x, y, edge || u > 0.55 ? C.grnD : u < -0.45 && hash(x, y, 7) < 0.6 ? C.grnL : C.grn);
    }
  }
  // 줄기·화분·받침대
  R(t, TREE_X - 3, CONE_BOTTOM + 1, 6, POT.y0 - CONE_BOTTOM - 1, C.woodD);
  fill(t, TREE_X - POT.w / 2, POT.y0, POT.w, POT.y1 - POT.y0, (x, y) => {
    const inset = Math.floor((y - POT.y0) / 5);
    if (x < TREE_X - POT.w / 2 + inset || x >= TREE_X + POT.w / 2 - inset) return undefined;
    return y < POT.y0 + 2 ? C.woodL : x < TREE_X - 6 ? C.wood : C.woodD;
  });
  ellipse(t, TREE_X, BASE.y0 + 3, BASE.w / 2, 3.5, (x, y) => (y < BASE.y0 + 2 ? C.lint : C.lav)); // 윗판
  R(t, TREE_X - BASE.w / 2 + 1, BASE.y0 + 5, BASE.w - 2, BASE.y1 - BASE.y0 - 5, C.dusk); // 옆면
  for (let x = TREE_X - BASE.w / 2 + 5; x < TREE_X + BASE.w / 2 - 6; x += 9) stamp(t, x, BASE.y0 + 5, ['#..', '.##', '#..'], { '#': C.white }); // 옆면 화살표 ▷ (앞쪽은 오른쪽으로)
  // 윗판 뒤 가장자리 ◁ 2개(12/15 Kai 리뷰 A, #1640, 0칸): 앞(옆면)은 ▷, 뒤는 ◁로 반대로 흘러야 "민다"가 아니라 "돈다"로 읽힌다(Sam #1585: 한 방향 ▷만으로는 "밀거나 컨베이어").
  // 화분 양옆에 붙여 하나씩(왼쪽은 늘어진 줄 x 177~180을 피한다). 밝은 윗판(lint Y178·lav Y131) 위라 plum(Y54)으로 찍는다(dusk Y87은 lav와 44라 1배에서 묻혔다).
  for (const x of [TREE_X - 14, TREE_X + 11]) stamp(t, x, BASE.y0 + 1, ['..#', '##.', '..#'], { '#': C.plum });
  // 감긴 줄: 아래 단(y 192)에서 EXIT(y 132)까지 왼쪽 위로 비스듬한 띠 5개. 굵기 2(yelL 위, yel 아래), 전구 6px마다.
  const bands = [[192, 182], [180, 170], [168, 158], [156, 146], [144, EXIT[1]]];
  bands.forEach(([yl, yr], i) => {
    const xl = Math.round(TREE_X - coneHalf(yl)) + 1, xr = Math.round(TREE_X + coneHalf(yr)) - 1;
    const end = i === bands.length - 1 ? EXIT[0] : xr;
    const ye = i === bands.length - 1 ? EXIT[1] : yr;
    line(t, xl, yl, end, ye, (x, y) => { t.set(x, y + 1, C.yel); return C.yelL; });
    for (let k = 4; k < end - xl; k += 7) { const x = xl + k, y = Math.round(yl + (ye - yl) * k / Math.max(end - xl, 1)); t.set(x, y + 2, k % 14 < 7 ? C.aqua : C.yelD); }
  });
  // 유리 장식(3×3 공): 흰·물빛·노랑. 분홍은 안 씀(분홍 = 양말).
  const ORN = [[178, 140, C.aqua], [214, 150, C.white], [186, 174, C.yel], [222, 182, C.aqua], [168, 188, C.white], [200, 120, C.yel], [176, 158, C.white]];
  for (const [x, y, c] of ORN) { stamp(t, x, y, ['.#.', '###', '.#.'], { '#': c }); t.set(x + 1, y - 1, C.lav); }
}
// 대롱 양말 두 짝(트리 기본 모습 = 장면 몫, 칸 셈 밖). 빨래방 flySock(12×7)을 그냥 세우면 다리가 2px라 1배에서
// 분홍 갈고리(지팡이 사탕)로 읽혔다(첫 시안). 그래서 다리 4px · 흰 고무단 위 · 뒤꿈치 불룩 · 발끝 옆으로 8×10으로 따로 그린다. 색은 flySock 그대로.
const SOCK_V = [
  'wwww....',
  'wPwP....',
  'pppp....',
  'pppp....',
  'pppP....',
  'pppP....',
  'ppppp...',
  'pppppPp.',
  '.pppppPp',
  '..PPPPP.',
];
const sockLayer = new Image(W, H);
for (const [x, y, flip] of SOCK_TREE) {
  const t = new Image(W, H);
  stamp(t, x, y, flip ? SOCK_V.map((r) => [...r].reverse().join('')) : SOCK_V, { w: C.white, p: C.pinkL, P: C.pink });
  sockLayer.blit(outlined(t), 0, 0);
  treeLayer.set(x + (flip ? 5 : 2), y - 1, C.lav); treeLayer.set(x + (flip ? 5 : 2), y - 2, C.lav); // 걸린 실
}
{ const t = new Image(W, H); t.blit(treeLayer, 0, 0); fg.blit(outlined(t), 0, 0); fg.blit(sockLayer, 0, 0); }
notes.push([TREE_X + 34, 100, 'B']);

// C 물통(처음): 차양 끝 윗면에 반쯤 걸쳐 왼쪽으로 기움. 손잡이 꼭대기 = 줄 묶는 점.
const BUCKET_ROWS = [ // 16×13 몸 + 손잡이 3줄. 왼쪽으로 기울어 아래로 갈수록 오른쪽으로 밀린 모양(밑면 오른쪽 반이 차양 위)
  '.....hhhhhh.....',
  '...hh......hh...',
  '..h..........h..',
  'RRRRRRRRRRRRRR..',
  'LLMMMMMMMMMMMTT.',
  '.LMMMMMMMMMMMMT.',
  '.LMMMMMMMMMMMMT.',
  '.LLMMMMMMMMMMMT.',
  '..LMMMMMMMMMMMTT',
  '..LMMMMMMMMMMMMT',
  '..LLMMMMMMMMMMMT',
  '...LMMMMMMMMMMMT',
  '...LMMMMMMMMMMT.',
  '...LMMMMMMMMMMT.',
  '....TTTTTTTTTT..',
];
const BUCKET_Y = AWN.top - BUCKET_ROWS.length; // 밑면이 차양 윗면에 닿음
const HANDLE = [BUCKET.x0 + 8, BUCKET_Y]; // 줄 묶는 점(손잡이 꼭대기)
obj((t) => stamp(t, BUCKET.x0, BUCKET_Y, BUCKET_ROWS, { h: C.dusk, R: C.tealL, L: C.tealL, M: C.tealM, T: C.teal }));
notes.push([BUCKET.x0 - 8, BUCKET_Y - 2, 'C']);

// D 바닥 줄(장식 물건 cord 기본 모습, 외곽선 없음): EXIT에서 트리 앞으로 늘어져 → 화분 옆 → 바닥에 두 번 감겨 → 우체통 발치(토막 시작).
{
  const t = decor;
  const cord = (x0, y0, x1, y1) => line(t, x0, y0, x1, y1, C.yelL);
  // 늘어진 토막: EXIT → 트리 앞 → 화분 옆 → 바닥. 트리·화분 위에 얹는다(decorFront). 굵기 2(왼 yelL + 오른 yel, 전구 없음 = 감긴 줄과 구별)
  const sag = [[EXIT[0], EXIT[1]], [EXIT[0] - 4, 150], [EXIT[0] - 9, 172], [EXIT[0] - 13, 196], [EXIT[0] - 16, 214], [EXIT[0] - 24, 230]];
  for (let i = 0; i < sag.length - 1; i++) line(decorFront, ...sag[i], ...sag[i + 1], (x, y) => { decorFront.set(x + 1, y, C.yel); return C.yelL; });
  decorFront.set(EXIT[0] + 1, EXIT[1] - 1, C.yelD); decorFront.set(EXIT[0], EXIT[1] - 1, C.yel); // 감긴 줄에서 풀려 나오는 매듭 점
  ellipse(t, 160, 233, 12, 3, (x, y, dx, dy) => (Math.abs(dx * dx + dy * dy - 1) < 0.35 ? C.yelL : undefined)); // 둘둘 감긴 고리
  ellipse(t, 152, 235, 9, 2.5, (x, y, dx, dy) => (Math.abs(dx * dx + dy * dy - 1) < 0.4 ? C.yel : undefined));
  cord(EXIT[0] - 24, 230, 172, 232);
  cord(143, 236, 120, 236); cord(120, 236, 100, 232); cord(100, 232, STUB_X, MB.foot + 1);
  // 토막(받침돌 앞면 끝 x STUB_X-1~STUB_X) → 바닥 줄: 받침 밑 외곽선 1줄을 줄이 덮고 넘어간다(끊겨 보이지 않게)
  decorFront.set(STUB_X - 1, MB.foot, C.yelL); decorFront.set(STUB_X, MB.foot, C.yel);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (t.get(x, y) === C.yelL && y > FLOOR_TOP && t.get(x, y + 1) === EMPTY && fg.get(x, y + 1) === EMPTY) t.set(x, y + 1, C.yel); // 굵기 2
}
notes.push([132, 246, 'D']);

// ═════════════ 세 사람(배포 시트 0칸, 시작 위치에서 왼쪽을 봄) ═════════════
function readIndexedPng(file) {
  const buf = readFileSync(file);
  let p = 8, w = 0, h = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8);
    if (type === 'IHDR') { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); if (buf[p + 17] !== 3) throw new Error('인덱스 PNG만 읽는다'); }
    if (type === 'IDAT') idat.push(buf.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const img = new Image(w, h);
  for (let y = 0; y < h; y++) {
    if (raw[y * (w + 1)] !== 0) throw new Error('필터 0만 읽는다');
    for (let x = 0; x < w; x++) { const i = raw[y * (w + 1) + 1 + x]; img.c[y * w + x] = i >= 32 ? EMPTY : i; }
  }
  return img;
}
const people = new Image(W, H);
const peopleBox = {};
for (const [id, [sx, sy]] of Object.entries(START)) {
  const meta = JSON.parse(readFileSync(join(ROOT, 'public/sprites', `${id}-base.json`), 'utf8'));
  const sheet = readIndexedPng(join(ROOT, 'public/sprites', meta.image));
  const [cw, ch] = meta.cell, [ax, ay] = meta.anchor;
  const cell = new Image(cw, ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) cell.set(x, y, sheet.get(x, y));
  people.blit(cell, sx - (cw - ax), sy - ay, { flipAx: cw / 2 }); // 시트는 오른쪽을 본다 → 왼쪽(트리 쪽)을 보게 뒤집음
  peopleBox[id] = [sx - (cw - ax), sy - ay, cw, ch];
}

// ═════════════ 합치기 + 검사 ═════════════
const scene = new Image(W, H);
scene.blit(bg, 0, 0); scene.blit(decor, 0, 0); scene.blit(fg, 0, 0); scene.blit(decorFront, 0, 0); scene.blit(people, 0, 0);
const things = new Image(W, H); things.blit(decor, 0, 0); things.blit(fg, 0, 0); things.blit(decorFront, 0, 0);

const problems = [];
const check = (ok, msg) => { if (RUN_AS_SCRIPT) console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const mainColor = (img, x0, y0, w, h) => {
  const n = new Map();
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const c = img.get(x, y); if (c !== EMPTY) n.set(c, (n.get(c) ?? 0) + 1); }
  return [...n].sort((a, b) => b[1] - a[1])[0][0];
};
const dY = (a, b) => Math.abs(Y[a] - Y[b]);
const boxHit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

check(!bg.c.includes(C.ink) && !bg.c.includes(C.hint), '배경에 ink(0)·hint(31) 없음');
check(!decor.c.includes(C.ink) && !decorFront.c.includes(C.ink), '바닥 줄·늘어진 토막(장식 물건)에 외곽선 없음');
const floorMain = mainColor(bg, 0, 214, W, 44);
const MAIN = { 'ノビー 셔츠': C.red, 'ノビー 바지': C.dusk, 'ズッシー 멜빵': C.teal, 'ズッシー 셔츠': C.white, 'プピ 우비': C.yel };
for (const [name, c] of Object.entries(MAIN)) check(dY(c, floorMain) >= 30, `바닥 주색 #${floorMain}(Y${Y[floorMain]}) vs ${name} #${c}(Y${Y[c]}) 차 ${dY(c, floorMain)} ≥ 30`);
const treeMain = mainColor(treeLayer, TREE_X - 30, 96, 60, 100);
check(dY(C.pinkL, treeMain) >= 30, `대롱 양말 pinkL(Y${Y[C.pinkL]}) vs 트리 주색 #${treeMain}(Y${Y[treeMain]}) 차 ${dY(C.pinkL, treeMain)} ≥ 30`);
check(dY(C.yelL, treeMain) >= 30, `감긴 줄 yelL(Y${Y[C.yelL]}) vs 트리 차 ${dY(C.yelL, treeMain)} ≥ 30`);
check(dY(C.yelL, floorMain) >= 30 && dY(C.yel, floorMain) >= 30, `바닥 줄 yelL·yel vs 바닥 차 ${dY(C.yelL, floorMain)}·${dY(C.yel, floorMain)} ≥ 30`);
const mbBack = mainColor(bg, MB.x0, MB.top, MB.x1 - MB.x0 + 1, 40);
check(dY(C.red, mbBack) >= 30, `우체통 red(Y${Y[C.red]}) vs 뒤 #${mbBack}(Y${Y[mbBack]}) 차 ${dY(C.red, mbBack)} ≥ 30`);
const bkBack = mainColor(bg, BUCKET.x0, BUCKET_Y, BUCKET.w, BUCKET.h);
check(dY(C.tealM, bkBack) >= 30, `물통 tealM(Y${Y[C.tealM]}) vs 뒤 #${bkBack}(Y${Y[bkBack]}) 차 ${dY(C.tealM, bkBack)} ≥ 30`);
const awnTop = mainColor(bg, SOCK_AWNING[0], AWN.top, SOCK_AWNING[2], 2);
check(dY(C.pinkL, awnTop) >= 30, `차양 윗면 #${awnTop}(Y${Y[awnTop]}) vs 차양 위 양말 pinkL 차 ${dY(C.pinkL, awnTop)} ≥ 30 (R4 뒤)`);
{
  let pinkOff = 0;
  for (let i = 0; i < W * H; i++) { const c = scene.c[i]; if ((c === C.pink || c === C.pinkL) && sockLayer.c[i] === EMPTY && people.c[i] === EMPTY) pinkOff++; }
  check(pinkOff === 0, `분홍은 양말에만 (양말·사람 밖 분홍 픽셀 ${pinkOff} = 0)`);
}
{
  const d = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const landedHandle = [BUCKET_LANDED[0] + BUCKET_LANDED[2] / 2, BUCKET_LANDED[1] - 4];
  const pull = d(EXIT, landedHandle) - d(EXIT, HANDLE);
  check(pull >= 30, `물통 떨어지면 줄 길이 ${d(EXIT, HANDLE).toFixed(1)} → ${d(EXIT, landedHandle).toFixed(1)}, +${pull.toFixed(1)}px ≥ 30 (당겨서 돈다)`);
  const lowExit = [TREE_X, POT.y0 - 3];
  if (RUN_AS_SCRIPT) console.log(`     참고: 밑동(${lowExit})에서 나가면 ${d(lowExit, HANDLE).toFixed(1)} → ${d(lowExit, landedHandle).toFixed(1)} (${(d(lowExit, landedHandle) - d(lowExit, HANDLE)).toFixed(1)}px, 느슨해짐)`);
}
{
  const startMid = BUCKET.x0 + BUCKET.w / 2, landMid = BUCKET_LANDED[0] + BUCKET_LANDED[2] / 2;
  check(Math.abs(startMid - landMid) <= 1 && Math.abs(AWN.x0 - startMid) <= 2, `차양 끝 x ${AWN.x0} ≈ 물통 가운데 ${startMid} → 떨어진 물통 가운데 ${landMid} (세로로 떨어짐)`);
  const onAwning = BUCKET.x0 + BUCKET.w - AWN.x0;
  check(onAwning >= 3 && onAwning <= BUCKET.w / 2, `물통이 차양에 걸친 폭 ${onAwning}/${BUCKET.w}(반 이하 = 떨어질 듯)`);
  const bottom = BUCKET_LANDED[1] + BUCKET_LANDED[3] - 1;
  check(bottom >= WALK.y0 && bottom <= WALK.y1, `떨어진 물통 밑 y ${bottom}: 걷기 영역 ${WALK.y0}~${WALK.y1} 안`);
}
check(SOCK_AWNING[0] - AWN.x0 >= 0 && SOCK_AWNING[0] - AWN.x0 <= 8, `차양 위 양말 왼쪽 끝 x ${SOCK_AWNING[0]}이 차양 끝 ${AWN.x0}에서 ${SOCK_AWNING[0] - AWN.x0}px(≤ 8, 바로 밑 물통으로)`);
{
  const x0 = MB.x1 + 4, x1 = TREE_X - BASE.w / 2 - 4; // 우체통 받침 오른쪽 ~ 트리 받침대 왼쪽
  let hit = 0;
  for (let y = WALK.y0; y <= WALK.y1; y++) for (let x = x0; x <= x1; x++) if (fg.get(x, y) !== EMPTY) hit++;
  check(hit === 0 && x1 - x0 + 1 >= 32, `free 띠 x ${x0}~${x1}(폭 ${x1 - x0 + 1} ≥ 32)에 핫스팟 그림 ${hit} = 0`);
  check(FREE[0] >= x0 + 8 && FREE[0] <= x1 - 8, `free 발 x ${FREE[0]}이 띠 안(양쪽 8px 여유)`);
}
{
  const landed = BUCKET_LANDED;
  for (const [id, b] of Object.entries(peopleBox)) check(!boxHit(landed, b), `떨어진 물통 상자와 시작 ${id} 상자 안 겹침`);
  check(!boxHit(landed, [TREE_X - BASE.w / 2, BASE.y0, BASE.w, BASE.y1 - BASE.y0]), '떨어진 물통 상자와 트리 받침대 안 겹침');
}
check(STUB_END[0] >= SLOT[0] && STUB_END[0] < SLOT[0] + SLOT[2] && STUB_END[1] >= SLOT[1] && STUB_END[1] < SLOT[1] + SLOT[3], `토막 끝 점 ${STUB_END}이 투입구 ${SLOT} 안`);

// ───────────── 시안 notes: 글자 + 자리 표시 ─────────────
const DIG = {
  1: ['010', '110', '010', '010', '111'], 2: ['110', '001', '010', '100', '111'], 3: ['110', '001', '010', '001', '110'],
  4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '110', '001', '110'], 6: ['011', '100', '110', '101', '010'],
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'], F: ['111', '100', '110', '100', '100'],
};
const tag = (im, x, y, ch, back) => {
  R(im, x - 3, y - 4, 7, 9, back);
  DIG[ch].forEach((row, j) => [...row].forEach((b, i) => b === '1' && im.set(x - 1 + i, y - 2 + j, C.white)));
};
const noted = new Image(W, H);
noted.blit(scene, 0, 0);
const dotted = (x0, y0, x1, y1, c = C.purD) => line(noted, x0, y0, x1, y1, (x, y, t) => (Math.floor(t * 60) % 2 ? undefined : c));
const dottedBox = ([x0, y0, w, h], c = C.purD) => {
  for (let x = x0; x < x0 + w; x += 2) { noted.set(x, y0, c); noted.set(x, y0 + h - 1, c); }
  for (let y = y0; y < y0 + h; y += 2) { noted.set(x0, y, c); noted.set(x0 + w - 1, y, c); }
};
dotted(...EXIT, ...HANDLE, C.redD); // N4: R3 뒤 곧은 사선 줄
dotted(BUCKET.x0 + 7, AWN.bot + 2, BUCKET_LANDED[0] + 7, BUCKET_LANDED[1] - 2); // 물통 떨어지는 길
dottedBox(BUCKET_LANDED); // N6'
dottedBox(SOCK_AWNING); // N8 차양 위 양말 A
dottedBox([SLOT[0] - 2, SLOT[1] - 4, 16, 9]); // N10 투입구 양말 B
for (const [x, y] of [EXIT, STUB_END]) { R(noted, x - 1, y - 1, 3, 3, C.hint); noted.set(x, y, C.white); }
R(noted, FREE[0] - 8, FREE[1], 17, 1, C.hint); R(noted, FREE[0], FREE[1] - 3, 1, 4, C.hint);
notes.push([FREE[0], FREE[1] - 10, 'F']);
for (const [x, y, ch] of notes) tag(noted, x, y, ch, ch === 'F' ? C.hint : C.purD);

// ───────────── 종이 시험 사진: 번호표(번호만) ─────────────
// 정답 대조표: 번호 → 설계 이름. 핫스팟이 아닌 부분(토막·대롱 양말·받침대·바닥 줄)도 읽힘이 설계의 열린 질문이라 번호를 준다.
const KEY = [
  { n: 1, part: '우체통 (mailbox)', at: [50, 172] },
  { n: 2, part: '투입구에 꽂힌 줄 끝 = 플러그 (mailbox 토막, Q12)', at: [91, 158] },
  { n: 3, part: '바닥에 늘어진 전구 줄 (cord)', at: [128, 241] },
  { n: 4, part: '트리 꼭대기 대롱 양말 두 짝 (tree, Q11)', at: [170, 94] },
  { n: 5, part: '돌아가는 받침대 (tree, "돈다" 단서)', at: [224, 228] },
  { n: 6, part: '차양 끝에 걸친 물통 (bucket, Q6)', at: [275, 108] },
];
const NUM = { 1: DIG[1], 2: DIG[2], 3: DIG[3], 4: DIG[4], 5: DIG[5], 6: DIG[6] };
const TAG = { w: 7, h: 9 };
const tags = new Image(W, H);
for (const { n, at: [x0, y0] } of KEY) {
  tags.rect(x0, y0, TAG.w, TAG.h, C.ink);
  tags.rect(x0 + 1, y0 + 1, TAG.w - 2, TAG.h - 2, C.white);
  NUM[n].forEach((row, dy) => [...row].forEach((b, dx) => { if (b === '1') tags.set(x0 + 2 + dx, y0 + 2 + dy, C.ink); }));
}
{
  let overlap = 0;
  for (let i = 0; i < W * H; i++) if (tags.c[i] !== EMPTY && (things.c[i] !== EMPTY || people.c[i] !== EMPTY)) overlap++;
  check(overlap === 0, `번호표가 물건·사람 그림을 덮는 픽셀 ${overlap} = 0`);
  for (const { n, at: [x0, y0] } of KEY) check(x0 >= 0 && y0 >= 0 && x0 + TAG.w <= W && y0 + TAG.h <= H, `번호 ${n} 화면 안`);
  const xs = KEY.map((k) => k.at[0]);
  check(xs.every((x, i) => i === 0 || x >= xs[i - 1]), '번호는 왼쪽 → 오른쪽 순서(정답 순서와 무관)');
}
const test = new Image(W, H);
test.blit(scene, 0, 0); test.blit(tags, 0, 0);

// ───────────── 출력 ─────────────
function grayPng(img, S) {
  const w = img.w * S, h = img.h * S;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = Y[img.get(Math.floor(x / S), Math.floor(y / S))];
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]);
}
check(!scene.c.includes(EMPTY), '빈 칸 없음');
if (RUN_AS_SCRIPT) {
writeFileSync(join(HERE, 'shop_tree-bg-sketch-1x.png'), indexedPng(scene, 1));
writeFileSync(join(HERE, 'shop_tree-bg-sketch-2x.png'), indexedPng(scene, 2));
writeFileSync(join(HERE, 'shop_tree-bg-sketch-notes-2x.png'), indexedPng(noted, 2));
writeFileSync(join(HERE, 'shop_tree-bg-sketch-gray-2x.png'), grayPng(scene, 2));
writeFileSync(join(HERE, 'shop_tree-name-test-gray-1x.png'), grayPng(test, 1));
writeFileSync(join(HERE, 'shop_tree-name-test-gray-2x.png'), grayPng(test, 2));
console.log(`배경 1배 크기(인덱스 PNG): ${indexedPng(bg, 1).length} bytes`);
console.log('자리:', JSON.stringify({ EXIT, HANDLE, STUB_END, SLOT, BUCKET_LANDED, SOCK_AWNING, FREE, AWN_EDGE: AWN.x0, START }));
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
}

// 배경 미리보기가 쓰는 시안 물건 층과 자리(물건 시트가 생기면 미리보기는 시트를 쓴다)
export { decor, fg, decorFront, people, peopleBox, sockLayer, treeLayer, MB, SLOT, BUCKET, BUCKET_Y, BUCKET_LANDED, SOCK_AWNING, TREE_X, BASE, FREE, START, WALK, EXIT, HANDLE };
