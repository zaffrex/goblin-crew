// 스테이지 4 `rooftop_scarf` 물건 시트 원본 1/2: 멈춘 모습·든 칸·대기 반복 (#1584, 설계 docs/design/screens/rooftop_scarf.md 6절,
// 형식 docs/decisions/2026-11-16-scene-art-format-v1.md).
//
// 이 파일이 화면 SCENE(배경 + 물건)을 낸다. 배경 원본은 rooftop_scarf.mjs의 bgDraw다. SCENE을 rooftop_scarf.mjs에 두면
// rooftop_scarf.mjs → 이 파일 → water/towel.mjs → rooftop_scarf.mjs로 순환 import가 되어 TANK·RACK이 초기화 전에 읽힌다. 그래서 여기 둔다.
//
// 1/2(이 PR)는 빨래방 v3 방식(결정 5e098725)대로 **움직이지 않는 그림만** 붙인다: 다섯 대상의 멈춘 모습(states), 든 칸(carry),
// 성질 효과(prop), 스카프 펄럭·뜬 공 둥둥 반복(loop). 손으로 새로 그린 칸은 0이다(S1~S5는 #1601·#1626·#1630에 이미 있음, 깔판은 시안 그림 그대로).
// 2/2-a(물 고리 9개)·2/2-b(스카프·수건·깔판 11개)가 화면 JSON이 부르는 물건 anim 20개를 다 붙였다.
//
// 모든 그림은 480×270 투명 화면에 **제자리로** 그린다. 빌드(art/scene-build.mjs)가 잘라서 `at`을 적는다.
// 만질 수 있는 것이라 바깥 1px ink 외곽선(ADR-0007 3-1)은 각 그림 함수가 두른다. 웅덩이·물기만 외곽선 밖이다.
// 미리보기·검사: node docs/design/screens/rooftop_scarf-objects-preview.mjs

import { C, Image } from '../lib/pixel.mjs';
import { fill, outlined } from '../lib/texture.mjs';
import { W, H, SPOT, bgDraw } from './rooftop_scarf.mjs';
import { SCARF_S1, SCARF_S2, SCARF_S3, SCARF_DROOP_PIN, SCARF_FLUTTER_MS, scarfAt } from './rooftop_scarf.scarf.mjs';
import { BASIN_TOP, BASIN_LANDED, pipeStuck, pipeOpen, basinEmpty, basinFull } from './rooftop_scarf.water.mjs';
import { rackTowel } from './rooftop_scarf.towel.mjs';
import { floorTowel, poleTowel, soakedPile, soakPuddle, PILE_W, PUDDLE_AT } from './laundromat.towel.mjs';
import { WRING_SRC } from './rooftop_scarf.splash.mjs';
import { WATER_ANIMS, PIPE_SPILL_STILL, PIPE_SPILL_LOOP } from './rooftop_scarf.water-anims.mjs';
import { SCARF_ANIMS, TOWEL_ANIMS, matAnims } from './rooftop_scarf.cloth-anims.mjs';

/** 화면 크기 그림 함수(w, h) → Image를 물건 draw(img)로 바꾼다. */
const full = (make) => (img) => img.blit(make(W, H), 0, 0);

// ═════════════ 스카프 (scarf, 상자: 안테나 100,100 34×26 / 건조대 180,167 34×24 / 환기관 280,110 34×24 / 젖음 176,167 24×24) ═════════════
// 세 자리 모두 같은 두 칸(S1·S2)을 걸린 점(SPOT)에 매듭을 맞춰 찍는다. 대기 반복 = 200·200ms 펄럭(결정 d181e562).
// 젖으면(R7) 건조대 봉에 S3으로 축 처진다. 처진 스카프는 펄럭이지 않는다("이제 안 도망감"이 그림으로 먼저 보이게, 설계 R8).
const scarfPic = (cell, at, pin) => (img) => scarfAt(img, cell, at, pin);
const flutterAt = (at) => ({
  draw: scarfPic(SCARF_S1, at),
  loop: { ms: SCARF_FLUTTER_MS, frames: [scarfPic(SCARF_S1, at), scarfPic(SCARF_S2, at)] },
});
/**
 * 장대 끝 스카프(R8 클리어 `scarf_pick_clear`): S3을 그대로 얹는다(15×17, ADR-1031 5절 ≤ 20×20, 잘라 쓴 새 칸 0).
 * 집을 수 있는 건 젖은 줄뿐이지만, 형식 17절은 그림 있는 줄 전부에 carry를 요구해서 마른 줄에도 같은 칸을 둔다(쓸 일 없음).
 */
