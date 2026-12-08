// 든 물건 배지·집기 알림(설계 6-4-6a절, #1098).
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import laundromatJson from '../../content/screens/laundromat.json';
import texts from '../../content/text/ja.json';
import laundromatSheet from '../../public/scenes/laundromat-objects.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import { createFirstNotes, currentNote, noteHover, notePicked, noteSwitched, SWITCH_NOTE_TICKS } from './firstNotes';
import { createHeldWatch, heldBadgeLit, heldBadgeLook, putHintBlink, settledHands, watchHands, watchHeld } from './heldBadge';
import type { HitBox } from './hit';
import { CHAR_SLOTS, GOAL_ZONE, HELD_BADGE_LIT_TICKS, HELD_BADGE_ZONE, heldBadgeBox, HUD_AREA, pickedText, PUT_HINT_BLINK_TICKS, putDoneText } from './hud';
import type { Action, CharactersData, ScreenData } from './puzzle/types';
import { carried, createScene, isBusy, runAction, sceneTick, type SceneData, type SceneState } from './scene';
import { carriedFrame, parseSceneArt, pictureOf, objectOf, type SceneArtMeta } from './sceneArt';
import { parseSpriteMeta } from './sprite';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const TEXT = texts as Record<string, string>;
const t = (id: string): string => TEXT[id] ?? id;
const laundromat = (): ScreenData => clone(laundromatJson) as unknown as ScreenData;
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
    expect(HELD_BADGE_ZONE).toEqual({ left: 272, top: 6, width: 26, height: 24 });
    expect(boxesOverlap(HELD_BADGE_ZONE, HUD_AREA)).toBe(false);
    expect(boxesOverlap(HELD_BADGE_ZONE, GOAL_ZONE)).toBe(false);
  });

  it('최대 자리는 쭉이 얼굴 칸 높이 안이고, 그림 22×20(1배)까지 든다(#1181 세모 옷걸이 20×18)', () => {
    const z = HELD_BADGE_ZONE;
    expect(z.top).toBeGreaterThanOrEqual(CHAR_SLOTS.jjuk.top);
    expect(z.top + z.height).toBeLessThanOrEqual(CHAR_SLOTS.jjuk.top + CHAR_SLOTS.jjuk.height);
    const inZone = (w: number, h: number) => {
      const { box } = heldBadgeBox(w, h);
      return box.left >= z.left && box.top >= z.top && box.top + box.height <= z.top + z.height;
    };
    expect(heldBadgeBox(20, 18)).toEqual({ box: { left: 274, top: 7, width: 24, height: 22 }, scale: 1 });
    expect(inZone(22, 20)).toBe(true);
    expect(inZone(23, 20)).toBe(false);
    expect(inZone(22, 21)).toBe(false);
  });
});

