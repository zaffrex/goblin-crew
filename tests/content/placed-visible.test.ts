// 내려놓은 물건이 화면에서 0px로 숨는 자리가 없는지 본다(회고 #3 Theo 액션 후보, #1265).
// #1259(Mia 묶음 2-1 r11·다시 #22)는 정답 밖 `おろす`가 동료 몸 뒤·셔터 그림 뒤에 물건을 놓아 0px가 된 버그였다. `checkScreen`·정답 replay는
// 정답 길에서 놓는 자리만 지나서 못 잡았다. 여기서는 배포 순서 화면마다
//   쭉이가 물건을 든 채 닿는 퍼즐 상태 전부(BFS) × 걷기 영역 x 8px 간격 × 오른쪽/왼쪽
// 으로 엔진 `runAction` 내려놓기를 돌리고, 그 물건이 그리는 칸의 불투명 픽셀 중 위에 그리는 것(사람 그림 칸, `back`의 뒤 칸, `front`, 앞판)에 안 덮인 수를 센다.
// 동료 자리는 그 상태까지 엔진으로 걸어간 끝 자리다. 쭉이가 동료 몸(+`APPROACH_GAP`)과 겹치는 x는 비켜 서기로 못 서니 뺀다.
// 머리 위 칸(형식 16절)·다른 놓인 물건끼리 덮기는 안 센다. 걷기 영역 안 바닥은 말풍선·HUD가 안 덮는다(결정 172c8490).
// 전체 화면 검사라 `tests/content`에서 `node:fs`로 읽는다(결정 8501c1d2).

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { AlphaMask } from "../../src/core/alpha";
import {
  characterDef,
  characterHitBox,
  CHARACTERS,
  type CharacterId,
} from "../../src/core/characters";
import type { HitBox } from "../../src/core/hit";
import { hotspotBox } from "../../src/core/interact";
import { stateKey } from "../../src/core/puzzle/bfs";
import { screenHost } from "../../src/core/puzzle/check";
import type {
  Action,
  CharactersData,
  PuzzleState,
  ScreenData,
} from "../../src/core/puzzle/types";
import {
  charFacing,
  charPose,
  createScene,
  isBusy,
  runAction,
  sceneArtView,
  sceneTick,
  shownFlags,
  standAside,
  type SceneData,
  type SceneState,
} from "../../src/core/scene";
import {
  frameOpaqueAt,
  liftPlaced,
  parseSceneArt,
  placedShifts,
  sceneDraws,
  type SceneArtMeta,
} from "../../src/core/sceneArt";
import {
  parseSpriteMeta,
  spriteFrame,
  spriteOpaqueAt,
  type SpriteMeta,
} from "../../src/core/sprite";
import { HIGH_TARGET_LINE, walkAreaOf } from "../../src/core/config";
import { clampToArea } from "../../src/core/walk";
import { pngAlpha } from "../art/png";

const ROOT = join(import.meta.dirname, "..", "..");
const load = <T>(...p: string[]): T =>
  JSON.parse(readFileSync(join(ROOT, ...p), "utf8")) as T;
const ORDER = load<string[]>("content", "screens", "order.json");
const characters = load<CharactersData>("content", "characters.json");
const sprites = Object.fromEntries(
  CHARACTERS.map((c) => [
    c.id,
    parseSpriteMeta(load("public", "sprites", `${c.id}-base.json`)),
  ]),
) as Record<CharacterId, SpriteMeta>;
const masks = Object.fromEntries(
  CHARACTERS.map((c) => [
    c.id,
    pngAlpha(join(ROOT, "public", "sprites", sprites[c.id].image)),
  ]),
) as Record<CharacterId, AlphaMask>;

