// ADR-0761 H5·H6를 배포 순서 화면 전부에서 CI로 막는다 (#1294, 진마씨 12/4 제안 4).
// "H5·H6 길이는 이미 두 번 넘었으니, 찾아보길 기다리지 말고 검사로 막자." 넘은 예: #1189, #1209(R4 108틱·R6 102틱).
//
// H5(중간 성공 엉뚱함은 담백한 판보다 1.5초 = 90틱 안):
//   - 잴 규칙 = `solution` 리플레이에서 맞은 규칙 + 퍼즐 상태(플래그·물건·손)를 바꾸는 규칙. 클리어 규칙(H6)·`decoy.`·게이지만 바꾸는 규칙은 뺀다.
//     빨래방 선제 길(`magpie_bribe`·`gap_hook_keep`·`hanger_shake_dryer`)도 들어간다. 정답 밖 규칙은 BFS 최단 길로 간다.
//   - 담백한 판은 데이터가 아니라 아래 표 `H5_PLAIN`에 적는다(Kai 정의, #1294 2026-12-04 코멘트, 결정 ff3c61eb를 모든 화면으로 넓힘).
//     표에 없는 show 줄은 전부 덧붙임이다. 그래서 정답 규칙에 농담 한 줄을 더하면 따로 적지 않아도 덧붙임으로 잡힌다.
//   - 표에 없는 잴 규칙이 생기면 실패한다("담백한 판 분류 없음"). 새 화면·새 고리가 조용히 빠지지 않는다.
//   - 재는 법: 같은 길을 두 번 돌린다. 원래 규칙 한 번, show를 표의 줄로만 줄이고 말풍선을 그 줄만 남긴 규칙 한 번.
//     마지막 탭 → 대기열 빔 틱의 차이가 90 이하면 통과. 칸 신호로 겹치는 줄이 있어 줄 길이를 더하는 셈보다 정확하다. 처음 볼 때만 잰다.
// H6(클리어 처음 볼 때 카드까지 8초 = 480틱 안, `park_fountain`만 12초 = 720틱 예외): `solution` 마지막 탭 → 대기열 빔. 마우스·터치 둘 다.
//
// 표를 바꾸는 PR은 Luna나 Theo가 "이 줄을 빼도 원인이 화면에 보이나"를 리뷰한다(기준: Mia 관문 원인 낱말 칸, 결정 57978517).
// 덧붙임을 담백한 판으로 옮겨 적으면 이 검사가 그냥 통과하기 때문이다(Kai 우려, #1294).
//
// 한계: JSON 단계에서 잡는다. 설계·이야기 글 단계에서 넘는 것(#1209)은 못 잡는다. 그쪽은 #1290(ADR 규칙을 설계 글 경로에 띄우기).
// 엔진과 같은 재료를 쓴다: 물건 시트 메타, 캐릭터 시트 메타, `ja.json`, prop-fx 메타(`laundromat-timing.test.ts` H6와 같음).

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { TICK_MS } from "../../src/core/config";
import { CHARACTERS } from "../../src/core/characters";
import { stateKey } from "../../src/core/puzzle/bfs";
import { screenHost } from "../../src/core/puzzle/check";
import { step } from "../../src/core/puzzle/step";
import {
  isDoHere,
  type Action,
  type CharactersData,
  type PuzzleState,
  type RuleDef,
  type RuleShowItem,
  type WithStart,
  type ScreenData,
} from "../../src/core/puzzle/types";
import {
  createScene,
  HOP,
  isBusy,
  sceneLayout,
  sceneTap,
  sceneTick,
  type SceneData,
  type SceneState,
} from "../../src/core/scene";
import { parseSceneArt } from "../../src/core/sceneArt";
import { parseSpriteMeta } from "../../src/core/sprite";
import { parsePropFxMeta } from "../../src/core/propFx";
import { planAction, type Input } from "../../scripts/playtest/plan";
import { startleCut, startleSnap, stillBusy } from "../../src/core/testkit";

const ROOT = join(import.meta.dirname, "..", "..");
const load = <T>(...p: string[]): T =>
  JSON.parse(readFileSync(join(ROOT, ...p), "utf8")) as T;

/** ADR-0761 H5: 1.5초. */
const H5_TICKS = Math.round(1500 / TICK_MS);
/** ADR-0761 H6: 8초. */
const H6_TICKS = Math.round(8000 / TICK_MS);
/** 곁 놀람 한 번 길이(틱, 메시지용): 공중 + 붙들기 + 착지. */
const STARTLE_TICKS = Math.round(
  (HOP.startle.airMs + HOP.startle.stayMs + HOP.startle.landMs) / TICK_MS,
);
/** ADR-0761 H6 예외: `park_fountain` 12초. */
const H6_EXCEPT_TICKS: Record<string, number> = {
  park_fountain: Math.round(12000 / TICK_MS),
};

/**
 * 담백한 판 표(Kai 정의). 키 `화면/규칙 id`, 값은 담백한 판에 남길 show 줄.
 * - `anim:<대상>.<이름>`(대상은 show에 적힌 그대로, `@자리` 포함), `fx:<효과>@<대상>`.
 * - `say:<글 키>#<n>`은 그 글의 n번째 줄만 남긴다(나머지 줄 글자는 덧붙임). `#` 없으면 통째. 글 키는 첫 볼 때 글(배열이면 첫 칸).
 * - `{ "do": "here" }`는 늘 남는다.
 * - `skip: 이유`는 재지 않는다(되돌리는 규칙 등).
 * 같은 줄이 두 번 있으면(예: `quack_text` ×2) 둘 다 같은 쪽이다.
 */
