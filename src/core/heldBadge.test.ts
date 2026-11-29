// 든 물건 배지·집기 알림(설계 6-4-6a절, #1098).
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import orderJson from '../../content/screens/order.json';
import texts from '../../content/text/ja.json';
import laundromatSheet from '../../public/scenes/laundromat-objects.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import { createFirstNotes, currentNote, noteHover, notePicked, SWITCH_NOTE_TICKS } from './firstNotes';
import { createHeldWatch, heldBadgeLit, settledHands, watchHeld } from './heldBadge';
import type { HitBox } from './hit';
import { CHAR_SLOTS, GOAL_ZONE, HELD_BADGE_LIT_TICKS, HELD_BADGE_ZONE, heldBadgeBox, HUD_AREA, pickedText } from './hud';
import type { Action, CharactersData, ScreenData } from './puzzle/types';
import { carried, createScene, isBusy, runAction, sceneTick, type SceneData, type SceneState } from './scene';
import { carriedFrame, parseSceneArt, pictureOf, objectOf, type SceneArtMeta } from './sceneArt';
import { parseSpriteMeta } from './sprite';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const TEXT = texts as Record<string, string>;
const t = (id: string): string => TEXT[id] ?? id;
const screens = import.meta.glob<{ default: unknown }>('../../content/screens/*.json', { eager: true });
const screenOf = (id: string): ScreenData => clone(screens[`../../content/screens/${id}.json`]!.default) as ScreenData;
const ORDER = orderJson as unknown as string[];
const boxesOverlap = (a: HitBox, b: HitBox): boolean =>
  a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

describe('heldBadgeBox (6-4-6a절 1)', () => {
  it('동전 7×5 → 2배, (280,11) 18×14', () => {
    expect(heldBadgeBox(7, 5)).toEqual({ box: { left: 280, top: 11, width: 18, height: 14 }, scale: 2 });
  });

  it('수건 18×10 → 1배, (276,11) 22×14', () => {
    expect(heldBadgeBox(18, 10)).toEqual({ box: { left: 276, top: 11, width: 22, height: 14 }, scale: 1 });
  });

  it('그림 폭 22 → x 272(최대 자리 왼쪽 끝). 2배는 w·2 ≤ 16이고 h·2 ≤ 12일 때만', () => {
    expect(heldBadgeBox(22, 10).box.left).toBe(272);
    expect(heldBadgeBox(8, 6).scale).toBe(2);
    expect(heldBadgeBox(9, 6).scale).toBe(1);
    expect(heldBadgeBox(8, 7).scale).toBe(1);
  });

  it('오른쪽 끝은 쭉이 얼굴 칸과 2px 틈, 최대 자리는 HUD_AREA·목표 줄과 안 겹친다(누르기는 그대로 월드)', () => {
    const { box } = heldBadgeBox(7, 5);
    expect(CHAR_SLOTS.jjuk.left - (box.left + box.width)).toBe(2);
    expect(HELD_BADGE_ZONE).toEqual({ left: 272, top: 11, width: 26, height: 14 });
    expect(boxesOverlap(HELD_BADGE_ZONE, HUD_AREA)).toBe(false);
    expect(boxesOverlap(HELD_BADGE_ZONE, GOAL_ZONE)).toBe(false);
  });
});

describe('배포 순서 화면 검사 (6-4-6a절 4)', () => {
  it('핫스팟·서는 자리 상자(variants 포함)가 배지 최대 자리 (272,11)–(298,25)와 겹치지 않는다', () => {
    expect(ORDER.length).toBeGreaterThan(0);
    for (const id of ORDER) {
      const s = screenOf(id) as unknown as { hotspots: Record<string, { box?: number[]; variants?: { box?: number[] }[] }>; spots: Record<string, { box?: number[] }> };
      const boxes = [
        ...Object.entries(s.hotspots).flatMap(([h, v]) => [[h, v.box], ...(v.variants ?? []).map((x, i) => [`${h} variants[${i}]`, x.box])] as [string, number[] | undefined][]),
        ...Object.entries(s.spots).map(([h, v]) => [h, v.box] as [string, number[] | undefined]),
      ].filter((e): e is [string, number[]] => !!e[1]);
      expect(boxes.length, id).toBeGreaterThan(3);
      for (const [h, [left, top, w, hh]] of boxes) expect(boxesOverlap(HELD_BADGE_ZONE, { left: left!, top: top!, width: w!, height: hh! }), `${id} ${h}`).toBe(false);
    }
  });

  it('들 수 있는 물건(pick 대상)의 모든 모습 칸은 배지가 최대 자리 안에 든다', () => {
    const sheet = parseSceneArt(clone(laundromatSheet)) as SceneArtMeta;
    const picks = new Set(screenOf('laundromat').rules.filter((r) => r.do?.pick).map((r) => r.target));
    expect([...picks].sort()).toEqual(['coin', 'towel']);
    for (const item of picks) {
      const o = objectOf(sheet, item)!;
      for (const p of [o.default, ...(o.states ?? [])]) {
        const f = sheet.frames[p.carry ?? p.frame!]!;
        const { box } = heldBadgeBox(f.src[2], f.src[3]);
        expect(box.left, item).toBeGreaterThanOrEqual(HELD_BADGE_ZONE.left);
        expect(box.top, item).toBeGreaterThanOrEqual(HELD_BADGE_ZONE.top);
        expect(box.top + box.height, item).toBeLessThanOrEqual(HELD_BADGE_ZONE.top + HELD_BADGE_ZONE.height);
      }
    }
    // 젖은 수건은 젖은 칸(장대 끝과 같은 칸)
    const towel = objectOf(sheet, 'towel')!;
    expect(carriedFrame(sheet, 'towel', () => ({ 'towel.wet': true }))).toBe(pictureOf(towel, { 'towel.wet': true }).carry);
    expect(carriedFrame(sheet, 'towel', () => ({}))).not.toBe(carriedFrame(sheet, 'towel', () => ({ 'towel.wet': true })));
  });
});

