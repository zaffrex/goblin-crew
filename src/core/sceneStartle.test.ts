// 곁 놀람 `startle`(#1440 안건 5): 큰 웃음 물건 anim·fx 줄이 시작하는 틱에 적은 사람이 제자리에서 뜬다(대기열 밖).
// 공원 분수(park_fountain) 시트로 본다. 대기열 길이는 그대로여야 한다(H5 +0).
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import screenJson from '../../content/screens/park_fountain.json';
import artJson from '../../public/scenes/park_fountain-objects.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import mukjikJson from '../../public/sprites/mukjik-base.json';
import ppikJson from '../../public/sprites/ppik-base.json';
import type { CharacterId } from './characters';
import type { CharactersData, ScreenData } from './puzzle/types';
import { charEvent, charFacing, createScene, HOP, isBusy, playingLines, sceneTap, sceneTick, type PlayEvent, type SceneData, type SceneState } from './scene';
import { parseSceneArt } from './sceneArt';
import { parseSpriteMeta } from './sprite';
import { stillBusy } from './testkit';

const art = parseSceneArt(artJson);
const sprites = { jjuk: parseSpriteMeta(jjukJson), mukjik: parseSpriteMeta(mukjikJson), ppik: parseSpriteMeta(ppikJson) };
const screen = screenJson as unknown as ScreenData;
const data: SceneData = { screen, characters: charactersJson as CharactersData, art, sprites };

function ready(): SceneState {
  const s = createScene(data);
  for (let i = 0; i < 3000 && isBusy(s); i++) sceneTick(data, s);
  expect(isBusy(s)).toBe(false);
  return s;
}

const anim = (target: string, name: string, startle?: CharacterId[], flinch?: CharacterId[]): PlayEvent => {
  const ev: PlayEvent = startle ? { type: 'anim', target, name, startle } : { type: 'anim', target, name };
  if (flinch && ev.type === 'anim') ev.flinch = flinch;
  return ev;
};

/** 대기열이 빌 때까지 돌린 틱 수. `each`는 틱마다 부른다(넣은 뒤 n번째 틱). */
function run(s: SceneState, events: PlayEvent[], each?: (n: number) => void): number {
  s.queue.push(...events.map((e) => ({ ...e })));
  let n = 0;
  while (stillBusy(s)) {
    sceneTick(data, s);
    n++;
    each?.(n);
  }
  return n;
}

const AIR = Math.round(HOP.startle.airMs / 1000 * 60);
const STAY = Math.round(HOP.startle.stayMs / 1000 * 60);
const LAND = Math.round(HOP.startle.landMs / 1000 * 60);