const H5_PLAIN: Record<string, string[] | { skip: string }> = {
  // ── 화면 1 `magpie_nest`
  "magpie_nest/magpie_squeak_down": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "anim:magpie.fly_down",
    "say:magpie_nest.squeak_down#1",
  ],
  "magpie_nest/seesaw_launch": [
    "anim:mukjik.seesaw_stomp",
    "fx:stomp_text@mukjik",
    "anim:seesaw_right.plank_bounce",
    "anim:@seesaw_left.launch_to_hook",
    "say:magpie_nest.launch#2",
  ],
  "magpie_nest/magpie_stomp_back": {
    skip: "까치를 둥지로 되돌리는 규칙. 중간 성공 박자가 아니다",
  },
  // ── 화면 2 `park_fountain`
  "park_fountain/duck_alarm": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "anim:keeper.wake_quiet",
    "say:park_fountain.keeper_wake",
    "anim:keeper.clean_time",
    "anim:fountain.water_off",
  ],
  // v2(#802, 설계 #1437 3절 "담백한 판" 칸, 고침 5: H5 넘은 넷은 대사 한 줄을 담백한 판에 남김 `say:키#줄`). S2 pigeons_perch·pigeons_stomp_perch는 v2에서 상태를 안 바꿔(T9) 잴 규칙이 아니다.
  "park_fountain/bag_puff": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "fx:wind_up@ppik",
    "anim:bag.fall",
    "say:park_fountain.bag_puff#2",
  ],
  "park_fountain/bag_shake": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:bag.fall",
    "say:park_fountain.bag_shake#1",
  ],
  "park_fountain/bag_pop": ["anim:mukjik.common.stomp", "fx:stomp_text@mukjik", "anim:bag.pop", "fx:pan_text@crumbs"],
  "park_fountain/crumbs_pick": ["anim:jjuk.common.pick"],
  "park_fountain/crumbs_put": ["anim:jjuk.common.put"],
  "park_fountain/crumbs_rim": ["anim:jjuk.common.put"],
  "park_fountain/crumbs_drop_rim": ["anim:jjuk.common.reach_wobble", "anim:crumbs_rim.drop", "say:park_fountain.crumbs_drop_rim#2"],
  "park_fountain/crumbs_puff_top": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "fx:wind_column@ppik",
    "anim:crumbs_rim.rise",
    "anim:floor.pigeons_perch",
    "anim:jacket.slide",
    "say:park_fountain.drop#2",
  ],
  // ── 화면 3 `laundromat`
  "laundromat/vend_coin": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:soap_vending.spill_coin",
    "say:laundromat.vend_coin#2",
  ],
  "laundromat/magpie_wake": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "anim:magpie.gya",
    "anim:magpie.fall_hook",
    "anim:magpie.fly_shelf",
    "say:laundromat.magpie_wake#2",
  ],
  "laundromat/hanger_shake": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "fx:rattle@dryer_3",
    "anim:dryer_3.duct_shake",
    "anim:hanger.drop",
    "say:laundromat.hanger_shake#2",
  ],
  // R2 셋째 길(세로 덕트, #1335). show가 hanger_shake_dryer와 같다.
  "laundromat/duct_shake": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "fx:rattle@dryer_3",
    "anim:dryer_3.duct_shake",
    "anim:hanger.drop",
    "say:laundromat.hanger_shake#2",
  ],
  "laundromat/hanger_shake_dryer": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "fx:rattle@dryer_3",
    "anim:dryer_3.duct_shake",
    "anim:hanger.drop",
    "say:laundromat.hanger_shake#2",
  ],
  "laundromat/hanger_flatten": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:hanger.flatten",
    "say:laundromat.hanger_flatten#2",
  ],
  // R4 + R4': 꼬리(peek~fly_basket)와 カシャン은 R6의 원인이라 담백한 판(Kai, 이야기 글 7-2 조건 3).
  // 도둑질 줄 `gap_hook_steal`은 R4' 결과를 알리는 가장 짧은 줄이라 담백한 판, 1.5초 셈 밖(결정 f817dacd).
  "laundromat/gap_hook": [
    "anim:jjuk.common.stretch",
    "anim:jjuk.pull_back",
    "anim:gap.hook_drag",
    "anim:gap.lean",
    "say:laundromat.gap_hook#1",
    "anim:gap.lean_glint",
    "anim:magpie.peek",
    "anim:magpie.snatch",
    "anim:gap.lean_fall",
    "fx:clatter_text@gap",
    "say:laundromat.gap_hook_steal",
    "anim:magpie.fly_basket",
  ],
  "laundromat/gap_hook_keep": [
    "anim:jjuk.common.stretch",
    "anim:jjuk.pull_back",
    "anim:gap.hook_drag",
    "anim:gap.lean",
    "say:laundromat.gap_hook#1",
    "anim:gap.lean_fall",
    "anim:gap.key_fall",
    "fx:clatter_text@gap",
  ],
  "laundromat/magpie_trade": [
    "anim:jjuk.common.stretch",
    "anim:magpie.gya_basket",
    "anim:magpie.key_drop",
    "anim:magpie.bite_coin",
    "say:laundromat.magpie_trade#1",
  ],
  "laundromat/magpie_bribe": [
    "anim:jjuk.common.stretch",
    "anim:magpie.gya_basket",
    "anim:magpie.bite_coin",
    "say:laundromat.magpie_bribe#2",
  ],
  "laundromat/hanger_pick": ["anim:jjuk.common.pick"],
  "laundromat/hanger_put": ["anim:jjuk.common.put"],
  "laundromat/coin_pick": ["anim:jjuk.common.pick"],
  "laundromat/coin_put": ["anim:jjuk.common.put"],
  "laundromat/key_pick": ["anim:jjuk.common.pick"],
  "laundromat/key_put": ["anim:jjuk.common.put"],
  // ── 스테이지 4 `rooftop_scarf`(PENDING, Theo 초안 12/15 → Kai 확인). 대사는 결과를 말하는 줄만 남긴다(빨래방과 같은 셈).
  // 스카프가 달아남(ノビー·プピ 첫 시도 셋 × 자리 셋): 능력 + 날아감 + 첫 줄. 둘째 줄이 덧붙임.
  "rooftop_scarf/scarf_flee": [
    "anim:jjuk.common.reach_wobble",
    "fx:stretch_text@jjuk",
    "anim:scarf.fly_to_rack",
    "say:rooftop_scarf.scarf_flee#1",
  ],
  "rooftop_scarf/scarf_flee_rack": [
    "anim:jjuk.common.stretch",
    "anim:scarf.fly_to_vent",
    "say:rooftop_scarf.scarf_flee#1",
  ],
  "rooftop_scarf/scarf_flee_vent": [
    "anim:jjuk.common.reach_wobble",
    "fx:stretch_text@jjuk",
    "anim:scarf.fly_to_antenna",
    "say:rooftop_scarf.scarf_flee#1",
  ],
  "rooftop_scarf/scarf_blow": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "fx:wind@ppik",
    "anim:scarf.fly_to_rack",
    "say:rooftop_scarf.scarf_blow#1",
  ],
  "rooftop_scarf/scarf_blow_rack": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "fx:wind@ppik",
    "anim:scarf.fly_to_vent",
    "say:rooftop_scarf.scarf_blow#1",
  ],
  "rooftop_scarf/scarf_blow_vent": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "fx:wind@ppik",
    "anim:scarf.fly_to_antenna",
    "say:rooftop_scarf.scarf_blow#1",
  ],
  "rooftop_scarf/scarf_dodge": [
    "anim:jjuk.common.stretch",
    "anim:scarf.fly_to_rack",
    "say:rooftop_scarf.scarf_dodge#1",
  ],
  "rooftop_scarf/scarf_dodge_rack": [
    "anim:jjuk.common.stretch",
    "anim:scarf.fly_to_vent",
    "say:rooftop_scarf.scarf_dodge#1",
  ],
  "rooftop_scarf/scarf_dodge_vent": [
    "anim:jjuk.common.stretch",
    "anim:scarf.fly_to_antenna",
    "say:rooftop_scarf.scarf_dodge#1",
  ],
  // R1 대야 떨굼: 두 줄이 한 문장(…たらいが / 落ちて、水がたまった。)이라 통째.
  "rooftop_scarf/basin_drop_fill": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:basin.drop_fill",
    "say:rooftop_scarf.basin_drop_fill",
  ],
  "rooftop_scarf/basin_drop": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:basin.drop",
    "say:rooftop_scarf.basin_drop#2",
  ],
  "rooftop_scarf/basin_shake_pipe_fill": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:basin.drop_fill",
    "say:rooftop_scarf.basin_drop_fill",
  ],
  "rooftop_scarf/basin_shake_pipe": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:basin.drop",
    "say:rooftop_scarf.basin_drop#2",
  ],
  // R2 관 울림: 떨림(`rattle`)이 정답지 R2 원인 낱말이라 담백한 판. `basin.fill`은 `pop_fill`에 with(#1663).
  "rooftop_scarf/pipe_spill_fill": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "fx:rattle@pipe",
    "anim:pipe.pop_fill",
    "anim:basin.fill",
    "say:rooftop_scarf.pipe_spill_fill#2",
  ],
  "rooftop_scarf/pipe_spill": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "fx:rattle@pipe",
    "anim:pipe.pop_spill",
    "say:rooftop_scarf.pipe_spill#2",
  ],
  "rooftop_scarf/towel_soak": [
    "anim:jjuk.common.stretch",
    "say:rooftop_scarf.towel_soak#2",
  ],
  "rooftop_scarf/towel_pick": ["anim:jjuk.common.pick"],
  "rooftop_scarf/towel_put": ["anim:jjuk.common.put"],
  "rooftop_scarf/towel_lay": [
    "anim:jjuk.common.stretch",
    "anim:mat.lay",
  ],
  "rooftop_scarf/towel_off_mat": [
    "anim:jjuk.common.stretch",
    "anim:mat.lift",
  ],
  // T5·T6 짜기 헛방: 위에 받을 게 없어 물이 ズッシー에게 돌아오는 게 결과·단서라 `common.wet`은 담백한 판, 둘째 줄(결과)만 남김(Kai 12/15).
  "rooftop_scarf/towel_wring_floor": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:towel.splash",
    "anim:mukjik.common.wet",
    "say:rooftop_scarf.towel_wring_floor#2",
  ],
  "rooftop_scarf/mat_wring_empty": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:mat.splash",
    "anim:mukjik.common.wet",
    "say:rooftop_scarf.mat_wring_empty#2",
  ],
  // `mat_wring_wet_scarf`: R7 ★ 뒤에만 닿아 늘 두 번째 판 → 짧은 판(설계 3-3, ADR-0761 H5). 물은 스카프가 받아 `wet` 없음.
  "rooftop_scarf/mat_wring_wet_scarf": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:mat.splash",
    "say:rooftop_scarf.mat_wring_wet_scarf#2",
  ],
  // R7 ★: 물 튐 → 스카프 처짐이 성공. ズッシー 흠뻑은 B' 반전 덧붙임(위에 스카프가 물을 받으니 자업자득, 78틱).
  "rooftop_scarf/mat_wring": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:mat.splash",
    "anim:scarf.droop",
  ],
  // ── 스테이지 5 `shop_tree`(PENDING, Kai 12/15, 설계 3-3). 능력 + 결과 anim + 결과를 말하는 줄만 남긴다.
  // R1 뱉기: 두 줄이 한 문장(ポストが / 何か吐き出しました)이라 통째. 떨림(`rattle`)이 정답지 R1 원인 낱말.
  "shop_tree/mailbox_squeak_plug": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "fx:wind@ppik",
    "anim:mailbox.rattle",
    "anim:plug.pop",
    "say:shop_tree.mailbox_squeak_plug",
  ],
  // R6 되받기: 첫 줄 `プピッ！`은 감탄이라 덧붙임, 둘째 줄(결과)만 남김.
  "shop_tree/mailbox_squeak_sock": [
    "anim:ppik.common.squeeze_chicken",
    "fx:squeak_text@ppik",
    "fx:wind@ppik",
    "anim:mailbox.rattle",
    "anim:sock_floor.pop",
    "anim:plug.slot_sock_rattle",
    "say:shop_tree.mailbox_squeak_sock#2",
  ],
  "shop_tree/plug_pick": ["anim:jjuk.common.pick"],
  "shop_tree/plug_put": ["anim:jjuk.common.put"],
  // R3 묶기: 대사 없음. 팽팽한 줄은 멈춘 모습(N4)이 말한다.
  "shop_tree/bucket_tie": ["anim:jjuk.common.stretch"],
  // R4 ★: 쿵 → 물통 낙하·줄 당김 → 한 바퀴 → 양말 날기·장식 튐. `tree.spin_more`(더 도는 바퀴)만 덧붙임(설계 3-3).
  "shop_tree/bucket_drop_spin": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:bucket.fall",
    "anim:tree.cord_pull",
    "anim:tree.spin",
    "anim:sock_awning.fly",
    "anim:sock_floor.fly_slot",
    "anim:tree.burst",
  ],
  // T5 물통만 떨어짐: 둘째 줄(결과)만 남김.
  "shop_tree/bucket_drop": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:bucket.fall",
    "say:shop_tree.bucket_drop#2",
  ],
  "shop_tree/bucket_rehang": {
    skip: "바닥 물통을 차양 끝에 다시 거는 되돌리기 규칙(T5 되돌림). 중간 성공 박자가 아니다",
  },
  // R5 차양 양말 쏙: 둘째 줄(결과)만 남김.
  "shop_tree/sock_awning_stomp": [
    "anim:mukjik.common.stomp",
    "fx:stomp_text@mukjik",
    "anim:sock_awning.slide",
    "anim:bucket.catch",
    "say:shop_tree.sock_awning_stomp#2",
  ],
  "shop_tree/sock_pick": ["anim:jjuk.common.pick"],
  "shop_tree/sock_put": ["anim:jjuk.common.put"],
  // R8' 한 짝 먼저: 첫 줄(결과)만 남기고 `もう片方はどこや`는 덧붙임.
  "shop_tree/bucket_sock_first": [
    "anim:jjuk.common.stretch",
    "say:shop_tree.sock_first#1",
  ],
};

