// 화면 배경·물건 시트 로드와 그리기 (#157 10절 2단계). 고르기(무엇을 그리나)는 core/sceneArt.ts.
// 메타 JSON은 빌드 때 `public/scenes/*-objects.json`을 모아 번들에 넣는다(engine/sprites.ts와 같은 방식).
// 배경 PNG는 메타 `bg`가 있을 때만 요청한다. draft 배경은 내보내지 않으므로 404(M1 판정 A4)가 나지 않는다.
// 이미지 로드 전·실패면 그리지 않고 false → main.ts가 임시 방·상자를 그린다(형식 기록 9절 폴백).

import { alphaMask, type AlphaMask } from '../core/alpha';
import { linePixels, parseSceneArt, type SceneArtMeta, type TetherLine } from '../core/sceneArt';
import type { Nudge } from '../core/fxShape';
import { BOSONG_32, fxParticles, type FxParticle, type SceneFxDraw } from '../core/sceneFx';
import { assetUrl } from './assets';
import { buildOutlined } from './outline';
import { readRgba } from './pixels';

export interface SceneArt {
  meta: SceneArtMeta;
  /** 물건 시트. 다 읽히면 `objectsReady`. */
  objects: HTMLImageElement;
  objectsReady: boolean;
  /** 프레임마다 호버 외곽선을 칠한 시트(10-1절). 시트가 읽힐 때 한 번 만든다. 못 만들면 null(외곽선 없음). */
  outlined: HTMLCanvasElement | null;
  /** 물건 시트 알파(설계 2-1절 "물건 그림 아래 깔린 칸", #736). 시트가 읽힐 때 한 번 만든다. 못 읽었으면 null(덮개 없음). */
  alpha: AlphaMask | null;
  /** 배경. 메타에 `bg`가 없으면 null. */
  bg: HTMLImageElement | null;
  bgReady: boolean;
}

const RAW = import.meta.glob<unknown>('../../public/scenes/*-objects.json', { eager: true, import: 'default' });

/** 화면 ID → 메타. 형식이 틀린 메타는 경고만 남기고 뺀다(그 화면은 임시 그림). 이미지는 아직 읽지 않는다. */
const METAS = new Map<string, SceneArtMeta>();
for (const [path, raw] of Object.entries(RAW)) {
  try {
    const meta = parseSceneArt(raw);
    METAS.set(meta.screen, meta);
  } catch (e) {
    console.warn(`${path}: ${(e as Error).message}`);
  }
}

/** 그 화면의 그림 메타(동기, 번들에 들어 있음). 장면 로직(busy 길이·보이는 플래그)에 넘긴다. */
export function sceneArtMeta(screenId: string): SceneArtMeta | null {
  return METAS.get(screenId) ?? null;
}

function load(path: string, onReady: () => void): HTMLImageElement {
  const image = new Image();
  image.onload = onReady;
  image.src = assetUrl(`scenes/${path}`);
  return image;
}

/** 그 화면의 이미지를 읽기 시작한다. 메타가 없으면 null. */
export function loadSceneArt(screenId: string): SceneArt | null {
  const meta = METAS.get(screenId);
  if (!meta) return null;
  const art: SceneArt = { meta, objects: null as unknown as HTMLImageElement, objectsReady: false, outlined: null, alpha: null, bg: null, bgReady: false };
  art.objects = load(meta.image, () => {
    art.outlined = buildOutlined(art.objects, meta.frames.map((f) => f.src));
    const px = readRgba(art.objects);
    art.alpha = px ? alphaMask(px.rgba, px.width, px.height) : null;
    art.objectsReady = true;
  });
  if (meta.bg)
    art.bg = load(meta.bg, () => {
      art.bgReady = true;
    });
  return art;
}

/** 배경 한 장. 읽혔으면 그리고 true. */
export function drawSceneBg(ctx: CanvasRenderingContext2D, art: SceneArt | null): boolean {
  if (!art?.bg || !art.bgReady) return false;
  ctx.drawImage(art.bg, 0, 0);
  return true;
}

