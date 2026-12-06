import { describe, expect, it } from 'vitest';
// v2 빨래방 낀 동전·젖은 수건이 처음 쓴 기능이라 얼려 둔 v2 시트로 본다(testdata/README.md, #1181).
import sheetJson from './testdata/laundromat-v2.objects.json';
import { placeBubble } from './bubble';
import { animOf, carriedKeepBox, parseSceneArt, pictureKeepBoxes, sceneDraws, type SceneAnim, type SceneArtMeta, type SceneView } from './sceneArt';

// 그림 속 단서 상자(형식 기록 19절, 개정 16, #1093 C7 PR #1142 Luna).
// 폭 23 = 동전 상자 + 떨림 1px에 N5' 보풀 띠 끝까지 오른쪽으로 넓힘(설계 16-13-7, #1154).
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const COIN = { left: 178, top: 173, width: 23, height: 8 };

describe('빨래방 낀 동전 keep 상자 (sceneDraws.keeps, pictureKeepBoxes)', () => {
  const art = parseSceneArt(clone(sheetJson));
  const base = (flags: Record<string, boolean>): SceneView => ({ flagsOf: () => flags, playing: null, clockMs: 1000 });
  const stuck = { 'magpie.gone': true, 'towel.down': true, 'washer.towel': true, 'coin.stuck': true };

  it('낀 동안 세탁기가 동전 + 보풀 띠 상자를 내고, 떨림 칸(nudge 1)까지 덮는다', () => {
    const d = sceneDraws(art, base(stuck));
    expect(d.keeps).toEqual([{ key: 'washer', ids: ['washer'], frame: d.byObject.washer![0]!, boxes: [[178, 173, 23, 8]] }]);
    expect(pictureKeepBoxes(d.keeps, 'jjuk')).toEqual([COIN]);
  });

  it('안 낀 상태·세탁기 anim 중·화면에 없으면 없다', () => {
    expect(sceneDraws(art, base({ 'washer.towel': true })).keeps).toEqual([]);
    const playing = { object: 'washer', anim: { frames: [0], ms: [100], layer: 'back' as const }, ms: 0 };
    expect(sceneDraws(art, { ...base(stuck), playing }).keeps).toEqual([]);
    expect(sceneDraws(art, { ...base(stuck), absent: (k) => k === 'washer' }).keeps).toEqual([]);
  });

  it('화자가 그 물건이면 빼고, 그림 옮김(nod·내려놓음)을 따른다', () => {
    const d = sceneDraws(art, base(stuck));
    expect(pictureKeepBoxes(d.keeps, 'washer')).toEqual([]);
    expect(pictureKeepBoxes(d.keeps, 'ppik', () => ({ dx: 1, dy: -2 }))).toEqual([{ ...COIN, left: 179, top: 171 }]);
  });

  it('안 그리는 모습에 keep이 있거나 상자 모양이 틀리면 parseSceneArt가 던진다', () => {
    type Line = { frame: number | null; keep?: unknown };
    const hidden = clone(sheetJson) as unknown as { objects: { key: string; states?: Line[] }[] };
    hidden.objects.find((o) => o.key === 'magpie')!.states![0]!.keep = [[0, 0, 1, 1]];
    expect(() => parseSceneArt(hidden)).toThrow('keep');
    const shape = clone(sheetJson) as unknown as { objects: { key: string; states?: Line[] }[] };
    shape.objects.find((o) => o.key === 'washer')!.states![0]!.keep = [[178, 173, 0, 8]];
    expect(() => parseSceneArt(shape)).toThrow('keep');
  });
});

describe('작은 단서 상자가 있으면 큰 핫스팟 속이라도 말풍선이 비킨다 (placeBubble)', () => {
  // 세탁기 38×64 오른쪽 앞(x 232)에 선 화자. 머리 위 말풍선 아래 끝이 동전 위쪽 5줄을 덮는다(3-1 #17과 같은 꼴).
  // 오른쪽 옆에는 동료가 서 있고 왼쪽 옆은 세탁기에 걸려서 바로 옆 자리는 없다 → 가장 덜 덮는 자리 비교로 간다.
  const opts = { margin: 4, gap: 9, tailInset: 14 };
  const bounds = { left: 0, top: 0, width: 480, height: 240 };
  const washer = { left: 177, top: 172, width: 38, height: 64 };
  const anchor = { x: 232, top: 187, bottom: 244, left: 217, right: 247 };
  const mate = { left: 256, top: 190, width: 30, height: 54 };
  const size = { width: 120, height: 40 };
  const rect = (p: { left: number; top: number }) => ({ left: p.left, top: p.top, width: size.width, height: size.height });
  const overlap = (a: typeof COIN, b: typeof COIN) =>
    Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));

  it('핫스팟만이면 세탁기 9%라 처음 자리(동전 위)를 지키고, 동전 상자를 더하면 동전을 안 덮는 자리로 간다', () => {
    const only = placeBubble(anchor, size, bounds, opts, [], [washer], [mate]);
    expect(only.side).toBeUndefined();
    expect(only.below).toBe(false);
    expect(overlap(rect(only), COIN)).toBeGreaterThan(0);
    const withCoin = placeBubble(anchor, size, bounds, opts, [], [washer, COIN], [mate]);
    expect(overlap(rect(withCoin), COIN)).toBe(0);
  });
});