/**
 * 지금 넘는 곳을 그 값으로 잠근다(조용히 빼지 않음). 더 길어지는 PR만 막는다. 줄면 이 값도 줄인다(아래 잠금 검사).
 * - `park_fountain/duck_alarm`: 11/23 설계 8절은 "S2 전 규칙 대비 +1.40초"로 쟀고, 이 정의는 "원인만 남긴 판 대비"라 기준이 다르다.
 *   스테이지 2는 진마씨 11/24 "뻔함"으로 멈춰 있어 지금 줄이지 않는다(Kai, #1294). 다시 열면 줄인다.
 */
const KNOWN_OVER: Record<string, number> = {
  // 화면 1 튜토리얼(M1 통과 판). 덧붙임 = 푸피 `common.shiver` 66틱 + 둘째 줄 にらまないで… 7자 56틱.
  "magpie_nest/magpie_squeak_down": 122,
  // 스테이지 2 멈춤. 오리 돌아보기·꽥 ×2·`swat_quick`·シーン·`fountain_off`가 원인만 남긴 판보다 330틱(5.5초).
  "park_fountain/duck_alarm": 330,
};

const ORDER_JSON = load<string[]>("content", "screens", "order.json");
/**
 * 아직 `order.json`에 없지만 미리 재는 새 판. ADR-1635로 order 줄은 진마씨께 요청하는 실행에서만 넣는다.
 * 그 전에 Mia 묶음이 돌면 판이 묶이니, H5·H6를 묶음 전에 같은 검사로 잠근다(#1584, 12/15).
 * 요청 PR에서 order.json에 넣을 때 여기서 뺀다(아래 검사가 알려 준다).
 */