/** 시트 프레임 하나를 제자리(`at`)에 그린다. `outlined`면 호버 외곽선 시트에서 자른다. 시트가 아직이면 아무것도 안 한다. */
export function drawSceneFrame(ctx: CanvasRenderingContext2D, art: SceneArt, frame: number, outlined = false, nudge: Nudge | undefined = undefined): void {
  if (!art.objectsReady) return;
  const f = art.meta.frames[frame];
  if (!f) return;
  const [sx, sy, w, h] = f.src;
  const source = outlined && art.outlined ? art.outlined : art.objects;
  ctx.drawImage(source, sx, sy, w, h, f.at[0] + (nudge?.dx ?? 0), f.at[1] + (nudge?.dy ?? 0), w, h);
}

/** 줄 선 색(그림 형식 20절): 시트 줄 꼬리와 같은 굵기 2, 위 `yelL`(16) · 아래 `yel`(15). */
const TETHER_TOP = BOSONG_32[16]!;
const TETHER_UNDER = BOSONG_32[15]!;

/**
 * 줄 선 하나(20절, 개정 19, #1711 H1)를 1px 칸으로 칠한다. 아래 줄을 먼저, 위 줄을 나중에 칠해 겹치는 픽셀은 위 색이 이긴다.
 * 반투명·안티앨리어싱 없음(ADR-0007). 시트가 아직이어도 그린다(줄 끝 물건이 임시 상자여도 이어짐은 보인다).
 */
export function drawTether(ctx: CanvasRenderingContext2D, line: TetherLine): void {
  const px = linePixels(line.from, line.to);
  ctx.fillStyle = TETHER_UNDER;
  for (const p of px) ctx.fillRect(p.x, p.y + 1, 1, 1);
  ctx.fillStyle = TETHER_TOP;
  for (const p of px) ctx.fillRect(p.x, p.y, 1, 1);
}

/** 칸 하나를 (x, y)에 정수 배율로 그린다(HUD 든 물건 배지, 6-4-6a절). 외곽선 없음. 시트가 아직이면 false. */
export function drawSceneFrameScaled(ctx: CanvasRenderingContext2D, art: SceneArt, frame: number, at: { x: number; y: number }, scale: number): boolean {
  if (!art.objectsReady) return false;
  const f = art.meta.frames[frame];
  if (!f) return false;
  const [sx, sy, w, h] = f.src;
  ctx.drawImage(art.objects, sx, sy, w, h, at.x, at.y, w * scale, h * scale);
  return true;
}

/**
 * 머리 위 칸(형식 기록 16절) 하나를 `headPlace` 자리에 그린다. `flip`이면 좌우로 뒤집는다(캐릭터가 왼쪽을 본다).
 * 외곽선은 없다(대상 아님). 시트가 아직이면 아무것도 안 한다.
 */
export function drawHeadFrame(ctx: CanvasRenderingContext2D, art: SceneArt, frame: number, at: { x: number; y: number; flip: boolean }): void {
  if (!art.objectsReady) return;
  const f = art.meta.frames[frame];
  if (!f) return;
  const [sx, sy, w, h] = f.src;
  if (!at.flip) {
    ctx.drawImage(art.objects, sx, sy, w, h, at.x, at.y, w, h);
    return;
  }
  ctx.save();
  ctx.translate(at.x + w, at.y);
  ctx.scale(-1, 1);
  ctx.drawImage(art.objects, sx, sy, w, h, 0, 0, w, h);
  ctx.restore();
}

/** 입자 fx(core/fxShape.ts `shapeParticles`: 물 입자, 글자 곁 흙먼지) 사각형을 팔레트 색으로 칠한다. */
export function drawParticles(ctx: CanvasRenderingContext2D, particles: readonly FxParticle[]): void {
  for (const p of particles) {
    ctx.fillStyle = BOSONG_32[p.color]!;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
}

/** 효과 자리 하나(형식 기록 11-4절): 입자 사각형을 팔레트 색으로 칠한다. 반투명·블렌드 없음(ADR-0007). */
export function drawSceneFx(ctx: CanvasRenderingContext2D, d: SceneFxDraw): void {
  drawParticles(ctx, fxParticles(d));
}
