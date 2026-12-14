// 스테이지 4 `rooftop_scarf` 빨간 실크 스카프: 펄럭 루프 S1·S2 + 젖어 처진 S3 (#1584, 설계 docs/design/screens/rooftop_scarf.md 6-1절).
//
// S1·S2: 스카프는 왼쪽 끝 한 점(매듭)만 걸려 있고, 나머지는 바람 방향(오른쪽)으로 날린다. 세 자리(안테나 · 건조대 · 환기관)
// 모두 같은 두 칸을 쓴다(설계 6-1 "세 자리 모두 한 끝이 걸려 오른쪽으로 날림"). `flee` 날기도 이 두 칸을 길 위에 찍는다.
// S3: 젖어서 무거워진 스카프가 건조대 봉에 걸쳐져 양 끝이 아래로 늘어진다(R7 결과, R8 장대 끝은 잘라 씀, T9).
//
// 그리는 법(S1·S2): 손으로 찍은 격자 대신 가운데 선 하나를 사인 물결로 만들고(진폭은 매듭 0 → 꼬리 쪽으로 커짐), 그 둘레에 두께를 입힌다.
// 두 칸은 물결 위상만 반 바퀴 다르다. 그래서 매듭 자리는 두 칸에서 똑같고, 꼬리만 위아래로 오간다 = "걸린 채 펄럭임".
// 뱀으로 안 읽히게(Kai #1601 리뷰): ① 매듭은 뾰족하게 모으지 않고 뭉툭한 3×3 덩이, 몸은 그 바로 옆에서 넓게 시작
// ② 꼬리 끝은 좁아지지 않고 벌어진 끝(5 → 6) + 1px 술 세 가닥(천은 끝이 넓고 뱀은 끝이 좁다) ③ 물결은 1바퀴 남짓(S자 두 번 = 뱀 기호).
// 색: 실크라 단색 면 + 2단 명암(ADR-0007 3-2). 광원 왼쪽 위(3-3)라 물결 윗면 redL, 몸 red, 아랫면·접힘 redD.
// S3은 젖어서 하이라이트를 줄이고(redL은 왼쪽 가장자리 물기 한 줄), 안쪽 면은 redD.
// 만질 수 있는 물건이라 바깥 1px ink 외곽선(3-1)은 outlined()가 두른다.
//
// 아직 빌드(art/build.mjs)에 넣지 않는다: 화면 JSON과 물건 시트가 같이 들어가는 PR에서 붙인다.
// 미리보기·검사: node docs/design/screens/rooftop_scarf-scarf-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { outlined } from '../lib/texture.mjs';

/** S1·S2 외곽선 포함 칸 크기. 몸 26 + 술 + 사방 1px(여유 포함). */
export const SCARF = { w: 32, h: 16 };
/** 칸 안 매듭 점(외곽선 포함 좌표). 세 자리의 걸린 점(SPOT)에 이 점을 맞춘다. */
export const SCARF_PIN = [3, 7];
/**
 * 루프 칸 시간(ms). 50ms 배수(ADR-0007 5절). 두 칸 합 400ms ≈ 초당 2.5번 펄럭.
 * 평소는 느긋하게 두고, T3(ズッシー 쿵 = "더 세게 펄럭일 뿐")은 시트 PR에서 같은 두 칸을 100·100 + 1px 흔들림으로 돌린다(Kai #1601, 칸 0).
 */
export const SCARF_FLUTTER_MS = [200, 200];

const LEN = 26; // 매듭부터 술 끝까지 몸 길이(px)
const AMP = 2.6; // 꼬리 쪽 최대 진폭(px)
const WAVE = 19; // 물결 한 바퀴 길이(px). 26px에 1바퀴 남짓
const DROOP = 0.06; // 오른쪽으로 갈수록 조금 처짐(px/px). 바람에 날려도 실크 무게가 있음
const KNOT = 2; // 매듭 덩이가 덮는 몸 x(0..KNOT-1). 몸 그림은 x = KNOT부터
const FRINGE = 1; // 꼬리 끝 술 길이(px). 2px면 1배·확대에서 손가락처럼 읽혀서 1px
const END = 4; // 술 앞 넓은 끝 길이(px). 앞 2칸 5, 뒤 2칸 6으로 벌어진다(깃발 끝)

/** 가운데 선 y(몸 좌표, 매듭 y = 0). 진폭은 매듭에서 0이라 매듭이 안 움직인다. */
function centerY(x, phase) {
  const grow = Math.min(1, x / 9);
  return AMP * grow * Math.sin((2 * Math.PI * x) / WAVE + phase) + DROOP * x;
}

/**
 * 몸 두께: 천이 물결 마루·골에서는 면을 보여 넓고(5), 비탈에서는 비틀려 조금 좁다(4). 비탈을 3까지 좁히면 1배에서 팔꿈치처럼 꺾여 보여서 4에서 멈춘다.
 * 매듭 옆은 바로 4로 넓게 시작한다(뾰족한 머리 없음). 꼬리 끝 END칸은 5로 넓고, 그 뒤 술.
 */
function thick(x, phase) {
  if (x < KNOT + 2) return 4;
  if (x >= LEN - FRINGE - 2) return 6;
  if (x >= LEN - FRINGE - END) return 5;
  const face = Math.abs(Math.cos((2 * Math.PI * x) / WAVE + phase)); // 1 = 마루·골, 0 = 비탈
  return 4 + Math.round(face);
}