const PENDING = ["rooftop_scarf", "shop_tree"];
const ORDER = [
  ...ORDER_JSON,
  ...PENDING.filter((id) => !ORDER_JSON.includes(id)),
];
const characters = load<CharactersData>("content", "characters.json");
const texts: Record<string, string> = Object.fromEntries(
  Object.entries(
    load<Record<string, unknown>>("content", "text", "ja.json"),
  ).filter((e): e is [string, string] => typeof e[1] === "string"),
);
const sprites = Object.fromEntries(
  CHARACTERS.map((c) => [
    c.id,
    parseSpriteMeta(load("public", "sprites", `${c.id}-base.json`)),
  ]),
);
const propFx = parsePropFxMeta(load("public", "ui", "prop-fx.json"));

function sceneDataOf(
  screen: ScreenData,
  t: Record<string, string> = texts,
): SceneData {
  return {
    screen,
    characters,
    art: parseSceneArt(load("public", "scenes", `${screen.id}-objects.json`)),
    sprites,
    texts: t,
    propFx,
  };
}

/** show 한 줄의 표 표기. `do: here`는 null(늘 남김). */
function showKey(item: RuleShowItem): string | null {
  if (isDoHere(item)) return null;
  if ("anim" in item) return `anim:${item.anim[0]}.${item.anim[1]}`;
  if ("fx" in item) return `fx:${item.fx[0]}@${item.fx[1]}`;
  const text = item.say[1];
  return `say:${Array.isArray(text) ? text[0] : text}`;
}

