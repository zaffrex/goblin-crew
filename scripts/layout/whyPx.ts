// "왜" 관문 그림 줄 재기(#1181). 정답 길(`solution`)을 진짜 `step`으로 따라가며, 행동마다 앞뒤 퍼즐 플래그로
// 멈춘 물건 그림만 합성해 바뀐 픽셀을 센다. 배경·캐릭터·효과 자리·loop·지나가는 anim은 안 그린다.
// 그래서 숫자는 "행동 뒤에 화면에 남은 변화"다. 원인이 사라지는 고리(보풀이 날아감)는 그 원인도 같이 잡힌다.
// 판정은 하지 않는다. 크기·두께·누른 대상과의 거리·화면 끝까지 거리를 사람이 고리 표 "그림 줄"에 옮긴다.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { decodeIndexed } from '../../tests/art/png';
import { initialState, step } from '../../src/core/puzzle/step';
import { hotspotPresent, type Action, type Box, type CharactersData, type PuzzleEvent, type PuzzleState, type ScreenData } from '../../src/core/puzzle/types';
import { SCREEN_H, SCREEN_W } from '../../src/core/puzzle/validate';
import { isFxObject, objectOf, parseSceneArt, pictureOf, sceneDraws, type SceneArtMeta } from '../../src/core/sceneArt';

type Flags = Readonly<Record<string, boolean>>;
export interface Rgba {
  width: number;
  height: number;
  rgba: Uint8ClampedArray;
}

/** 바뀐 픽셀 덩어리 하나. 3px 안으로 붙은 덩어리는 합친다. */
export interface Part {
  box: Box;
  px: number;
}

export interface StepPx {
  /** 1부터. */
  n: number;
  action: Action;
  ruleId?: string;
  /** 누른 대상 상자(행동 전 첫 일치 `variants`). spot이면 spot 상자, 없으면 null. */
  target: Box | null;
  /** 바뀐 픽셀 수: 있던 그림이 사라짐 / 없던 곳에 생김 / 색이 바뀜. */
  gone: number;
  added: number;
  recolored: number;
  /** 바뀐 픽셀 전체 상자. 없으면 null. */
  box: Box | null;
  /** 큰 순서 덩어리. */
  parts: Part[];
  /** 누른 대상 상자와 바뀐 상자 사이 빈 거리(px, 겹치면 0). */
  gap: number | null;
  /** 바뀐 상자에서 화면 끝까지 가장 짧은 거리(px). */
  edge: number | null;
  /** 지나가는 연출 `<대상>.<이름>`(멈춘 그림에는 안 남는 것). */
  anims: string[];
  /** 멈춘 모드가 바뀐 효과 자리 `<키> <앞>→<뒤>`(물줄기 등, 픽셀은 안 센다). */
  fx: string[];
  /** 쭉이 손 앞 → 뒤(바뀔 때만). */
  hands?: [string | null, string | null];
  /**
   * 멈춘 모습 줄 `prop`(성질 효과, 형식 18절)이 바뀐 물건 `<키> <앞>→<뒤>`(없으면 `—`). 효과는 픽셀로 안 세서
   * 그림이 같아도 젖음·김·반짝이 붙거나 빠진 고리는 여기서만 보인다(#1187 Luna 제안 1).
   */
  props: string[];
  /**
   * 누른 대상 물건의 행동 전 멈춘 그림만 합성한 덩어리(C류: 원인이 처음부터 있어 바뀐 픽셀이 0인 고리, #1187 Luna 제안 2).
   * 대상 물건이 시트에 없거나 안 그리면 null. 효과 자리는 빼고, 앞판(`overlay`)은 그 물건으로 보이니 넣는다.
   * 대상 물건이 그린 칸만 잰다. 원인이 이웃 물건 그림에 있으면(빨래방 10 틈 = `shutter` 판 아래 끝)
   * 이 칸은 원인이 아니라 그 물건(열쇠 패 29×8) 크기다. 그런 고리는 그림 줄 손 측정으로 본다(#1193 Luna).
   */
  targetArt: { box: Box; px: number; parts: Part[] } | null;
}

/**
 * 퍼즐 플래그대로 멈춘 물건 그림을 화면 크기 버퍼에 합성한다. back → overlays(sortY) → front, 효과 자리는 뺀다.
 * 쭉이 손에 든 물건은 엔진처럼 제자리에서 뺀다(`scene.ts` `artAbsent`). 장대 끝 그림은 캐릭터 쪽이라 안 그린다.
 */
