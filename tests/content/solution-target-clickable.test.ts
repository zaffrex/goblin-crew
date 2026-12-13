// 정답 길 행동마다, 그 행동 직전 판에서 대상 상자를 누르면 그 정답 행동이 되는가(#1538).
// 걸어간 동료 몸(바닥 동료는 그림 칸, 결정 9ef2b3f2 "예외")이 대상 상자를 덮으면 거기를 누를 때 행동 대신 전환이 된다.
// 화면 2 v2에서 Luna가 "ノビー가 분수 테두리 띠를 덮어 사람이 골라질 수 있다"(#1499 T6 사진)고 짚은 종류를 정답 길에서 잰다.
// `solve.ts --deploy`·`playthrough`는 상자 가운데 한 점만 눌러서 이걸 못 본다.
//
// 판: 시트가 있는 배포 순서 화면. 엔진 `runAction` + 틱으로 대기열과 걷기(비켜 서기 포함)가 끝난 자리에서 잰다.
// 판정: 엔진 `resolveTap`(마우스 slop 0, 터치 slop 8 둘 다)으로 상자 안 픽셀마다 눌러 본다.
//   - 상자 가운데 픽셀은 반드시 정답 행동
//   - 상자 픽셀의 MIN_SHARE 이상이 정답 행동
//   - 상자 안 그림 잉크 픽셀(놓였으면 놓인 자리)도 MIN_SHARE 이상이 정답 행동. 상자가 그림보다 훨씬 크면
//     상자 몫 90%는 그림이 다 덮여도 통과할 수 있어서 따로 잰다(#1539 Luna 리뷰). 잉크가 상자 안에 없으면(시트 밖 대상) 건너뛴다.
//     칸은 그 순간 `sceneDraws`가 그릴 수 있는 칸 전부(기울기 칸 → 없으면 반복 칸 전부 → 없으면 멈춘 칸)를 재고 가장 낮은 몫을 쓴다(#1546).
//     붙든 `hold` 칸은 대기열이 비면 풀려서 이 판(대기열 빔)에는 없다.
// 12/13 main 실측 최소: 화면 2 #6 `crumbs_rim` 95.3%(ノビー 머리가 상자 아래 2줄 27px, 빵 그림 밖), #5 `fountain` 96.9%(ズッシー 143px).
// 그림 잉크 몫 최소: #5 `fountain` 96.8%(3648px 중 116px). 나머지 대상은 전부 100%(#6 빵 48px, 화면 1 #3 기울어진 시소 칸 14,
// 반복 칸 화면 1 까치·둥지, 빨래방 까치·옷걸이 포함).
// 전체 화면 검사라 `tests/content`에서 `node:fs`로 읽는다(결정 8501c1d2).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { opaqueAt, type AlphaMask } from '../../src/core/alpha';
import { CHARACTERS, type CharacterId } from '../../src/core/characters';
import type { HitBox } from '../../src/core/hit';
import { actionKey, hotspotBox, resolveTap } from '../../src/core/interact';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { createScene, runAction, sceneTick, tapContext, tiltOf, type SceneData, type SceneState } from '../../src/core/scene';
import { objectOf, parseSceneArt, pictureOf, tiltFrame, type SceneArtMeta } from '../../src/core/sceneArt';
import { parseSpriteMeta, type SpriteMeta } from '../../src/core/sprite';
import { BUSY_LOOP_LIMIT, stillBusy } from '../../src/core/testkit';
import { pngAlpha } from '../art/png';

/** 상자 픽셀 중 정답 행동이 되어야 하는 몫. 24×24 상자면 58px까지 덮여도 된다(머리 끝·발끝이 스치는 정도). */
const MIN_SHARE = 0.9;

const ROOT = join(import.meta.dirname, '..', '..');
const load = <T>(...p: string[]): T => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8')) as T;
const ORDER = load<string[]>('content', 'screens', 'order.json');
const characters = load<CharactersData>('content', 'characters.json');
const sprites = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))]),
) as Record<CharacterId, SpriteMeta>;
const masks = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, pngAlpha(join(ROOT, 'public', 'sprites', sprites[c.id].image))]),
) as Record<CharacterId, AlphaMask>;