/** H5에서 잴 규칙 id. `solution`에서 맞은 규칙 + 플래그·물건·손을 바꾸는 규칙 − 클리어·`decoy.`. */
function stepRules(screen: ScreenData): string[] {
  const fired = new Set<string>();
  let s = screenHost(screen, characters).initial;
  for (const a of screen.solution ?? []) {
    const r = step(screen, s, a, characters);
    if (r.ruleId) fired.add(r.ruleId);
    s = r.state;
  }
  const changes = (r: RuleDef): boolean => {
    const d = r.do ?? {};
    return Boolean(d.set || d.give || d.take || d.pick || d.put);
  };
  const isClear = (r: RuleDef): boolean =>
    r.do?.set?.[screen.exitFlag] === true;
  return screen.rules
    .filter(
      (r) =>
        !r.id.startsWith("decoy.") &&
        !isClear(r) &&
        (fired.has(r.id) || changes(r)),
    )
    .map((r) => r.id);
}

/** 처음부터 그 규칙이 맞는 행동까지(마지막이 그 행동). `solution`에서 맞으면 그 앞부분, 아니면 BFS 최단. */
function pathTo(screen: ScreenData, ruleId: string): Action[] | null {
  const host = screenHost(screen, characters);
  let s = host.initial;
  const sol = screen.solution ?? [];
  for (let i = 0; i < sol.length; i++) {
    const r = step(screen, s, sol[i]!, characters);
    if (r.ruleId === ruleId) return sol.slice(0, i + 1);
    s = r.state;
  }
  const parent = new Map<string, { from: string; a: Action } | null>([
    [stateKey(host.initial), null],
  ]);
  const queue: PuzzleState[] = [host.initial];
  while (queue.length) {
    const cur = queue.shift()!;
    const k = stateKey(cur);
    if (host.isClear(cur)) continue;
    for (const a of host.actions(cur)) {
      const r = step(screen, cur, a, characters);
      if (r.source === "invalid") continue;
      if (r.ruleId === ruleId) {
        const path: Action[] = [a];
        for (let p = parent.get(k); p; p = parent.get(p.from))
          path.unshift(p.a);
        return path;
      }
      const nk = stateKey(r.state);
      if (parent.has(nk)) continue;
      parent.set(nk, { from: k, a });
      queue.push(r.state);
    }
  }
  return null;
}

const puzzleKey = (p: PuzzleState): string =>
  JSON.stringify({ flags: p.flags, items: p.items, hands: p.hands ?? null });

/**
 * 길을 실제 탭으로 누르고, 마지막 행동의 마지막 탭 → 대기열 빔 틱 수. 행동마다 코어 `step`과 퍼즐 상태가 같은지 본다.
 * 곁 놀람(`startle`, #1440)이 공중·붙들기에서 끊기면(그 사람 연출·걷기가 놀람 중에 옴) 실패한다.
 */
function playTicks(
  d: SceneData,
  path: Action[],
  input: Input,
): { ticks: number; s: SceneState } {
  const s = createScene(d);
  const cuts: string[] = [];
  const watch = (where: string, f: () => void): void => {
    const snap = startleSnap(s);
    f();
    for (const id of startleCut(s, snap)) cuts.push(`${id} @ ${where}`);
  };
  while (stillBusy(s)) watch("onEnter", () => sceneTick(d, s));
  let ticks = 0;
  for (const a of path) {
    const where = JSON.stringify(a);
    const want = step(d.screen, s.puzzle, a, characters).state;
    const plan = planAction(d.screen, sceneLayout(d, s), a, input, {});
    expect(plan.warnings, `${d.screen.id} ${where}`).toEqual([]);
    for (const t of plan.taps) {
      watch(where, () =>
        sceneTap(d, s, t.at, input === "touch" ? 8 : 0, input === "touch"),
      );
      ticks = 0;
      while (isBusy(s)) {
        watch(where, () => sceneTick(d, s));
        ticks++;
        if (ticks > 20_000)
          throw new Error(`${d.screen.id} ${JSON.stringify(a)} 연출이 안 끝남`);
      }
    }
    expect(
      puzzleKey(s.puzzle),
      `${d.screen.id} ${where}: 탭 재생이 코어 step과 다름`,
    ).toBe(puzzleKey(want));
  }
  expect(
    cuts,
    `${d.screen.id}: 곁 놀람이 공중에서 끊김(#1440). 그 사람 연출·걷기를 놀람(${STARTLE_TICKS}틱) 뒤로 미루거나 startle에서 빼 주세요`,
  ).toEqual([]);
  return { ticks, s };
}

