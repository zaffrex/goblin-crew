// 빨래방 v3 「カササギとハンガー」 자는 까치 + 문 세모 옷걸이 합성 1칸 (#1181, docs/design/screens/laundromat-v3-story.md 2-1절 R1, 7-1절, 15칸 중 8칸째).
// R1 전 `magpie` 멈춘 모습(옷걸이는 아직 따로 물건이 아니라 까치 그림의 일부, 7-2 R1). 행동 전 화면에 원인 그림 "문 옷걸이"가 보이는 칸이다(G1).
// 손그림 새 픽셀은 0이고 두 칸을 합친다:
//   몸: v2 N2 조는 까치 `MAGPIE_DOZE` 그대로(재사용). 둥지 오른쪽 가장자리에 앉아 머리가 둥지 밖으로 나온다.
//   옷걸이: H5 덕트에 걸린 세모 똑바름을 `HELD_LIFT`(12px)만큼 위로 옮겨 찍는다. 갈고리 목(x 229) 맨 윗점이 부리 끝 바로 밑이라
//     목 철사가 부리에서 나와 아래로 늘어진다. 부리가 벌어지면(R1 ギャッ) 같은 x로 12px 곧장 떨어져 갈고리가 덕트 윗면에 걸린다(H5).
//     떨어지는 칸은 옷걸이 물건 anim `fall_hook`이 그린다(7-2 R1). 이 칸은 첫 모습만이다.
//   갈고리 머리(말림)는 이 칸에서만 안 그린다(#1243 묶음 4 뒤 Ⓑ): 말림이 부리 끝 오른쪽 위로 솟으면 까치가 "갈고리에 걸터앉은" 모양이 되고,
//     Mia가 두 번 다 "걸이에서 날아갔다"로 읽었다. 말림은 부리 속에 문 것으로 보고, 부리에서 목 철사 한 줄만 내려오게 한다.
//     떨어지는 `fall_hook` 첫 칸부터 말림이 덕트 윗면 위에 처음 보여서, 앞뒤 차이가 "말림 없음 → 덕트에 걸린 말림 + 12px"가 된다.
// z: v2는 들창 하늘(purD) 앞이라 white였는데, 여기는 뒤가 형광등 밑 벽(cotton, white와 27 차)이라 dusk로 칠한다(색만, 0칸).
// 대기 반복은 v2 `DOZE_LOOP`처럼 z만 떠오른다(zLift 0~3, 코드 이동 0칸). 옷걸이는 안 흔든다(T3 덕트 쿵도 "더 꽉 묾"이라 rattle 0칸).
// 아직 빌드(art/build.mjs)에 연결하지 않았다. v3 화면 JSON 뒤에 물건 시트에 붙인다(결정 90a1246f).
// 미리보기·검사: node docs/design/screens/laundromat-v3-doze-hanger-preview.mjs

import { C } from '../lib/pixel.mjs';
import { magpieDoze, MAGPIE_DOZE_AT } from './laundromat.duct-towel.mjs';
import { hookedHanger, HOOKED, HOOKED_AT, HOOK_PIVOT } from './laundromat.hanger.mjs';

/** 둥지 위 조는 까치 20×18 상자 왼쪽 위. 부리 끝(상자 19열·10줄) = (229, 36), 배 아래 끝(16줄) y 42 = 둥지 계획(196,41 29×12) 윗줄 + 1 */
export const DOZE_ON_NEST = { x: 210, y: 26 };
/** 부리 끝 화면 자리. 갈고리 목 x와 같다 */
export const DOZE_BEAK_TIP = { x: DOZE_ON_NEST.x + 19, y: DOZE_ON_NEST.y + 10 };
/** 문 옷걸이가 걸린 옷걸이(H5)보다 위에 있는 px = R1 `fall_hook` 떨어지는 거리 */
export const HELD_LIFT = HOOK_PIVOT.y - (DOZE_BEAK_TIP.y + 1);
/** 문 옷걸이 상자(HOOKED 51×41) 왼쪽 위 */
export const HELD_AT = { x: HOOKED_AT.x, y: HOOKED_AT.y - HELD_LIFT };
export const HELD_BOX = { ...HELD_AT, w: HOOKED.w, h: HOOKED.h };
export const DOZE_Z_COLOR = C.dusk;

/**
 * 자는 까치 + 문 세모 옷걸이. 옷걸이 → 까치 순서로 찍는다(부리·가슴 ink가 옷걸이 외곽선 위에 온다).
 * @param {import('../lib/pixel.mjs').Image} img
 * @param {object} [o]
 * @param {number} [o.zLift] z만 위로(대기 반복 0~3, 0칸)
 * @param {boolean} [o.z] z를 그릴지
 */
export function magpieDozeHanger(img, { zLift = 0, z = true } = {}) {
  hookedHanger(img, HELD_AT.x, HELD_AT.y, 0, { head: false });
  magpieDoze(img, { dx: DOZE_ON_NEST.x - MAGPIE_DOZE_AT.x, dy: DOZE_ON_NEST.y - MAGPIE_DOZE_AT.y, z, zLift, zColor: DOZE_Z_COLOR });
}

/** 대기 반복 제안(v2 `DOZE_LOOP`와 같은 ms). 화면 JSON에서 Theo가 replay로 정한다 */
export const DOZE_HANGER_LOOP_MS = [700, 500, 500, 500];
