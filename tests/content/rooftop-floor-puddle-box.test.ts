// 스테이지 4 `rooftop_scarf` T7 뒤 바닥 웅덩이·공 (#1584 F8).
// - F8-b: 관이 열리고 대야가 아직 탱크 위면(`pipe.open` + `basin.down` false) `pipe` 클릭 상자가 바닥 웅덩이·공 그림을 다 덮는다.
//   묶음 2-2에서 바닥 공을 세 번 눌러 세 번 다 침묵(걷기만)이었다. ADR-0007 3-1 "검은 테두리 = 눌러 볼 수 있다".
// - 라벨은 그 상태에서도 `pipe_open`(しずくの出るパイプ)이다. 이름은 상자와 같은 첫 일치 변형에서만 오니(결정 cb3d5e86),
//   새 변형에 `name`이 빠지면 막 뚫린 관이 `つまったパイプ`로 돌아간다(Kai #1584 F8-b 줄 순서 표).
// - 대야가 떨어지면(`basin.down`) 원래 상자로 돌아가 바닥 대야 상자와 안 겹친다.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hotspotBox, hotspotNameId } from '../../src/core/interact';
import { initialState } from '../../src/core/puzzle/step';
import type { PuzzleState, ScreenData } from '../../src/core/puzzle/types';
import type { HitBox } from '../../src/core/hit';

type Img = { get(x: number, y: number): number };
type Art = { Image: new (w: number, h: number) => Img; EMPTY: number; W: number; H: number; floorSpill: (img: Img) => void };
// 그림 코드는 타입이 없는 .mjs라 경로를 변수로 둬서 동적으로 읽는다(tests/art/sprites.test.ts와 같음)
const loadArt = async (): Promise<Art> => {
  const p = '../../art/lib/pixel.mjs', s = '../../art/scenes/rooftop_scarf.mjs', w = '../../art/scenes/rooftop_scarf.water.mjs';
  const [pixel, scene, water] = (await Promise.all([import(p), import(s), import(w)])) as [Pick<Art, 'Image' | 'EMPTY'>, Pick<Art, 'W' | 'H'>, Pick<Art, 'floorSpill'>];
  return { ...pixel, ...scene, ...water };
};

const ROOT = join(import.meta.dirname, '..', '..');
const screen = JSON.parse(readFileSync(join(ROOT, 'content', 'screens', 'rooftop_scarf.json'), 'utf8')) as ScreenData;
const withFlags = (flags: Record<string, boolean>): PuzzleState => {
  const p = initialState(screen);
  return { ...p, flags: { ...p.flags, ...flags } };
};
const inside = (b: HitBox, x: number, y: number) => x >= b.left && x < b.left + b.width && y >= b.top && y < b.top + b.height;
const overlap = (a: HitBox, b: HitBox) =>
  a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

describe('rooftop_scarf T7 뒤 바닥 웅덩이·공 (#1584 F8)', () => {
  const t7 = withFlags({ 'pipe.open': true, 'basin.down': false });

  it('관 클릭 상자가 바닥 웅덩이·공 그림 픽셀을 다 덮는다', async () => {
    const { Image, EMPTY, W, H, floorSpill } = await loadArt();
    const box = hotspotBox(screen, t7, 'pipe');
    expect(box).not.toBeNull();
    const img = new Image(W, H);
    floorSpill(img);
    const out: string[] = [];
    let n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (img.get(x, y) === EMPTY) continue;
      n++;
      if (!inside(box!, x, y)) out.push(`${x},${y}`);
    }
    expect(n).toBeGreaterThan(0);
    expect(out).toEqual([]);
  });

  it('그 상태 라벨은 pipe_open이다(つまったパイプ로 안 돌아감)', () => {
    expect(hotspotNameId(screen, t7, 'pipe')).toBe('pipe_open');
  });

  it('대야가 떨어지면 원래 상자로 돌아가 바닥 대야 상자와 안 겹친다', () => {
    const down = withFlags({ 'pipe.open': true, 'basin.down': true });
    const pipe = hotspotBox(screen, down, 'pipe');
    const basin = hotspotBox(screen, down, 'basin');
    expect(pipe).toEqual({ left: 222, top: 184, width: 24, height: 24 });
    expect(basin).not.toBeNull();
    expect(overlap(pipe!, basin!)).toBe(false);
    expect(hotspotNameId(screen, down, 'pipe')).toBe('pipe_open');
  });
});