const scarfCarry = (img) => img.blit(SCARF_S3, 1, 1);

// ═════════════ 수건 (towel, 상자: 건조대 146,167 24×24 / 바닥 256,228 32×24, 깔판에 놓이면 없음) ═════════════
// 건조대 = 봉에 반 접혀 걸친 마른 수건(#1626 `rackTowel`). 집으면 장대 끝 N10(`poleTowel` 18×10, 빨래방 v2 칸 재사용).
// 바닥에 내려놓은 모습은 빨래방 v2 N3 더미(32×12) 그대로, 흠뻑은 N12 웅덩이 + N3 젖음(`soakedPile`, 결정 3a41f633과 같은 합성).
// 바닥 자리(256,236)는 엔진이 내려놓을 때 x를 옮기는 기준일 뿐이고, 화면 JSON 바닥 상자 안에 있다.
// 흠뻑 웅덩이는 더미보다 왼쪽 4·오른쪽 8px 넓다(44×6). 바닥 상자를 넓힐지는 화면을 order.json에 넣기 전에 Theo와 본다(PR 본문).
const TOWEL_FLOOR = [256, 236];
const pileAt = ([x, y], o) => (img) => floorTowel(img, x, y, o);
const soakedAt = ([x, y]) => (img) => soakedPile(img, x, y);
/** 장대 끝 칸: 어디에 그려도 된다(형식 17절). 18×10 짝수 폭이라 갈고리 가운데에 반 px 없이 앉는다. */
const towelCarry = (wet) => (img) => poleTowel(img, 1, 1, { wet });