/** 걷기 영역 x 간격(px). 놓인 상자 폭(빨래방 동전 24·옷걸이 20)보다 좁아야 0px 자리를 건너뛰지 않는다. */
const STEP_X = 8;
/** 걸어오기 검사의 놓기 자리 간격(px). 걷는 쪽 x를 5개 더 도니 놓기는 성기게 본다. */
const WALK_UP_PUT_STEP = 16;
/** 걸어오기 검사에서 누르는 바닥 x(놓인 x 기준). Luna #1283 측정과 같다. */
const WALK_UP_OFFSETS = [-16, -8, 0, 8, 16];
/** 걸어온 뒤 놓인 물건이 보여야 하는 비율. */
const WALK_UP_MIN_RATIO = 0.5;
/** 동료 몸과 쭉이 몸 사이 틈(`scene.ts` `APPROACH_GAP`). 이보다 가까이는 비켜 서기 때문에 못 선다. */
const GAP = 2;
/**
 * 누른 x에서 비켜 선 x까지 가장 먼 거리(px). 물건을 아예 안 덮게 하면 화면 끝 100엔 옆을 누른 プピ가 쭉이 너머로 122~159px 돌아갔다.
 * 동료만 피하던 때 이 검사의 최대가 66px, 반만 안 덮게 한 지금 81px다. "누른 데로 안 간다"(Luna #1283 우려)가 다시 커지면 여기서 막는다.
 */
const WALK_UP_MAX_SHIFT = 96;
/**
 * 줄 끝 멈춤(#1499, Luna (가)): 출발 쪽에서 누른 x 앞에 멈췄고, 누른 쪽으로 가장 가까운 동료 몸·놓인 물건 상자와의 틈이 이 값 이하이면
 * 위 96px 셈에서 뺀다. 몰린 구석 바로 앞 사람 줄 끝에 선 그림이라 "누른 데로 안 간다"로 안 읽힌다. 너머로 돌아간 거리와
 * 줄과 떨어져 일찍 멈춘 거리는 그대로 96과 비교한다. 값은 `APPROACH_GAP`(2) + 반올림 여유 2px.
 */
const LINE_END_GAP = GAP + 2;
/** 다른 행동 검사의 놓기 자리 간격(px). 놓기마다 그 상태의 행동을 다 돈다. */
const ACT_PUT_STEP = 16;
/** 다른 행동 검사 한도(ms). 혼자 돌면 약 2.7초인데 `npm test` 전체 병렬에서 기본 5초를 넘었다. */
const ACT_TIMEOUT_MS = 60_000;
/** 걸어오기 검사 한도(ms). 스테이지 4 `rooftop_scarf`가 혼자 3.8초, `order.json`에 넣고 병렬로 돌면 7.4초라 기본 5초를 넘었다(12/16). */
const WALK_TIMEOUT_MS = 60_000;
/**
 * 놓인 물건이 바닥 퍼즐 대상 그림을 이 비율 넘게 덮으면 센다(#1243 묶음 3-1 r26: 옷걸이가 틈 너머 길바닥 열쇠를 반쯤 덮음).
 * 고치기 전 main `b73660c` 빨래방: 놓기 1,181회 중 150회(옷걸이 → 틈 최대 64%, 옷걸이 → 100엔 최대 96%). 고친 뒤 63회, 전부 옷걸이 → 틈.
 */
const FLOOR_COVER_RATIO = 0.2;
/**
 * 위 비율을 넘는 놓기 횟수 상한(화면별). 남은 건 빨래방 왼쪽 구석뿐이다: 쭉이가 벽과 틈 사이(x 40~80)에 서고 ズッシー가 틈 바로 오른쪽(x 180~186)이라
 * 틈 양옆이 다 막히고, 그 너머는 `PUT_SHIFT_MAX`(96px) 밖이다. 늘면 실패, 줄면 이 값을 고친다.
 */
const FLOOR_COVER_KNOWN: Record<string, number> = { laundromat: 63 };

interface Setup {
  d: SceneData;
  objects: AlphaMask;
  art: SceneArtMeta;
}

function setupOf(id: string): Setup | null {
  const sheet = join(ROOT, "public", "scenes", `${id}-objects.json`);
  if (!existsSync(sheet)) return null; // 그림 전 화면은 놓인 그림이 없다
  const screen = load<ScreenData>("content", "screens", `${id}.json`);
  const art = parseSceneArt(load("public", "scenes", `${id}-objects.json`));
  const objects = pngAlpha(join(ROOT, "public", "scenes", art.image));
  const d: SceneData = {
    screen,
    characters,
    art,
    sprites,
    alpha: {
      sprite: (c) => masks[c as CharacterId] ?? null,
      objects: () => objects,
    },
  };
  return { d, objects, art };
}

