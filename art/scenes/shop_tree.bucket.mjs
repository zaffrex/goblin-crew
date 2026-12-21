// 스테이지 5 `shop_tree` 물통(`bucket`)과 전구 줄(장식 물건 `cord`) (#1585).
// 설계: docs/design/screens/shop_tree.md 6-1절(새 칸 N4·N5·N6'·N9 = 4, N9' 합성 0), 6-3절(장면 몫: 기운 물통·줄 기본), 2-4절(줄 모습 고르기).
//
// 자리·크기는 구도 시안(docs/design/screens/shop_tree-bg-sketch.mjs, #1628·#1640)과 같다.
//   줄이 트리에서 나가는 점 EXIT (196, 132)(결정 493b31bd) · 처음 물통 손잡이 (294, 123) · 떨어진 물통 몸 [286, 220, 16, 13].
//
// 모습(전부 480×270 투명 화면에 제자리로, 빌드가 잘라 at을 넣는다. 형식 기록 3절):
//   물통  default  차양 끝에 반 걸쳐 왼쪽으로 기움(장면 몫, 시안 BUCKET_ROWS 그대로 + 칠)
//         N6'      바닥에 똑바로 섬. 입구 안쪽 tealD 한 줄이 "받는 그릇"을 말한다(R5 대상)
//         N9       N6' + 양말 하나가 앞 테에 고무단으로 걸려 앞면으로 늘어짐(R5·R8' 결과, #1711 H3-가 다시 칠함)
//         N9'      N9에 왼 짝을 하나 더 건 합성(0칸, 클리어)
//         fall[]   기운 물통을 낙하선 자리 2곳에 구움(N6 = 0칸, 설계 3-3 `bucket.fall` "기운 물통 2자리 → N6'")
//   줄    default  EXIT → 트리 앞으로 늘어져 → 화분 옆 → 바닥에 두 번 감겨 → 우체통 발치(장면 몫, 시안 그대로)
//         N4       EXIT → 처음 손잡이 곧은 줄(처짐 0, 전구 없음), 손잡이에 매듭 + 플러그 머리(R3 결과 "묶였다")
//         N5       EXIT → 바닥 물통 손잡이 느슨한 줄(트리 앞으로 처져 바닥에 한 번 닿았다가 손잡이로, R4 뒤)
//         pull[]   N4 그리는 함수로 끝점만 떨어지는 손잡이 자리마다 구운 곧은 줄(0칸, 아래 "제안")
//
// 제안(설계 3-3과 다름, Kai·Theo 확인 필요): 지금 설계는 줄 N4 → N5가 66틱(쿵 끝)에 바뀐다. `bucket.fall`은 24틱에 떠서 약 13틱이면
//   바닥에 닿으니, 그 뒤 약 29틱(480ms) 동안 물통은 바닥에 있는데 줄은 빈 차양 끝을 향해 팽팽하다. 끈 사진에서 "줄이 물통을 따라간다"가
//   끊긴다. 정답지 R4 원인 낱말이 `당김(감긴 줄)`이고 그림 줄은 "물통 낙하 → 줄 팽팽 → 회전 칸 순서"라 이 틈이 바로 그 자리다.
//   그래서 `cord.pull`(fall과 같은 자리·같은 ms, `with: true`, 마지막 칸 hold)을 그려 둔다. 마지막 칸 = EXIT → 바닥 물통 손잡이 곧은 줄
//   (팽팽, +31px 당김). 66틱에 N5(느슨)로 바뀌면 "당겨서 → 풀렸다"가 한 줄로 이어진다. 칸 셈은 N6과 같은 셈법(같은 함수, 끝점만)으로 0칸.
//
// 색: 물통 tealM(Y132) 몸 + tealL 왼쪽 빛·테 + teal 오른쪽 그늘, 손잡이 dusk. 만질 수 있는 물건이라 바깥 1px ink 외곽선(ADR-0007 3-1).
//   줄은 장식 물건(`ids: []`)이라 외곽선 없음. 굵기 2(위 yelL Y237 + 아래 yel Y208), 전구 없음 = 감긴 줄(전구 있음)과 구별(설계 0-000).
//   줄 경로 밑 배경은 인도·벽 lint(Y178): yelL 차 59, yel 차 30(미리보기 검사).
//   플러그 머리는 dusk 몸 + lav 빛 + white 핀 2개. N11(바닥 플러그, 다음 PR)이 같은 PLUG_ROWS를 쓴다.
//   손잡이 dusk 철사는 외곽선 없이 얹는다(고리 안이 배경으로 비어 보여야 "열린 통"). 분홍(pink·pinkL)은 걸친 양말에만.
//
// 빌드에는 물건 시트 shop_tree.objects.mjs가 이 칸을 모아 넣는다(시트 1/2 멈춘 모습, 2/2 anim).
// 미리보기·검사: node docs/design/screens/shop_tree-cord-preview.mjs