describe('곁 놀람 startle (#1440, scene.ts startleHops)', () => {
  it('물건 anim이 시작하는 틱에 뜨고, 공중+붙들기 동안 놀란 칸, 착지 뒤 서 있기로 돌아온다. 대기열 길이는 그대로다', () => {
    const plain = run(ready(), [anim('alarm_clock', 'spring')]);
    const s = ready();
    const start: Partial<Record<CharacterId, number>> = {};
    const last: Partial<Record<CharacterId, number>> = {};
    const surprised: Partial<Record<CharacterId, number>> = {};
    const end = run(s, [anim('alarm_clock', 'spring', ['jjuk', 'mukjik'])], (n) => {
      for (const id of ['jjuk', 'mukjik', 'ppik'] as const) {
        if (s.hops[id]?.kind !== 'startle') continue;
        start[id] ??= n;
        last[id] = n;
        if (charEvent(s, id)?.name === 'common.flatten') surprised[id] = (surprised[id] ?? 0) + 1;
      }
    });
    expect(end).toBe(plain); // 대기열 밖이라 H5 +0
    expect(start.jjuk).toBe(1); // anim 시작 틱
    expect(start.mukjik).toBe(1);
    expect(start.ppik).toBeUndefined();
    expect(last.jjuk! - start.jjuk! + 1).toBe(AIR + STAY + LAND);
    expect(surprised.jjuk).toBe(AIR + STAY);
    expect(s.hops.jjuk).toBeUndefined();
  });

  it('뜨는 틱에 그 anim 대상 상자 가운데 쪽으로 돌아선다', () => {
    const s = ready();
    const clock = screen.hotspots.alarm_clock!.box;
    const cx = clock[0] + clock[2] / 2;
    // 자명종 반대쪽을 보게 돌려 둔다.
    for (const id of ['jjuk', 'mukjik'] as const) s.walkers[id].facing = cx > s.walkers[id].x ? -1 : 1;
    s.queue.push(anim('alarm_clock', 'spring', ['jjuk', 'mukjik']));
    sceneTick(data, s);
    let turned = 0;
    for (const id of ['jjuk', 'mukjik'] as const) {
      const w = s.walkers[id];
      if (Math.abs(cx - w.x) <= 2) continue;
      expect(w.facing).toBe(cx > w.x ? 1 : -1);
      turned++;
    }
    expect(turned).toBeGreaterThan(0);
  });

  it('놀람이 끝나고 대기열이 빈 뒤에도 놀람 준 쪽을 본다(그림 방향 기준). 다음 자기 걷기 때 걷는 쪽으로 돈다', () => {
    // Luna #1440 12/10: "놀람 준 쪽 유지, 다음 자기 행동 때 원래대로". 엔진은 이미 이렇다(그리는 방향 `charFacing`이 `w.facing`을 따름).
    const s = ready();
    const clock = screen.hotspots.alarm_clock!.box;
    const cx = clock[0] + clock[2] / 2;
    const ids = (['jjuk', 'mukjik'] as const).filter((id) => Math.abs(cx - s.walkers[id].x) > 2);
    expect(ids.length).toBeGreaterThan(0);
    const toward = (id: CharacterId): 1 | -1 => (cx > s.walkers[id].x ? 1 : -1);
    for (const id of ids) s.walkers[id].facing = toward(id) === 1 ? -1 : 1;
    run(s, [anim('alarm_clock', 'spring', [...ids])]);
    for (let i = 0; i < 120; i++) sceneTick(data, s);
    for (const id of ids) {
      expect(s.hops[id]).toBeUndefined();
      expect(charFacing(data, s, id)).toBe(toward(id));
    }
    const id = ids[0]!;
    const w = s.walkers[id];
    const away = toward(id) === 1 ? -1 : 1;
    s.ui.active = id;
    sceneTap(data, s, { x: w.x + away * 40, y: w.y }, 0, false);
    expect(w.target).not.toBeNull();
    expect(charFacing(data, s, id)).toBe(away);
  });

  it('놀라는 중에 그 사람 연출이 오면 놀람을 끝내고 연출 자세가 바로 보인다', () => {
    const s = ready();
    let seen = false;
    run(s, [anim('keeper', 'swat_quick', ['mukjik']), anim('mukjik', 'common.stomp')], (n) => {
      if (n === 1) expect(s.hops.mukjik?.kind).toBe('startle');
      if (s.current?.ev.type === 'anim' && s.current.ev.target === 'mukjik') {
        expect(s.hops.mukjik?.kind).not.toBe('startle');
        expect(charEvent(s, 'mukjik')?.name).toBe('common.stomp');
        seen = true;
      }
    });
    expect(seen).toBe(true);
  });

  it('물건 대상 fx 줄에 적으면 그 fx가 시작하는 틱에 뜬다(소리 글자에 놀람). 대기열 길이는 그대로다', () => {
    const fx = (startle?: CharacterId[]): PlayEvent =>
      startle ? { type: 'fx', effect: 'clang_text', target: 'alarm_clock', startle } : { type: 'fx', effect: 'clang_text', target: 'alarm_clock' };
    const plain = run(ready(), [anim('alarm_clock', 'spring'), fx()]);
    const s = ready();
    let start: number | undefined;
    let fxAt: number | undefined;
    const end = run(s, [anim('alarm_clock', 'spring'), fx(['mukjik'])], (n) => {
      if (s.hops.mukjik?.kind === 'startle') start ??= n;
      if (s.current?.ev.type === 'fx') fxAt ??= n;
    });
    expect(end).toBe(plain);
    expect(fxAt).toBeGreaterThan(1);
    expect(start).toBe(fxAt);
  });

  it('대기열이 먼저 비어도 놀람이 남은 동안은 busy라 바닥 탭은 버려지고 놀람은 끝까지 돈다(끝 줄 끊김 없음, 입력 잠김은 남은 틱만큼 는다)', () => {
    // `keeper.swat_quick`은 300ms = 18틱이라 놀람(30틱)보다 짧다. 대기열 빔 뒤 12틱 동안 놀람만 남는다.
    const s = ready();
    const id = s.ui.active;
    s.queue.push(anim('keeper', 'swat_quick', [id]));
    let n = 0;
    while (s.current !== null || s.queue.length > 0 || s.overlays.length > 0) {
      sceneTick(data, s);
      n++;
    }
    expect(s.hops[id]?.kind).toBe('startle');
    const w = s.walkers[id];
    const r = sceneTap(data, s, { x: w.x > 240 ? w.x - 80 : w.x + 80, y: w.y }, 0, false);
    expect(r.kind).toBe('ignored');
    expect(w.target).toBeNull();
    let tail = 0;
    while (stillBusy(s)) {
      expect(s.hops[id]?.kind).toBe('startle');
      sceneTick(data, s);
      tail++;
    }
    // 놀람은 1틱에 뜨고 30틱 돈 다음 틱에 내려선다(첫 테스트와 같은 셈). 그만큼만 busy가 길어진다.
    expect(n + tail).toBe(AIR + STAY + LAND + 1);
    expect(tail).toBeGreaterThan(0);
  });

  it('걷는 중인 사람은 건너뛴다', () => {
    const s = ready();
    const w = s.walkers.ppik;
    w.target = { x: w.x + 40, y: w.y };
    s.queue.push(anim('alarm_clock', 'spring', ['ppik']));
    sceneTick(data, s);
    expect(s.hops.ppik).toBeUndefined();
  });
});