export function restingPicture(meta: SceneArtMeta, sheet: Rgba, screen: ScreenData, flags: Flags, hands?: string, only?: string): Uint8ClampedArray {
  const draws = sceneDraws(meta, {
    flagsOf: () => flags,
    playing: null,
    clockMs: 0,
    absent: (key) => {
      const o = meta.objects.find((x) => x.key === key);
      if (!o || isFxObject(o) || o.ids.length === 0) return false;
      return o.ids.every((id) => id === hands || (Object.hasOwn(screen.hotspots, id) && !hotspotPresent(screen, flags, id)));
    },
  });
  const out = new Uint8ClampedArray(SCREEN_W * SCREEN_H * 4);
  // `only`: 그 물건 키가 그린 칸만(앞판 포함). 대상 그림 두께 칸용.
  const frames =
    only !== undefined
      ? (draws.byObject[only] ?? [])
      : [
          ...draws.back.filter((d): d is number => typeof d === 'number'),
          ...[...draws.overlays].sort((a, b) => a.sortY - b.sortY).map((o) => o.frame),
          ...draws.front,
        ];
  for (const i of frames) {
    const f = meta.frames[i];
    if (!f) continue;
    const [sx, sy, w, h] = f.src;
    for (let y = 0; y < h; y++) {
      const oy = f.at[1] + y;
      if (oy < 0 || oy >= SCREEN_H) continue;
      for (let x = 0; x < w; x++) {
        const ox = f.at[0] + x;
        if (ox < 0 || ox >= SCREEN_W) continue;
        const s = ((sy + y) * sheet.width + sx + x) * 4;
        if (sheet.rgba[s + 3] === 0) continue;
        const d = (oy * SCREEN_W + ox) * 4;
        out[d] = sheet.rgba[s]!;
        out[d + 1] = sheet.rgba[s + 1]!;
        out[d + 2] = sheet.rgba[s + 2]!;
        out[d + 3] = 255;
      }
    }
  }
  return out;
}

const MERGE = 3;

/** 두 합성 그림의 차이. */
export function diffPictures(a: Uint8ClampedArray, b: Uint8ClampedArray): Pick<StepPx, 'gone' | 'added' | 'recolored' | 'box' | 'parts'> {
  let gone = 0;
  let added = 0;
  let recolored = 0;
  const mask = new Uint8Array(SCREEN_W * SCREEN_H);
  for (let i = 0; i < mask.length; i++) {
    const p = i * 4;
    const ao = a[p + 3]! > 0;
    const bo = b[p + 3]! > 0;
    if (!ao && !bo) continue;
    if (ao && !bo) gone++;
    else if (!ao && bo) added++;
    else if (a[p] !== b[p] || a[p + 1] !== b[p + 1] || a[p + 2] !== b[p + 2]) recolored++;
    else continue;
    mask[i] = 1;
  }
  // 덩어리: 8방향으로 이은 뒤, 상자 사이가 MERGE px 안이면 합친다.
  const seen = new Uint8Array(mask.length);
  let parts: (Part & { x2: number; y2: number })[] = [];
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || seen[i]) continue;
    const stack = [i];
    seen[i] = 1;
    let x1 = SCREEN_W, y1 = SCREEN_H, x2 = -1, y2 = -1, px = 0;
    while (stack.length) {
      const j = stack.pop()!;
      const x = j % SCREEN_W;
      const y = (j - x) / SCREEN_W;
      px++;
      x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= SCREEN_W || ny >= SCREEN_H) continue;
          const k = ny * SCREEN_W + nx;
          if (mask[k] && !seen[k]) {
            seen[k] = 1;
            stack.push(k);
          }
        }
      }
    }
    parts.push({ box: [x1, y1, x2 - x1 + 1, y2 - y1 + 1], px, x2, y2 });
  }
  for (let merged = true; merged; ) {
    merged = false;
    outer: for (let i = 0; i < parts.length; i++) {
      for (let j = i + 1; j < parts.length; j++) {
        const p = parts[i]!;
        const q = parts[j]!;
        if (boxGap(p.box, q.box) > MERGE) continue;
        const x1 = Math.min(p.box[0], q.box[0]);
        const y1 = Math.min(p.box[1], q.box[1]);
        const x2 = Math.max(p.x2, q.x2);
        const y2 = Math.max(p.y2, q.y2);
        parts[i] = { box: [x1, y1, x2 - x1 + 1, y2 - y1 + 1], px: p.px + q.px, x2, y2 };
        parts = parts.filter((_, k) => k !== j);
        merged = true;
        break outer;
      }
    }
  }
  const sorted = parts.map(({ box, px }) => ({ box, px })).sort((p, q) => q.px - p.px);
  return { gone, added, recolored, box: unionBox(sorted.map((p) => p.box)), parts: sorted };
}

/** 두 상자 사이 빈 거리(겹치거나 맞닿으면 0). 가로·세로 빈칸의 유클리드 거리, 반올림. */
export function boxGap(a: Box, b: Box): number {
  const dx = Math.max(0, a[0] - (b[0] + b[2]), b[0] - (a[0] + a[2]));
  const dy = Math.max(0, a[1] - (b[1] + b[3]), b[1] - (a[1] + a[3]));
  return Math.round(Math.hypot(dx, dy));
}

