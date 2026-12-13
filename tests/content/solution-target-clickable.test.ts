// 정답 길 행동마다, 그 행동 직전 판에서 대상 상자를 누르면 그 정답 행동이 되는가(#1538).
// 걸어간 동료 몸(바닥 동료는 그림 칸, 결정 9ef2b3f2 "예외")이 대상 상자를 덮으면 거기를 누를 때 행동 대신 전환이 된다.
// 화면 2 v2에서 Luna가 "ノビー가 분수 테두리 띠를 덮어 사람이 골라질 수 있다"(#1499 T6 사진)고 짚은 종류를 정답 길에서 잰다.
// `solve.ts --deploy`·`playthrough`는 상자 가운데 한 점만 눌러서 이걸 못 본다.
//
// 판: 시트가 있는 배포 순서 화면. 엔진 `runAction` + 틱으로 대기열과 걷기(비켜 서기 포함)가 끝난 자리에서 잰다.
// 판정: 엔진 `resolveTap`(마우스 slop 0, 터치 slop 8 둘 다)으로 상자 안 픽셀마다 눌러 본다.
//   - 상자 가운데 픽셀은 반드시 정답 행동
//   - 상자 픽셀의 MIN_SHARE 이상이 정답 행동
// 12/13 main 실측 최소: 화면 2 #6 `crumbs_rim` 95.3%(ノビー 머리가 상자 아래 2줄 27px, 빵 그림 밖), #5 `fountain` 96.9%(ズッシー 143px).
// 전체 화면 검사라 `tests/content`에서 `node:fs`로 읽는다(결정 8501c1d2).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { AlphaMask } from '../../src/core/alpha';
import { CHARACTERS, type CharacterId } from '../../src/core/characters';
import type { HitBox } from '../../src/core/hit';
import { actionKey, hotspotBox, resolveTap } from '../../src/core/interact';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { createScene, runAction, sceneTick, tapContext, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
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

type Row = { step: string; slop: number; share: number; center: boolean; lost: Record<string, number> };

function measure(d: SceneData): Row[] {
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
    for (const slop of box ? [0, 8] : []) {
      let ok = 0;
      const lost: Record<string, number> = {};
      for (let y = box!.top; y < box!.top + box!.height; y++)
        for (let x = box!.left; x < box!.left + box!.width; x++) {
          const k = key(x + 0.5, y + 0.5, slop);
          if (k === want) ok++;
          else lost[k] = (lost[k] ?? 0) + 1;
        }
      const center = key(box!.left + box!.width / 2, box!.top + box!.height / 2, slop) === want;
      rows.push({ step: `#${i + 1} ${want}`, slop, share: ok / (box!.width * box!.height), center, lost });
    }
    if (!box) rows.push({ step: `#${i + 1} ${want}`, slop: 0, share: 0, center: false, lost: { '상자 없음': 1 } });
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
      .filter((r) => !r.center || r.share < MIN_SHARE)
      .map((r) => `${r.step} slop ${r.slop}: ${(r.share * 100).toFixed(1)}%${r.center ? '' : ' (가운데도 안 눌림)'} 진 곳 ${JSON.stringify(r.lost)}`);
    expect(bad).toEqual([]);
  });

  it('검사가 빈 검사가 아니다: 화면 2 #6 빵(테두리)은 ノビー 머리에 조금 덮인 채로 잰다', () => {
    const rows = measure(dataOf('park_fountain')!);
    const rim = rows.find((r) => r.step.includes('crumbs_rim') && r.slop === 0)!;
    expect(rim.lost['switch:jjuk']).toBeGreaterThan(0);
    expect(rows.length).toBe(14);
  });
});