// ═════════════ 깔판 (mat, 상자 162,210 50×24) ═════════════
// 바닥에 깐 낮은 나무 깔판(すのこ). 가로 살 셋(살마다 woodL 빛 1줄 + wood 2줄) 사이에 plum 틈 1줄, 앞 살 옆면 woodD 1줄,
// 그 밑 2줄은 받침목 셋(4px)만 칠하고 사이를 비운다. 외곽선이 받침목을 다리처럼 두르고, 살 밑으로 바닥이 보여 "떠 있는 깔판"이 된다.
// 옛 그림(판 넷 + 세로 틈 셋)은 이름 맞히기에서 "낮은 상자"로 읽혔고, Mia 묶음 3 두 회차 다 「木箱」였다(#1584 묶음 3 고침 ⑤).
// 가로 살 + 비치는 틈은 상자 옆면에 없는 모양이라 "깔개"로 읽힌다. 상자·자리·높이(14줄)는 그대로라 더미·웅덩이 자리는 안 바뀐다(새 칸 0).
// 틈 plum(Y54)은 wood(Y103)와 49 차, 받침목 woodD(Y66) 사이 빈 곳은 바닥 lint(Y178)가 보인다.
// 흠뻑 수건을 놓으면(R5 `towel_lay`) 수건 꼭대기 가운데가 짜기 물 튐 원점 WRING_SRC(187,210)에 오게 더미를 얹는다.
// 웅덩이(N12)는 빨래방처럼 더미 바로 밑(깔판 나무 위)에 두면 teal(Y86)이 wood(Y103)와 17 차라 녹는다(미리보기 검사 2에서 21/206).
// 그래서 물이 판 틈으로 빠져 **깔판 앞 콘크리트**(lint Y178, 92 차)에 고인 모습으로 둔다: 깔판 앞 외곽선 바로 밑 y 227부터 6줄.
// 짠 뒤(R7)는 N3 젖음만 남고 웅덩이는 사라진다(흠뻑 ↔ 짬을 가르는 그림은 웅덩이 하나, 빨래방 v2와 같은 말).
const MAT = [162, 212, 50, 14];
/** 깔판 줄(위 → 아래): 살 셋(woodL 빛 + wood 2줄) 사이 틈 plum 1줄, 앞 살 옆면 woodD 1줄, 그 밑 2줄은 받침목만. */
const MAT_ROWS = ['L', 'w', 'w', 'g', 'L', 'w', 'w', 'g', 'L', 'w', 'w', 'D', 'B', 'B'];
const MAT_ROW_C = { L: C.woodL, w: C.wood, g: C.plum, D: C.woodD };
/** 받침목 셋(깔판 왼쪽 끝 기준 x, 폭 4). 사이는 비워서 외곽선이 다리처럼 두르고 그 밑으로 바닥이 보인다. */
const MAT_BATTENS = [2, 23, 44];
function matBody(img) {
  const t = new Image(W, H);
  const [x0, y0, w, h] = MAT;
  fill(t, x0, y0, w, h, (x, y) => {
    const r = MAT_ROWS[y - y0];
    if (r !== 'B') return MAT_ROW_C[r];
    return MAT_BATTENS.some((b) => x - x0 >= b && x - x0 < b + 4) ? C.woodD : undefined;
  });
  img.blit(outlined(t), 0, 0);
}
/** 깔판 위 더미 왼쪽 위(외곽선 포함). 꼭대기 줄(y + 1) = WRING_SRC y, 가운데 = WRING_SRC x. */
export const MAT_PILE_AT = [WRING_SRC[0] - PILE_W / 2, WRING_SRC[1] - 1];
/** 깔판 앞 웅덩이 왼쪽 위. x는 빨래방 N12와 같은 더미 기준(PUDDLE_AT dx −4), y는 깔판 앞 외곽선(MAT 아래 끝 + 1) 다음 줄. */
export const MAT_PUDDLE_AT = [MAT_PILE_AT[0] + PUDDLE_AT.dx, MAT[1] + MAT[3] + 1];
const matWith = (...tops) => (img) => { matBody(img); for (const top of tops) top(img); };
const matPuddle = (img) => soakPuddle(img, ...MAT_PUDDLE_AT);

// ═════════════ 대야 (basin, 상자: 탱크 위 222,120 24×24 / 바닥 222,209 24×24) ═════════════
// 탱크 위 = 빈 대야 + 접촉 그늘(결정 983f64f3). 떨어지면 관 끝 바로 밑 바닥(BASIN_LANDED). 차면 S5(입구만 aqua, 결정 9b7e43c7).
// R2 길(`ball.in_basin`, 결정 525029e6)은 S5 위 뜬 공. 대기 반복 = 둥둥(공만 1px, 0칸). 오래 쉬고 짧게 뜬다(물결이 잔잔한 옥상).
const BOB_MS = [1200, 300];

// ═════════════ 관 (pipe, 상자 222,184 24×24) ═════════════
// 막힘 = 공이 관 끝에 반쯤 삐져나옴. 열림(R2·T7 뒤) = 공 없음 + 관 끝 똑똑(`prop: 'wet'`, 엔진).
// T7 뒤(대야가 아직 위) = 열림 + 바닥 웅덩이·공(결정 525029e6). 대야가 떨어지면 대야 몸이 덮는 자리라 이 줄이 꺼진다.
//   이 줄은 그린 칸 상자 아래가 웅덩이라 `prop: 'wet'`이 바닥 밑에 붙는다. 그래서 똑똑을 반복 칸으로 직접 그린다(2/2-a).

