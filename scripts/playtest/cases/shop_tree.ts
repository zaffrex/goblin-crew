// `shop_tree`(스테이지 5) 사례(#1585, Mia 묶음 전 B' 사진 셈 + 정답지 그림 줄 준비).
// 설계 `docs/design/screens/shop_tree.md` 1절 정답 길 R1~R8, 3-1절 B' 자리, 4-2절 첫 시도 T1~T6, 5절 정답지 그림 줄.
// 사례 ID 앞머리: `aha-N`(정답 길 N번째 행동, `frames.ts --only aha`), `try-`(4-2절 첫 시도), `enter`.
// B' 판정은 `--no-bubble` 모음에서 `aha-4-drop-spin`(★ R4) 셋업(before 칸) · 반전(물통 낙하 → 트리 회전 → 양말 날아감)을 본다.
// R4 트리 3바퀴(`tree.spin` + `tree.spin_more` = 72틱)는 엔진 #1687(#1685) 머지 뒤 브라우저에서 나온다. 그 전 배포본은 2바퀴로 찍힌다.
import type { Action } from '../../../src/core/puzzle/types.ts';
import type { FrameCase } from './types.ts';

/** 1절 정답 길(= 화면 JSON `solution`). 사례마다 앞 N개를 `pre`로 쓴다. */
const STEP: Action[] = [
  { char: 'ppik', verb: 'squeak', target: 'mailbox' },
  { char: 'jjuk', verb: 'stretch', target: 'plug' },
  { char: 'jjuk', verb: 'item', target: 'bucket', item: 'plug' },
  { char: 'mukjik', verb: 'stomp', target: 'bucket' },
  { char: 'mukjik', verb: 'stomp', target: 'sock_awning' },
  { char: 'ppik', verb: 'squeak', target: 'mailbox' },
  { char: 'jjuk', verb: 'stretch', target: 'sock_floor' },
  { char: 'jjuk', verb: 'item', target: 'bucket', item: 'sock_floor' },
];
/** 정답 길 앞 n개. */
const upTo = (n: number): Action[] => STEP.slice(0, n);

const CASES: FrameCase[] = [
  { id: 'enter', why: '진입: 트리 꼭대기 분홍 양말 두 짝(10×13 L자 + 실), 트리에 감긴 전구 줄이 우체통 투입구로 들어감, 차양 끝에 기운 물통이 처음부터 다 보이는가' },

  // 1절 정답 길. 5절 정답지 그림 줄(원인이 행동 전 그림에 보이나)은 `before` 칸으로 본다.
  { id: 'aha-1-mailbox-plug', action: STEP[0], says: 'shop_tree.mailbox_squeak_plug', why: 'R1(떨림·속 빈 우체통): プピッ → 우체통 rattle 2px(200ms)이 플러그 빠짐보다 먼저 → 플러그가 투입구에서 바닥으로. before 칸에서 투입구에 꽂힌 줄 끝이 보이는가' },
  { id: 'aha-2-plug-pick', pre: upTo(1), action: STEP[1], why: '집기: 바닥 플러그가 장대 끝으로(14×8, 꼬리가 줄과 끊겨 보이지 않나, Theo #1681 우려)' },
  { id: 'aha-3-bucket-tie', pre: upTo(2), action: STEP[2], why: 'R3(줄 · 물통에 걸기): 늘어진 줄 → 트리 축 나가는 점(196,132)에서 물통 손잡이까지 팽팽한 곧은 줄 N4. 물통 기울기는 그대로인가' },
  {
    id: 'aha-4-drop-spin',
    pre: upTo(3),
    action: STEP[3],
    every: 100,
    why: "R4 ★ B'(3-1절): 셋업 = 꼭대기 대롱 양말 + 팽팽한 줄 + 차양 끝 물통(before) / 반전 = 물통 낙하·줄 당김(cord_pull) → 트리 팽이 회전, 양말 수평 프로펠러 → 사방으로 날아감 + 장식 튐. 말풍선 끄고도 낙하 → 당김 → 회전 순서가 그림인가",
  },
  { id: 'aha-5-sock-awning', pre: upTo(4), action: STEP[4], every: 100, says: 'shop_tree.sock_awning_stomp', why: 'R5(흔들림·걸쳐짐): 쿵 → 차양 끝 양말이 미끄러져 밑 물통에 쏙(발끝만). 즈시가 발 x 262에 서서 물통을 안 가리는가(#1688)' },
  { id: 'aha-6-mailbox-sock', pre: upTo(5), action: STEP[5], says: 'shop_tree.mailbox_squeak_sock', why: 'R6(떨림, R1과 같음): 투입구에 발끝만 내민 양말이 떨려 바닥에. before 칸에서 투입구 발끝이 보이는가' },
  { id: 'aha-7-sock-pick', pre: upTo(6), action: STEP[6], why: '집기: 바닥 양말이 장대 끝으로(14×9)' },
  { id: 'aha-8-clear', pre: upTo(7), action: STEP[7], every: 150, says: 'shop_tree.clear_put', why: "R8 클리어: 짝이 든 물통에 남은 한 짝 → 물통 속 두 짝(N9'). H6 8초 안" },

  // 4-2절 첫 시도. 정답 예고편이 아닌지, 말풍선이 단서를 가리지 않는지(기본 모음) 본다.
  { id: 'try-t1-tree-reach', action: { char: 'jjuk', verb: 'stretch', target: 'tree' }, says: 'shop_tree.tree_reach', why: 'T1: 장대가 전구 줄에 엉켜 트리가 받침대째 끌려 돌다 되돌아옴(tug_spin). "트리가 돈다"만 슬쩍 보이는가' },
  { id: 'try-t2-tree-stomp', action: { char: 'mukjik', verb: 'stomp', target: 'tree' }, says: 'shop_tree.tree_stomp', why: 'T2: 쿵 → 유리 장식만 우수수(burst_short), 양말 그대로. 기본 모음에서 말풍선이 꼭대기 양말을 가리지 않는가(#1684 말풍선 16px 넓어짐)' },
  { id: 'try-t3-mailbox-reach', action: { char: 'jjuk', verb: 'stretch', target: 'mailbox' }, why: 'T3: 집게가 투입구보다 두꺼워 탁 막힘 + 우체통 rattle. 줄 끝 그대로' },
  { id: 'try-t4-tree-pull', pre: upTo(2), action: { char: 'jjuk', verb: 'item', target: 'tree', item: 'plug' }, says: 'shop_tree.tree_pull', why: 'T4: 플러그 든 채 트리 → 덜컥 한 칸(jolt) + ノビー 꼬꾸라짐(bump_bottom). "당기면 돈다, 손힘은 모자람"' },
  { id: 'try-t5-bucket-drop', action: { char: 'mukjik', verb: 'stomp', target: 'bucket' }, says: 'shop_tree.bucket_drop', why: 'T5: 묶기 전 쿵 → 물통만 떨어져 바닥에 섬(fall). R4 예고가 "물통이 떨어진다"까지만인가' },
  { id: 'try-t6-sock-awning-reach', pre: upTo(4), action: { char: 'jjuk', verb: 'stretch', target: 'sock_awning' }, says: 'shop_tree.sock_awning_reach', why: 'T6: R4 뒤 차양 끝 양말만 튐. 말풍선이 R5 받는 물통을 안 가리는가(#1761, M1에서 오른쪽 옆 자리가 들어가려면 줄마다 7자 이하)' },
];

export default CASES;