function withOf(item: RuleShowItem): WithStart | undefined {
  return isDoHere(item) || "say" in item ? undefined : item.with;
}

/**
 * 표가 `with` 줄은 남기고 그 줄이 붙은 앞 줄을 빼면 던진다(#1663 Luna 우려, 옥상 R2 `basin.fill`).
 * 앞 줄이 빠지면 `with` 줄이 다른 줄에 붙거나 제 차례에 돌아서 담백한 판 길이가 틀린다.
 * 빠진 앞 줄이 `with: true`면 그 줄의 앞 줄과 같은 틱이니 더 거슬러 본다. `{ frame }` 줄이나 맨 앞 줄이 빠졌으면 던진다.
 */
function withAnchorGuard(
  screenId: string,
  ruleId: string,
  show: RuleShowItem[],
  kept: boolean[],
): void {
  show.forEach((item, i) => {
    if (!kept[i] || withOf(item) === undefined) return;
    let j = i - 1;
    while (j >= 0 && !kept[j] && withOf(show[j]!) === true) j--;
    if (j < 0 || !kept[j])
      throw new Error(
        `${screenId}/${ruleId}: 표 줄 ${showKey(item)}는 with 줄인데 붙은 앞 줄${j >= 0 ? ` ${showKey(show[j]!)}` : ""}이 표에 없음 → 앞 줄도 표에 적기`,
      );
  });
}

