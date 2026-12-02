// 빨래방 v3 「カササギとハンガー」 까치 ギャッ 부리 벌림 1칸 (#1181, docs/design/screens/laundromat-v3-story.md 7-1절, 15칸 중 7칸째).
// 쓰는 곳 둘(같은 그림, 자리만 옮겨 찍기):
//   R1 `magpie.gya`: 자던 까치가 プピッ에 놀라 「ギャッ!」 → 부리가 벌어져 물던 세모 옷걸이가 떨어진다. 떨어지는 옷걸이는
//     이 칸에 안 넣고 옷걸이 물건 anim `fall_hook`이 그린다(7-2 R1, 옷걸이가 한 틱 두 개로 안 보이게). 그래서 부리는 비어 있다.
//   R6 `magpie.gya_basket`: 바구니 자리(앉은 까치 상자 231,134 20×18, 결정 584e8abb)에 같은 칸, 16ms hold(결정 efe78680).
//   R1과 R6이 같은 부리 벌림 그림이라 원인 낱말 "부리를 벌림"을 그림으로 두 번 본다(7-1 (c)).
// 몸(목 아래 y 7~17)은 깬 까치 `MAGPIE.smug` 몸을 그대로 쓴다(재사용). 손그림은 머리 7줄뿐이다.
//   smug는 부리를 오른쪽 위로 치켜든 사선 하나다. ギャッ은 그 사선을 위아래 두 턱으로 쪼개 V로 벌리고, 그 사이를 pink 입속으로 채운다.
//   1배 20px에서 "부리 1px 벌림"(#530 교훈)으로는 안 읽혀서 입속을 2~4px 폭 쐐기로 칠했다: 위턱 끝 (16~18,1), 아래턱 끝 lav (18,6).
//   눈은 반쯤 감은 눈꺼풀(dusk) 없이 흰 눈 2×2 + 검은 눈동자 1px로 동그랗게 뜬다(뻔뻔한 smug → 깜짝). 정수리 깃 두 가닥이 쭈뼛 선다.
// 오른쪽(사람들이 오는 쪽)을 본다. 좌우 뒤집기(`flip`)는 상자 가운데 세로줄로 0칸이다(magpieSit과 같은 축).
// 아직 빌드(art/build.mjs)에 연결하지 않았다. v3 화면 JSON 뒤에 물건 시트에 붙인다(결정 90a1246f).
// 미리보기·검사: node docs/design/screens/laundromat-v3-gya-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { stamp } from '../lib/texture.mjs';
import { MAGPIE, MAGPIE_LEGEND } from './magpie_nest.objects.mjs';

/** 깬 까치 몸이 시작하는 줄(이 줄부터 아래는 smug 그대로) */
export const GYA_BODY_FROM = 7;
const GYA_HEAD = [
  '.........k..k.......',
  '..........k.k...kkk.',
  '..........kkkk.kkbk.',
  '.........kkkkkkkrr..',
  '.........keekkkrrrr.',
  '.........keWkkkrr...',
  '..........kkkkkkkkb.',
];
/** ギャッ 20×18. r = 입속 pink, W = 놀란 눈동자(ink). 나머지 글자는 MAGPIE_LEGEND */
export const MAGPIE_GYA = [...GYA_HEAD, ...MAGPIE.smug.slice(GYA_BODY_FROM)];
export const GYA_LEGEND = { ...MAGPIE_LEGEND, r: C.pink, W: C.ink };
export const MAGPIE_GYA_BOX = { w: 20, h: 18 };

/**
 * ギャッ 부리 벌림 한 장. (x, y) = 20×18 상자 왼쪽 위(앉은 까치 상자와 같은 기준).
 * flip: 상자 가운데 세로줄로 좌우 뒤집기(0칸).
 */
export function magpieGya(img, x, y, { flip = false } = {}) {
  const t = new Image(MAGPIE_GYA_BOX.w, MAGPIE_GYA_BOX.h);
  stamp(t, 0, 0, MAGPIE_GYA, GYA_LEGEND);
  img.blit(t, x, y, flip ? { flipAx: MAGPIE_GYA_BOX.w / 2 } : {});
}