function unionBox(boxes: Box[]): Box | null {
  if (boxes.length === 0) return null;
  const x1 = Math.min(...boxes.map((b) => b[0]));
  const y1 = Math.min(...boxes.map((b) => b[1]));
  const x2 = Math.max(...boxes.map((b) => b[0] + b[2]));
  const y2 = Math.max(...boxes.map((b) => b[1] + b[3]));
  return [x1, y1, x2 - x1, y2 - y1];
}

const edgeOf = (b: Box): number => Math.min(b[0], b[1], SCREEN_W - (b[0] + b[2]), SCREEN_H - (b[1] + b[3]));

/** 대상 상자: 핫스팟은 행동 전 플래그의 첫 일치 `variants` 상자, spot은 spot 상자. */
export function targetBox(screen: ScreenData, flags: Flags, id: string): Box | null {
  const h = screen.hotspots[id];
  if (h) {
    const v = h.variants?.find((x) => Object.entries(x.when.flags).every(([k, want]) => (flags[k] ?? false) === want));
    return v?.box ?? h.box;
  }
  return screen.spots[id]?.box ?? null;
}

const EMPTY = new Uint8ClampedArray(SCREEN_W * SCREEN_H * 4);

/** 대상 ID를 맡은 그림 물건의 지금 멈춘 그림 덩어리. 그 물건이 없거나 안 그리면 null. */
export function targetArt(meta: SceneArtMeta, sheet: Rgba, screen: ScreenData, flags: Flags, target: string, hands?: string): StepPx['targetArt'] {
  const o = objectOf(meta, target);
  if (!o) return null;
  const d = diffPictures(EMPTY, restingPicture(meta, sheet, screen, flags, hands, o.key));
  return d.box ? { box: d.box, px: d.added, parts: d.parts } : null;
}

/** 멈춘 모습 줄 `prop`이 바뀐 그림 물건 `<키> <앞>→<뒤>`. */
export function propChanges(meta: SceneArtMeta, before: Flags, after: Flags): string[] {
  return meta.objects.flatMap((o) => {
    if (isFxObject(o)) return [];
    const a = pictureOf(o, before).prop ?? null;
    const b = pictureOf(o, after).prop ?? null;
    return a === b ? [] : [`${o.key} ${a ?? '—'}→${b ?? '—'}`];
  });
}

/** 정답 길 행동마다 그림 변화를 잰다. `invalid`가 나오면 던진다(정답 길이 깨진 화면). */
export function whyPx(screen: ScreenData, meta: SceneArtMeta, sheet: Rgba, characters?: CharactersData): StepPx[] {
  let s: PuzzleState = initialState(screen);
  let pic = restingPicture(meta, sheet, screen, s.flags, s.hands);
  return (screen.solution ?? []).map((action, i) => {
    const target = targetBox(screen, s.flags, action.target);
    const r = step(screen, s, action, characters);
    if (r.source === 'invalid') throw new Error(`${screen.id} solution[${i}] invalid`);
    const next = restingPicture(meta, sheet, screen, r.state.flags, r.state.hands);
    const d = diffPictures(pic, next);
    const row: StepPx = {
      n: i + 1,
      action,
      ...(r.ruleId ? { ruleId: r.ruleId } : {}),
      target,
      ...d,
      gap: target && d.box ? boxGap(target, d.box) : null,
      edge: d.box ? edgeOf(d.box) : null,
      fx: meta.objects.flatMap((o) => {
        if (!isFxObject(o)) return [];
        const a = pictureOf(o, s.flags).mode;
        const b = pictureOf(o, r.state.flags).mode;
        return a === b ? [] : [`${o.key} ${a}→${b}`];
      }),
      anims: r.events.filter((e): e is Extract<PuzzleEvent, { type: 'anim' }> => e.type === 'anim').map((e) => `${e.target}.${e.name}`),
      props: propChanges(meta, s.flags, r.state.flags),
      targetArt: targetArt(meta, sheet, screen, s.flags, action.target, s.hands),
    };
    if ((s.hands ?? null) !== (r.state.hands ?? null)) row.hands = [s.hands ?? null, r.state.hands ?? null];
    s = r.state;
    pic = next;
    return row;
  });
}

/** 화면 ID → 화면 JSON·시트 메타·시트 PNG·캐릭터. 시트가 없는 화면(그림 전)은 null. */
export function loadWhyPx(id: string, root = '.'): StepPx[] | null {
  const screen = JSON.parse(readFileSync(join(root, 'content/screens', `${id}.json`), 'utf8')) as ScreenData;
  let metaRaw: unknown;
  try {
    metaRaw = JSON.parse(readFileSync(join(root, 'public/scenes', `${id}-objects.json`), 'utf8'));
  } catch {
    return null;
  }
  const meta = parseSceneArt(metaRaw);
  const sheet = decodeIndexed(readFileSync(join(root, 'public/scenes', meta.image)));
  const characters = JSON.parse(readFileSync(join(root, 'content/characters.json'), 'utf8')) as CharactersData;
  return whyPx(screen, meta, sheet, characters);
}