export const OBJECTS = {
  // 적은 순서 = 뒤 → 앞(같은 층 안). 대야가 먼저, 관은 대야 위로 내려오니 대야 다음, 수건·스카프는 건조대 앞.
  // 깔판은 맨 끝: 짜기 물 튐(`mat.splash` S7)이 건조대 스카프·수건 앞을 지나야 한다(2/2-b). 깔판 상자는 다른 물건과 안 겹친다.
  basin: {
    ids: ['basin', 'tank'], // F2: 탱크 몸 핫스팟(대야가 위에 있을 때만)도 이 그림이 맡는다(호버 외곽선 = 대야)
    draw: full((w, h) => basinEmpty(w, h, BASIN_TOP)),
    states: [
      {
        when: { flags: { 'basin.full': true, 'ball.in_basin': true } },
        draw: full((w, h) => basinFull(w, h, BASIN_LANDED, { ball: true })),
        loop: { ms: BOB_MS, frames: [full((w, h) => basinFull(w, h, BASIN_LANDED, { ball: true })), full((w, h) => basinFull(w, h, BASIN_LANDED, { ball: true, bob: 1 }))] },
      },
      { when: { flags: { 'basin.full': true } }, draw: full((w, h) => basinFull(w, h, BASIN_LANDED)) },
      { when: { flags: { 'basin.down': true } }, draw: full((w, h) => basinEmpty(w, h, BASIN_LANDED)) },
    ],
  },
  pipe: {
    draw: full(pipeStuck),
    states: [
      { when: { flags: { 'pipe.open': true, 'basin.down': false } }, draw: PIPE_SPILL_STILL, loop: PIPE_SPILL_LOOP },
      { when: { flags: { 'pipe.open': true } }, draw: full(pipeOpen), prop: 'wet' },
    ],
  },
  towel: {
    draw: full(rackTowel),
    carry: towelCarry(false),
    states: [
      { when: { flags: { 'towel.picked': true, 'towel.soaked': true } }, draw: soakedAt(TOWEL_FLOOR), carry: towelCarry(true), prop: 'wet' },
      { when: { flags: { 'towel.picked': true, 'towel.wet': true } }, draw: pileAt(TOWEL_FLOOR, { wet: true }), carry: towelCarry(true), prop: 'wet' },
      { when: { flags: { 'towel.picked': true } }, draw: pileAt(TOWEL_FLOOR), carry: towelCarry(false) },
    ],
  },
  scarf: {
    ...flutterAt(SPOT.antenna),
    carry: scarfCarry,
    states: [
      // 첫 일치라 젖음을 건조대보다 앞에 둔다(R7 뒤 scarf.on_rack도 켜져 있다).
      { when: { flags: { 'scarf.wet': true } }, draw: scarfPic(SCARF_S3, SPOT.rack, SCARF_DROOP_PIN), carry: scarfCarry, prop: 'wet' },
      { when: { flags: { 'scarf.on_rack': true } }, ...flutterAt(SPOT.rack), carry: scarfCarry },
      { when: { flags: { 'scarf.on_vent': true } }, ...flutterAt(SPOT.vent), carry: scarfCarry },
    ],
  },
  mat: {
    draw: matBody,
    states: [
      { when: { flags: { 'towel.on_mat': true, 'towel.soaked': true } }, draw: matWith(pileAt(MAT_PILE_AT, { wet: true }), matPuddle) },
      { when: { flags: { 'towel.on_mat': true } }, draw: matWith(pileAt(MAT_PILE_AT, { wet: true })) },
    ],
  },
};

/** 2/2-a 물 고리 9개(rooftop_scarf.water-anims.mjs) + 2/2-b 스카프 5 · 수건 3 · 깔판 3(rooftop_scarf.cloth-anims.mjs). */
export const ANIMS = {
  ...WATER_ANIMS,
  ...SCARF_ANIMS,
  ...TOWEL_ANIMS,
  ...matAnims({ matBody, pileOn: (dy) => pileAt([MAT_PILE_AT[0], MAT_PILE_AT[1] + dy], { wet: true }), puddle: matPuddle }),
};

export const SCENE = {
  id: 'rooftop_scarf',
  draft: false,
  bg: bgDraw,
  objects: OBJECTS,
  anims: ANIMS,
};

/** 미리보기용: 바닥 수건 자리. */
export const TOWEL_FLOOR_AT = TOWEL_FLOOR;
