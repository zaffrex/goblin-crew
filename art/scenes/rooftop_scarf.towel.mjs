// 스테이지 4 `rooftop_scarf` 건조대의 마른 수건: 봉에 반 접혀 걸친 멈춘 모습(0칸, 장면 몫) (#1584).
//
// 왜 이 모양인가: 1배 흑백 이름 맞히기(#1584, Ben 12/15)에서 임시 네모 수건(18×16, 6px마다 세로 줄)이 "빨래 바구니·상자"로 읽혔다.
// 세로 줄이 널빤지처럼 보였다. 그래서 천으로 읽히게 하는 것 넷을 둔다:
//   ① 접힌 단이 봉 위로 2px만 올라와 봉을 덮는다(봉 양 끝만 수건 밖으로 나온다 = "걸쳤다"). 윗변은 거의 평평하게.
//   ② 봉 바로 밑 접힘 골은 양 끝 2px씩만(M) = 앞 자락이 접혀 내려온 자리. 폭 전체 줄이면 뚜껑 이음선으로 읽힌다(Kai #1626 리뷰).
//   ③ 앞 자락 아래 **가로** 단 띠(M·L·M)와 끝 술(한 칸 걸러 비움). 빨래방 N1·N3·N7과 같은 말이라 "수건"으로 이어 읽힌다.
//   ④ 뒤 자락은 **아래로** 나온다: 앞 자락 술 밑으로 뒤 자락 단(L)·술이 2줄 더 처지고, 오른쪽으로 2px 어긋난다(두 겹 = 반 접힘).
//      어긋남은 앞 자락이 끝난 아래 3줄만이다. 위까지 이어진 오른쪽 어두운 세로 띠는 광원 왼쪽 위(ADR-0007 3-3)에서 "상자 옆면"으로 읽혀 뺐다(Kai #1626 리뷰).
//      앞 자락은 아래로 1px 벌어져 빳빳한 판으로 안 보이게.
// 세로 줄은 넣지 않는다.
// T10(プピ가 불어도 안 날아감)의 이유도 이 그림이 말한다: 반 접혀 양쪽 무게로 걸쳐 있어서 안 날아간다(빨래집게는 없앴다, Kai·Luna #1584 판정).
//
// 색: 마른 수건 tealL(Y188) 몸 + tealM(Y132) 골·단·뒤 자락 + aqua(Y233) 반사(왼쪽 위). 뒤 난간 벽 cotton(Y222)과 34 차 + ink 외곽선.
// 젖은 색은 이 자리에 없다(젖은 수건은 건조대에 다시 안 걸린다).
// 쭉이가 집는 물건이라 바깥 1px ink 외곽선(ADR-0007 3-1)을 outlined()가 두른다.
//
// 아직 빌드(art/build.mjs)에 넣지 않는다: 화면 JSON과 물건 시트가 같이 들어가는 PR에서 붙인다(배포 번들 밖).
// 쓰는 곳: docs/design/screens/rooftop_scarf-name-test.mjs (1배 흑백 이름 맞히기 사진)

import { C, Image } from '../lib/pixel.mjs';
import { stamp, outlined } from '../lib/texture.mjs';
import { RACK } from './rooftop_scarf.mjs';

const KEY = { L: C.tealL, M: C.tealM, A: C.aqua };

// 왼쪽 위 = (RACK_TOWEL_AT.x, RACK_TOWEL_AT.y). 3번째 줄(dy 2)이 봉 윗줄(RACK.bar)이다.
const RACK_TOWEL_ROWS = [
  '..AALLLLLLLLLLLM....', // 접힌 단 윗변: 봉 위로 2px만, 거의 평평(둥근 지붕이면 빵·투구로 읽힘)
  '.AALLLLLLLLLLLLLM...',
  '.LLLLLLLLLLLLLLLM...', // 봉 두 줄을 덮는다
  '.LLLLLLLLLLLLLLLM...',
  '.MMLLLLLLLLLLLLMM...', // 접힘 골은 양 끝만(폭 전체 줄이면 뚜껑 이음선으로 읽힘)
  '.ALLLLLLLLLLLLLLM...',
  '.LLLLLLLLLLLLLLLM...',
  'LLLLLLLLLLLLLLLLM...', // 아래로 1px 벌어짐(천이 처짐)
  'LLLLLLLLLLLLLLLLM...',
  'LLLLLLLLLLLLLLLLM...',
  'LLLLLLLLLLLLLLLLM...',
  'MMMMMMMMMMMMMMMMM...', // 앞 자락 단 띠 M
  'LLLLLLLLLLLLLLLLM...', // 앞 자락 단 띠 L
  'MMMMMMMMMMMMMMMMM...', // 앞 자락 단 띠 M
  'L.LMLMLMLMLMLMLMLMM.', // 앞 자락 술. 사이로 뒤 자락(M)이 보이고, 뒤 자락은 오른쪽으로 2px 어긋나 나온다
  '..LLLLLLLLLLLLLLLLM.', // 뒤 자락 단(L): 앞보다 2줄 아래 = 두 겹
  '...M.M.M.M.M.M.M.M..', // 뒤 자락 술
];
export const RACK_TOWEL_W = RACK_TOWEL_ROWS[0].length;
export const RACK_TOWEL_H = RACK_TOWEL_ROWS.length;
/** 그림 왼쪽 위(외곽선 뺀). 봉 윗줄이 dy 2에 오게 둔다. x는 옛 임시 수건 상자(148)보다 1px 왼쪽(아래 벌어짐 몫). */
export const RACK_TOWEL_AT = { x: 147, y: RACK.bar - 2 };

/** 앞 자락이 봉 밑에서 갈라지는 줄(dy). T10 펄럭(`towel.flap_pinned`)은 이 줄부터 아래만 옆으로 민다. */
export const RACK_TOWEL_SWAY_FROM = 7;

/**
 * 봉에 반 접혀 걸친 마른 수건(멈춘 모습, 0칸). 화면 크기 그림, 외곽선 포함.
 * sway = 앞 자락이 처지는 줄(dy 7)부터 아래를 오른쪽으로 민 px(T10 바람에 펄럭, 0칸). 봉 위 접힌 단은 그대로라 "걸쳐서 안 날아간다".
 */
export function rackTowel(w, h, { sway = 0 } = {}) {
  const t = new Image(w, h);
  const rows = RACK_TOWEL_ROWS.map((r, i) => (i >= RACK_TOWEL_SWAY_FROM && sway > 0 ? '.'.repeat(sway) + r.slice(0, r.length - sway) : r));
  stamp(t, RACK_TOWEL_AT.x, RACK_TOWEL_AT.y, rows, KEY);
  return outlined(t);
}
