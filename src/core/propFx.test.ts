import { describe, expect, it } from 'vitest';
import raw from '../../public/ui/prop-fx.json';
import sheetJson from '../../public/scenes/laundromat-objects.json';
import { isStillProp, parsePropFxMeta, pinPoint, propPlace } from './propFx';
import { carriedProp, parseSceneArt, sceneDraws, type SceneView } from './sceneArt';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const META = parsePropFxMeta(clone(raw));
const box = { left: 156, top: 232, width: 32, height: 12 };

describe('prop-fx 메타 (형식 기록 18절)', () => {
  it('커밋된 시트를 읽고, 모습 줄에 얹을 수 있는 건 wet·warm·shine(바람은 연출 몫)', () => {
    const still = Object.entries(META.anims).filter(([, a]) => isStillProp(a)).map(([n]) => n).sort();
    expect(still).toEqual(['shine', 'warm', 'wet']);
  });

  it('모양이 틀리면 던진다', () => {
    const bad = clone(raw) as { anims: { wet: { pin: string } } };
    bad.anims.wet.pin = 'left';
    expect(() => parsePropFxMeta(bad)).toThrow("anims['wet']");
  });
});

describe('pin 자리', () => {
  it('bottom = 아래 가운데, top = 위 가운데, top-right = 오른쪽 위 꼭짓점', () => {
    expect(pinPoint('bottom', box)).toEqual({ x: 172, y: 244 });
    expect(pinPoint('top', box)).toEqual({ x: 172, y: 232 });
    expect(pinPoint('top-right', box)).toEqual({ x: 188, y: 232 });
  });

  it('젖음은 anchor를 더미 아래 가운데에 맞추고, 반복 시간표로 칸을 고른다', () => {
    const [ax, ay] = META.anims.wet!.anchor;
    const first = propPlace(META, 'wet', box, 0)!;
    expect({ x: first.x, y: first.y }).toEqual({ x: 172 - ax, y: 244 - ay });
    expect(first.src).toEqual(META.anims.wet!.frames[0]);
    const ms0 = META.anims.wet!.ms[0]!;
    expect(propPlace(META, 'wet', box, ms0)!.src).toEqual(META.anims.wet!.frames[1]);
    const total = META.anims.wet!.ms.reduce((a, b) => a + b, 0);
    expect(propPlace(META, 'wet', box, total)!.src).toEqual(META.anims.wet!.frames[0]);
  });

  it('바람(source)·없는 이름은 null', () => {
    expect(propPlace(META, 'wind', box, 0)).toBeNull();
    expect(propPlace(META, 'nope', box, 0)).toBeNull();
  });
});

describe('빨래방 젖은 수건에 젖음 효과 (sceneDraws.props, carriedProp)', () => {
  const art = parseSceneArt(clone(sheetJson));
  const base = (flags: Record<string, boolean>): SceneView => ({ flagsOf: () => flags, playing: null, clockMs: 1000 });
  const wet = { 'magpie.gone': true, 'towel.down': true, 'towel.wet': true };

  it('젖은 더미일 때만 back 층에 wet를 얹고, 마른 더미에는 없다', () => {
    const d = sceneDraws(art, base(wet));
    const towel = d.props.filter((p) => p.key === 'towel');
    expect(towel).toEqual([{ key: 'towel', frame: d.byObject.towel![0]!, prop: 'wet', layer: 'back', ms: 1000 }]);
    expect(sceneDraws(art, base({ 'magpie.gone': true, 'towel.down': true })).props).toEqual([]);
  });

  it('물건 anim이 재생 중이거나 화면에 없으면 얹지 않는다', () => {
    const playing = { object: 'towel', anim: { frames: [0], ms: [100], layer: 'back' as const }, ms: 0 };
    expect(sceneDraws(art, { ...base(wet), playing }).props).toEqual([]);
    expect(sceneDraws(art, { ...base(wet), absent: (k) => k === 'towel' }).props).toEqual([]);
  });

  it('들었을 때도 같은 모습 줄의 prop을 쓴다', () => {
    expect(carriedProp(art, 'towel', () => wet)).toBe('wet');
    expect(carriedProp(art, 'towel', () => ({ 'towel.down': true }))).toBeNull();
  });

  it('안 그리는 모습에 prop이 있으면 parseSceneArt가 던진다', () => {
    const bad = clone(sheetJson) as { objects: { key: string; states?: { frame: number | null; prop?: string }[] }[] };
    const magpie = bad.objects.find((o) => o.key === 'magpie')!;
    magpie.states![0]!.prop = 'wet';
    expect(() => parseSceneArt(bad)).toThrow('prop');
  });
});
