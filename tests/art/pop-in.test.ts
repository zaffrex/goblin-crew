// 물건이 자기 anim 없이 캐릭터 연출 끝에 툭 나타나거나 사라지는 자리 (#1031, #1083 PM 리뷰 우려 1).
// 형식 기록 4-2절: 보이는 플래그는 (a) 그 물건 자기 anim이 시작될 때, (b) 없으면 그 행동의 **첫 anim이 끝날 때** 바뀐다(`scene.ts` `deferShown`).
// 첫 anim이 캐릭터 연출이면 (b)는 "사람 몸짓이 끝난 순간"이다. 그 뒤에 오는 물건 anim(세탁기 회전 등)보다 먼저 물건이 생기거나 사라진다.
// 빨래방 v2 `washer_go`에서 プピ 연출이 먼저 오고 `towel` 자기 anim이 없으면, 유리 속 N6 수건이 도는 동안 바닥에 젖은 수건이 먼저 보인다.
//
// 여기서는 화면의 도달 가능한 상태 × 모든 행동을 진짜 `step`으로 돌려(each-step.ts) 그런 줄을 모은다.
// - 센다: 그림 물건(`ids` 있음)의 "있음"(`hotspotPresent`, ADR-1031 `present`)이 바뀌고, 이벤트에 그 물건 anim이 없고, 첫 anim 대상이 캐릭터.
// - 안 센다: 쭉이 손에 있던/손에 들어간 물건(손 그림이 따로 맡음, `carried`), anim이 하나도 없는 행동(바로 바뀜), 그림 모습(`states`)만 바뀌는 것.
// 피하는 법: 그 물건의 anim을 이벤트 목록에 둔다(나타나는 칸, 떨어지는 칸 등). 그러면 그 anim 시작 때 바뀐다.
// 일부러 그렇게 둔 줄은 `ALLOWED`에 이유와 함께 적는다. 줄을 지우는 건 그 물건 anim을 넣은 PR의 몫이다.

import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTERS } from '../../src/core/characters';
import { hotspotPresent, type CharactersData, type PuzzleState, type ScreenData, type StepResult } from '../../src/core/puzzle/types';
import { createScene, isBusy, runAction, sceneArtView, sceneTick, type SceneData } from '../../src/core/scene';
import { animObject, parseSceneArt, type SceneArtMeta } from '../../src/core/sceneArt';
import { eachStep } from './each-step';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));
const characters = load('content', 'characters.json') as CharactersData;
const CHAR_IDS: ReadonlySet<string> = new Set(CHARACTERS.map((c) => c.id));

/** 화면별 일부러 둔 `<행동 대상>:<물건> <나타남|사라짐> @ <첫 anim>`. 정렬해 둔다. */
const ALLOWED: Record<string, string[]> = {
  magpie_nest: [],
  // v2 JSON PR(#1499) 드래프트 동안. 다음 시트 커밋이 지운다.
  // - `bag:crumbs`: ★ `bag.pop`(N4 → N6) 끝 칸과 같은 자리 N6이 쿵 끝에 먼저 나타난다. 터짐 칸과 겹치는지 사진으로 보고 `bag.pop`을 줄이거나 보이는 때를 미룬다.
  // - `fountain:crumbs_rim`·`jacket:crumbs_rim`: 테두리에 놓기·떨구기(5번·T6) 부스러기 내려앉는 칸이 아직 없다.
  park_fountain: [
    'bag:crumbs 나타남 @ mukjik.common.stomp',
    'fountain:crumbs_rim 나타남 @ jjuk.common.put',
    'jacket:crumbs_rim 나타남 @ jjuk.common.reach_wobble',
  ],
  // v3(#1181): 시트 PR 2/3이 열쇠 자기 anim(R4 `gap.key_fall`·R6 `magpie.key_drop`, object key)을 붙여 허용 줄이 없어졌다.
  laundromat: [],
};

type Flags = Readonly<Record<string, boolean>>;

/** 물건이 이 상태에서 화면에 없나. `scene.ts` `artAbsent`와 같은 판정(손은 아래에서 따로 거른다). */
function absent(screen: ScreenData, ids: readonly string[], flags: Flags): boolean {
  return ids.every((id) => Object.hasOwn(screen.hotspots, id) && !hotspotPresent(screen, flags, id));
}

/** 행동 하나에서 캐릭터 연출 끝에 툭 바뀌는 물건 줄. */
export function popIns(screen: ScreenData, meta: SceneArtMeta, s: PuzzleState, target: string, r: StepResult): string[] {
  const first = r.events.find((e) => e.type === 'anim');
  if (!first || first.type !== 'anim' || !CHAR_IDS.has(first.target)) return [];
  const out: string[] = [];
  for (const o of meta.objects) {
    if (!('ids' in o) || o.ids.length === 0) continue;
    if (o.ids.some((id) => id === s.hands || id === r.state.hands)) continue;
    const before = absent(screen, o.ids, s.flags);
    if (before === absent(screen, o.ids, r.state.flags)) continue;
    const own = r.events.some(
      (e) => e.type === 'anim' && (animObject(meta, e.target, e.name)?.key === o.key || meta.anims[`${e.target}.${e.name}`]?.object === o.key),
    );
    if (own) continue;
    out.push(`${target}:${o.key} ${before ? '나타남' : '사라짐'} @ ${first.target}.${first.name}`);
  }
  return out;
}