function dataOf(id: string): SceneData | null {
  if (!existsSync(join(ROOT, 'public', 'scenes', `${id}-objects.json`))) return null;
  const art = parseSceneArt(load('public', 'scenes', `${id}-objects.json`));
  const objects = pngAlpha(join(ROOT, 'public', 'scenes', art.image));
  return {
    screen: load<ScreenData>('content', 'screens', `${id}.json`),
    characters,
    art,
    sprites,
    alpha: { sprite: (c) => masks[c as CharacterId] ?? null, objects: () => objects },
  };
}

/** 대기열과 엔진 걷기(비켜 서기 `stepOffIdle` 포함)가 다 끝날 때까지. 걷기는 busy가 아니라 따로 센다. */
function settle(d: SceneData, s: SceneState): void {
  const walking = (): boolean => s.stepOffIdle !== null || CHARACTERS.some((c) => s.walkers[c.id].target !== null);
  for (let k = 0; stillBusy(s) || walking(); k++) {
    if (k > BUSY_LOOP_LIMIT) throw new Error('걷기가 안 끝난다');
    sceneTick(d, s);
  }
}

function targetBox(d: SceneData, s: SceneState, target: string): HitBox | null {
  const hot = hotspotBox(d.screen, s.puzzle, target, s.placed);
  if (hot) return hot;
  const b = d.screen.spots[target]?.box;
  return b ? { left: b[0], top: b[1], width: b[2], height: b[3] } : null;
}

/**
 * 대기열이 빈 판에서 대상 물건이 그릴 수 있는 칸들. `sceneDraws`와 같은 순서다: 기울기 칸이 있으면 그것 하나,
 * 없으면 반복(`loop`) 칸 전부, 없으면 멈춘 칸. 안 그리는 모습(`frame: null`)이면 빈 목록(#1546).
 */
function drawnFrames(art: SceneArtMeta, s: SceneState, d: SceneData, target: string): number[] {
  const o = objectOf(art, target);
  const pic = o ? pictureOf(o, s.puzzle.flags) : null;
  if (!o || !pic || pic.frame === null) return [];
  const tilted = o.tilt ? tiltFrame(o, tiltOf(d, s, o.key)) : null;
  if (tilted !== null) return [tilted];
  return pic.loop ? [...new Set(pic.loop.frames)] : [pic.frame];
}

/**
 * 대상 상자 안에서 대상 그림 칸 `frame`이 칠한 화면 픽셀(`y * 1000 + x`). 놓인 물건이면
 * 핫스팟 상자가 옮겨진 만큼 같이 옮긴다(그림과 상자가 같이 움직인다, ADR-1031 4절).
 */
function inkPixels(art: SceneArtMeta, objects: AlphaMask, d: SceneData, s: SceneState, target: string, box: HitBox, frame: number): Set<number> {
  const out = new Set<number>();
  const f = art.frames[frame];
  if (!f) return out;
  const home = hotspotBox(d.screen, s.puzzle, target);
  const dx = home ? box.left - home.left : 0;
  const dy = home ? box.top - home.top : 0;
  const [sx, sy, w, h] = f.src;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (!opaqueAt(objects, sx + i, sy + j)) continue;
      const x = f.at[0] + i + dx;
      const y = f.at[1] + j + dy;
      if (x >= box.left && x < box.left + box.width && y >= box.top && y < box.top + box.height) out.add(y * 1000 + x);
    }
  return out;
}

type Row = {
  step: string;
  slop: number;
  share: number;
  center: boolean;
  lost: Record<string, number>;
  /** 잰 칸들과, 그중 몫이 가장 낮은 칸의 잉크 수·몫 */
  frames: number[];
  ink: number;
  inkShare: number;
};