describe('pickedText (6-4-6a절 2)', () => {
  it('{item}을 화면 이름으로 채운다', () => {
    expect(pickedText(t('laundromat.name.coin'), t)).toBe(`${t('laundromat.name.coin')}を持った`);
  });
  it('글 키가 없으면 null(알림 안 띄움)', () => {
    expect(pickedText('x', (id) => id)).toBeNull();
  });
});

describe('notePicked: 전환 알림과 같은 시간·지우기 규칙', () => {
  it('마우스 0.8초, 터치는 다음 탭까지. 다른 안내가 떠 있으면 덮지 않는다', () => {
    const n = createFirstNotes(5, 'jjuk');
    notePicked(n, 'A', 100, false, 'walk||');
    expect(currentNote(n, 100 + SWITCH_NOTE_TICKS - 1)).toBe('A');
    expect(currentNote(n, 100 + SWITCH_NOTE_TICKS)).toBeNull();
    notePicked(n, 'B', 200, true, null);
    expect(currentNote(n, 99999)).toBe('B');
    notePicked(n, 'C', 300, false, null);
    expect(currentNote(n, 300)).toBe('B');
  });

  it('기준 호버가 없으면(연출 중) 다음 호버 키를 기준으로 삼고, 그 뒤 다른 대상이면 지운다(PR #1100 리뷰)', () => {
    const n = createFirstNotes(5, 'jjuk');
    notePicked(n, 'A', 0, false, null);
    noteHover(n, 'walk||');
    expect(currentNote(n, 1)).toBe('A');
    noteHover(n, 'walk||');
    expect(currentNote(n, 2)).toBe('A');
    noteHover(n, 'stretch|towel|');
    expect(currentNote(n, 3)).toBeNull();
  });
});

describe('watchHeld: 실제 빨래방 정답 길', () => {
  const characters = charactersJson as CharactersData;
  const sheet = parseSceneArt(clone(laundromatSheet)) as SceneArtMeta;
  const data: SceneData = { screen: screenOf('laundromat'), characters, art: sheet, sprites: { jjuk: parseSpriteMeta(clone(jjukJson)) } };
  const solution = data.screen.solution as Action[];

  /** 행동 하나를 넣고 대기열이 빌 때까지 매 틱 watch를 돌린다. 배지가 나타난 틱과 알림이 뜬 틱(들)을 적는다. */
  function play(s: SceneState, w: ReturnType<typeof createHeldWatch>, a: Action): { badgeAt: number | null; picked: { item: string; tick: number }[]; badgeEnd: string | null } {
    runAction(data, s, a, null);
    let badgeAt: number | null = null;
    const picked: { item: string; tick: number }[] = [];
    const had = w.badge;
    for (let n = 0; n < 5000 && (n === 0 || isBusy(s)); n++) {
      sceneTick(data, s);
      const p = watchHeld(w, carried(data, s)?.item ?? null, settledHands(s), s.tick);
      if (w.badge !== had && w.badge !== null && badgeAt === null) badgeAt = s.tick;
      if (p) picked.push({ item: p, tick: s.tick });
    }
    expect(isBusy(s)).toBe(false);
    return { badgeAt, picked, badgeEnd: w.badge };
  }

  it('동전 집기: 배지는 장대 끝 그림과 같은 틱, 알림은 집기 연출 끝(18틱 뒤) 한 번. 세탁기에 넣으면(take) 배지가 사라지고 알림 없음', () => {
    const s = createScene(data);
    const w = createHeldWatch(s);
    const coinPick = solution.findIndex((a) => a.verb === 'stretch' && a.target === 'coin');
    expect(coinPick).toBeGreaterThan(0);
    for (const a of solution.slice(0, coinPick)) play(s, w, a);
    expect(w.badge).toBeNull();

    const r = play(s, w, solution[coinPick]!);
    expect(r.badgeEnd).toBe('coin');
    expect(r.picked.map((p) => p.item)).toEqual(['coin']);
    expect(r.badgeAt).not.toBeNull();
    expect(r.picked[0]!.tick - r.badgeAt!).toBe(18);
    expect(heldBadgeLit(w, r.badgeAt!)).toBe(true);
    expect(heldBadgeLit(w, r.badgeAt! + HELD_BADGE_LIT_TICKS)).toBe(false);

    const use = play(s, w, solution[coinPick + 1]!);
    expect(use.picked).toEqual([]);
    expect(use.badgeEnd).toBeNull();
    expect(s.puzzle.hands).toBeUndefined();
  });

  it('정답 길 끝까지: 알림은 집기 횟수(수건 2·동전 1)만큼, 클리어 뒤 배지 없음', () => {
    const s = createScene(data);
    const w = createHeldWatch(s);
    const all = solution.flatMap((a) => play(s, w, a).picked.map((p) => p.item));
    expect(all).toEqual(['towel', 'coin', 'towel']);
    expect(s.cleared).toBe(true);
    expect(w.badge).toBeNull();
  });

  it('새 판은 시작 손을 적어 둬서 첫 틱에 알림이 안 뜬다', () => {
    const s = createScene(data);
    s.puzzle = { ...s.puzzle, hands: 'coin' };
    const w = createHeldWatch(s);
    expect(watchHeld(w, 'coin', settledHands(s), s.tick)).toBeNull();
  });
});