/**
 * 대기열이 비고, 엔진 걷기(대사 없는 행동의 비켜 서기 `stepOffIdle` 포함)까지 다 선 판. 비켜 서기 걷기는 busy가 아니라서
 * `isBusy`만 보면 행동 자리에 선 채로 잰다(#802 공원: ノビー × 관리인 뒤 x 73 → 34로 비키는데 73에서 재서 실패 7건).
 */
const walking = (s: SceneState): boolean =>
  s.stepOffIdle !== null ||
  CHARACTERS.some((c) => s.walkers[c.id].target !== null);
const drain = (d: SceneData, s: SceneState): void => {
  for (let k = 0; (isBusy(s) || walking(s)) && k < 20_000; k++) sceneTick(d, s);
  expect(isBusy(s)).toBe(false);
  expect(walking(s)).toBe(false);
};

/** 쭉이가 물건을 든 채 닿는 클리어 전 퍼즐 상태마다 처음부터 가는 행동 목록(BFS 최단). 같은 (든 물건, 플래그)는 하나만. */
function holdingPaths(screen: ScreenData): { hands: string; path: Action[] }[] {
  const host = screenHost(screen, characters);
  const parent = new Map<string, { from: string; a: Action } | null>([
    [stateKey(host.initial), null],
  ]);
  const queue: PuzzleState[] = [host.initial];
  const out: { hands: string; path: Action[] }[] = [];
  const seenLook = new Set<string>();
  while (queue.length) {
    const s = queue.shift()!;
    const k = stateKey(s);
    if (host.isClear(s)) continue;
    if (s.hands !== undefined) {
      const look = `${s.hands}|${JSON.stringify(s.flags)}`;
      if (!seenLook.has(look)) {
        seenLook.add(look);
        const path: Action[] = [];
        for (let p = parent.get(k); p; p = parent.get(p.from))
          path.unshift(p.a);
        out.push({ hands: s.hands, path });
      }
    }
    for (const a of host.actions(s)) {
      const r = host.step(s, a);
      if (r.source === "invalid") continue;
      const nk = stateKey(r.state);
      if (parent.has(nk)) continue;
      parent.set(nk, { from: k, a });
      queue.push(r.state);
    }
  }
  return out;
}

const overlaps = (a: HitBox, b: HitBox): boolean =>
  a.left < b.left + b.width &&
  b.left < a.left + a.width &&
  a.top < b.top + b.height &&
  b.top < a.top + a.height;

/**
 * 걸어온 사람이 누른 x 앞(출발 쪽)에 멈췄을 때, 누른 쪽으로 가장 가까운 동료 몸·놓인 물건 상자와 몸 사이 가로 틈(px, 겹치면 음수).
 * 너머로 갔거나(누른 x를 지나침) 제자리면 null, 누른 쪽에 아무것도 없으면 Infinity.
 */
function lineEndGap(
  u: Setup,
  s: SceneState,
  char: CharacterId,
  from: number,
  tap: number,
  to: { x: number; y: number },
  facing: 1 | -1,
): number | null {
  if (to.x === tap || Math.sign(to.x - tap) !== Math.sign(from - tap))
    return null;
  const me = characterHitBox(characterDef(char), to.x, to.y, facing);
  const boxes: HitBox[] = [];
  for (const c of CHARACTERS) {
    if (c.id === char) continue;
    const o = s.walkers[c.id];
    boxes.push(characterHitBox(characterDef(c.id), o.x, o.y, o.facing));
  }
  for (const id of Object.keys(s.placed)) {
    const b = hotspotBox(u.d.screen, s.puzzle, id, s.placed);
    if (b) boxes.push(b);
  }
  let gap = Infinity;
  for (const b of boxes) {
    if (tap < to.x && b.left < me.left)
      gap = Math.min(gap, me.left - (b.left + b.width));
    if (tap > to.x && b.left + b.width > me.left + me.width)
      gap = Math.min(gap, b.left - (me.left + me.width));
  }
  return gap;
}

