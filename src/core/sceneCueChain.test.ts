// 칸 신호로 겹쳐 뜬 물건 anim 뒤에 같은 물건 anim이 이어지면 겹친 채 이어 시작한다(#955).
// 빨래방 v2 클리어 짝(합성): 장대가 닿는 칸에 젖은 수건이 열쇠를 덮고(`gap.towel_cover`), 그 끝 틱에 끌어오기(`gap.towel_drag`)가 이어진다.
// 이어 붙이지 않으면 `towel_drag`가 `common.stretch` 끝까지 기다려서, 덮은 수건이 0.22초(13틱) 멈춰 있다.
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import screenJson from '../../content/screens/laundromat.json';
import artJson from '../../public/scenes/laundromat-objects.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import mukjikJson from '../../public/sprites/mukjik-base.json';
import ppikJson from '../../public/sprites/ppik-base.json';
import type { CharactersData, ScreenData } from './puzzle/types';
import { createScene, isBusy, sceneTick, type PlayEvent, type SceneData, type SceneState } from './scene';
import { parseSceneArt } from './sceneArt';
import { parseSpriteMeta } from './sprite';

const art = parseSceneArt(artJson);
const sprites = { jjuk: parseSpriteMeta(jjukJson), mukjik: parseSpriteMeta(mukjikJson), ppik: parseSpriteMeta(ppikJson) };
const data: SceneData = { screen: screenJson as unknown as ScreenData, characters: charactersJson as CharactersData, art, sprites };
const STRETCH = 'common.stretch';

function ready(): SceneState {
  const s = createScene(data);
  for (let i = 0; i < 3000 && isBusy(s); i++) sceneTick(data, s);
  expect(isBusy(s)).toBe(false);
  return s;
}

/**
 * 합성: 클리어 show 앞 세 줄에서 쭉이 `pull_back`을 뺀 것. #1067 뒤 실제 `gap_drag`는 `towel_cover`와 `towel_drag` 사이에 `pull_back`이 있어
 * 이어 붙이기가 안 일어난다(`towel_cover` hold가 틈을 메움). 이 짝은 #955 이어 붙이기 자체를 지키려고 남긴다. `common.stretch`는 칸 신호가 하나(1번 칸)다.
 */
const CLEAR_HEAD: PlayEvent[] = [
  { type: 'anim', target: 'jjuk', name: STRETCH },
  { type: 'anim', target: 'gap', name: 'towel_cover' },
  { type: 'anim', target: 'gap', name: 'towel_drag' },
];

/** 합성: 겹쳐 뜬 `gap` anim 뒤에 **다른 물건** anim. v2 show에는 이 짝이 없어서 대기열에 직접 넣는다. */
const OTHER_AFTER: PlayEvent[] = [
  { type: 'anim', target: 'jjuk', name: STRETCH },
  { type: 'anim', target: 'gap', name: 'towel_cover' },
  { type: 'anim', target: 'shutter', name: 'roll_up' },
];

const stretching = (s: SceneState): boolean => s.current?.ev.type === 'anim' && s.current.ev.target === 'jjuk' && s.current.ev.name === STRETCH;
const cued = (s: SceneState, key: string) => s.overlays.find((x) => x.ev.type === 'anim' && x.ev.target === key);
const cuedName = (s: SceneState, key: string): string | undefined => {
  const o = cued(s, key);
  return o?.ev.type === 'anim' ? o.ev.name : undefined;
};

describe('겹친 물건 anim 이어 붙이기 (#955, scene.ts tickOverlays)', () => {
  it('빨래방 v2 클리어: towel_cover가 끝나는 틱에 towel_drag가 겹쳐 시작한다(덮은 수건이 안 멈춤)', () => {
    const s = ready();
    s.queue.push(...CLEAR_HEAD.map((e) => ({ ...e })));
    let covered = -1;
    let dragged = -1;
    let lastCovered = -1;
    for (let i = 0; i < 600 && (dragged < 0 || covered < 0); i++) {
      sceneTick(data, s);
      const name = cuedName(s, 'gap');
      if (name === 'towel_cover') {
        if (covered < 0) covered = s.tick;
        lastCovered = s.tick;
      }
      if (name === 'towel_drag' && dragged < 0) dragged = s.tick;
    }
    expect(covered, 'towel_cover가 칸 신호로 겹쳐 떠야 한다').toBeGreaterThan(0);
    // 빈 틱 0: 마지막 towel_cover 틱 바로 다음 틱이 towel_drag 첫 틱(t=0)이다.
    expect(dragged - lastCovered).toBe(1);
    expect(stretching(s), 'towel_drag는 장대 연출이 도는 동안 시작한다').toBe(true);
    expect(cued(s, 'gap')?.t).toBe(0);
  });

  it('다른 물건 anim(셔터 roll_up)은 이어 붙이지 않고 장대 연출 끝을 기다린다', () => {
    const s = ready();
    s.queue.push(...OTHER_AFTER.map((e) => ({ ...e })));
    for (let i = 0; i < 600 && cuedName(s, 'gap') !== 'towel_cover'; i++) sceneTick(data, s);
    for (let i = 0; i < 600 && s.overlays.some((o) => o.ev.type === 'anim'); i++) {
      expect(s.queue.map((e) => (e.type === 'anim' ? e.target : e.type))).toEqual(['shutter']);
      sceneTick(data, s);
    }
    // towel_cover가 끝나도 장대는 아직 뻗어 있고, roll_up은 대기열에 남는다.
    expect(stretching(s)).toBe(true);
    expect(s.queue).toHaveLength(1);
    for (let i = 0; i < 600 && stretching(s); i++) sceneTick(data, s);
    expect(s.current?.ev.type === 'anim' && s.current.ev.target).toBe('shutter');
  });

  it('캐릭터 연출이 이미 끝났으면 이어 붙이지 않는다(대기열 차례 그대로)', () => {
    const s = ready();
    // 칸 신호 없이 물건 anim 둘: 차례대로 `current`로 돈다. overlays는 끝까지 비어 있다.
    s.queue.push({ type: 'anim', target: 'gap', name: 'towel_cover' }, { type: 'anim', target: 'gap', name: 'towel_slip' });
    for (let i = 0; i < 600 && isBusy(s); i++) {
      sceneTick(data, s);
      expect(s.overlays).toEqual([]);
    }
  });
});