/** 칸 하나(외곽선 포함). phase 0 = S1, π = S2(물결 반 바퀴, 꼬리가 반대쪽으로). */
function flutterCell(phase) {
  const body = new Image(SCARF.w, SCARF.h);
  const [px, py] = SCARF_PIN;
  for (let x = KNOT; x < LEN; x++) {
    const fringe = x >= LEN - FRINGE;
    const cx = fringe ? LEN - FRINGE - 1 : x; // 술은 넓은 끝의 마지막 줄 높이를 그대로 잇는다
    const cy = centerY(cx, phase);
    const slope = centerY(cx + 1, phase) - centerY(cx - 1, phase); // 오르막 < 0, 내리막 > 0
    const t = fringe ? 6 : thick(x, phase);
    const top = Math.round(cy - (t - 1) / 2);
    const back = t <= 4 && x >= KNOT + 2 && x < LEN - FRINGE - END; // 비틀린 곳 = 천 뒷면이 보임
    for (let j = 0; j < t; j++) {
      if (fringe && j % 2 === 1) continue; // 술 세 가닥(j 0·2·4), 사이는 외곽선이 메운다
      let col = C.red;
      if (fringe) col = j === 4 ? C.redD : C.red;
      else if (t === 6 && j === 5) col = C.redD; // 벌어진 끝 아랫줄
      else if (back) col = j === 0 && slope < 0 ? C.red : C.redD; // 뒷면은 그늘
      else if (j === 0) col = slope > 0.5 ? C.red : C.redL; // 앞면 윗줄: 빛 받는 마루·오르막
      else if (j === t - 1) col = C.redD; // 앞면 아랫줄 그늘
      else if (j === 1 && t >= 4 && slope <= 0.5) col = C.redL; // 넓은 면은 하이라이트 2줄
      body.set(px + x, py + top + j, col);
    }
  }
  // 매듭: 걸린 점 둘레 3×3 뭉툭한 덩이. 묶여 조인 곳이라 진하고, 왼쪽 위 1px만 빛.
  body.rect(px - 1, py - 1, 3, 3, C.redD);
  body.set(px - 1, py - 1, C.red);
  return outlined(body);
}

export const SCARF_S1 = flutterCell(0);
export const SCARF_S2 = flutterCell(Math.PI);

// ───────────── S3: 젖어서 봉에 걸쳐 축 처짐 ─────────────
/** S3 외곽선 포함 칸 크기. 가로보다 세로가 길다(펄럭 S1·S2는 가로로 긺 → 실루엣이 방향으로 갈린다). */
export const SCARF_DROOP = { w: 15, h: 17 };
/** S3 칸 안 걸린 점 = 봉 윗면이 스카프에 덮이는 가운데. 건조대 SPOT.rack(봉 윗줄)에 맞춘다. */
export const SCARF_DROOP_PIN = [7, 4];

// 손으로 찍은 격자. 줄 = 봉 윗줄 기준 y -3..11, 칸 = 걸린 점 기준 x -6..6.
// 위 3줄은 봉 위로 접혀 넘어간 부분, 그 아래로 두 자락이 늘어진다(왼쪽 짧게 y 9, 오른쪽 길게 y 11 = 무게가 한쪽으로 쏠림).
// 두 자락 사이 y 3부터 1~2px 틈(외곽선이 메워 접힘 선)이라 ∩ 모양이지만, 넓게 벌리면 1배에서 말굽자석으로 읽혀서 좁게 둔다. 안쪽 가장자리는 redD(안쪽 면 그늘), 왼쪽 바깥 가장자리 redL은 물기 반짝임 한 줄.
const DROOP_ROWS = [
  '....LLLL.....', // -3 접힌 등
  '..LLLrrrrr...', // -2
  '.LLrrrrrrrr..', // -1
  '.Lrrrrrrrrrd.', //  0 봉 윗줄(뒤로 봉)
  '.rrrrrrrrrrD.', //  1
  '.rrrrrDrrrrD.', //  2 두 자락이 갈리는 접힘
  '.LrrrD.DrrrD.', //  3
  '.LrrrD.rrrrD.', //  4
  '.rrrrD.LrrrD.', //  5
  '.rrrD..rrrrD.', //  6
  '.rrrD..rrrD..', //  7
  '..rD...rrrD..', //  8 왼쪽 자락 끝이 모임
  '..D....rrrD..', //  9 왼쪽 물방울 끝
  '.......rrD...', // 10
  '........D....', // 11 오른쪽 물방울 끝
];
const DROOP_KEY = { '.': null, L: C.redL, r: C.red, d: C.redD, D: C.redD };

function droopCell() {
  const body = new Image(SCARF_DROOP.w, SCARF_DROOP.h);
  const [px, py] = SCARF_DROOP_PIN;
  DROOP_ROWS.forEach((row, i) => {
    [...row].forEach((ch, c) => {
      const col = DROOP_KEY[ch];
      if (col != null) body.set(px + c - 6, py + i - 3, col);
    });
  });
  return outlined(body);
}

export const SCARF_S3 = droopCell();

/** 걸린 점(화면 좌표)에 매듭을 맞춰 찍는다. S3은 pin에 SCARF_DROOP_PIN을 넘긴다. */
export function scarfAt(img, cell, [sx, sy], pin = SCARF_PIN) {
  img.blit(cell, sx - pin[0], sy - pin[1]);
}