/** 규칙 show를 담백한 판으로 줄인 화면과 글. */
function plainOf(
  screen: ScreenData,
  ruleId: string,
  keep: string[],
): { screen: ScreenData; texts: Record<string, string> } {
  const out = structuredClone(screen);
  const rule = out.rules.find((r) => r.id === ruleId)!;
  const t = { ...texts };
  const keepSay = new Map<string, number | null>();
  for (const k of keep) {
    const m = /^say:([^#]+)(?:#(\d+))?$/.exec(k);
    if (m) keepSay.set(`say:${m[1]}`, m[2] ? Number(m[2]) : null);
  }
  const known = new Set((rule.show ?? []).map(showKey));
  for (const k of keep) {
    const base = k.replace(/#\d+$/, "");
    if (!known.has(base))
      throw new Error(`${screen.id}/${ruleId}: 표 줄 ${k}가 규칙 show에 없음`);
  }
  const all = rule.show ?? [];
  const kept = all.map((item) => {
    const k = showKey(item);
    return k === null || keep.includes(k) || keepSay.has(k);
  });
  withAnchorGuard(screen.id, ruleId, all, kept);
  rule.show = all.filter((_, i) => kept[i]);
  for (const item of rule.show) {
    if (isDoHere(item) || !("say" in item)) continue;
    const n = keepSay.get(showKey(item)!);
    if (n == null) continue;
    const ids = Array.isArray(item.say[1]) ? item.say[1] : [item.say[1]];
    for (const id of ids) {
      for (const key of Object.keys(t).filter(
        (x) => x === id || x.startsWith(`${id}.`),
      )) {
        const lines = t[key]!.split("\n");
        if (key === id && n > lines.length)
          throw new Error(`${screen.id}/${ruleId}: ${id}에 ${n}번째 줄 없음`);
        t[key] = lines[n - 1] ?? t[key]!;
      }
    }
  }
  return { screen: out, texts: t };
}

interface H5Row {
  key: string;
  full: number;
  plain: number;
}

function measureH5(screen: ScreenData, ruleId: string, keep: string[]): H5Row {
  const path = pathTo(screen, ruleId);
  if (!path) throw new Error(`${screen.id}/${ruleId}: 처음부터 닿는 길 없음`);
  const full = playTicks(sceneDataOf(screen), path, "mouse").ticks;
  const p = plainOf(screen, ruleId, keep);
  const plain = playTicks(sceneDataOf(p.screen, p.texts), path, "mouse").ticks;
  return { key: `${screen.id}/${ruleId}`, full, plain };
}

const screens = ORDER.map((id) =>
  load<ScreenData>("content", "screens", `${id}.json`),
);

describe("ADR-0761 H5 표: 잴 규칙과 표가 맞는다", () => {
  it("모든 잴 규칙에 담백한 판 분류가 있다", () => {
    const missing = screens
      .flatMap((sc) => stepRules(sc).map((r) => `${sc.id}/${r}`))
      .filter((k) => !(k in H5_PLAIN));
    expect(
      missing,
      "담백한 판 분류 없음 → 설계자가 tests/art/adr0761-timing.test.ts H5_PLAIN에 적기",
    ).toEqual([]);
  });

  it("PENDING 판이 order.json에 들어갔으면 PENDING에서 뺀다", () => {
    expect(
      PENDING.filter((id) => ORDER_JSON.includes(id)),
      "order.json에 넣은 판 → PENDING에서 지우기(ADR-1635 요청 PR)",
    ).toEqual([]);
  });

  it("표에 남은 옛 줄이 없다(규칙이 없어졌거나 잴 규칙이 아님)", () => {
    const live = new Set(
      screens.flatMap((sc) => stepRules(sc).map((r) => `${sc.id}/${r}`)),
    );
    expect(Object.keys(H5_PLAIN).filter((k) => !live.has(k))).toEqual([]);
    expect(Object.keys(KNOWN_OVER).filter((k) => !live.has(k))).toEqual([]);
  });

  it("with 줄만 남기고 붙은 앞 줄을 빼면 던진다(#1663)", () => {
    const show: RuleShowItem[] = [
      { anim: ["towel", "wring"] },
      { anim: ["basin", "fill"], with: true },
      { anim: ["pipe", "pop"], with: true },
      { anim: ["jjuk", "pull_back"] },
      { anim: ["bag", "squish"], with: { frame: 1 } },
      { anim: ["floor", "turn"], with: true },
    ];
    const guard = (kept: boolean[]) => () =>
      withAnchorGuard("s", "r", show, kept);
    // 앞 줄 남김, with 줄 뺌 → 덧붙임으로 셈, 통과
    expect(guard([true, false, false, true, false, false])).not.toThrow();
    // 둘째 with 줄만 남김: 빠진 첫 with 줄을 거슬러 wring에 붙음 → 통과
    expect(guard([true, false, true, true, true, true])).not.toThrow();
    // 붙은 앞 줄 wring을 뺌 → 던짐
    expect(guard([false, true, false, true, false, false])).toThrow(
      /anim:basin\.fill는 with 줄인데 붙은 앞 줄 anim:towel\.wring/,
    );
    // { frame } 줄을 빼고 뒤 with: true만 남김 → 칸 지정이 사라지니 던짐
    expect(guard([true, true, true, true, false, true])).toThrow(
      /anim:floor\.turn.*anim:bag\.squish/,
    );
  });
});

describe("ADR-0761 H5: 중간 성공 덧붙임 ≤ 1.5초(90틱)", () => {
  for (const sc of screens) {
    for (const ruleId of stepRules(sc)) {
      const key = `${sc.id}/${ruleId}`;
      const row = H5_PLAIN[key];
      if (!row || !Array.isArray(row)) continue;
      it(key, () => {
        const m = measureH5(sc, ruleId, row);
        const extra = m.full - m.plain;
        const limit = KNOWN_OVER[key] ?? H5_TICKS;
        expect(
          extra,
          `${key}: 덧붙임 ${extra}틱(${m.full} − 담백 ${m.plain}) > 한도 ${limit}틱 (ADR-0761 H5${key in KNOWN_OVER ? ", KNOWN_OVER 잠금" : ""})`,
        ).toBeLessThanOrEqual(limit);
        if (key in KNOWN_OVER) {
          expect(
            extra,
            `${key}: 덧붙임 ${extra}틱으로 줄었어요. KNOWN_OVER를 ${extra <= H5_TICKS ? "지워" : `${extra}로 낮춰`} 주세요`,
          ).toBe(KNOWN_OVER[key]);
        }
      });
    }
  }
});

describe("ADR-0761 H6: 클리어 처음 볼 때 카드까지 ≤ 8초(480틱)", () => {
  for (const sc of screens) {
    const limit = H6_EXCEPT_TICKS[sc.id] ?? H6_TICKS;
    for (const input of ["mouse", "touch"] as const) {
      it(`${sc.id} ${input} ≤ ${limit}틱`, () => {
        const { ticks, s } = playTicks(
          sceneDataOf(sc),
          sc.solution ?? [],
          input,
        );
        expect(s.cleared, `${sc.id}: solution이 클리어까지 안 감`).toBe(true);
        expect(
          ticks,
          `${sc.id} 클리어 ${((ticks * TICK_MS) / 1000).toFixed(2)}초(${ticks}틱) > ${limit}틱 (ADR-0761 H6)`,
        ).toBeLessThanOrEqual(limit);
      });
    }
  }
});

// 검사가 진짜 막는지(#1294 완료 조건 2): 빨래방 R6에 덧붙임 대사 한 줄을 더하면 실패해야 한다.
describe("ADR-0761 H5 검사 자체", () => {
  it("magpie_trade에 덧붙임 대사 한 줄(8자)을 더하면 90틱을 넘는다", () => {
    const sc = structuredClone(screens.find((x) => x.id === "laundromat")!);
    const rule = sc.rules.find((r) => r.id === "magpie_trade")!;
    rule.show = [...(rule.show ?? []), { say: ["jjuk", "test.h5_extra"] }];
    texts["test.h5_extra"] = "ほな、また来るわ。";
    try {
      const m = measureH5(
        sc,
        "magpie_trade",
        H5_PLAIN["laundromat/magpie_trade"] as string[],
      );
      expect(m.full - m.plain).toBeGreaterThan(H5_TICKS);
    } finally {
      delete texts["test.h5_extra"];
    }
  });
});

// 곁 놀람 끊김 검사(#1440): 재생 중 놀란 사람에게 자기 연출이 오면 실패해야 하고, 놀람보다 긴 줄 뒤면 통과한다.
describe("곁 놀람(startle) 공중 끊김 검사 자체", () => {
  /** 튜토리얼 `magpie_squeak_down`의 줄을 바꾼 판. `fly_down`은 860ms(52틱)라 놀람 30틱보다 길다. */
  const variant = (edit: (show: RuleShowItem[]) => void): ScreenData => {
    const sc = structuredClone(screens.find((x) => x.id === "magpie_nest")!);
    edit(sc.rules.find((r) => r.id === "magpie_squeak_down")!.show!);
    return sc;
  };
  const flyDown = (show: RuleShowItem[]): number =>
    show.findIndex(
      (x) => "anim" in x && x.anim[0] === "magpie" && x.anim[1] === "fly_down",
    );
  const play = (sc: ScreenData) => () =>
    playTicks(sceneDataOf(sc), sc.solution ?? [], "mouse");

  it("까치 내려옴에 셋을 다 적어도 안 끊긴다(바로 뒤 プピ 떨기는 52틱 뒤)", () => {
    const sc = variant((show) =>
      Object.assign(show[flyDown(show)]!, {
        startle: ["jjuk", "mukjik", "ppik"],
      }),
    );
    expect(play(sc)).not.toThrow();
  });
  it("21틱짜리 까치 깃 털기에 プピ를 적고 바로 プピ 떨기가 오면 끊겨서 실패한다", () => {
    const sc = variant((show) =>
      show.splice(flyDown(show) + 1, 0, {
        anim: ["magpie", "ruffle"],
        startle: ["ppik"],
      }),
    );
    expect(play(sc)).toThrow(/곁 놀람이 공중에서 끊김/);
  });
});

// 곁 놀람 입력 잠김 검사(#1440, PM 조건 "H5 빔 틱 +0", Luna 12/9 제안):
// 놀람은 대기열 밖 깡충이라 busy다(`sceneTap`이 걷기 탭을 버림). 놀람 단 줄이 대기열 끝이고 놀람(30틱)보다 짧으면
// 끊기지는 않지만 입력 잠김이 그 차이만큼 늘어난다. 같은 길을 놀람 있는 판/뺀 판으로 두 번 돌려 마지막 탭 → 대기열 빔 틱이 같아야 한다.
// 범위: 화면 JSON의 show 줄(규칙·onEnter). 잴 규칙(H5)과 클리어 길(H6, 마우스)만 돈다. `decoy.`·폴백에 단 놀람은 못 본다.

/** 화면 JSON에서 `startle`을 전부 뺀 판. */
function withoutStartle(screen: ScreenData): ScreenData {
  const out = structuredClone(screen);
  const strip = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(strip);
    else if (v !== null && typeof v === "object") {
      delete (v as Record<string, unknown>).startle;
      Object.values(v).forEach(strip);
    }
  };
  strip(out);
  return out;
}

/** 놀람 있는 판과 뺀 판의 마지막 탭 → 대기열 빔 틱. 잴 규칙마다 + 클리어 길. */
function startleTail(
  screen: ScreenData,
): { key: string; withIt: number; without: number }[] {
  const bare = withoutStartle(screen);
  const paths: [string, Action[]][] = stepRules(screen).flatMap(
    (r): [string, Action[]][] => {
      const p = pathTo(screen, r);
      return p ? [[r, p]] : [];
    },
  );
  paths.push(["(clear)", screen.solution ?? []]);
  return paths.map(([key, path]) => ({
    key,
    withIt: playTicks(sceneDataOf(screen), path, "mouse").ticks,
    without: playTicks(sceneDataOf(bare), path, "mouse").ticks,
  }));
}

const hasStartle = (sc: ScreenData): boolean =>
  JSON.stringify(sc).includes('"startle"');

describe("곁 놀람(startle)은 입력 잠김을 안 늘린다(H5 빔 틱 +0)", () => {
  for (const sc of screens) {
    it.skipIf(!hasStartle(sc))(sc.id, () => {
      const longer = startleTail(sc).filter((r) => r.withIt !== r.without);
      expect(
        longer.map((r) => `${r.key}: ${r.without} → ${r.withIt}틱`),
        `${sc.id}: 곁 놀람이 대기열보다 길게 남아 입력 잠김이 늘었어요. 놀람을 ${STARTLE_TICKS}틱 이상인 줄(물건 대상 fx 30틱 등)에 달아 주세요`,
      ).toEqual([]);
    });
  }

  // 검사가 진짜 막는지: 놀람보다 짧은 끝 줄에 달면 실패, 긴 줄에 달면 통과.
  const variant = (ruleId: string, edit: (show: RuleShowItem[]) => void) => {
    const sc = structuredClone(screens.find((x) => x.id === "magpie_nest")!);
    edit(sc.rules.find((r) => r.id === ruleId)!.show!);
    return sc;
  };

  it("까치 내려옴(52틱)에 셋을 다 적으면 +0틱", () => {
    const sc = variant("magpie_squeak_down", (show) =>
      Object.assign(
        show.find(
          (x) => !isDoHere(x) && "anim" in x && x.anim[1] === "fly_down",
        )!,
        { startle: ["jjuk", "mukjik", "ppik"] },
      ),
    );
    expect(startleTail(sc).filter((r) => r.withIt !== r.without)).toEqual(
      [],
    );
  });
  it("21틱 까치 깃 털기를 대기열 끝에 두고 즈시를 적으면 잠김이 늘어 잡힌다", () => {
    const sc = variant("magpie_squeak_down", (show) =>
      show.push({ anim: ["magpie", "ruffle"], startle: ["mukjik"] }),
    );
    const row = startleTail(sc).find((r) => r.key === "magpie_squeak_down")!;
    expect(row.withIt - row.without).toBe(STARTLE_TICKS - 21);
  });
});
