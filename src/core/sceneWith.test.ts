// 연출 줄 `with: true`(#1440, ADR-0065 5절 개정 2026-12-09): 앞 줄과 같은 틱에 겹쳐 시작하는 물건 줄.
// 공원 분수(park_fountain) 시트로 두 모양을 본다.
// - 앞 줄이 `current`: 묶음이 다 끝나야 다음 줄이 시작한다(가장 긴 줄 기준).
// - 앞 줄이 칸 신호로 겹쳐 뜬 줄: 묶음도 같은 신호에 겹쳐 뜨고, 다음 줄을 막지 않는다.
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import screenJson from '../../content/screens/park_fountain.json';
import artJson from '../../public/scenes/park_fountain-objects.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import mukjikJson from '../../public/sprites/mukjik-base.json';
import ppikJson from '../../public/sprites/ppik-base.json';
import { initialState, step } from './puzzle/step';
import type { CharactersData, ScreenData } from './puzzle/types';
import { createScene, isBusy, sceneTick, type PlayEvent, type SceneData, type SceneState } from './scene';
import { parseSceneArt } from './sceneArt';
import { parseSpriteMeta } from './sprite';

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

const key = (ev: PlayEvent): string => (ev.type === 'anim' ? `${ev.target}.${ev.name}` : ev.type === 'fx' ? `fx:${ev.effect}` : ev.type);

/** 대기열에 넣고 다 돌 때까지 틱을 센다. 줄마다 처음 보인 틱(넣은 뒤 몇 번째 틱)과 끝 틱을 돌려준다. */
function play(events: PlayEvent[]): { first: Record<string, number>; end: number } {
  const s = ready();
  s.queue.push(...events.map((e) => ({ ...e })));
  const first: Record<string, number> = {};
  let n = 0;
  while (isBusy(s)) {
    sceneTick(data, s);
    n++;
    if (n > 3000) throw new Error('끝나지 않음');
    for (const p of [s.current, ...s.overlays]) if (p && !(key(p.ev) in first)) first[key(p.ev)] = n;
  }
  return { first, end: n };
}

const anim = (target: string, name: string, w?: true): PlayEvent => (w ? { type: 'anim', target, name, with: true } : { type: 'anim', target, name });
const fx = (effect: string, target: string, w?: true): PlayEvent => (w ? { type: 'fx', effect, target, with: true } : { type: 'fx', effect, target });