// 붙든 anim 마지막 칸 keep · 든 물건 keep(형식 19절 개정 18, #1353). 빨래방 v3 묶음 7 선택지 Ⓑ ②.
describe('붙든 anim 칸 keep (sceneDraws.keeps, animOf)', () => {
  const lean: SceneAnim = { frames: [3, 4], ms: [100, 100], layer: 'back', hold: true, keep: [[90, 220, 6, 6]] };
  const meta = (anim: SceneAnim): SceneArtMeta => ({
    image: 'x', screen: 'x', background: null,
    frames: [{ src: [0, 0, 10, 10], at: [0, 0] }, { src: [0, 0, 10, 10], at: [0, 0] }, { src: [0, 0, 10, 10], at: [0, 0] }, { src: [0, 0, 10, 10], at: [80, 200] }, { src: [0, 0, 30, 30], at: [80, 200] }],
    objects: [{ key: 'gap', ids: ['gap'], default: { frame: 0, layer: 'back' } }],
    anims: { 'gap.lean': { object: 'gap', ...anim } },
  } as unknown as SceneArtMeta);
  const view = (v: Partial<SceneView>): SceneView => ({ flagsOf: () => ({}), playing: null, clockMs: 0, ...v });

  it('붙든 동안만 마지막 칸 상자를 낸다. 재생·겹침 중이면 없다', () => {
    const m = meta(lean);
    expect(sceneDraws(m, view({ held: { gap: { anim: lean, ms: 500 } } })).keeps).toEqual([{ key: 'gap', ids: ['gap'], frame: 4, boxes: [[90, 220, 6, 6]] }]);
    expect(sceneDraws(m, view({ playing: { object: 'gap', anim: lean, ms: 150 } })).keeps).toEqual([]);
    expect(sceneDraws(m, view({ cued: { gap: { anim: lean, ms: 150 } }, held: { gap: { anim: lean, ms: 500 } } })).keeps).toEqual([]);
  });

  it('화자가 아닌 물건이면 단서 상자로 들어가고, 그 물건이 화자면 빠진다', () => {
    const d = sceneDraws(meta(lean), view({ held: { gap: { anim: lean, ms: 500 } } }));
    expect(pictureKeepBoxes(d.keeps, 'jjuk')).toEqual([{ left: 90, top: 220, width: 6, height: 6 }]);
    expect(pictureKeepBoxes(d.keeps, 'gap')).toEqual([]);
  });

  it('갈래는 anim의 keep을 물려받는다', () => {
    const withVariant = { ...lean, variants: [{ when: { flags: { wet: true } }, frames: [4], ms: [100], layer: 'back' as const }] };
    expect(animOf(meta(withVariant), 'gap', 'lean', { wet: true })!.anim.keep).toEqual([[90, 220, 6, 6]]);
  });

  it('hold 없는 anim·갈래에 keep·모양 틀림이면 parseSceneArt가 던진다', () => {
    // 얼린 v2 시트의 `gap.towel_cover`(hold, 마지막 칸 87,236 33×8)로 본다.
    type A = { hold?: true; keep?: unknown; variants?: unknown[] };
    const bad = (edit: (a: A) => void) => () => {
      const sheet = clone(sheetJson) as unknown as { anims: Record<string, A> };
      edit(sheet.anims['gap.towel_cover']!);
      return parseSceneArt(sheet);
    };
    expect(bad((a) => (a.keep = [[90, 237, 6, 6]]))).not.toThrow();
    expect(bad((a) => { a.keep = [[90, 237, 6, 6]]; delete a.hold; })).toThrow('keep');
    expect(bad((a) => (a.keep = [[90, 237, 0, 6]]))).toThrow('keep');
    expect(bad((a) => (a.variants = [{ when: { flags: {} }, frames: [0], ms: [100], layer: 'back', keep: [[1, 1, 1, 1]] }]))).toThrow('keep');
  });
});

describe('든 물건 keep 상자 (carriedKeepBox)', () => {
  const m = { frames: [{ src: [0, 0, 9, 9], at: [0, 0] }] } as unknown as SceneArtMeta;

  it('장대 끝에 얹은 칸 상자 그대로, 칸이 없으면 null', () => {
    expect(carriedKeepBox(m, { frame: 0, x: 120, y: 150 })).toEqual({ left: 120, top: 150, width: 9, height: 9 });
    expect(carriedKeepBox(m, null)).toBeNull();
    expect(carriedKeepBox(m, { frame: 5, x: 0, y: 0 })).toBeNull();
  });

  it('화자 머리 위 말풍선이 장대 끝 동전을 덮으면 동전 상자를 더했을 때 안 덮는 자리로 간다', () => {
    // 7-3 실행 15 꼴: 화자 오른쪽 위 장대 끝 9×9 동전. 위 자리 말풍선 아래 끝이 동전 위쪽을 덮는다.
    const opts = { margin: 4, gap: 9, tailInset: 14 };
    const bounds = { left: 0, top: 0, width: 480, height: 240 };
    const anchor = { x: 200, top: 150, bottom: 210, left: 185, right: 215 };
    const size = { width: 120, height: 40 };
    const coin = carriedKeepBox(m, { frame: 0, x: 222, y: 138 })!;
    const rect = (p: { left: number; top: number }) => ({ left: p.left, top: p.top, width: size.width, height: size.height });
    const hits = (a: typeof coin, b: typeof coin) => a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
    expect(hits(rect(placeBubble(anchor, size, bounds, opts, [], [], [])), coin)).toBe(true);
    expect(hits(rect(placeBubble(anchor, size, bounds, opts, [], [coin], [])), coin)).toBe(false);
  });
});
