// 성질 효과 시트 검사 (#1053, ADR-1031 5절, 특기 성질 표 #1052 5절). 시트는 node art/build.mjs로 만든다(--check는 sprites.test.ts가 돈다).
// - 젖음·따뜻함·반짝·바람이 2칸씩(공통 새 칸 8), ms 수 = 칸 수, 칸은 이미지 안이고 서로 겹치지 않는다
// - 효과라 외곽선(ink) 없음(ADR-0007 결정 3-1)
// - 빨래방 명도 띠 네 개(dusk / cotton / plum / woodL, 띠 결정 2026-11-23) 위에서 칸마다 효과 픽셀의 40% 이상이 띠와 명도 차 30 이상
//   (두 단 짝: 밝은 벽에서는 어두운 단, 바닥에서는 밝은 단이 읽힌다. 한 단만 남기면 어느 띠에서 반쯤 사라진다)

import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { decodeIndexed } from './png';
import { isStillProp, parsePropFxMeta, propPlace } from '../../src/core/propFx';

const ROOT = join(import.meta.dirname, '..', '..');
type Anim = { frames: [number, number, number, number][]; ms: number[]; loop: boolean; anchor: [number, number]; pin: string };
const meta = JSON.parse(readFileSync(join(ROOT, 'public', 'ui', 'prop-fx.json'), 'utf8')) as { image: string; anims: Record<string, Anim> };
const png = decodeIndexed(readFileSync(join(ROOT, 'public', 'ui', meta.image)));
const hex = readFileSync(join(ROOT, 'docs', 'design', 'art', 'bosong-32.hex'), 'utf8').split('\n').map((l) => l.trim()).filter(Boolean);
const rgb = (i: number) => [0, 2, 4].map((o) => parseInt(hex[i]!.slice(o, o + 2), 16)) as [number, number, number];
const luma = ([r, g, b]: [number, number, number]) => 0.299 * r + 0.587 * g + 0.114 * b;
// 보송 인덱스: ink 0, plum 1, dusk 2, cotton 5, woodL 12
const BANDS = { dusk: luma(rgb(2)), cotton: luma(rgb(5)), plum: luma(rgb(1)), woodL: luma(rgb(12)) };
const INK = rgb(0);

function pixels([x0, y0, w, h]: [number, number, number, number]) {
  const out: [number, number, number][] = [];
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++) {
      const i = (y * png.width + x) * 4;
      if (png.rgba[i + 3]! > 0) out.push([png.rgba[i]!, png.rgba[i + 1]!, png.rgba[i + 2]!]);
    }
  return out;
}

describe('prop-fx sheet', () => {
  it('젖음·따뜻함·반짝·바람이 2칸씩, ms 수 = 칸 수, 기준점이 칸 안', () => {
    expect(Object.keys(meta.anims).sort()).toEqual(['shine', 'warm', 'wet', 'wind', 'wind_column', 'wind_up']);
    for (const [name, a] of Object.entries(meta.anims)) {
      expect(a.frames.length, name).toBe(2);
      expect(a.ms.length, name).toBe(a.frames.length);
      expect(['bottom', 'top', 'top-right', 'source']).toContain(a.pin);
      for (const [, , w, h] of a.frames) {
        expect(a.anchor[0], name).toBeLessThanOrEqual(w);
        expect(a.anchor[1], name).toBeLessThanOrEqual(h);
      }
    }
  });

  it('칸은 이미지 안이고 서로 겹치지 않는다', () => {
    const all = Object.values(meta.anims).flatMap((a) => a.frames);
    for (const [x, y, w, h] of all) {
      expect(x + w).toBeLessThanOrEqual(png.width);
      expect(y + h).toBeLessThanOrEqual(png.height);
    }
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) {
        const [a, b] = [all[i]!, all[j]!];
        const apart = a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1];
        expect(apart, `${a} / ${b}`).toBe(true);
      }
  });

  it('칸마다 그림이 있고 ink 외곽선이 없다', () => {
    for (const [name, a] of Object.entries(meta.anims))
      a.frames.forEach((f, k) => {
        const px = pixels(f);
        expect(px.length, `${name} ${k}`).toBeGreaterThan(0);
        expect(px.some(([r, g, b]) => r === INK[0] && g === INK[1] && b === INK[2]), `${name} ${k} ink`).toBe(false);
      });
  });

  it('빨래방 명도 띠 네 개 위에서 칸마다 효과 픽셀 40% 이상이 명도 차 30 이상', () => {
    for (const [name, a] of Object.entries(meta.anims))
      a.frames.forEach((f, k) => {
        const px = pixels(f).map(luma);
        for (const [band, y] of Object.entries(BANDS)) {
          const share = px.filter((v) => Math.abs(v - y) >= 30).length / px.length;
          expect(share, `${name} ${k} on ${band}`).toBeGreaterThanOrEqual(0.4);
        }
      });
  });
});

// 형식 기록 18절(개정 15): 물건 시트 모습 줄의 `prop`은 이 시트의 반복 효과이고 물건 상자 자리(pin ≠ source)다.
// 빌드(art/scene-build.mjs)는 이 시트를 같은 실행에서 만들어서 이름 확인을 여기서 한다.
describe('물건 시트의 prop 이름', () => {
  const scenes = readdirSync(join(ROOT, 'public', 'scenes')).filter((f) => f.endsWith('-objects.json'));
  it.each(scenes)('%s', (file) => {
    const m = JSON.parse(readFileSync(join(ROOT, 'public', 'scenes', file), 'utf8')) as { objects: { key: string; default?: { prop?: string }; states?: { prop?: string }[] }[] };
    for (const o of m.objects)
      for (const p of [o.default, ...(o.states ?? [])]) {
        if (p?.prop === undefined) continue;
        const a = meta.anims[p.prop];
        expect(a, `${file} ${o.key} prop '${p.prop}'`).toBeDefined();
        expect(a!.loop && a!.pin !== 'source', `${file} ${o.key} prop '${p.prop}'는 반복·물건 자리 효과만`).toBe(true);
      }
  });
});

// 시트 메타 해석·자리 검사(src/core/propFx.test.ts에서 옮김. core는 public/ui를 import하지 못한다, ADR-0004).
describe('prop-fx 메타 해석 (형식 기록 18절)', () => {
  const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
  const META = parsePropFxMeta(clone(meta));
  const box = { left: 156, top: 232, width: 32, height: 12 };

  it('커밋된 시트를 읽고, 모습 줄에 얹을 수 있는 건 wet·warm·shine(바람은 연출 몫)', () => {
    const still = Object.entries(META.anims).filter(([, a]) => isStillProp(a)).map(([n]) => n).sort();
    expect(still).toEqual(['shine', 'warm', 'wet']);
  });

  it('모양이 틀리면 던진다', () => {
    const bad = clone(meta) as unknown as { anims: { wet: { pin: string } } };
    bad.anims.wet.pin = 'left';
    expect(() => parsePropFxMeta(bad)).toThrow("anims['wet']");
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