describe('연출 줄 with: true (#1440, scene.ts startWith)', () => {
  it('앞 줄이 current면 묶음이 같은 틱에 시작하고, 가장 긴 줄이 끝나야 다음 줄이 시작한다', () => {
    const swat = anim('keeper', 'swat_quick');
    const bundle = [anim('floor', 'pigeons_turn'), anim('alarm_clock', 'spring', true), anim('duck', 'flap', true)];

    const seq = play([swat, anim('floor', 'pigeons_turn'), anim('alarm_clock', 'spring'), anim('duck', 'flap')]);
    const w = play([swat, ...bundle]);
    // 셋이 같은 틱에 시작한다.
    expect(w.first['alarm_clock.spring']).toBe(w.first['floor.pigeons_turn']);
    expect(w.first['duck.flap']).toBe(w.first['floor.pigeons_turn']);
    // 차례 148틱 → 묶음 66틱(#1440 실측: 탁 18 + 비둘기 48, 줄마다 시작 1틱 포함).
    expect(seq.end - w.end).toBe(148 - 66);

    // 묶음 뒤 줄은 가장 긴 줄(비둘기 48틱)이 끝난 뒤 시작한다. 짧은 자명종·오리(41틱)가 먼저 끝나도 안 끼어든다.
    const tail = play([swat, ...bundle, { type: 'say', speaker: 'mukjik', text: 'park_fountain.keeper_wake' }]);
    expect(tail.first.say! - tail.first['floor.pigeons_turn']!).toBeGreaterThanOrEqual(48);
  });

  it('앞 줄이 칸 신호로 겹쳐 뜬 줄이면 묶음도 같은 신호에 뜨고, 다음 줄을 막지 않는다', () => {
    // #1437 ⓡ″ 모양(봉지 그림이 없어 S2 물건으로 대신): 쿵(칸 신호 2) → 상의 미끄럼 + 글자 with + 비둘기 with → 탁.
    const stomp = anim('mukjik', 'common.stomp');
    const r = play([stomp, anim('jacket', 'slide'), fx('stomp_text', 'jacket', true), anim('floor', 'pigeons_turn', true), anim('keeper', 'swat_quick')]);
    expect(r.first['fx:stomp_text']).toBe(r.first['jacket.slide']);
    expect(r.first['floor.pigeons_turn']).toBe(r.first['jacket.slide']);
    // 겹쳐 뜬 묶음은 막지 않는다: 탁은 쿵 연출이 끝나는 틱에 시작한다(비둘기 48틱을 기다리지 않음).
    const plain = play([stomp, anim('jacket', 'slide'), anim('keeper', 'swat_quick')]);
    expect(r.first['keeper.swat_quick']).toBe(plain.first['keeper.swat_quick']);
  });

  it('with 없는 줄은 지금처럼 차례대로 돈다', () => {
    const r = play([anim('alarm_clock', 'spring'), anim('duck', 'flap')]);
    expect(r.first['duck.flap']! - r.first['alarm_clock.spring']!).toBeGreaterThanOrEqual(41);
  });

  it('앞 @자리 줄이 빈 자리라 버려져 with 줄 앞이 say가 되면, 묶지 않고 차례로 돈다 (#1456)', () => {
    // 검사(show-with)는 say 바로 뒤 with를 막지만, `@fountain_seat`이 비면 step이 그 줄을 버려 런타임에만 이 모양이 된다.
    const sc = JSON.parse(JSON.stringify(screen)) as ScreenData;
    sc.fallbacks!.fountain!.squeak = {
      show: [{ say: ['self', 'park_fountain.keeper_wake'] }, { anim: ['@fountain_seat', 'common.stomp'] }, { anim: ['duck', 'flap'], with: true }],
    };
    const res = step(sc, initialState(sc), { char: 'ppik', verb: 'squeak', target: 'fountain' });
    const shown = res.events.filter((e) => e.type === 'say' || e.type === 'anim');
    expect(shown).toEqual([
      { type: 'say', speaker: 'ppik', text: 'park_fountain.keeper_wake' },
      { type: 'anim', target: 'duck', name: 'flap', with: true },
    ]);

    const say: PlayEvent = { type: 'say', speaker: 'ppik', text: 'park_fountain.keeper_wake' };
    const w = play([say, anim('duck', 'flap', true)]);
    const plain = play([say, anim('duck', 'flap')]);
    // 말풍선과 같은 틱에 뜨지 않고, with 없는 줄과 같은 틱(말풍선이 끝난 뒤)에 시작한다.
    expect(w.first['duck.flap']).toBeGreaterThan(w.first.say!);
    expect(w.first['duck.flap']).toBe(plain.first['duck.flap']);
    expect(w.end).toBe(plain.end);
  });

  it('step은 with를 이벤트에 그대로 넘기고, 안 쓴 줄에는 키를 안 붙인다', () => {
    const sc = JSON.parse(JSON.stringify(screen)) as ScreenData;
    sc.fallbacks!.fountain!.squeak = {
      show: [{ anim: ['ppik', 'common.squeeze_chicken'] }, { anim: ['duck', 'flap'] }, { anim: ['alarm_clock', 'spring'], with: true }, { fx: ['squeak_text', 'duck'], with: true }],
    };
    const res = step(sc, initialState(sc), { char: 'ppik', verb: 'squeak', target: 'fountain' });
    expect(res.source).toBe('hotspotFallback');
    expect(res.events.filter((e) => e.type === 'anim' || e.type === 'fx')).toEqual([
      { type: 'anim', target: 'ppik', name: 'common.squeeze_chicken' },
      { type: 'anim', target: 'duck', name: 'flap' },
      { type: 'anim', target: 'alarm_clock', name: 'spring', with: true },
      { type: 'fx', effect: 'squeak_text', target: 'duck', with: true },
    ]);
  });

  it('시작 연출(onEnter)의 with 줄도 앞 줄과 같은 틱에 시작한다 (#1470)', () => {
    // 검사(validate.ts showList)는 onEnter에도 with를 허용한다. createScene이 키를 버리면 데이터와 엔진 뜻이 갈린다.
    const run = (onEnter: unknown[]): { first: Record<string, number>; end: number } => {
      const d: SceneData = { ...data, screen: { ...screen, onEnter } as ScreenData };
      const s = createScene(d);
      const first: Record<string, number> = {};
      let n = 0;
      while (isBusy(s)) {
        sceneTick(d, s);
        n++;
        if (n > 3000) throw new Error('끝나지 않음');
        for (const p of [s.current, ...s.overlays]) if (p && !(key(p.ev) in first)) first[key(p.ev)] = n;
      }
      return { first, end: n };
    };
    const w = run([{ anim: ['alarm_clock', 'spring'] }, { anim: ['duck', 'flap'], with: true }]);
    const seq = run([{ anim: ['alarm_clock', 'spring'] }, { anim: ['duck', 'flap'] }]);
    expect(w.first['duck.flap']).toBe(w.first['alarm_clock.spring']);
    expect(seq.first['duck.flap']! - seq.first['alarm_clock.spring']!).toBeGreaterThanOrEqual(41);
    expect(w.end).toBeLessThan(seq.end);
  });
});

