// `rooftop_scarf`(스테이지 4) 사례(#1584, Mia 묶음 #1673 시작 조건 ② B' 사진 셈 + 정답지 그림 줄).
// 설계 `docs/design/screens/rooftop_scarf.md` 1절 정답 길 R1~R8, 3-1절 B' 자리, 4절 첫 시도 일부, 5절 정답지 그림 줄.
// 사례 ID 앞머리: `aha-N`(정답 길 N번째 행동, `frames.ts --only aha`), `try-`(4절 첫 시도), `enter`.
// B' 판정은 `--no-bubble` 모음에서 `aha-7-wring`(★ R7) 셋업(before 칸) · 반전(처짐 + ズッシー 흠뻑)을 본다.
import type { Action } from '../../../src/core/puzzle/types.ts';
import type { FrameCase } from './types.ts';

/** 1절 정답 길(= 화면 JSON `solution`). 사례마다 앞 N개를 `pre`로 쓴다. */
const STEP: Action[] = [
  { char: 'mukjik', verb: 'stomp', target: 'basin' },
  { char: 'ppik', verb: 'squeak', target: 'pipe' },
  { char: 'jjuk', verb: 'stretch', target: 'towel' },
  { char: 'jjuk', verb: 'item', target: 'basin', item: 'towel' },
  { char: 'jjuk', verb: 'item', target: 'mat', item: 'towel' },
  { char: 'ppik', verb: 'squeak', target: 'scarf' },
  { char: 'mukjik', verb: 'stomp', target: 'mat' },
  { char: 'jjuk', verb: 'stretch', target: 'scarf' },
];
/** 정답 길 앞 n개. */
const upTo = (n: number): Action[] => STEP.slice(0, n);