function screenPopIns(id: string): string[] {
  const screen = load('content', 'screens', `${id}.json`) as ScreenData;
  const meta = parseSceneArt(load('public', 'scenes', `${id}-objects.json`));
  const out = new Set<string>();
  eachStep(screen, characters, (s, a, r) => {
    for (const line of popIns(screen, meta, s, a.target, r)) out.add(line);
  });
  return [...out].sort();
}

describe('물건이 캐릭터 연출 끝에 툭 바뀌지 않는다 (#1083 우려 1)', () => {
  for (const id of Object.keys(ALLOWED)) {
    it.runIf(existsSync(join(ROOT, 'public', 'scenes', `${id}-objects.json`)))(id, () => {
      expect(screenPopIns(id)).toEqual(ALLOWED[id]);
    });
  }
});

describe('popIns (빨래방 v2 `washer_go` 모양, 화면 1 바구니로)', () => {
  const screen = load('content', 'screens', 'magpie_nest.json') as ScreenData;
  screen.flags = { ...screen.flags, 'basket.out': false };
  screen.hotspots.basket!.present = { flags: { 'basket.out': true } };
  const meta = parseSceneArt(load('public', 'scenes', 'magpie_nest-objects.json'));
  const s = { flags: { ...screen.flags } } as unknown as PuzzleState;
  const after = (hands?: string): PuzzleState => ({ ...s, flags: { ...s.flags, 'basket.out': true }, ...(hands ? { hands } : {}) }) as PuzzleState;
  const result = (events: StepResult['events'], hands?: string): StepResult => ({ state: after(hands), events, source: 'rule' });
  const ppik = { type: 'anim', target: 'ppik', name: 'common.squeak' } as const;
  const shake = { type: 'anim', target: 'seesaw_left', name: 'plank_bounce' } as const;

  it('캐릭터 연출이 먼저고 바구니 자기 anim이 없으면 잡는다', () => {
    expect(popIns(screen, meta, s, 'hook', result([ppik, shake]))).toEqual(['hook:basket 나타남 @ ppik.common.squeak']);
  });

  it('사라질 때도 잡는다', () => {
    const r: StepResult = { state: s, events: [ppik], source: 'rule' };
    expect(popIns(screen, meta, after(), 'hook', r)).toEqual(['hook:basket 사라짐 @ ppik.common.squeak']);
  });

  it('바구니 자기 anim이 이벤트에 있으면 그 시작 때 바뀌니 안 잡는다', () => {
    const own = { ...meta, anims: { ...meta.anims, 'basket.drop': { ...meta.anims['long_johns.flutter']!, object: 'basket' } } };
    expect(popIns(screen, own, s, 'hook', result([ppik, shake, { type: 'anim', target: 'basket', name: 'drop' }]))).toEqual([]);
  });

  it('첫 anim이 물건 anim이면 그 끝에 바뀌니 안 잡는다', () => {
    expect(popIns(screen, meta, s, 'hook', result([shake, ppik]))).toEqual([]);
  });

  it('쭉이 손에 들어간 물건은 손 그림이 맡으니 안 잡는다', () => {
    expect(popIns(screen, meta, s, 'basket', result([{ type: 'anim', target: 'jjuk', name: 'common.pick' }], 'basket'))).toEqual([]);
  });

  it('anim이 없으면 바로 바뀌니 안 잡는다', () => {
    expect(popIns(screen, meta, s, 'hook', result([{ type: 'say', speaker: 'ppik', text: 'x' }]))).toEqual([]);
  });
});

describe('전제: 엔진(`deferShown`)은 정말 캐릭터 연출 끝에 바꾼다', () => {
  it('ppik 연출 동안은 없고, 그 끝 = 시소 anim 시작 때 바구니가 생긴다', () => {
    const screen = load('content', 'screens', 'magpie_nest.json') as ScreenData;
    screen.flags = { ...screen.flags, 'basket.out': false };
    screen.hotspots.basket!.present = { flags: { 'basket.out': true } };
    screen.rules.unshift({
      id: 'basket_out', target: 'hook', verb: 'squeak', do: { set: { 'basket.out': true } },
      show: [{ anim: ['ppik', 'common.squeak'] }, { anim: ['seesaw_left', 'plank_bounce'] }],
    });
    const d: SceneData = { screen, characters, art: parseSceneArt(load('public', 'scenes', 'magpie_nest-objects.json')) };
    const sc = createScene(d);
    for (let n = 0; isBusy(sc) && n < 5000; n++) sceneTick(d, sc);
    runAction(d, sc, { char: 'ppik', verb: 'squeak', target: 'hook' }, null);
    const seen: string[] = [];
    for (let n = 0; isBusy(sc) && n < 5000; n++) {
      const ev = sc.current?.ev;
      const now = `${ev?.type === 'anim' ? ev.target : (ev?.type ?? '-')}:${sceneArtView(d, sc).absent!('basket') ? '없음' : '있음'}`;
      if (seen.at(-1) !== now) seen.push(now);
      sceneTick(d, sc);
    }
    expect(seen.filter((x) => x.startsWith('ppik') || x.startsWith('seesaw_left'))).toEqual(['ppik:없음', 'seesaw_left:있음']);
  });
});
