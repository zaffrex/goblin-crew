import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { CHARACTERS } from '../../src/core/characters';
import { parsePropFxMeta } from '../../src/core/propFx';
import { createScene, playingLines, sceneLayout, sceneTap, sceneTick, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSceneArt } from '../../src/core/sceneArt';
import { parseSpriteMeta } from '../../src/core/sprite';
import { stillBusy } from '../../src/core/testkit';
import { CASES_BY_SCREEN } from './cases/index';
import type { FrameCase } from './cases/types';
import { planAction } from './plan';
import { caseShowLines, lineShots, showLinesCell, startShots } from './showlines';

const load = (p: string): unknown => JSON.parse(readFileSync(p, 'utf8'));
const characters = load('content/characters.json') as CharactersData;
const screenOf = (id: string) => load(`content/screens/${id}.json`) as ScreenData;
const caseOf = (screen: string, id: string) => CASES_BY_SCREEN[screen]!.find((c) => c.id === id)!;

describe('frames.ts 설계 show 줄 (#1440 ⓐ 맞대기)', () => {
  it('빨래방 도둑질 길: #1460에서 빠졌던 ピシッ·カシャン fx 줄이 목록에 있다', () => {
    const r = caseShowLines(screenOf('laundromat'), characters, caseOf('laundromat', 'aha-6-hook'));
    expect(r.source).toBe('rule:gap_hook');
    expect(r.lines).toContain('fx snap_text@gap');
    expect(r.lines).toContain('fx clatter_text@gap');
    expect(r.lines).toContain('anim gap.lean_fall');
    // say 줄은 말풍선 끈 사진에서 안 보이는 게 맞아서 뺀다. `flinch` 줄은 얼굴이 사진에 보여서 남는다
    // (#1440: 화면 데이터에 `flinch`를 달면 이 줄이 생긴다).
    expect(r.lines.every((l) => /^(anim|fx|flinch) /.test(l))).toBe(true);
  });

  it('빨래방 선제 길은 다른 규칙(gap_hook_keep)이고 열쇠 떨어짐 줄이 있다', () => {
    const r = caseShowLines(screenOf('laundromat'), characters, caseOf('laundromat', 'aha-hook-keep'));
    expect(r.source).toBe('rule:gap_hook_keep');
    expect(r.lines).toContain('anim gap.key_fall');
  });

  it('폴백 사례는 source가 폴백이고, 행동 없는 사례는 onEnter 줄이다', () => {
    expect(caseShowLines(screenOf('magpie_nest'), characters, caseOf('magpie_nest', 'jjuk-stretch-magpie')).source).toBe('hotspotFallback');
    expect(caseShowLines(screenOf('laundromat'), characters, caseOf('laundromat', 'enter')).source).toBe('onEnter');
  });

  it('모든 화면 사례에서 invalid가 없다(pre·action이 코어에서도 맞는 행동)', () => {
    for (const [id, cases] of Object.entries(CASES_BY_SCREEN)) {
      const screen = screenOf(id);
      for (const c of cases) expect(caseShowLines(screen, characters, c).source, `${id} ${c.id}`).not.toBe('invalid');
    }
  });

  it('표 칸은 줄마다 빈 체크를 달고 | 를 안 쓴다', () => {
    const cell = showLinesCell({ source: 'rule:a', lines: ['anim x.y', 'fx z@x +with'] });
    expect(cell).toBe('rule:a<br>☐ `anim x.y`<br>☐ `fx z@x +with`');
    expect(showLinesCell({ source: 'move', lines: [] })).toBe('move<br>(그림 줄 없음)');
  });

  describe('줄이 시작한 사진 (#1440 B\' 사진 셈)', () => {
    // 사진은 찍기 직전(at)부터 CAPTURE_MS(50ms) 안의 틱을 담는다. from은 기록기가 한 프레임 늦게 봐서 start - 17.
    const shots = [
      { file: 'f00.png', at: 100 },
      { file: 'f01.png', at: 200 },
      { file: 'f02.png', at: 300 },
    ];
    const span = (line: string, start: number, end: number | null) => ({ line, from: start - 17, start, end });

    it('찍기 직전까지 시작한 줄은 한 장, 같은 글 줄은 순서대로 짝짓고, +with는 떼고 맞댄다', () => {
      const plays = [span('anim x.y', 90, 250), span('fx z@x', 190, null), span('anim x.y', 290, null)];
      expect(lineShots(['anim x.y', 'fx z@x +with', 'anim x.y'], plays, shots)).toEqual([
        { files: ['f00.png'], ms: 160 },
        { files: ['f01.png'], ms: null },
        { files: ['f02.png'], ms: null },
      ]);
    });

    it('찍기 직전 뒤 50ms 안에 시작한 줄은 그 장과 다음 장 둘을 단다 (#1477 Luna ①: カシャン이 f073에 먼저 보임)', () => {
      // at+13: 예전 규칙이면 f01로만 갔다.
      expect(lineShots(['fx clatter@gap'], [span('fx clatter@gap', 130, 630)], shots)).toEqual([{ files: ['f00.png', 'f01.png'], ms: 500 }]);
      // 기록기가 한 프레임 늦게 봐서 start가 창 뒤여도, from이 창 안이면 그 장을 놓치지 않는다.
      expect(lineShots(['fx snap@gap'], [{ line: 'fx snap@gap', from: 140, start: 157, end: 657 }], shots)).toEqual([{ files: ['f00.png', 'f01.png'], ms: 500 }]);
      // at+63(빨래방 까치 snatch)은 그 장에 없다: 다음 장 하나.
      expect(lineShots(['anim magpie.snatch'], [span('anim magpie.snatch', 180, 413)], shots)).toEqual([{ files: ['f01.png'], ms: 233 }]);
      // 마지막 장 도중이면 다음 장이 없으니 한 장.
      expect(lineShots(['anim z.z'], [span('anim z.z', 330, null)], shots)).toEqual([{ files: ['f02.png'], ms: null }]);
      // 창 안에 시작해 다음 장 전에 끝난 50ms 줄: 두 장을 달고 gone(뒤 장엔 없음, #1477 Luna 재리뷰 구멍).
      expect(lineShots(['fx blink@gap'], [span('fx blink@gap', 120, 170)], shots)).toEqual([{ files: ['f00.png', 'f01.png'], ms: 50, gone: 'sure' }]);
      // 다음 장 찍기 직전에 끝나도 gone이다(end = next.at).
      expect(lineShots(['fx blink@gap'], [span('fx blink@gap', 120, 200)], shots)).toEqual([{ files: ['f00.png', 'f01.png'], ms: 80, gone: 'sure' }]);
      // 뒤 장 찍기 직후에 끝난 90ms 줄(#1478 Luna 반례): c=35면 f00(135)엔 아직, f01(235)엔 이미 끝. 두 장 다 빠질 수 있다.
      expect(lineShots(['fx blink@x'], [{ line: 'fx blink@x', from: 123, start: 140, end: 230 }], shots)).toEqual([{ files: ['f00.png', 'f01.png'], ms: 90, gone: 'maybe' }]);
      // 줄 길이(105ms)가 사진 간격(100ms)보다 길면 어떤 c든 한 장엔 걸린다: gone 아님.
      expect(lineShots(['fx blink@x'], [{ line: 'fx blink@x', from: 123, start: 140, end: 245 }], shots)).toEqual([{ files: ['f00.png', 'f01.png'], ms: 105 }]);
      // 뒤 장 창(50ms)보다 늦게 끝나면 뒤 장엔 있다: gone 아님.
      expect(lineShots(['fx blink@x'], [{ line: 'fx blink@x', from: 140, start: 157, end: 251 }], shots)).toEqual([{ files: ['f00.png', 'f01.png'], ms: 94 }]);
      // 1틱 줄이 찍기 직전 틱에 돌았으면 그 장 하나(빨래방 gap.lean_fall).
      expect(lineShots(['anim gap.lean_fall'], [span('anim gap.lean_fall', 111, 128)], shots)).toEqual([{ files: ['f00.png'], ms: 17 }]);
    });

    it('어느 사진에도 안 걸린 줄은 사이로 지나감, 끝난 뒤 시작은 after, 안 돎은 none', () => {
      const plays = [span('fx snap@gap', 170, 198), span('fx early@gap', 20, 60), span('anim late.x', 400, null)];
      expect(lineShots(['fx snap@gap', 'fx early@gap', 'anim late.x', 'anim gone.x'], plays, shots)).toEqual([
        { gap: ['f00.png', 'f01.png'], ms: 28 },
        { gap: [null, 'f00.png'], ms: 40 },
        'after',
        'none',
      ]);
    });

    it('표 칸: ▶한두 장, 1칸 줄은 ⚠ 없이, 1칸보다 긴데 빠진 줄만 ⚠ (#1477 Luna ②)', () => {
      const cell = showLinesCell({ source: 'rule:a', lines: ['anim x.y', 'anim gap.lean', 'anim gap.lean_fall', 'fx pop@x', 'anim slow.x', 'fx z@x', 'fx w@x', 'anim q.r'] }, [
        { files: ['f07.png'], ms: null },
        { files: ['f32.png', 'f33.png'], ms: 900 },
        { gap: ['f72.png', 'f73.png'], ms: 17 },
        { gap: ['f40.png', 'f41.png'], ms: 33 },
        { gap: [null, 'f00.png'], ms: 60 },
        { gap: ['f10.png', 'f11.png'], ms: 80 },
        'none',
        'after',
      ]);
      expect(cell.split('<br>')).toEqual([
        'rule:a',
        '☐ `anim x.y` ▶f07',
        '☐ `anim gap.lean` ▶f32/f33',
        '☐ `anim gap.lean_fall` ▶f73 (1칸 줄, 끝 모습)',
        '☐ `fx pop@x` ▶f41 (1칸 줄, 지나간 뒤)',
        '☐ `anim slow.x` ⚠f00 끝 모습만(60ms 줄이 before~f00 사이로 지나감)',
        '☐ `fx z@x` ⚠f11 지나간 뒤(80ms 줄이 f10~f11 사이로 지나가 사진에 안 남음)',
        '☐ `fx w@x` (브라우저에서 안 돎)',
        '☐ `anim q.r` (찍기 끝난 뒤)',
      ]);
      expect(showLinesCell({ source: 'r', lines: ['anim a.b'] }, [{ files: ['f05.png', 'f06.png'], ms: 17 }])).toBe('r<br>☐ `anim a.b` ▶f05/f06 (1칸 줄, 끝 모습)');
    });

    it('표 칸: 두 장인데 뒤 장 전에 끝난 줄은 ⚠로 "앞 장에 없으면 사이로 지나감", 1칸 줄은 ⚠ 없이 (#1477 Luna 재리뷰)', () => {
      const cell = showLinesCell({ source: 'r', lines: ['fx blink@x', 'anim hop.x', 'fx tick@x', 'fx late@x', 'anim late.x'] }, [
        { files: ['f20.png', 'f21.png'], ms: 50, gone: 'sure' },
        { files: ['f30.png', 'f31.png'], ms: 60, gone: 'sure' },
        { files: ['f40.png', 'f41.png'], ms: 17, gone: 'sure' },
        { files: ['f50.png', 'f51.png'], ms: 90, gone: 'maybe' },
        { files: ['f60.png', 'f61.png'], ms: 90, gone: 'maybe' },
      ]);
      expect(cell.split('<br>')).toEqual([
        'r',
        '☐ `fx blink@x` ▶f20/f21 ⚠f21엔 없음(50ms 줄, f20에 없으면 사이로 지나감)',
        '☐ `anim hop.x` ▶f30/f31 ⚠f31엔 끝 모습만(60ms 줄, f30에 없으면 사이로 지나감)',
        '☐ `fx tick@x` ▶f40/f41 (1칸 줄)',
        '☐ `fx late@x` ▶f50/f51 ⚠f51엔 없을 수 있음(90ms 줄, f50에 없으면 사이로 지나감)',
        '☐ `anim late.x` ▶f60/f61 ⚠f61엔 끝 모습만일 수 있음(90ms 줄, f60에 없으면 사이로 지나감)',
      ]);
    });

    it('모음 ▶ 사진은 처음 보일 수 있는 한두 장과, 사이로 지나간 줄의 뒤 사진이다', () => {
      expect([...startShots([{ files: ['f07.png'], ms: null }, { files: ['f07.png', 'f08.png'], ms: null }, { gap: ['f08.png', 'f09.png'], ms: 17 }, 'none', 'after'])]).toEqual(['f07.png', 'f08.png', 'f09.png']);
    });
  });

  describe('브라우저 훅 `__gcPlaying`(scene.ts `playingLines`)이 설계 줄을 다 본다', () => {
    // frames.ts는 rAF마다 이 훅을 본다. 여기서는 Chrome 없이 틱마다 보고, 마지막 탭 뒤 새로 시작한 줄이
    // 코어 step의 그림 줄과 같은 글·같은 수인지 맞댄다(글 모양이 어긋나면 report에 "안 돎"이 거짓으로 뜬다).
    const sprites = Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load(`public/sprites/${c.id}-base.json`))]));
    const propFx = parsePropFxMeta(load('public/ui/prop-fx.json'));
    const texts = Object.fromEntries(Object.entries(load('content/text/ja.json') as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string'));

    const settle = (d: SceneData, s: SceneState, seen?: Map<number | string, string>) => {
      do {
        sceneTick(d, s);
        for (const p of seen ? playingLines(s) : []) if (!seen!.has(p.seq)) seen!.set(p.seq, p.line);
      } while (stillBusy(s));
    };

    /** 사례 하나를 실제 탭으로 돌려 마지막 탭 뒤 훅이 본 줄(seq마다 하나)과 설계 줄을 낸다. */
    const hookVsDesign = (screenId: string, screen: ScreenData, c: FrameCase): { seen: string[]; want: string[] } => {
      const d: SceneData = { screen, characters, art: parseSceneArt(load(`public/scenes/${screenId}-objects.json`)), sprites, texts, propFx };
      const s = createScene(d);
      settle(d, s);
      const opts = c.floor ? { floorPoint: { x: c.floor[0], y: c.floor[1] } } : {};
      for (const a of c.pre ?? []) for (const t of planAction(screen, sceneLayout(d, s), a, 'mouse', opts).taps) {
        sceneTap(d, s, t.at, 0, false);
        settle(d, s);
      }
      const taps = planAction(screen, sceneLayout(d, s), c.action!, 'mouse', opts).taps;
      for (const t of taps.slice(0, -1)) {
        sceneTap(d, s, t.at, 0, false);
        settle(d, s);
      }
      const seen = new Map<number | string, string>();
      sceneTap(d, s, taps.at(-1)!.at, 0, false);
      for (const p of playingLines(s)) seen.set(p.seq, p.line);
      settle(d, s, seen);
      const want = caseShowLines(screen, characters, c).lines.map((l) => l.replace(/ \+with$/, ''));
      return { seen: [...seen.values()].sort(), want: [...want].sort() };
    };

    for (const [screenId, cases] of Object.entries(CASES_BY_SCREEN)) {
      it(`${screenId}: 행동 사례마다 훅이 본 줄 = 설계 show 줄`, () => {
        const screen = screenOf(screenId);
        let checked = 0;
        for (const c of cases) {
          if (!c.action) continue;
          const r = hookVsDesign(screenId, screen, c);
          expect(r.seen, `${screenId} ${c.id}`).toEqual(r.want);
          checked++;
        }
        expect(checked).toBeGreaterThan(0);
      });
    }

    it('놀람 뒤 얼굴(flinch): 설계 줄 뒤에 `flinch <사람>`이 붙고, 훅도 얼굴이 보이는 동안 같은 글 한 줄을 낸다', () => {
      // 아직 flinch를 단 화면이 없어서(#1437 화면 JSON PR 전) 공원 관리인 탁 줄에 붙여 본다.
      const screen = structuredClone(screenOf('park_fountain'));
      const line = screen.rules.find((r) => r.id === 'keeper_snooze')!.show!.find((x) => 'anim' in x && x.anim[0] === 'keeper')!;
      Object.assign(line, { startle: ['jjuk', 'ppik'], flinch: ['jjuk', 'ppik'] });
      const c = caseOf('park_fountain', 'clue-aux-1-snooze');
      const lines = caseShowLines(screen, characters, c).lines;
      const at = lines.indexOf('anim keeper.swat');
      expect(lines.slice(at, at + 3)).toEqual(['anim keeper.swat', 'flinch jjuk', 'flinch ppik']);
      const r = hookVsDesign('park_fountain', screen, c);
      expect(r.seen).toEqual(r.want);
    });
  });
});