function measure(d: SceneData): Row[] {
  const objects = d.alpha!.objects()!;
  const s = createScene(d);
  settle(d, s);
  const rows: Row[] = [];
  (d.screen.solution as Action[]).forEach((a, i) => {
    s.ui = { ...s.ui, active: a.char as CharacterId };
    const ctx = tapContext(d, s);
    const box = targetBox(d, s, a.target);
    const want = actionKey(a);
    const key = (x: number, y: number, slop: number): string => {
      const r = resolveTap(ctx, s.ui, { x, y }, slop);
      return r.kind === 'act' ? r.key : r.kind === 'switch' ? `switch:${r.char}` : r.kind;
    };
    const frames = box && d.art ? drawnFrames(d.art, s, d, a.target) : [];
    const inks = frames.map((f) => inkPixels(d.art!, objects, d, s, a.target, box!, f));
    for (const slop of box ? [0, 8] : []) {
      let ok = 0;
      const pressed = new Set<number>();
      const lost: Record<string, number> = {};
      for (let y = box!.top; y < box!.top + box!.height; y++)
        for (let x = box!.left; x < box!.left + box!.width; x++) {
          const k = key(x + 0.5, y + 0.5, slop);
          if (k === want) {
            ok++;
            pressed.add(y * 1000 + x);
          } else lost[k] = (lost[k] ?? 0) + 1;
        }
      const center = key(box!.left + box!.width / 2, box!.top + box!.height / 2, slop) === want;
      // 칸마다 몫을 재고 가장 낮은 칸을 쓴다. 잉크 0px 칸은 건너뛴다(몫 1).
      let ink = 0;
      let inkShare = 1;
      for (const set of inks) {
        if (!set.size) continue;
        let inkOk = 0;
        for (const p of set) if (pressed.has(p)) inkOk++;
        const share = inkOk / set.size;
        if (ink === 0 || share < inkShare) {
          ink = set.size;
          inkShare = share;
        }
      }
      rows.push({ step: `#${i + 1} ${want}`, slop, share: ok / (box!.width * box!.height), center, lost, frames, ink, inkShare });
    }
    if (!box) rows.push({ step: `#${i + 1} ${want}`, slop: 0, share: 0, center: false, lost: { '상자 없음': 1 }, frames: [], ink: 0, inkShare: 0 });
    runAction(d, s, a, null);
    settle(d, s);
  });
  return rows;
}

describe('정답 길 대상은 동료 몸에 덮이지 않고 눌린다 (#1538)', () => {
  it.each(ORDER)('%s', (id) => {
    const d = dataOf(id);
    if (!d) return; // 그림 전 화면은 몸 그림 칸이 없다
    const bad = measure(d)
      .filter((r) => !r.center || r.share < MIN_SHARE || r.inkShare < MIN_SHARE)
      .map(
        (r) =>
          `${r.step} slop ${r.slop}: 상자 ${(r.share * 100).toFixed(1)}% · 그림 ${(r.inkShare * 100).toFixed(1)}%(${r.ink}px, 칸 ${r.frames.join('·')})` +
          `${r.center ? '' : ' (가운데도 안 눌림)'} 진 곳 ${JSON.stringify(r.lost)}`,
      );
    expect(bad).toEqual([]);
  });

  it('검사가 빈 검사가 아니다: 화면 2 #6 빵(테두리)은 ノビー 머리에 조금 덮인 채로 잰다', () => {
    const rows = measure(dataOf('park_fountain')!);
    const rim = rows.find((r) => r.step.includes('crumbs_rim') && r.slop === 0)!;
    expect(rim.lost['switch:jjuk']).toBeGreaterThan(0);
    expect(rows.length).toBe(2 * (dataOf('park_fountain')!.screen.solution as Action[]).length);
    // 그림 잣대도 빈 검사가 아니다: 상자가 그림보다 큰 빵(테두리)에도 잉크가 잡히고, 동료가 그림을 덮으면 몫이 준다.
    expect(rim.ink).toBeGreaterThan(0);
    expect(rim.inkShare).toBe(1);
    const fountain = rows.find((r) => r.step.includes('|fountain|') && r.slop === 0)!;
    expect(fountain.inkShare).toBeLessThan(1);
  });

  it('검사가 빈 검사가 아니다: 그 순간 그리는 칸을 잰다(기울어진 시소, 반복 칸) (#1546)', () => {
    const d = dataOf('magpie_nest')!;
    const rows = measure(d);
    // 화면 1 #3: 시소가 기울어 칸 14로 그려진다. 멈춘 칸(12)이 아니라 그 칸을 잰다.
    const seesaw = rows.find((r) => r.step.startsWith('#3 ') && r.step.includes('seesaw_right') && r.slop === 0)!;
    const rest = pictureOf(objectOf(d.art!, 'seesaw_right')!, {}).frame;
    expect(seesaw.frames).toHaveLength(1);
    expect(seesaw.frames[0]).not.toBe(rest);
    expect(seesaw.ink).toBeGreaterThan(0);
    // 반복 칸이 있는 대상은 칸을 전부 잰다(둥지 0·1·2).
    const nest = rows.find((r) => r.step.includes('|nest|') && r.slop === 0)!;
    expect(nest.frames.length).toBeGreaterThan(1);
  });
});