import { C, PALETTE, Image } from '../lib/pixel.mjs';
import { ellipse, line, stamp, outlined } from '../lib/texture.mjs';
import { W, H, AWN, bgDraw } from './shop_tree.mjs';
import { EXIT } from './shop_tree.tree.mjs';

export { EXIT };
/** 처음 물통 왼쪽 x(차양 끝 294에 반 걸침). 시안 BUCKET.x0. */
export const BUCKET_X = 286;
/** 떨어진 물통 몸 상자(손잡이 빼고). 밑 y 232 = 걷기 영역 안. 시안 BUCKET_LANDED. */
export const BUCKET_LANDED = [286, 220, 16, 13];
/** 우체통 발치(줄 기본 끝). 시안 STUB_X·MB.foot. */
export const STUB_X = 80, MB_FOOT = 228;

// 기운 물통(시안 BUCKET_ROWS 그대로, 16×15): 손잡이 3줄 + 테 + 몸. 밑면 오른쪽 반이 차양 위.
const TILT_ROWS = [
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
// 선 물통(N6', 16×16): 손잡이 3줄 + 입구(테 · 안쪽 tealD · 앞 테) + 몸(아래로 좁아짐) + 바닥.
const UP_ROWS = [
  '.....hhhhhh.....',
  '...hh......hh...',
  '..h..........h..',
  '.RRRRRRRRRRRRRR.',
  'RddddddddddddddR',
  'LRRRRRRRRRRRRRRT',
  'LLMMMMMMMMMMMMTT',
  '.LMMMMMMMMMMMMT.',
  '.LMMMMMMMMMMMMT.',
  '.LLMMMMMMMMMMMT.',
  '.LMMMMMMMMMMMMT.',
  '..LMMMMMMMMMMT..',
  '..LMMMMMMMMMMT..',
  '..LLMMMMMMMMMT..',
  '..LMMMMMMMMMMT..',
  '...TTTTTTTTTT...',
];
const BUCKET_KEY = { h: C.dusk, R: C.tealL, L: C.tealL, M: C.tealM, T: C.teal, d: C.tealD };
const TILT_Y = AWN.top - TILT_ROWS.length; //            123: 밑면이 차양 윗면에 닿음
const UP_Y = BUCKET_LANDED[1] - 3; //                   217: 몸 위 끝 220 위로 손잡이 3줄
/** 처음 손잡이 꼭대기(줄 묶는 점). 시안 HANDLE. */
export const HANDLE = [BUCKET_X + 8, TILT_Y];
/** 떨어진 물통 손잡이 꼭대기. */
export const LANDED_HANDLE = [BUCKET_X + 8, UP_Y];
/** `bucket.fall` 기운 물통 2자리의 위 끝 y(처음 123 → 바닥 217 사이를 셋으로). 끝 칸은 N6'. */
export const FALL_Y = [TILT_Y + 31, TILT_Y + 62];

// 앞 테에 걸린 양말(8×11, #1711 H3-가): 고무단이 앞 테에 걸리고 다리가 물통 앞면으로 늘어져 발이 바깥으로 꺾인 L자.
// 트리 대롱 양말(SOCK_V)·든 양말(flySock)과 같은 말(white 고무단 결 + pinkL 다리 + pink 그늘)이라 "그 짝"으로 읽힌다.
// 전 그림(6×9 발끝이 왼쪽 테에 걸침)은 줄 매듭·N5 줄 끝과 같은 왼쪽 위 테에 붙어서, 물통이 "줄 묶인 통"으로 먼저 읽혔다(묶음 2-2 #23).
// 그래서 앞면 가운데(줄·매듭이 없는 맨 teal 면)로 내리고 2.4배 크게 칠했다. 빛은 왼쪽 위(pinkL), 그늘은 오른쪽·아래 pink(ADR-0007 3-3).
const HANG_R = [ // 발끝이 오른쪽
  'wwwww...',
  'wPwPw...',
  '.pppP...',
  '.pppP...',
  '.pppP...',
  '.pppP...',
  '.ppppP..',
  '.pppppP.',
  '.ppppppP',
  '..pppppP',
  '...PPPP.',
];
// 왼 짝(발끝이 왼쪽): 그냥 뒤집으면 그늘이 왼쪽으로 가서 따로 칠했다(트리 SOCK_V_L과 같은 이유).
const HANG_L = [
  '...wwwww',
  '...wPwPw',
  '...pppP.',
  '...pppP.',
  '...pppP.',
  '...pppP.',
  '..ppppP.',
  '.pppppP.',
  'pppppppP',
  'pppppPP.',
  '.PPPP...',
];
const TOE_KEY = { p: C.pinkL, P: C.pink, w: C.white };
/**
 * 걸린 양말 자리 [x, y, 왼 짝?]. y 220 = 앞 테 윗줄(고무단이 테를 덮음). N9은 오른 짝 하나(줄이 들어오는 왼쪽 반대),
 * N9'은 왼 짝을 하나 더(0칸 합성, 다리 사이 1px teal로 두 덩이). 오른 짝 발끝은 몸 밖으로 2px 달랑.
 */
export const TOES = [[294, 220, false], [286, 220, true]];

/** 플러그 머리(5×4, 핀이 아래). N11과 같은 줄을 쓴다. */
export const PLUG_ROWS = [
  '.ddd.',
  'dLddd',
  'ddddd',
  '.w.w.',
];
const PLUG_KEY = { d: C.dusk, L: C.lav, w: C.white };

// ───────────── 물통 ─────────────

function bucketAt(rows, x, y, toes = []) {
  const body = rows.map((r) => r.replace(/h/g, '.'));
  const t = new Image(W, H);
  stamp(t, x, y, body, BUCKET_KEY);
  for (const [tx, ty, left] of toes) stamp(t, tx, ty, left ? HANG_L : HANG_R, TOE_KEY);
  const out = outlined(t);
  // 손잡이는 외곽선 없는 1px 철사로 얹는다: 외곽선을 두르면 고리 안 빈칸이 ink로 다 차서 "뚜껑 덮인 통"으로 읽힌다(미리보기 4배)
  const handle = new Image(W, H);
  stamp(handle, x, y, rows.map((r) => r.replace(/[^h]/g, '.')), BUCKET_KEY);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (handle.get(i, j) >= 0 && t.get(i, j) < 0) out.set(i, j, handle.get(i, j));
  return out;
}

// ───────────── 줄 ─────────────

// 줄 아래 줄 색: 밝은 벽·유리(cotton Y222·aqua Y233 등, Y ≥ 200) 앞을 지나면 yel(Y208)·yelL(Y237) 둘 다 묻힌다.
// 그 자리만 아래 줄을 yelD(Y149)로 내려 그늘 한 줄로 읽히게 한다. 떨어지는 동안(pull) 줄이 먼 건물 창 앞을 가로지르는 곳이다.
const BG = new Image(W, H);
bgDraw(BG);
const LUMA = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const under = (x, y) => (LUMA[BG.get(x, y)] >= 200 ? C.yelD : C.yel);

/** 굵기 2 줄(위 yelL, 아래 yel 또는 밝은 배경 앞 yelD). 이미 칠한 칸은 덮지 않아 겹친 데서 아래 줄이 yelL을 지우지 않는다. */
function cord2(img, x0, y0, x1, y1) {
  line(img, x0, y0, x1, y1, (x, y) => { if (img.get(x, y + 1) < 0) img.set(x, y + 1, under(x, y + 1)); return C.yelL; });
}

/** 손잡이 매듭 + 플러그 머리. (hx, hy) = 손잡이 꼭대기. */
function knot(img, [hx, hy]) {
  img.set(hx, hy - 1, C.yelD); img.set(hx + 1, hy - 1, C.yelD); img.set(hx, hy, C.yel); img.set(hx + 1, hy, C.yelD);
  stamp(img, hx + 2, hy - 3, PLUG_ROWS, PLUG_KEY); // 손잡이 꼭대기 오른쪽 위에 얹힘: 물통 몸·테와 안 겹쳐 앞뒤 순서에 안 기댄다
}

/** 곧은 줄: EXIT → 손잡이, 처짐 0. N4와 pull[]이 같은 함수. */
function drawTaut(handle) {
  const t = new Image(W, H);
  cord2(t, EXIT[0], EXIT[1], handle[0] - 1, handle[1] - 1);
  t.set(EXIT[0], EXIT[1] - 1, C.yel); t.set(EXIT[0] + 1, EXIT[1] - 1, C.yelD); // 감긴 줄에서 풀려 나오는 매듭 점(기본과 같은 자리)
  knot(t, handle);
  return t;
}

/** 기본(장면 몫): 시안 D 그대로. 트리 앞 늘어진 토막 + 바닥 고리 둘 + 우체통 발치. */
function drawCordDefault() {
  const t = new Image(W, H);
  const sag = [[EXIT[0], EXIT[1]], [EXIT[0] - 4, 150], [EXIT[0] - 9, 172], [EXIT[0] - 13, 196], [EXIT[0] - 16, 214], [EXIT[0] - 24, 230]];
  for (let i = 0; i < sag.length - 1; i++) line(t, ...sag[i], ...sag[i + 1], (x, y) => { t.set(x + 1, y, C.yel); return C.yelL; });
  t.set(EXIT[0] + 1, EXIT[1] - 1, C.yelD); t.set(EXIT[0], EXIT[1] - 1, C.yel);
  const floor = new Image(W, H);
  ellipse(floor, 160, 233, 12, 3, (x, y, dx, dy) => (Math.abs(dx * dx + dy * dy - 1) < 0.35 ? C.yelL : undefined));
  ellipse(floor, 152, 235, 9, 2.5, (x, y, dx, dy) => (Math.abs(dx * dx + dy * dy - 1) < 0.4 ? C.yel : undefined));
  const seg = (x0, y0, x1, y1) => line(floor, x0, y0, x1, y1, C.yelL);
  seg(EXIT[0] - 24, 230, 172, 232); seg(143, 236, 120, 236); seg(120, 236, 100, 232); seg(100, 232, STUB_X, MB_FOOT + 1);
  for (let y = H - 2; y >= 0; y--) for (let x = 0; x < W; x++) if (floor.get(x, y) === C.yelL && floor.get(x, y + 1) < 0) floor.set(x, y + 1, C.yel); // 굵기 2
  t.blit(floor, 0, 0);
  t.set(STUB_X - 1, MB_FOOT, C.yelL); t.set(STUB_X, MB_FOOT, C.yel); // 받침 밑으로 넘어가 토막과 잇는 점
  return t;
}

/** N5 느슨: EXIT에서 트리 앞으로 처져 내려와 바닥에 닿고(받침대 오른쪽), 손잡이로 올라간다. 끝에 매듭 + 플러그. */
function drawSlack() {
  const t = new Image(W, H);
  const [hx, hy] = LANDED_HANDLE;
  const pts = [[EXIT[0], EXIT[1]], [EXIT[0] + 5, 152], [EXIT[0] + 13, 178], [EXIT[0] + 24, 204], [EXIT[0] + 34, 224], [EXIT[0] + 42, 236],
    [EXIT[0] + 52, 241], [EXIT[0] + 62, 240], [EXIT[0] + 68, 236], [EXIT[0] + 74, 238], [EXIT[0] + 80, 235], [hx - 14, 227], [hx - 10, 219], [hx - 5, 215], [hx - 1, hy - 1]];
  // 손잡이로 올라가는 끝은 물통 왼쪽 바깥(x ≤ 285)을 타고 손잡이 꼭대기 위로 간다: 물통 몸 위를 가로지르지 않게
  for (let i = 0; i < pts.length - 1; i++) cord2(t, ...pts[i], ...pts[i + 1]);
  t.set(EXIT[0], EXIT[1] - 1, C.yel); t.set(EXIT[0] + 1, EXIT[1] - 1, C.yelD);
  knot(t, LANDED_HANDLE);
  return t;
}

// ───────────── 내보내기 ─────────────

const up = (toes) => bucketAt(UP_ROWS, BUCKET_X, UP_Y, toes);
/** 물통 모습(화면 크기). default는 장면 몫, N6'·N9는 새 칸, N9'·fall은 0칸. */
export const BUCKET_FULL = {
  default: bucketAt(TILT_ROWS, BUCKET_X, TILT_Y),
  "N6'": up([]),
  N9: up(TOES.slice(0, 1)),
  "N9'": up(TOES),
  fall: FALL_Y.map((y) => bucketAt(TILT_ROWS, BUCKET_X, y)),
};
/** `bucket.fall` 칸 시간(ms, 50ms 배수로 맞춤: 설계 3-3 60·60·90 → 50·50·100, 합 200 = 12틱). */
export const BUCKET_FALL_MS = [50, 50, 100];

/** 손잡이가 떨어지는 자리마다(기운 2자리 + 바닥) 곧은 줄. 마지막이 "팽팽하게 당긴" 칸. */
export const PULL_HANDLES = [...FALL_Y.map((y) => [BUCKET_X + 8, y]), LANDED_HANDLE];
/** 줄 모습(화면 크기). default는 장면 몫, N4·N5는 새 칸, pull은 N4 함수 끝점만 바꾼 0칸(제안). */
export const CORD_FULL = {
  default: drawCordDefault(),
  N4: drawTaut(HANDLE),
  N5: drawSlack(),
  pull: PULL_HANDLES.map(drawTaut),
};
