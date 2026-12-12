// 공원 분수 v2 정답 5번 `crumbs_rim`(ノビー가 든 부스러기 × 물 꺼진 분수 테두리): 부스러기가 장대 끝에서 테두리로 옮겨 간다(#802, Luna #1531).
// 매 틱 화면에 부스러기가 딱 하나이고, 4번에서 집어 간 바닥 자리(N6 `crumbs` 멈춘 모습)에는 다시 안 생긴다.
// - `common.put` 끝 칸(2번)은 `carry: null`(제자리)이다. take로 사라지는 물건엔 제자리가 없어서, 전에는 그 칸 200ms 동안
//   옛 플래그(`bag.burst` ∧ ¬`crumbs.on_rim`)로 바닥 더미가 벤치 밑에 다시 그려졌다(#1531 f005·f006 유령).
// - 그래서 테두리 빵 `crumbs_rim.land`(멈춘 모습과 같은 칸, hold)를 `with: { frame: 1 }`로 1번 칸부터 띄운다. 자기 anim이라 그 틱에
//   테두리 빵이 보이고(4-2절 (a)), `lendHand`가 붙든 동안 손 부스러기를 뺀다(결정 a34e5f39, T6과 같은 꼴). 끝 칸은 hold가 덮는다.
//   2번 칸에 띄우면 1번 칸(carry 발치 높이)에서 빵이 바닥까지 내려갔다가 테두리로 약 56px 튀었다(Luna #1532 f015).
// - ノビー는 `fountain` 물 꺼짐 변형 `standX: { item: 223 }`에 서서, 장대 끝 부스러기가 테두리 빵 가운데 근처에서 내려간다(#1531 2번).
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
const STEP5: Action = { char: 'jjuk', verb: 'item', target: 'fountain', item: 'crumbs' };

function tap(s: SceneState, a: Action, each?: () => void): void {
  for (const t of planAction(data.screen, sceneLayout(data, s), a, 'mouse', {}).taps) {
    expect(sceneTap(data, s, t.at, 0, false).kind).toBe('intent');
    while (stillBusy(s)) {
      sceneTick(data, s);
      each?.();
    }
  }
}

describe('park_fountain v2 5번 테두리에 부스러기 두기 (#1531)', () => {
  it('매 틱 부스러기는 하나이고, 바닥 자리에는 다시 안 생긴다', () => {
    const s = createScene(data);
    while (stillBusy(s)) sceneTick(data, s);
    const sol = data.screen.solution!;
    expect(sol[4]).toEqual(STEP5);
    for (const a of sol.slice(0, 4)) tap(s, a);
    expect(s.puzzle.hands).toBe('crumbs');

    const floor = objectOf(sheet, 'crumbs')!.default.frame as number;
    const rim = new Set<number>([objectOf(sheet, 'crumbs_rim')!.default.frame as number, ...(sheet.anims['crumbs_rim.land']?.frames ?? [])]);
    const bad: string[] = [];
    let n = 0;
    let putAt = -1;
    tap(s, STEP5, () => {
      n++;
      const ev = s.current?.ev;
      if (putAt < 0 && ev?.type === 'anim' && ev.name === 'common.put') putAt = n;
      if (putAt < 0) return;
      const d = sceneDraws(sheet, sceneArtView(data, s));
      const drawn = [...d.back.filter((f): f is number => typeof f === 'number'), ...d.front, ...d.overlays.map((o) => o.frame)];
      const atFloor = drawn.filter((f) => f === floor).length;
      const count = atFloor + drawn.filter((f) => rim.has(f)).length + (carried(data, s)?.at ? 1 : 0);
      const where = ev?.type === 'anim' ? ev.name : (ev?.type ?? 'idle');
      if (atFloor > 0) bad.push(`틱 ${n} (${where}): 바닥 자리`);
      if (count !== 1) bad.push(`틱 ${n} (${where}): ${count}개`);
    });
    expect(putAt).toBeGreaterThan(0);
    expect(bad).toEqual([]);
    expect(s.puzzle.flags['crumbs.on_rim']).toBe(true);
  });

  it('common.put 동안 장대 끝 빵은 0번 칸 높이에서 안 내려간다 (#1532 Luna f015)', () => {
    const s = createScene(data);
    while (stillBusy(s)) sceneTick(data, s);
    for (const a of data.screen.solution!.slice(0, 4)) tap(s, a);
    const ys: number[] = [];
    let started = false;
    tap(s, STEP5, () => {
      const ev = s.current?.ev;
      // `with`로 겹친 `land`가 대기열 앞으로 오면 `current`는 put이 아니게 되니, put 시작부터 행동 끝까지 본다.
      if (ev?.type === 'anim' && ev.name === 'common.put') started = true;
      if (!started) return;
      const at = carried(data, s)?.at;
      if (at) ys.push(at.y);
    });
    // 0번 칸에서만 장대 끝에 보이고, 1번 칸(carry 발치 높이)부터는 `crumbs_rim.land`가 붙들어 손 빵이 빠진다.
    expect(ys.length).toBeGreaterThan(0);
    expect([...new Set(ys)]).toEqual([ys[0]]);
  });

  it('ノビー는 테두리 빵 오른쪽(발 x 223)에 서서 놓는다', () => {
    const s = createScene(data);
    while (stillBusy(s)) sceneTick(data, s);
    for (const a of data.screen.solution!.slice(0, 4)) tap(s, a);
    let footX: number | null = null;
    tap(s, STEP5, () => {
      const ev = s.current?.ev;
      if (footX === null && ev?.type === 'anim' && ev.name === 'common.put') footX = s.walkers.jjuk.x;
    });
    expect(footX).toBe(223);
  });
});
