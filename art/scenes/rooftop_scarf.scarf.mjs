// 스테이지 4 `rooftop_scarf` 빨간 실크 스카프 펄럭 루프 S1·S2 (#1584, 설계 docs/design/screens/rooftop_scarf.md 6-1절).
//
// 스카프는 왼쪽 끝 한 점(매듭)만 걸려 있고, 나머지는 바람 방향(오른쪽)으로 날린다. 세 자리(안테나 · 건조대 · 환기관)
// 모두 같은 두 칸을 쓴다(설계 6-1 "세 자리 모두 한 끝이 걸려 오른쪽으로 날림"). `flee` 날기도 이 두 칸을 길 위에 찍는다.
//
// 그리는 법: 손으로 찍은 격자 대신 가운데 선 하나를 사인 물결로 만들고(진폭은 매듭 0 → 꼬리 쪽으로 커짐), 그 둘레에 두께를 입힌다.
// 두 칸은 물결 위상만 반 바퀴 다르다. 그래서 매듭 자리는 두 칸에서 똑같고, 꼬리만 위아래로 오간다 = "걸린 채 펄럭임".
// 색: 실크라 단색 면 + 2단 명암(ADR-0007 3-2). 광원 왼쪽 위(3-3)라 물결 윗면 redL, 몸 red, 아랫면·접힘 redD.
// 꼬리 끝은 두 갈래 술(실크 스카프 끝)로 갈라서 "천 끝"으로 읽히게 한다.
// 만질 수 있는 물건이라 바깥 1px ink 외곽선(3-1)은 outlined()가 두른다.
//
// 아직 빌드(art/build.mjs)에 넣지 않는다: 화면 JSON과 물건 시트가 같이 들어가는 PR에서 붙인다.
// 미리보기·검사: node docs/design/screens/rooftop_scarf-scarf-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { outlined } from '../lib/texture.mjs';

/** 외곽선 포함 칸 크기. 몸 26×12 + 사방 1px(여유 포함). */
export const SCARF = { w: 28, h: 14 };
/** 칸 안 매듭 점(외곽선 포함 좌표). 세 자리의 걸린 점(SPOT)에 이 점을 맞춘다. */
export const SCARF_PIN = [2, 4];
/** 루프 칸 시간(ms). 50ms 배수(ADR-0007 5절). 두 칸 합 300ms ≈ 초당 3번 펄럭. */
export const SCARF_FLUTTER_MS = [150, 150];

const LEN = 26; // 매듭부터 꼬리 끝까지 몸 길이(px)
const AMP = 2.4; // 꼬리 쪽 최대 진폭(px)
const WAVE = 12; // 물결 한 바퀴 길이(px)
const DROOP = 0.06; // 오른쪽으로 갈수록 조금 처짐(px/px). 바람에 날려도 실크 무게가 있음

/** 가운데 선 y(몸 좌표, 매듭 y = 0). 진폭은 매듭에서 0이라 매듭이 안 움직인다. */
function centerY(x, phase) {
  const grow = Math.min(1, x / 10);
  return AMP * grow * Math.sin((2 * Math.PI * x) / WAVE + phase) + DROOP * x;
}

/**
 * 몸 두께: 천이 물결 마루·골에서는 면을 보여 넓고(5), 비탈에서는 비틀려 좁다(2). 그래야 관이 아니라 "천"으로 읽힌다.
 * 매듭 쪽 3칸은 묶여 모여서 2. 꼬리 끝 3칸은 술이라 3.
 */
function thick(x, phase) {
  if (x < 3) return 2;
  if (x >= LEN - 3) return 3;
  const face = Math.abs(Math.cos((2 * Math.PI * x) / WAVE + phase)); // 1 = 마루·골, 0 = 비탈
  return 2 + Math.round(3 * face);
}

/** 칸 하나(외곽선 포함). phase 0 = S1, π = S2(물결 반 바퀴, 꼬리가 반대쪽으로). */
function flutterCell(phase) {
  const body = new Image(SCARF.w, SCARF.h);
  const [px, py] = SCARF_PIN;
  for (let x = 0; x < LEN; x++) {
    const cy = centerY(x, phase);
    const slope = centerY(x + 1, phase) - centerY(x - 1, phase); // 오르막 < 0, 내리막 > 0
    const t = thick(x, phase);
    const top = Math.round(cy - (t - 1) / 2);
    const back = t <= 2 && x >= 3; // 비틀린 곳 = 천 뒷면이 보임
    const fringe = x >= LEN - 3; // 꼬리 술: 가운데 1줄을 비워 두 갈래
    for (let j = 0; j < t; j++) {
      if (fringe && j === 1) continue;
      let col = C.red;
      if (back) col = j === 0 && slope < 0 ? C.red : C.redD; // 뒷면은 그늘
      else if (j === 0) col = slope > 0.5 ? C.red : C.redL; // 앞면 윗줄: 빛 받는 마루·오르막
      else if (j === t - 1) col = C.redD; // 앞면 아랫줄 그늘
      else if (j === 1 && t >= 4 && slope <= 0.5) col = C.redL; // 넓은 면은 하이라이트 2줄
      body.set(px + x, py + top + j, col);
    }
  }
  // 매듭: 걸린 점 2×2, 묶여 조인 곳이라 진하게. 그 위 1px 고리(걸린 데에 감긴 끈).
  body.rect(px - 1, py - 1, 2, 2, C.redD);
  body.set(px, py - 2, C.red);
  return outlined(body);
}

export const SCARF_S1 = flutterCell(0);
export const SCARF_S2 = flutterCell(Math.PI);

/** 걸린 점(화면 좌표)에 매듭을 맞춰 찍는다. */
export function scarfAt(img, cell, [sx, sy]) {
  img.blit(cell, sx - SCARF_PIN[0], sy - SCARF_PIN[1]);
}