// 배포 순서 화면 전체의 핫스팟·서는 자리 겹침 검사는 tests/content/held-badge-zone.test.ts(Node에서 화면 목록을 읽는다).
// pick 대상 모든 모습 줄 칸이 배지 최대 자리 안에 드는지는 배포 순서 화면 전부를 tests/content/held-badge-zone.test.ts에서 본다(결정 8501c1d2).
describe('빨래방 든 물건 배지 칸 (6-4-6a절 4)', () => {
  it('배지 칸은 지금 모습 줄을 따른다', () => {
    const sheet = parseSceneArt(clone(laundromatSheet)) as SceneArtMeta;
    // v3(#1181): 납작 옷걸이는 납작 칸, 세모 옷걸이는 세모 칸(장대 끝과 같은 칸)
    const hanger = objectOf(sheet, 'hanger')!;
    const flat = { 'magpie.awake': true, 'hanger.down': true, 'hanger.flat': true };
    const tri = { 'magpie.awake': true, 'hanger.down': true };
    expect(carriedFrame(sheet, 'hanger', () => flat)).toBe(pictureOf(hanger, flat).carry);
    expect(carriedFrame(sheet, 'hanger', () => tri)).not.toBe(carriedFrame(sheet, 'hanger', () => flat));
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
    const m = createFirstNotes(5, 'jjuk');
    noteSwitched(m, 'S', 300, true, 'walk||');
    notePicked(m, 'C', 300, false, null);
    expect(currentNote(m, 300)).toBe('S');
  });

  it('손 알림은 손 알림이 덮는다: 집고 0.8초 안에 놓으면 おろした, 다시 집으면 持った. 다른 안내는 그대로(PR #1393 리뷰)', () => {
    const n = createFirstNotes(5, 'jjuk');
    notePicked(n, '持った', 100, false, 'walk||');
    notePicked(n, 'おろした', 120, false, null);
    expect(currentNote(n, 120 + SWITCH_NOTE_TICKS - 1)).toBe('おろした');
    expect(currentNote(n, 120 + SWITCH_NOTE_TICKS)).toBeNull();
    notePicked(n, 'おろした', 200, true, null);
    notePicked(n, '持った', 210, true, null);
    expect(currentNote(n, 99999)).toBe('持った');
    const m = createFirstNotes(5, 'jjuk');
    noteSwitched(m, 'ズッシーに交代', 0, false, 'walk||');
    notePicked(m, 'おろした', 1, false, null);
    expect(currentNote(m, 1)).toBe('ズッシーに交代');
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
  const data: SceneData = { screen: laundromat(), characters, art: sheet, sprites: { jjuk: parseSpriteMeta(clone(jjukJson)) } };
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

  it('동전 집기: 배지는 장대 끝 그림과 같은 틱, 알림은 집기 연출 끝(18틱 뒤) 한 번. 까치에 주면(R6 take) 배지가 사라지고 알림 없음', () => {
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

  it('정답 길 끝까지: 알림은 집기 횟수(옷걸이·동전·열쇠 1번씩, v3 #1181)만큼, 클리어 뒤 배지 없음', () => {
    const s = createScene(data);
    const w = createHeldWatch(s);
    const all = solution.flatMap((a) => play(s, w, a).picked.map((p) => p.item));
    expect(all).toEqual(['hanger', 'coin', 'key']);
    expect(s.cleared).toBe(true);
    expect(w.badge).toBeNull();
  });

  /** `play`와 같되 `watchHands`로 내려놓기 알림(#1243 묶음 8)도 모은다. */
  function playHands(s: SceneState, w: ReturnType<typeof createHeldWatch>, a: Action): { picked: string[]; pickedAt: number | null; put: { item: string; tick: number }[]; badgeGoneAt: number | null } {
    runAction(data, s, a, null);
    const picked: string[] = [];
    let pickedAt: number | null = null;
    const put: { item: string; tick: number }[] = [];
    let badgeGoneAt: number | null = null;
    const had = w.badge;
    for (let n = 0; n < 5000 && (n === 0 || isBusy(s)); n++) {
      sceneTick(data, s);
      const c = watchHands(w, carried(data, s)?.item ?? null, settledHands(s), s.tick, s.placed);
      if (had !== null && w.badge === null && badgeGoneAt === null) badgeGoneAt = s.tick;
      if (c.picked) {
        picked.push(c.picked);
        pickedAt ??= s.tick;
      }
      if (c.put) put.push({ item: c.put, tick: s.tick });
    }
    expect(isBusy(s)).toBe(false);
    return { picked, pickedAt, put, badgeGoneAt };
  }

  it('내려놓기 알림: 동전을 바닥에 놓으면 손이 비는 틱에 한 번, 다시 집으면 집기 알림. 까치에 주면(R6 take) 없음', () => {
    const s = createScene(data);
    const w = createHeldWatch(s);
    const coinPick = solution.findIndex((a) => a.verb === 'stretch' && a.target === 'coin');
    for (const a of solution.slice(0, coinPick + 1)) playHands(s, w, a);
    expect(s.puzzle.hands).toBe('coin');

    const down = playHands(s, w, { char: 'jjuk', verb: 'item', item: 'coin', target: 'coin' });
    expect(s.puzzle.hands).toBeUndefined();
    expect(down.picked).toEqual([]);
    expect(down.put.map((p) => p.item)).toEqual(['coin']);
    expect(down.badgeGoneAt).not.toBeNull();
    // 배지가 사라지는 틱과 18틱 안(집기와 같은 결: 그림 먼저, 글은 손 확정 때).
    expect(Math.abs(down.put[0]!.tick - down.badgeGoneAt!)).toBeLessThanOrEqual(18);

    const again = playHands(s, w, solution[coinPick]!);
    expect(again.picked).toEqual(['coin']);
    expect(again.put).toEqual([]);

    const give = playHands(s, w, solution[coinPick + 1]!);
    expect(s.puzzle.hands).toBeUndefined();
    expect(give.put).toEqual([]);
    expect(give.picked).toEqual([]);
  });

  it('집고 쉬자마자 놓으면(0.8초 안) 집기 알림 자리를 내려놓기 알림이 덮는다(PR #1393 리뷰)', () => {
    const s = createScene(data);
    const w = createHeldWatch(s);
    const coinPick = solution.findIndex((a) => a.verb === 'stretch' && a.target === 'coin');
    for (const a of solution.slice(0, coinPick)) playHands(s, w, a);
    const n = createFirstNotes(5, 'jjuk');
    const pick = playHands(s, w, solution[coinPick]!);
    notePicked(n, '100円を持った', pick.pickedAt!, false, null);
    const down = playHands(s, w, { char: 'jjuk', verb: 'item', item: 'coin', target: 'coin' });
    const putTick = down.put[0]!.tick;
    // 쉬는 틱에 바로 눌러도 이만큼 뒤라 마우스 집기 알림(48틱)이 아직 떠 있다. 예전엔 여기서 おろした가 안 떴다.
    expect(putTick - pick.pickedAt!).toBeLessThan(SWITCH_NOTE_TICKS);
    notePicked(n, '100円をおろした', putTick, false, null);
    expect(currentNote(n, putTick)).toBe('100円をおろした');
  });

  it('정답 길 끝까지 내려놓기 알림 0(정답 길은 놓지 않고 다 take로 쓴다)', () => {
    const s = createScene(data);
    const w = createHeldWatch(s);
    const puts = solution.flatMap((a) => playHands(s, w, a).put.map((p) => p.item));
    expect(puts).toEqual([]);
    expect(s.cleared).toBe(true);
  });

  it('putDoneText: 글 키가 없으면 null(화면 변화 0), 있으면 이름을 채운다', () => {
    // 실제 ja.json에 키가 있는지와 상관없이 두 갈래를 본다(문구는 Kai #1376이 넣는다. 그 전후로 이 테스트가 안 깨지게).
    const noKey = (id: string): string => (id === 'ui.put_done' ? id : t(id));
    expect(putDoneText('100円', noKey)).toBeNull();
    const withKey = (id: string): string => (id === 'ui.put_done' ? '{item}をおろした' : t(id));
    expect(putDoneText('100円', withKey)).toBe('100円をおろした');
  });

  it('새 판은 시작 손을 적어 둬서 첫 틱에 알림이 안 뜬다', () => {
    const s = createScene(data);
    s.puzzle = { ...s.puzzle, hands: 'coin' };
    const w = createHeldWatch(s);
    expect(watchHeld(w, 'coin', settledHands(s), s.tick)).toBeNull();
  });
});

describe('든 물건 안 맞음 배지 깜빡임 (#1196, 결정 4c6e0105)', () => {
  const characters = charactersJson as CharactersData;
  const sheet = parseSceneArt(clone(laundromatSheet)) as SceneArtMeta;
  /** 빨래방 v3를 바꿔 쓴다: 규칙 없는 대상(셔터)은 폴백 ②, 까치 T6 규칙(`magpie_coin_high`)에 `putHint`를 달면 자기 규칙. */
  function setup(edit: (screen: ScreenData) => void): { data: SceneData; s: SceneState } {
    const screen = laundromat();
    edit(screen);
    const data: SceneData = { screen, characters, art: sheet, sprites: { jjuk: parseSpriteMeta(clone(jjukJson)) } };
    const s = createScene(data);
    // 시작 연출(대사 포함)을 먼저 다 돌린다.
    for (let n = 0; n < 5000 && isBusy(s); n++) sceneTick(data, s);
    s.puzzle = { ...s.puzzle, hands: 'coin' };
    s.ui.active = 'jjuk';
    return { data, s };
  }
  const use = (target: string): Action => ({ char: 'jjuk', verb: 'item', item: 'coin', target });

  /** 행동 하나를 끝까지 돌리며 틱마다 `putHintBlink`와 말풍선 유무를 적는다. */
  function run(data: SceneData, s: SceneState, a: Action): { tick: number; blink: boolean | null; say: boolean }[] {
    runAction(data, s, a, null);
    const out: { tick: number; blink: boolean | null; say: boolean }[] = [];
    for (let n = 0; n < 5000 && (n === 0 || isBusy(s)); n++) {
      sceneTick(data, s);
      out.push({ tick: s.tick, blink: putHintBlink(s.putHint, s.tick), say: s.current?.ev.type === 'say' });
    }
    expect(isBusy(s)).toBe(false);
    return out;
  }

  it('폴백 ② item_held: 첫 말풍선 틱부터 hint 12 → 평소 12 → hint 12, 그 뒤 말풍선이 닫힐 때까지 hint, 닫히면 끝', () => {
    const { data, s } = setup(() => {});
    const ticks = run(data, s, use('shutter'));
    const sayStart = ticks.findIndex((x) => x.say);
    const sayEnd = ticks.findIndex((x, i) => i > sayStart && !x.say);
    expect(sayStart).toBeGreaterThan(0);
    expect(sayEnd - sayStart).toBeGreaterThan(PUT_HINT_BLINK_TICKS);
    // 말풍선 전(걷기·reach_wobble)은 안 깜빡인다
    expect(ticks.slice(0, sayStart).every((x) => x.blink === null)).toBe(true);
    const during = ticks.slice(sayStart, sayEnd).map((x) => x.blink);
    expect(during.slice(0, 12).every((b) => b === true)).toBe(true);
    expect(during.slice(12, 24).every((b) => b === false)).toBe(true);
    expect(during.slice(24).every((b) => b === true)).toBe(true);
    expect(ticks.slice(sayEnd).every((x) => x.blink === null)).toBe(true);
  });

  it('두 번째(hands_full_again)도 같은 박자', () => {
    const { data, s } = setup(() => {});
    run(data, s, use('shutter'));
    const ticks = run(data, s, use('shutter'));
    const sayStart = ticks.findIndex((x) => x.say);
    expect(ticks[sayStart + 12]!.blink).toBe(false);
    expect(ticks[sayStart + 24]!.blink).toBe(true);
  });

  it('putHint 단 규칙만 깜빡이고, 표시 없는 자기 규칙(vend_coin_back, T6 magpie_coin_high 그대로)은 안 깜빡인다', () => {
    const marked = setup((sc) => {
      sc.rules.find((x) => x.id === 'magpie_coin_high')!.putHint = true;
    });
    expect(run(marked.data, marked.s, use('magpie')).some((x) => x.blink === true)).toBe(true);
    const plain = setup(() => {});
    expect(run(plain.data, plain.s, use('magpie')).every((x) => x.blink === null)).toBe(true);
    expect(run(plain.data, plain.s, use('soap_vending')).every((x) => x.blink === null)).toBe(true);
  });

  it('heldBadgeLook: 깜빡임이 나타날 때 강조를 이긴다(꺼진 칸은 평소)', () => {
    const w = { badge: 'coin', since: 100, settled: 'coin' };
    expect(heldBadgeLook(w, undefined, 100)).toBe('edge');
    const p = { from: 0, to: 0, since: 100, until: 200 };
    expect(heldBadgeLook(w, p, 100)).toBe('thick');
    expect(heldBadgeLook(w, p, 112)).toBe('none');
    expect(heldBadgeLook(w, p, 199)).toBe('thick');
    expect(heldBadgeLook(w, p, 200)).toBe('none');
    // 말풍선이 36틱 전에 닫혀도 36틱은 채운다
    expect(putHintBlink({ ...p, until: 110 }, 130)).toBe(true);
    expect(putHintBlink({ ...p, until: 110 }, 136)).toBeNull();
  });
});