// `with: { frame: n }`(ADR-0065 5절 2026-12-12 개정, #802 T6): 앞 캐릭터 연출의 n번 칸이 시작되는 틱에 같이 시작한다.
// 칸 신호(`cue`)가 그 줄을 먼저 꺼내지 않는다. 쭉이 `common.reach_wobble`은 ms [300, 200, 200, 450], 신호 [0, 1]이다.
describe('연출 줄 with: { frame } (#802, scene.ts holdLater·fireLater)', () => {
  const wobble = anim('jjuk', 'common.reach_wobble');
  const atFrame = (target: string, name: string, frame: number): PlayEvent => ({ type: 'anim', target, name, with: { frame } });
  const msTo = (frame: number): number => {
    const a = sprites.jjuk.anims['common.reach_wobble'];
    if (!a || !('ms' in a)) throw new Error('시트에 common.reach_wobble 없음');
    return a.ms.slice(0, frame).reduce((x, y) => x + y, 0);
  };
  const ticks = (ms: number): number => Math.ceil(ms / (1000 / 60));

  it('3번 칸이 시작되는 틱에 뜨고, 0·1번 칸 신호는 그 줄을 안 꺼낸다', () => {
    // 칸 지정이 없으면 0번 신호가 바로 꺼낸다(Luna #1499: 장대가 자랄 때 부스러기가 같이 떨어짐).
    // 관리인 탁(300ms = 18틱)은 T6 부스러기 떨어짐(300ms)과 길이가 같다.
    const cued = play([wobble, anim('keeper', 'swat_quick')]);
    expect(cued.first['keeper.swat_quick']).toBe(cued.first['jjuk.common.reach_wobble']);

    const r = play([wobble, atFrame('keeper', 'swat_quick', 3)]);
    expect(msTo(3)).toBe(700);
    expect(r.first['keeper.swat_quick']! - r.first['jjuk.common.reach_wobble']!).toBe(ticks(msTo(3)));
    // 3번 칸(450ms) 안에서 끝나니 전체 길이는 칸 신호로 뜬 때와 같다(대기열 +0틱).
    expect(r.end).toBe(cued.end);
  });

  it('뒤에 이어진 with: true 줄은 칸 지정 줄과 같은 틱에 뜨고, 다음 줄은 둘 다 끝나야 시작한다', () => {
    const say: PlayEvent = { type: 'say', speaker: 'jjuk', text: 'park_fountain.keeper_wake' };
    const r = play([wobble, atFrame('alarm_clock', 'spring', 3), anim('duck', 'flap', true), say]);
    expect(r.first['duck.flap']).toBe(r.first['alarm_clock.spring']);
    // 오리 퍼덕(41틱)이 연출 끝(69틱)을 넘으니 말풍선은 오리가 끝난 뒤다.
    expect(r.first.say! - r.first['duck.flap']!).toBeGreaterThanOrEqual(41);
    expect(r.first.say! - r.first['jjuk.common.reach_wobble']!).toBeGreaterThan(ticks(msTo(4)));
  });

  it('줄 순번(seq)은 대기열 순서 그대로다: 칸 지정 줄을 꺼낸 뒤 다른 신호가 뒤 줄을 먼저 띄워도 그림 시점이 안 섞인다', () => {
    const s = ready();
    s.queue.push(wobble, atFrame('alarm_clock', 'spring', 3), { type: 'say', speaker: 'jjuk', text: 'park_fountain.keeper_wake' });
    const seqs: Record<string, number> = {};
    for (let n = 0; n < 3000 && isBusy(s); n++) {
      sceneTick(data, s);
      for (const p of [s.current, ...s.overlays]) if (p) seqs[key(p.ev)] ??= p.seq;
    }
    expect(seqs['jjuk.common.reach_wobble']! < seqs['alarm_clock.spring']!).toBe(true);
    expect(seqs['alarm_clock.spring']! < seqs.say!).toBe(true);
  });

  it('step은 { frame }을 새 객체로 이벤트에 넘긴다', () => {
    const sc = JSON.parse(JSON.stringify(screen)) as ScreenData;
    sc.fallbacks!.fountain!.squeak = { show: [{ anim: ['ppik', 'common.squeeze_chicken'] }, { anim: ['duck', 'flap'], with: { frame: 1 } }] };
    const res = step(sc, initialState(sc), { char: 'ppik', verb: 'squeak', target: 'fountain' });
    const ev = res.events.find((e) => e.type === 'anim' && e.target === 'duck');
    expect(ev).toEqual({ type: 'anim', target: 'duck', name: 'flap', with: { frame: 1 } });
    const line = sc.fallbacks!.fountain!.squeak!.show![1] as { with: { frame: number } };
    expect(ev && ev.type === 'anim' && ev.with).not.toBe(line.with);
  });

  it('시트에 그 칸이 없으면(시트 없는 장면) with: true처럼 바로 같이 시작한다', () => {
    const d: SceneData = { ...data, sprites: undefined };
    const s = createScene(d);
    for (let i = 0; i < 3000 && isBusy(s); i++) sceneTick(d, s);
    s.queue.push(wobble, atFrame('alarm_clock', 'spring', 3));
    const first: Record<string, number> = {};
    for (let n = 1; n < 3000 && isBusy(s); n++) {
      sceneTick(d, s);
      for (const p of [s.current, ...s.overlays]) if (p && !(key(p.ev) in first)) first[key(p.ev)] = n;
    }
    expect(first['alarm_clock.spring']).toBe(first['jjuk.common.reach_wobble']);
  });
});
