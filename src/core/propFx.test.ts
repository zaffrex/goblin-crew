import { describe, expect, it } from 'vitest';
// v2 빨래방 낀 동전·젖은 수건이 처음 쓴 기능이라 얼려 둔 v2 시트로 본다(testdata/README.md, #1181).
import sheetJson from './testdata/laundromat-v2.objects.json';
import { pinPoint } from './propFx';
import { carriedProp, parseSceneArt, sceneDraws, type SceneView } from './sceneArt';

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const box = { left: 156, top: 232, width: 32, height: 12 };

// 커밋된 시트 `public/ui/prop-fx.json`을 읽는 검사(메타 해석, anchor 맞춤, 바람·없는 이름)는
// tests/art/prop-fx.test.ts로 옮겼다. core 테스트는 `**/ui/**` import가 막힌다(ADR-0004, 결정 8501c1d2).
describe('pin 자리', () => {
  it('bottom = 아래 가운데, top = 위 가운데, top-right = 오른쪽 위 꼭짓점', () => {
    expect(pinPoint('bottom', box)).toEqual({ x: 172, y: 244 });
    expect(pinPoint('top', box)).toEqual({ x: 172, y: 232 });
    expect(pinPoint('top-right', box)).toEqual({ x: 188, y: 232 });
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
