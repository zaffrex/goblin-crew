// 공원 분수 v2 T6 `crumbs_drop_rim`(ノビー가 든 부스러기 × 재킷, 물 꺼짐): 장대가 모자라 부스러기가 장대 끝에서 테두리로 굴러떨어진다(#802, Luna #1499).
// 매 틱 화면에 부스러기가 딱 하나다: 장대 끝(든 물건) → `crumbs_rim.drop` 네 높이 → 테두리 멈춘 모습.
// - 떨어짐은 `with: { frame: 3 }`로 `common.reach_wobble` 3번 칸(장대 끝 부스러기가 사라지는 칸)에 시작한다(ADR-0065 5절 2026-12-12 개정, 결정 9a771c00).
// - 떨어지는 동안·붙든 동안 손 부스러기는 안 그린다(`lendHand`: take로 빈손이 되며 이 행동이 나타나게 한 `crumbs_rim`의 anim).
//   전에는 3번 칸에서 손 부스러기가 서 있기 갈고리 점(213,180)으로 옮겨 그려져 "테두리로 71px 순간이동"처럼 보였다.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTERS } from '../../src/core/characters';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { carried, createScene, sceneArtView, sceneLayout, sceneTap, sceneTick, type SceneData, type SceneState } from '../../src/core/scene';
import { objectOf, parseSceneArt, sceneDraws } from '../../src/core/sceneArt';
import { parseSpriteMeta } from '../../src/core/sprite';
import { parsePropFxMeta } from '../../src/core/propFx';
import { planAction } from '../../scripts/playtest/plan';
import { stillBusy } from '../../src/core/testkit';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const sheet = parseSceneArt(load('public', 'scenes', 'park_fountain-objects.json'));
const data: SceneData = {
  screen: load('content', 'screens', 'park_fountain.json') as ScreenData,
  characters: load('content', 'characters.json') as CharactersData,
  art: sheet,
  sprites: Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))])),
  texts: Object.fromEntries(Object.entries(load('content', 'text', 'ja.json') as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string')),
  propFx: parsePropFxMeta(load('public', 'ui', 'prop-fx.json')),
};
const T6: Action = { char: 'jjuk', verb: 'item', target: 'jacket', item: 'crumbs' };

function tap(s: SceneState, a: Action, each?: () => void): void {
  for (const t of planAction(data.screen, sceneLayout(data, s), a, 'mouse', {}).taps) {
    expect(sceneTap(data, s, t.at, 0, false).kind).toBe('intent');
    while (stillBusy(s)) {
      sceneTick(data, s);
      each?.();
    }
  }
}

describe('park_fountain v2 T6 부스러기 떨어짐 (#802)', () => {
  const has = 'crumbs_rim.drop' in sheet.anims && data.screen.rules.some((r) => r.id === 'crumbs_drop_rim');
  it.runIf(has)('매 틱 부스러기는 하나이고, 떨어짐은 reach_wobble 3번 칸에 시작한다', () => {
    const s = createScene(data);
    while (stillBusy(s)) sceneTick(data, s);
    // 정답 1~4(봉지 바람 → 쿵 → 오리 → 부스러기 집기) = 물 꺼짐 + 부스러기 든 상태.
    for (const a of data.screen.solution!.slice(0, 4)) tap(s, a);
    expect(s.puzzle.hands).toBe('crumbs');

    const crumbFrames = new Set<number>([
      objectOf(sheet, 'crumbs')!.default.frame as number,
      objectOf(sheet, 'crumbs_rim')!.default.frame as number,
      ...sheet.anims['crumbs_rim.drop']!.frames,
    ]);
    const bad: string[] = [];
    let n = 0, wobbleAt = -1, dropAt = -1;
    tap(s, T6, () => {
      n++;
      const ev = s.current?.ev;
      if (wobbleAt < 0 && ev?.type === 'anim' && ev.name === 'common.reach_wobble') wobbleAt = n;
      if (dropAt < 0 && s.overlays.some((o) => o.ev.type === 'anim' && o.ev.target === 'crumbs_rim')) dropAt = n;
      const d = sceneDraws(sheet, sceneArtView(data, s));
      const drawn = [...d.back.filter((f): f is number => typeof f === 'number'), ...d.front, ...d.overlays.map((o) => o.frame)];
      const count = drawn.filter((f) => crumbFrames.has(f)).length + (carried(data, s)?.at ? 1 : 0);
      if (count !== 1) bad.push(`틱 ${n} (${ev?.type === 'anim' ? ev.name : (ev?.type ?? 'idle')}): ${count}개`);
    });
    expect(bad).toEqual([]);
    // reach_wobble ms [300, 200, 200, 450] → 3번 칸은 700ms = 42틱 뒤.
    expect(dropAt - wobbleAt).toBe(Math.ceil(700 / (1000 / 60)));
  });
});
