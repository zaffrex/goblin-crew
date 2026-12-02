// 바람 `wind`(`pin: source`, #1157, 설계 `laundromat-v2.md` 16-13-4): プピ 부리에서 나가는 한 번짜리 효과.
// - `squeak_text` 바로 뒤 바람은 꽉 쥔 칸 신호에 같이 뜬다.
// - 바람 칸 1(퍼짐, +100ms)이 뜨는 틱에 다음 물건 줄(물건 anim·물건 대상 fx)을 겹쳐 시작한다(Luna 그림 조건 #1156).
// - 시트 메타(`SceneData.propFx`)가 없으면 예전처럼 보통 fx(30틱, 차례대로)다.
// ⑥(`washer_go` → `lint_blow`)은 `laundromat-timing.test.ts`가 실제 탭으로 본다. 여기서는 수건 줄(`hop towel`)과 자리 계산만.
// v3(#1181)는 바람을 안 쓴다. 엔진 기능 회귀라 v2 빨래방을 얼려 둔 데이터로 본다(`src/core/testdata/README.md`).
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import laundromatJson from '../../src/core/testdata/laundromat-v2.screen.json';
import propFxJson from '../../public/ui/prop-fx.json';
import ppikJson from '../../public/sprites/ppik-base.json';
import { FX_TICKS } from '../../src/core/fx';
import { parsePropFxMeta, sourceCueMs, sourceFx, sourcePlace, sourceTotalMs } from '../../src/core/propFx';
import type { CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { createScene, isBusy, runAction, sceneTick, type SceneData, type SceneState } from '../../src/core/scene';
import { parseSpriteMeta, spriteBeak, type Pose } from '../../src/core/sprite';

const characters = charactersJson as CharactersData;
const screen = laundromatJson as unknown as ScreenData;
const propFx = parsePropFxMeta(propFxJson);
const ppik = parseSpriteMeta(ppikJson);
const withMeta: SceneData = { screen, characters, sprites: { ppik }, propFx };
const noMeta: SceneData = { screen, characters, sprites: { ppik } };

/** 마른 수건이 바닥에 있는 상태에서 プピ × 수건(`towel_puff`)을 돌리고, 줄마다 처음 시작한 틱을 모은다. */
function towelPuff(d: SceneData): Record<string, number> {
  const s: SceneState = createScene(d);
  for (let i = 0; i < 20000 && isBusy(s); i++) sceneTick(d, s);
  Object.assign(s.puzzle.flags, { 'magpie.gone': true, 'towel.down': true, 'towel.wet': false, 'towel.soaked': false });
  runAction(d, s, { char: 'ppik', verb: 'squeak', target: 'towel' }, null);
  const first: Record<string, number> = {};
  for (let i = 0; i < 20000 && isBusy(s); i++) {
    sceneTick(d, s);
    for (const p of [s.current, ...s.overlays]) {
      if (!p || p.t !== 0) continue;
      const ev = p.ev;
      const key = ev.type === 'anim' ? `anim:${ev.name}` : ev.type === 'fx' ? `fx:${ev.effect}` : ev.type;
      first[key] ??= s.tick;
    }
  }
  return first;
}

describe('바람 시트 값 (prop-fx.json)', () => {
  it('wind는 부는 쪽 한 번짜리, 칸 1 = 100ms, 합 360ms', () => {
    const a = sourceFx(propFx, 'wind')!;
    expect(a).not.toBeNull();
    expect(sourceCueMs(a)).toBe(100);
    expect(sourceTotalMs(a)).toBe(360);
    expect(sourceFx(propFx, 'wet')).toBeNull();
  });
});

describe('바람 타이밍 (#1157)', () => {
  it('towel_puff: プピッ과 바람이 같은 틱, hop towel은 바람 + 6틱(닭 연출 안)', () => {
    const t = towelPuff(withMeta);
    expect(t['fx:wind']).toBe(t['fx:squeak_text']);
    expect(t['fx:hop']).toBe(t['fx:wind']! + 6);
    expect(t['fx:hop']).toBeLessThan(t['anim:common.squeeze_chicken']! + 60);
    expect(t['say']).toBeGreaterThan(t['fx:hop']!);
  });

  it('시트 메타가 없으면 바람은 보통 fx: 닭 연출이 끝난 뒤 차례로, hop은 그 30틱 뒤', () => {
    const t = towelPuff(noMeta);
    expect(t['fx:wind']).toBeGreaterThanOrEqual(t['anim:common.squeeze_chicken']! + 60);
    expect(t['fx:hop']).toBe(t['fx:wind']! + FX_TICKS);
  });
});

describe('바람 자리 (부리 점 + 뒤집기)', () => {
  const squeezeAt = (ms: number): Pose => ({ walkedPx: null, holding: false, event: { name: 'common.squeeze_chicken', ms }, clockMs: 0 });

  it('ppik 쥐기 칸마다 부리 점이 있고, 왼쪽을 보면 칸 안 x가 뒤집힌다', () => {
    expect(ppik.anims['common.squeeze_chicken']!.beak).toHaveLength(3);
    const [bx, by] = ppik.anims['common.squeeze_chicken']!.beak![1]!;
    const right = spriteBeak(ppik, squeezeAt(200), 200, 240, 1)!;
    const left = spriteBeak(ppik, squeezeAt(200), 200, 240, -1)!;
    const [ax, ay] = ppik.anchor;
    expect(right).toEqual({ x: 200 - ax + bx, y: 240 - ay + by, facing: 1 });
    expect(left).toEqual({ x: 200 - (ppik.cell[0] - ax) + (ppik.cell[0] - bx), y: 240 - ay + by, facing: -1 });
    // 서 있기에는 부리 점이 없다 → 바람을 안 그린다.
    expect(spriteBeak(ppik, { walkedPx: null, holding: false, event: null, clockMs: 0 }, 200, 240, 1)).toBeNull();
  });

  it('바람 칸 anchor를 부리 점에 맞추고, 왼쪽이면 w − anchor x에 맞춰 뒤집는다. 다 지나면 null', () => {
    const a = sourceFx(propFx, 'wind')!;
    const [w] = [a.frames[0]![2]];
    const r = sourcePlace(propFx, 'wind', { x: 100, y: 50, facing: 1 }, 0)!;
    expect(r).toEqual({ src: a.frames[0], x: 100 - a.anchor[0], y: 50 - a.anchor[1], flip: false });
    const l = sourcePlace(propFx, 'wind', { x: 100, y: 50, facing: -1 }, 150)!;
    expect(l).toEqual({ src: a.frames[1], x: 100 - (w - a.anchor[0]), y: 50 - a.anchor[1], flip: true });
    expect(sourcePlace(propFx, 'wind', { x: 100, y: 50, facing: 1 }, 360)).toBeNull();
  });
});