const CASES: FrameCase[] = [
  { id: 'enter', why: '진입: 안테나 끝 스카프 펄럭(S1·S2 200·200ms), 탱크 가장자리에 걸친 대야, 관 끝 공, 건조대 수건, 건조대 밑 깔판이 처음부터 다 보이는가' },

  // 1절 정답 길. 5절 정답지 그림 줄(원인이 행동 전 그림에 보이나)은 `before` 칸으로 본다.
  { id: 'aha-1-basin-drop', action: STEP[0], says: 'rooftop_scarf.basin_drop', why: 'R1(흔들림·걸쳐짐): 쿵 → 탱크 가장자리에 걸친 대야가 곧게 떨어져 관 밑에 섬(착지 1px). before 칸에서 대야가 가장자리에 반쯤 걸쳐 보이는가' },
  { id: 'aha-2-pipe-pop', pre: upTo(1), action: STEP[1], why: 'R2(떨림·막힌 관): プピッ → 관 떨림 → 공이 빠져 대야에 퐁당 → 물 참 + 공 둥둥(`basin.fill` with). before 칸에서 관 끝 공이 보이는가' },
  { id: 'aha-3-towel-pick', pre: upTo(2), action: STEP[2], why: '집기: 건조대 수건이 장대 끝으로. 건조대에 수건이 안 남는가' },
  { id: 'aha-4-towel-soak', pre: upTo(3), action: STEP[3], why: 'R4(물·담그기): 든 수건을 물 찬 대야에 → 흠뻑(색 + 물방울). before 칸에서 대야에 물이 찬 게 보이는가' },
  { id: 'aha-5-towel-lay', pre: upTo(4), action: STEP[4], why: 'R5(깔판 = 건조대 밑): 흠뻑 수건을 깔판에 깖(`mat.lay`) → 웅덩이. 깔판과 건조대가 위아래로 붙어 읽히는가' },
  { id: 'aha-6-scarf-blow', pre: upTo(5), action: STEP[5], why: 'R6(바람·가벼움): プピ 바람 → 안테나 스카프가 건조대로 날아감(`fly_to_rack`). 스카프가 깔판 바로 위에 걸리는가' },
  {
    id: 'aha-7-wring',
    pre: upTo(6),
    action: STEP[6],
    every: 100,
    why: "R7 ★ B'(3-1절): 셋업 = 흠뻑 수건 + 바로 위 펄럭 스카프(before) / 반전 = 물 튐 S6·S7 → ∩ 처짐 S3 + 짠 ズッシー 흠뻑. 말풍선 끄고도 셋업·반전 둘 다 그림인가, 처짐이 펄럭과 실루엣으로 갈리는가",
  },
  { id: 'aha-8-take', pre: upTo(7), action: STEP[7], every: 150, why: 'R8 클리어: 처진 스카프를 장대로 집기 → 장대 끝에서 뚝뚝(S3 잘라 씀 + prop wet). H6 8초 안' },

  // 4절 첫 시도(B' 반전이 T5·T6에서 먼저 보이는지, "또 같은 거" 우려용).
  { id: 'try-t1-flee', action: { char: 'jjuk', verb: 'stretch', target: 'scarf' }, why: 'T1: 장대가 닿기 직전 스카프가 휙 → 다음 자리(`flee`, 바람 선). "가벼워서 날린다"가 그림으로 읽히는가' },
  {
    id: 'try-t7-pipe-spill',
    action: { char: 'ppik', verb: 'squeak', target: 'pipe' },
    says: 'rooftop_scarf.pipe_spill',
    why: 'T7(ADR-1801 P2, #1584): 대야가 아직 탱크 위일 때 プピ × 관 → 공이 빠져 물이 바닥에 쏟아짐(`pipe_spill`). 끝 모습에서 관 밑 웅덩이 + 공이 보이고 대야는 탱크 위 그대로인가. 12/24 요청 그림은 `--no-bubble --mouse-out` 첫 `idle` 칸',
  },
  { id: 'try-f2-tank-reach', action: { char: 'jjuk', verb: 'stretch', target: 'tank' }, why: 'F2(#1747): 탱크 몸 × 장대 = T8 거울. 오른쪽(+1)을 보고 장대가 탱크 다리 앞으로 올라가는가, 말풍선이 대야를 안 덮는가(Luna 잰 값: 대야 0~1%, 탱크 몸 ⚠️ 63~78%)' },
  {
    id: 'try-t6-wring-empty',
    pre: upTo(5),
    action: { char: 'mukjik', verb: 'stomp', target: 'mat' },
    every: 100,
    why: 'T6: 스카프가 건조대에 없을 때 깔판 쿵 → 빈 건조대에 물 튐 + ズッシー 흠뻑. R7보다 먼저 보면 ★ 새 웃음이 처짐 하나로 줄어드는가(3-1절 덤)',
  },
  {
    id: 'try-f7-towel-pipe-dry',
    pre: STEP.slice(2, 3),
    action: { char: 'jjuk', verb: 'item', target: 'pipe', item: 'towel' },
    says: 'rooftop_scarf.towel_pipe_dry',
    why: 'F7(8-2절): 든 마른 수건을 막힌 관에 → 한 방울도 안 나옴. 11/10자 말풍선이 관 끝 공·대야를 안 덮는가, ノビー 얼굴 덮임이 안 느는가(Luna cover.ts D1·D4·M3·M1)',
  },
  {
    id: 'try-f7-towel-basin-up',
    pre: STEP.slice(2, 3),
    action: { char: 'jjuk', verb: 'item', target: 'basin', item: 'towel' },
    says: 'rooftop_scarf.towel_basin_empty',
    why: 'F7(8-2절): 든 마른 수건을 탱크 위 빈 대야에(`basin.down: false`) → `towel_basin_empty` 재사용. 장대를 위로 뻗은 자리에서 말풍선이 대야·관 끝 공·ノビー 얼굴을 덮지 않는가(Luna #1745 합친 판 "안 잰 것" 줄). `standX.item` 214: 대야 왼쪽에 서서 오른쪽을 보고, 든 수건이 대야 밑(x 233)에 오는가',
  },
  {
    id: 'try-f7-towel-tank-up',
    pre: STEP.slice(2, 3),
    action: { char: 'jjuk', verb: 'item', target: 'tank', item: 'towel' },
    says: 'rooftop_scarf.towel_basin_empty',
    why: 'F7 거울(#1747): 든 수건으로 탱크 몸 → 대야와 같은 자리(`standX.item` 214, 오른쪽 봄)·같은 말풍선인가(Luna #1745 로컬 사례)',
  },
  {
    id: 'try-put-r4',
    pre: upTo(3),
    action: { char: 'jjuk', verb: 'item', item: 'towel', target: 'towel' },
    why: '12/24 전 고침 ③④(#1584, 묶음 3-2 덫 자리): 대야가 내려와 물이 찬 채 마른 수건을 든 ノビー가 골라진 자기 얼굴을 또 누름 → 내려놓기 + `{item}、ここ置いとくで`(`char.jjuk.put`, 글 파일이 있어야 떠서 `says`는 안 씀 · `cases.test.ts`가 놓기 사례마다 손이 비었는지와 이 줄을 봄). 말풍선이 물 찬 대야를 덮지 않는가(Luna #1809 잰 값: 대야 네 화면 0%, D4 세로 관 윗부분 5% · 관 끝 공 자리는 보임), 놓인 수건 테두리가 보이는가',
  },
];

export default CASES;