describe('놀람 뒤 얼굴 flinch (#1440 안건 5, 대기열 빌 때까지 · 줄마다)', () => {
  it('flinch에 적은 사람만 착지 칸부터 FLINCH_FACE 칸, 대기열이 빌 때까지 붙든다. 대기열 길이는 그대로다', () => {
    const plain = run(ready(), [anim('alarm_clock', 'spring', ['jjuk', 'mukjik', 'ppik']), anim('keeper', 'swat_quick')]);
    const s = ready();
    const face: Partial<Record<CharacterId, number>> = {};
    const lastFace: Partial<Record<CharacterId, number>> = {};
    let queueEmptyAt: number | undefined;
    const end = run(s, [anim('alarm_clock', 'spring', ['jjuk', 'mukjik', 'ppik'], ['jjuk', 'ppik']), anim('keeper', 'swat_quick')], (n) => {
      for (const [id, name] of [['jjuk', 'common.zap'], ['ppik', 'common.shiver'], ['mukjik', 'common.zap']] as const) {
        if (charEvent(s, id)?.name !== name) continue;
        face[id] ??= n;
        lastFace[id] = n;
      }
      if (s.current === null && s.queue.length === 0) queueEmptyAt ??= n;
    });
    expect(end).toBe(plain); // 그림만 바뀜, H5 +0
    // 공중 + 놀란 칸 붙들기 뒤, 착지 칸 첫 틱부터 얼굴.
    expect(face.jjuk).toBe(1 + AIR + STAY);
    expect(face.ppik).toBe(1 + AIR + STAY);
    expect(face.mukjik).toBeUndefined(); // startle만, flinch 아님
    // 대기열이 빌 때까지 남는다(자명종 → 관리인 연출 내내).
    expect(queueEmptyAt).toBeDefined();
    expect(lastFace.jjuk).toBeGreaterThanOrEqual(queueEmptyAt! - 1);
    expect(charEvent(s, 'jjuk')).toBeNull();
    expect(charEvent(s, 'ppik')).toBeNull();
  });

  it('flinch: []는 키가 없는 줄과 같다: 얼굴 칸 없음, 대기열 길이 그대로다', () => {
    const plain = run(ready(), [anim('alarm_clock', 'spring', ['jjuk', 'ppik'])]);
    const s = ready();
    let faces = 0;
    const end = run(s, [anim('alarm_clock', 'spring', ['jjuk', 'ppik'], [])], () => {
      for (const id of ['jjuk', 'ppik', 'mukjik'] as const) {
        const name = charEvent(s, id)?.name;
        if (name === 'common.zap' || name === 'common.shiver') faces++;
      }
    });
    expect(end).toBe(plain);
    expect(faces).toBe(0);
  });

  it('재생 도구 훅: 얼굴이 처음 보이는 틱부터 `flinch <사람>` 한 줄, 깡충 → 붙듦으로 넘어가도 같은 키다', () => {
    const s = ready();
    const first: Record<string, number> = {};
    const keys = new Set<number | string>();
    run(s, [anim('alarm_clock', 'spring', ['jjuk', 'mukjik'], ['jjuk']), anim('keeper', 'swat_quick')], (n) => {
      for (const p of playingLines(s)) {
        if (!p.line.startsWith('flinch ')) continue;
        first[p.line] ??= n;
        keys.add(p.seq);
        expect(charEvent(s, 'jjuk')?.name).toBe('common.zap');
      }
    });
    expect(first).toEqual({ 'flinch jjuk': 1 + AIR + STAY });
    expect(keys.size).toBe(1);
    expect(playingLines(s)).toEqual([]);
  });

  it('얼굴을 붙든 사람에게 자기 연출이 오면 바로 놓는다', () => {
    const s = ready();
    let seen = false;
    run(s, [anim('alarm_clock', 'spring', ['jjuk'], ['jjuk']), anim('keeper', 'swat_quick'), anim('jjuk', 'common.wet')], (n) => {
      if (n === 1 + AIR + STAY) expect(charEvent(s, 'jjuk')?.name).toBe('common.zap');
      if (s.current?.ev.type === 'anim' && s.current.ev.target === 'jjuk') {
        expect(charEvent(s, 'jjuk')?.name).toBe('common.wet');
        seen = true;
      }
    });
    expect(seen).toBe(true);
  });
});

describe('시작 연출(onEnter) 줄의 startle·flinch (#1440, #1470과 같은 길)', () => {
  it('createScene이 onEnter anim·fx 줄의 startle·flinch를 이벤트에 그대로 넘긴다(안 단 줄에는 키가 없다)', () => {
    const onEnter: ScreenData['onEnter'] = [
      { anim: ['alarm_clock', 'spring'], startle: ['jjuk', 'ppik'], flinch: ['jjuk'] },
      { fx: ['pan_text', 'bag'], with: true, startle: ['mukjik'] },
      { anim: ['keeper', 'swat_quick'] },
    ];
    const s = createScene({ ...data, screen: { ...screen, onEnter } });
    expect(s.queue.slice(0, 3)).toEqual([
      { type: 'anim', target: 'alarm_clock', name: 'spring', startle: ['jjuk', 'ppik'], flinch: ['jjuk'] },
      { type: 'fx', effect: 'pan_text', target: 'bag', with: true, startle: ['mukjik'] },
      { type: 'anim', target: 'keeper', name: 'swat_quick' },
    ]);
  });
});
