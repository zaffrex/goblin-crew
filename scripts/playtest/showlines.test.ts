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
    // say 줄은 말풍선 끈 사진에서 안 보이는 게 맞아서 뺀다.
    expect(r.lines.every((l) => l.startsWith('anim ') || l.startsWith('fx '))).toBe(true);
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
    const shots = [
      { file: 'f00.png', at: 100 },
      { file: 'f01.png', at: 200 },
      { file: 'f02.png', at: 300 },
    ];

    it('시작 뒤 처음 사진을 주고, 같은 글 줄은 순서대로 짝짓고, +with는 떼고 맞댄다', () => {
      const plays = [
        { line: 'anim x.y', start: 90, end: 250 },
        { line: 'fx z@x', start: 150, end: null },
        { line: 'anim x.y', start: 260, end: null },
      ];
      expect(lineShots(['anim x.y', 'fx z@x +with', 'anim x.y'], plays, shots)).toEqual([{ file: 'f00.png' }, { file: 'f01.png' }, { file: 'f02.png' }]);
    });

    it('다음 사진 전에 끝난 줄은 사이로 지나감, 끝난 뒤 시작은 after, 안 돈 줄은 none', () => {
      const plays = [
        { line: 'fx snap@gap', start: 210, end: 280 },
        { line: 'fx early@gap', start: 20, end: 60 },
        { line: 'anim late.x', start: 400, end: null },
      ];
      expect(lineShots(['fx snap@gap', 'fx early@gap', 'anim late.x', 'anim gone.x'], plays, shots)).toEqual([
        { gap: ['f01.png', 'f02.png'], ms: 70 },
        { gap: [null, 'f00.png'], ms: 40 },
        'after',
        'none',
      ]);
    });

    it('표 칸에 ▶사진·⚠사이·안 돎을 단다', () => {
      const cell = showLinesCell({ source: 'rule:a', lines: ['anim x.y', 'fx z@x', 'fx w@x', 'anim q.r'] }, [
        { file: 'f07.png' },
        { gap: [null, 'f00.png'], ms: 40 },
        'none',
        'after',
      ]);
      expect(cell).toBe('rule:a<br>☐ `anim x.y` ▶f07<br>☐ `fx z@x` ⚠f00 끝 모습만(40ms 줄이 before~f00 사이로 지나감)<br>☐ `fx w@x` (브라우저에서 안 돎)<br>☐ `anim q.r` (찍기 끝난 뒤)');
    });

    it('모음 ▶ 사진은 시작 사진과, 사이로 지나간 줄의 끝 모습 사진이다', () => {
      expect([...startShots([{ file: 'f07.png' }, { gap: ['f08.png', 'f09.png'], ms: 17 }, 'none', 'after'])]).toEqual(['f07.png', 'f09.png']);
    });
  });

  describe('브라우저 훅 `__gcPlaying`(scene.ts `playingLines`)이 설계 줄을 다 본다', () => {
    // frames.ts는 rAF마다 이 훅을 본다. 여기서는 Chrome 없이 틱마다 보고, 마지막 탭 뒤 새로 시작한 줄이
    // 코어 step의 그림 줄과 같은 글·같은 수인지 맞댄다(글 모양이 어긋나면 report에 "안 돎"이 거짓으로 뜬다).
    const sprites = Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load(`public/sprites/${c.id}-base.json`))]));
    const propFx = parsePropFxMeta(load('public/ui/prop-fx.json'));
    const texts = Object.fromEntries(Object.entries(load('content/text/ja.json') as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string'));

    const settle = (d: SceneData, s: SceneState, seen?: Map<number, string>) => {
      do {
        sceneTick(d, s);
        for (const p of seen ? playingLines(s) : []) if (!seen!.has(p.seq)) seen!.set(p.seq, p.line);
      } while (stillBusy(s));
    };

    for (const [screenId, cases] of Object.entries(CASES_BY_SCREEN)) {
      it(`${screenId}: 행동 사례마다 훅이 본 줄 = 설계 show 줄`, () => {
        const screen = screenOf(screenId);
        const d: SceneData = { screen, characters, art: parseSceneArt(load(`public/scenes/${screenId}-objects.json`)), sprites, texts, propFx };
        let checked = 0;
        for (const c of cases) {
          if (!c.action) continue;
          const s = createScene(d);
          settle(d, s);
          const opts = c.floor ? { floorPoint: { x: c.floor[0], y: c.floor[1] } } : {};
          for (const a of c.pre ?? []) for (const t of planAction(screen, sceneLayout(d, s), a, 'mouse', opts).taps) {
            sceneTap(d, s, t.at, 0, false);
            settle(d, s);
          }
          const taps = planAction(screen, sceneLayout(d, s), c.action, 'mouse', opts).taps;
          for (const t of taps.slice(0, -1)) {
            sceneTap(d, s, t.at, 0, false);
            settle(d, s);
          }
          const seen = new Map<number, string>();
          sceneTap(d, s, taps.at(-1)!.at, 0, false);
          for (const p of playingLines(s)) seen.set(p.seq, p.line);
          settle(d, s, seen);
          const want = caseShowLines(screen, characters, c).lines.map((l) => l.replace(/ \+with$/, ''));
          expect([...seen.values()].sort(), `${screenId} ${c.id}`).toEqual([...want].sort());
          checked++;
        }
        expect(checked).toBeGreaterThan(0);
      });
    }
  });
});