/** 쭉이를 x·방향에 세우고 내려놓은 판. 동료와 너무 가까워 못 서는 자리면 null. */
function putAt(
  u: Setup,
  base: SceneState,
  item: string,
  x: number,
  facing: 1 | -1,
): SceneState | null {
  const { d } = u;
  const s = structuredClone(base);
  const w = s.walkers.jjuk;
  const me = characterHitBox(characterDef("jjuk"), x, w.y, facing);
  for (const c of CHARACTERS) {
    if (c.id === "jjuk") continue;
    const o = s.walkers[c.id];
    const b = characterHitBox(characterDef(c.id), o.x, o.y, o.facing);
    if (
      overlaps(me, {
        left: b.left - GAP,
        top: b.top,
        width: b.width + GAP * 2,
        height: b.height,
      })
    )
      return null;
  }
  w.x = x;
  w.facing = facing;
  runAction(d, s, { char: "jjuk", verb: "item", target: item, item }, null);
  drain(d, s);
  expect(s.placed[item], `${item} 놓인 자리`).toBeDefined();
  return s;
}

/** 놓인 물건이 그리는 칸의 보이는/전체 불투명 픽셀. */
function countShown(
  u: Setup,
  s: SceneState,
  item: string,
): { shown: number; total: number } {
  const { d, art, objects } = u;
  const flagsOf = (k: string) => shownFlags(s, k);
  const draws = liftPlaced(
    art,
    sceneDraws(art, sceneArtView(d, s)),
    Object.keys(s.placed),
  );
  const key = art.objects.find((o) => o.ids.includes(item))!.key;
  const mine = draws.byObject[key] ?? [];
  const shift = placedShifts(art, s.placed, flagsOf)[item] ?? { dx: 0, dy: 0 };
  // 위에 그리는 것: `back`에서 이 물건 칸보다 뒤(`liftPlaced`가 맞으면 없음), `front`, 앞판. 사람은 따로 본다.
  const backNums = draws.back.filter((f): f is number => typeof f === "number");
  const lastMine = Math.max(...mine.map((f) => backNums.indexOf(f)));
  const over = [
    ...backNums.slice(lastMine + 1),
    ...draws.front,
    ...draws.overlays.map((o) => o.frame),
  ].filter((f) => !mine.includes(f));
  const people = CHARACTERS.map((c) => {
    const frame = spriteFrame(sprites[c.id], charPose(d, s, c.id));
    const p = s.walkers[c.id];
    return frame === null
      ? null
      : { id: c.id, frame, x: p.x, y: p.y, facing: charFacing(d, s, c.id) };
  }).filter((p) => p !== null);
  let shown = 0;
  let total = 0;
  for (const f of mine) {
    const fr = art.frames[f]!;
    const [, , fw, fh] = fr.src;
    for (let j = 0; j < fh; j++) {
      for (let i = 0; i < fw; i++) {
        if (!frameOpaqueAt(art, objects, f, fr.at[0] + i, fr.at[1] + j))
          continue;
        total++;
        const px = fr.at[0] + i + shift.dx;
        const py = fr.at[1] + j + shift.dy;
        if (
          people.some((p) =>
            spriteOpaqueAt(
              sprites[p.id],
              masks[p.id],
              p.frame,
              p.x,
              p.y,
              p.facing,
              px,
              py,
            ),
          )
        )
          continue;
        if (over.some((o) => frameOpaqueAt(art, objects, o, px, py))) continue;
        shown++;
      }
    }
  }
  return { shown, total };
}

/** 든 상태마다 그 상태까지 엔진으로 재생한 판. */
function holdingScenes(
  u: Setup,
): { hands: string; path: Action[]; base: SceneState }[] {
  return holdingPaths(u.d.screen).map(({ hands, path }) => {
    const base = createScene(u.d);
    drain(u.d, base);
    for (const a of path) {
      runAction(u.d, base, a, null);
      drain(u.d, base);
    }
    expect(base.puzzle.hands).toBe(hands);
    return { hands, path, base };
  });
}

