// 빨래방 v3 「カササギとハンガー」 자는 까치 + 문 세모 옷걸이 합성 1칸 (#1181, docs/design/screens/laundromat-v3-story.md 2-1절 R1, 7-1절, 15칸 중 8칸째).
// R1 전 `magpie` 멈춘 모습(옷걸이는 아직 따로 물건이 아니라 까치 그림의 일부, 7-2 R1). 행동 전 화면에 원인 그림 "문 옷걸이"가 보이는 칸이다(G1).
// 손그림 새 픽셀은 0이고 두 칸을 합친다:
//   몸: v2 N2 조는 까치 `MAGPIE_DOZE` 그대로(재사용). 둥지 오른쪽 가장자리에 앉아 머리가 둥지 밖으로 나온다.
//   옷걸이(새 R1, 설계 laundromat-v3.md 14절, 결정 ab81d66f): 덕트에 걸린 H5를 몸·갈고리 머리째 180° 돌려 **거꾸로**(갈고리가 아래로) 찍는다.
//     밑변 가운데(x 229)가 부리 끝 바로 밑이라 "아랫변을 물고 들고 있다". 세모 몸통은 덕트 윗면(y 52) 위 벽 앞, 목과 갈고리는 덕트 앞 → 덕트 밑 벽에
//     아무 데도 안 걸린 채 늘어진다. 옛 칸(H5를 12px 위로 옮긴 똑바른 칸, 결정 5be7be0e)은 걸린 칸과 자세가 같아 "원래 걸려 있던 옷걸이"로 읽혔다(묶음 4).
//     밑변 왼쪽 끝은 까치 꼬리 위로 삐져나와 "철사가 새를 꿰뚫었다"로 보여서, 까치 등 왼쪽(x < 215, y ≤ 40)의 옷걸이 픽셀을 지운다(코드, 0칸).
//     떨어지는 칸은 옷걸이 물건 anim `fall_hook`이 그린다(laundromat.mjs). 이 칸은 첫 모습만이다.
// z: v2는 들창 하늘(purD) 앞이라 white였는데, 여기는 뒤가 형광등 밑 벽(cotton, white와 27 차)이라 dusk로 칠한다(색만, 0칸).
// 대기 반복은 v2 `DOZE_LOOP`처럼 z만 떠오른다(zLift 0~3, 코드 이동 0칸). 옷걸이는 안 흔든다(T3 덕트 쿵도 "더 꽉 묾"이라 rattle 0칸).
// 미리보기·검사: node docs/design/screens/laundromat-v3-doze-hanger-preview.mjs

import { C, Image, EMPTY } from '../lib/pixel.mjs';
import { magpieDoze, MAGPIE_DOZE_AT } from './laundromat.duct-towel.mjs';
import { turnedHanger, HELD_TURN_DEG } from './laundromat.hanger.mjs';

/** 둥지 위 조는 까치 20×18 상자 왼쪽 위. 부리 끝(상자 19열·10줄) = (229, 36), 배 아래 끝(16줄) y 42 = 둥지 계획(196,41 29×12) 윗줄 + 1 */
export const DOZE_ON_NEST = { x: 210, y: 26 };
/** 부리 끝 화면 자리. 갈고리 목 x와 같다 */
export const DOZE_BEAK_TIP = { x: DOZE_ON_NEST.x + 19, y: DOZE_ON_NEST.y + 10 };
/** 거꾸로 문 옷걸이의 축(목 맨 윗점, 180° 돌려서 이제 맨 아래). 밑변 심(축 − 34)이 부리 끝 바로 밑 y 37에 온다 */
export const HELD_PIVOT = { x: DOZE_BEAK_TIP.x, y: DOZE_BEAK_TIP.y + 1 + 34 };
/** 까치 꼬리 위로 삐져나온 밑변 왼쪽 끝을 지우는 곳: x < 215 그리고 y ≤ 40(우려 1, #1326 리뷰) */
export const HELD_CLIP = { xMax: 214, yMax: 40 };
export const DOZE_Z_COLOR = C.dusk;

/**
 * 자는 까치 + 거꾸로 문 세모 옷걸이. 옷걸이 → 까치 순서로 찍는다(부리·가슴 ink가 옷걸이 외곽선 위에 온다).
 * @param {import('../lib/pixel.mjs').Image} img
 * @param {object} [o]
 * @param {number} [o.zLift] z만 위로(대기 반복 0~3, 0칸)
 * @param {boolean} [o.z] z를 그릴지
 */
export function magpieDozeHanger(img, { zLift = 0, z = true } = {}) {
  img.blit(heldHanger(img.w, img.h), 0, 0);
  magpieDoze(img, { dx: DOZE_ON_NEST.x - MAGPIE_DOZE_AT.x, dy: DOZE_ON_NEST.y - MAGPIE_DOZE_AT.y, z, zLift, zColor: DOZE_Z_COLOR });
}

/** 거꾸로 문 옷걸이만(외곽선 포함, 까치 등 왼쪽 지운 뒤). 미리보기 검사도 같은 판을 쓴다 */
export function heldHanger(w, h) {
  const t = new Image(w, h);
  turnedHanger(t, HELD_PIVOT.x, HELD_PIVOT.y, HELD_TURN_DEG);
  for (let y = 0; y <= HELD_CLIP.yMax; y++) for (let x = 0; x <= HELD_CLIP.xMax; x++) t.set(x, y, EMPTY);
  return t;
}

/** 대기 반복 제안(v2 `DOZE_LOOP`와 같은 ms). 화면 JSON에서 Theo가 replay로 정한다 */
export const DOZE_HANGER_LOOP_MS = [700, 500, 500, 500];