describe("내려놓은 물건은 어느 자리에서도 0px로 숨지 않는다 (#1259 후속)", () => {
  it("배포 순서가 비어 있지 않다", () => {
    expect(ORDER.length).toBeGreaterThan(0);
  });

  it.each(ORDER)(
    "%s: 든 상태 × 걷기 영역 x × 방향마다 놓인 물건의 보이는 픽셀이 1 이상",
    (id) => {
      const u = setupOf(id);
      if (!u) return;
      const holds = holdingScenes(u);
      if (holds.length === 0) return; // 들 물건이 없는 화면(튜토리얼·공원)
      const area = walkAreaOf(u.d.screen);
      const hidden: string[] = [];
      let tried = 0;
      let minRatio = 1;
      for (const { hands, path, base } of holds) {
        for (let x = area.left; x <= area.right; x += STEP_X) {
          for (const facing of [1, -1] as const) {
            const s = putAt(u, base, hands, x, facing);
            if (!s) continue;
            const r = countShown(u, s, hands);
            tried++;
            minRatio = Math.min(minRatio, r.total ? r.shown / r.total : 1);
            if (r.shown === 0)
              hidden.push(
                `${hands} 쭉이 x ${x} ${facing === 1 ? "→" : "←"} → 놓인 x ${s.placed[hands]!.x}, 0/${r.total}px (앞 행동 ${path.length}개)`,
              );
          }
        }
      }
      expect(tried).toBeGreaterThan(0);
      // 재는 값: 놓은 횟수와 가장 덜 보인 비율. 0px가 아니어도 줄면 여기서 보인다.
      console.info(
        `[placed-visible] ${id}: 든 상태 ${holds.length} · 놓기 ${tried}회 · 최소 ${(minRatio * 100).toFixed(0)}%`,
      );
      expect(hidden).toEqual([]);
    },
  );

  // #1283(회고 #3 A3', Luna): 놓은 *뒤* 누가 그 옆 바닥을 눌러 걸어오면 `standAside` 도착점이 물건 위라 몸 뒤로 숨었다(빨래방 100엔 0px 59회).
  // 놓기 자리는 16px 간격·쭉이 오른쪽/왼쪽, 그 판에서 세 사람이 놓인 x −16~+16(8px)·걷기 영역 위/아래 끝 바닥을 누른 도착점에 선다.
  // 기준은 반(Luna #1283: 반 넘게 가리면 눈이 그 물건을 못 찾는다). 0px 기준으론 옷걸이·열쇠(11~44%)를 못 잡는다.
  it.each(ORDER)(
    "%s: 놓은 뒤 누가 옆 바닥을 눌러 걸어와도 놓인 물건이 반 이상 보인다",
    (id) => {
      const u = setupOf(id);
      if (!u) return;
      const holds = holdingScenes(u);
      if (holds.length === 0) return;
      const area = walkAreaOf(u.d.screen);
      const bad: string[] = [];
      let tried = 0;
      let minRatio = 1;
      let maxShift = 0;
      let lineEnds = 0;
      let lineEndMax = 0;
      for (const { hands, base } of holds) {
        for (let x = area.left; x <= area.right; x += WALK_UP_PUT_STEP) {
          for (const facing of [1, -1] as const) {
            const put = putAt(u, base, hands, x, facing);
            if (!put) continue;
            const at = put.placed[hands]!;
            for (const c of CHARACTERS) {
              for (const off of WALK_UP_OFFSETS) {
                for (const y of [area.top, area.bottom]) {
                  const tap = clampToArea({ x: at.x + off, y }, area);
                  const w = put.walkers[c.id];
                  const keep = { x: w.x, y: w.y, facing: w.facing };
                  const to = standAside(u.d, put, c.id, tap);
                  const face = to.x > w.x ? 1 : to.x < w.x ? -1 : w.facing;
                  const shift = Math.abs(to.x - tap.x);
                  const gap = lineEndGap(u, put, c.id, w.x, tap.x, to, face);
                  if (gap !== null && gap <= LINE_END_GAP) {
                    lineEnds++;
                    lineEndMax = Math.max(lineEndMax, shift);
                  } else maxShift = Math.max(maxShift, shift);
                  w.facing = face;
                  w.x = to.x;
                  w.y = to.y;
                  const r = countShown(u, put, hands);
                  Object.assign(w, keep);
                  tried++;
                  const ratio = r.total ? r.shown / r.total : 1;
                  minRatio = Math.min(minRatio, ratio);
                  if (ratio < WALK_UP_MIN_RATIO) {
                    bad.push(
                      `${hands} 놓인 x ${at.x} · ${c.id} 누른 (${tap.x},${tap.y}) → 선 x ${to.x}, ${r.shown}/${r.total}px`,
                    );
                  }
                }
              }
            }
          }
        }
      }
      expect(tried).toBeGreaterThan(0);
      console.info(
        `[placed-walk-up] ${id}: 걸어오기 ${tried}회 · 최소 ${(minRatio * 100).toFixed(0)}% · 가장 크게 비킴 ${maxShift}px · 줄 끝 멈춤 ${lineEnds}회(최대 ${lineEndMax}px)`,
      );
      expect(bad.slice(0, 10), `${bad.length}건`).toEqual([]);
      expect(maxShift).toBeLessThanOrEqual(WALK_UP_MAX_SHIFT);
    },
    WALK_TIMEOUT_MS,
  );

  // #1289: 놓은 뒤 누가 *다른 대상에 행동*하러 걸어가면 설 곳(`approachPoint`)이 놓인 물건 위일 수 있다. 빨래방 바닥은 대상이 촘촘해서
  // `stepOffPoint`가 다 비킨 곳을 못 찾고 그대로 섰다(main 9,444회 중 50% 미만 185회, 0px 41회: 건조기 3·비누 자판기·틈 옆 100엔).
  // 놓기 자리 16px·쭉이 오른쪽/왼쪽마다 그 상태의 유효한 행동(놓인 물건 자신을 대상·든 물건으로 쓰는 것, 클리어는 뺌)을 엔진으로 끝까지 돌린다.
  // 기준은 걸어오기와 같은 반. 덮는 쪽은 행동한 사람만이 아니다: `makeRoom`이 비켜 세운 동료도 센다(#1293 Luna, 쭉이 × 까치 때 ズッシー가 열쇠 위로 비켜 섬).
  it.each(ORDER)(
    "%s: 놓은 뒤 누가 다른 대상에 행동해도 놓인 물건이 반 이상 보인다",
    (id) => {
      const u = setupOf(id);
      if (!u) return;
      const holds = holdingScenes(u);
      if (holds.length === 0) return;
      const area = walkAreaOf(u.d.screen);
      const host = screenHost(u.d.screen, characters);
      const bad: string[] = [];
      let tried = 0;
      let minRatio = 1;
      for (const { hands, base } of holds) {
        for (let x = area.left; x <= area.right; x += ACT_PUT_STEP) {
          for (const facing of [1, -1] as const) {
            const put = putAt(u, base, hands, x, facing);
            if (!put) continue;
            for (const a of host.actions(put.puzzle)) {
              if (a.target === hands || a.item === hands) continue;
              if (host.step(put.puzzle, a).source === "invalid") continue;
              const s = structuredClone(put);
              runAction(u.d, s, a, null);
              drain(u.d, s);
              if (
                !s.placed[hands] ||
                s.puzzle.hands === hands ||
                host.isClear(s.puzzle)
              )
                continue;
              const r = countShown(u, s, hands);
              tried++;
              const ratio = r.total ? r.shown / r.total : 1;
              minRatio = Math.min(minRatio, ratio);
              if (ratio >= WALK_UP_MIN_RATIO) continue;
              const at = CHARACTERS.map(
                (c) => `${c.id} ${s.walkers[c.id].x}`,
              ).join(" · ");
              bad.push(
                `${hands} 놓인 x ${s.placed[hands]!.x} · ${a.char} ${a.verb} ${a.target} → ${at}, ${r.shown}/${r.total}px`,
              );
            }
          }
        }
      }
      expect(tried).toBeGreaterThan(0);
      console.info(
        `[placed-act] ${id}: 행동 ${tried}회 · 최소 ${(minRatio * 100).toFixed(0)}%`,
      );
      expect(bad.slice(0, 10), `${bad.length}건`).toEqual([]);
    },
    ACT_TIMEOUT_MS,
  );

  // #1243 묶음 3-1 r26(Luna): 놓인 옷걸이가 틈 너머 길바닥 열쇠를 반쯤 덮었다. `putPoint`는 동료 몸만 피하고 바닥 대상은 안 봤다.
  // 바닥 퍼즐 대상 = 낮은 퍼즐 대상 중 상자 위 끝까지 바닥 띠인 것(scene.ts `floorTargets`와 같은 뜻). 그림 픽셀로 잰다.
  it.each(ORDER)(
    "%s: 놓인 물건이 바닥 퍼즐 대상 그림을 덮는 놓기는 알려진 구석뿐이다",
    (id) => {
      const u = setupOf(id);
      if (!u) return;
      const holds = holdingScenes(u);
      if (holds.length === 0) return;
      const { d, art, objects } = u;
      const area = walkAreaOf(d.screen);
      const floorIds = Object.entries(d.screen.hotspots)
        .filter(
          ([hid, h]) =>
            h.box[1] >= HIGH_TARGET_LINE &&
            d.screen.rules.some(
              (r) =>
                r.target === hid &&
                (r.chain !== undefined || r.do?.pick === true),
            ),
        )
        .map(([hid]) => hid);
      const bad: string[] = [];
      let tried = 0;
      for (const { hands, base } of holds) {
        for (let x = area.left; x <= area.right; x += STEP_X) {
          for (const facing of [1, -1] as const) {
            const s = putAt(u, base, hands, x, facing);
            if (!s) continue;
            tried++;
            const draws = liftPlaced(
              art,
              sceneDraws(art, sceneArtView(d, s)),
              Object.keys(s.placed),
            );
            const mine =
              draws.byObject[
                art.objects.find((o) => o.ids.includes(hands))!.key
              ] ?? [];
            const shift = placedShifts(art, s.placed, (k) => shownFlags(s, k))[
              hands
            ] ?? { dx: 0, dy: 0 };
            for (const t of floorIds) {
              if (t === hands) continue;
              const obj = art.objects.find((o) => o.ids.includes(t));
              if (!obj) continue;
              let total = 0;
              let covered = 0;
              for (const f of (draws.byObject[obj.key] ?? []).filter(
                (f) => !mine.includes(f),
              )) {
                const fr = art.frames[f]!;
                const [, , fw, fh] = fr.src;
                for (let j = 0; j < fh; j++) {
                  for (let i = 0; i < fw; i++) {
                    const px = fr.at[0] + i;
                    const py = fr.at[1] + j;
                    if (!frameOpaqueAt(art, objects, f, px, py)) continue;
                    total++;
                    if (
                      mine.some((m) =>
                        frameOpaqueAt(
                          art,
                          objects,
                          m,
                          px - shift.dx,
                          py - shift.dy,
                        ),
                      )
                    )
                      covered++;
                  }
                }
              }
              if (total && covered / total > FLOOR_COVER_RATIO)
                bad.push(
                  `${hands} 쭉이 x ${x} ${facing === 1 ? "→" : "←"} → 놓인 x ${s.placed[hands]!.x}, ${t} ${covered}/${total}px`,
                );
            }
          }
        }
      }
      expect(tried).toBeGreaterThan(0);
      console.info(
        `[placed-floor] ${id}: 놓기 ${tried}회 · 바닥 대상 ${FLOOR_COVER_RATIO * 100}% 넘게 덮음 ${bad.length}회`,
      );
      const known = FLOOR_COVER_KNOWN[id] ?? 0;
      expect(bad.length, bad.slice(0, 10).join("\n")).toBeLessThanOrEqual(
        known,
      );
      expect(
        bad.length,
        `${id} 줄었으면 FLOOR_COVER_KNOWN을 ${bad.length}로 고친다`,
      ).toBe(known);
    },
  );
});
