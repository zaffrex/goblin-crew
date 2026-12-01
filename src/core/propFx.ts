// 성질 효과 시트(prop-fx) 메타 해석과 붙일 자리 계산 (ADR-1031 5절, 그림 결정 682a4a40, 형식 기록 18절 개정 15).
// 시트·메타는 Luna(`art/ui/prop-fx.mjs` → `public/ui/prop-fx.{png,json}`)가 만든다. 그리기는 engine/propFx.ts.
// 순수 로직이다.
//
// - 물건 모습 줄(`ScenePicture.prop`)이 효과 이름을 적으면, 엔진은 그 모습이 그려진 상자에 효과 칸의 `anchor`를 `pin` 자리로 맞춰 얹는다.
// - 얹을 수 있는 효과는 반복(`loop: true`)이고 `pin`이 물건 상자 자리(`bottom`·`top`·`top-right`)인 것뿐이다.
//   바람(`wind`, `pin: source`, 한 번)은 부는 쪽 부리를 알아야 해서 모습 줄에 못 붙인다(연출 쪽 몫).

export type PropPin = 'bottom' | 'top' | 'top-right' | 'source';
export type Rect = [number, number, number, number];

export interface PropFxAnim {
  frames: Rect[];
  ms: number[];
  loop: boolean;
  anchor: [number, number];
  pin: PropPin;
}

export interface PropFxMeta {
  image: string;
  anims: Record<string, PropFxAnim>;
}

const PINS: readonly PropPin[] = ['bottom', 'top', 'top-right', 'source'];
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const isRect = (v: unknown): v is Rect => Array.isArray(v) && v.length === 4 && v.every(isInt);

/** 메타 JSON을 검사한다. 틀리면 던진다 → 엔진은 효과를 안 그린다(물건 그림은 그대로). */
export function parsePropFxMeta(raw: unknown): PropFxMeta {
  const m = raw as Partial<PropFxMeta>;
  if (typeof m !== 'object' || m === null || typeof m.image !== 'string' || typeof m.anims !== 'object' || m.anims === null) throw new Error('image·anims 없음');
  for (const [name, a] of Object.entries(m.anims)) {
    const ok =
      Array.isArray(a?.frames) &&
      a.frames.length > 0 &&
      a.frames.every(isRect) &&
      Array.isArray(a.ms) &&
      a.ms.length === a.frames.length &&
      a.ms.every((v) => isInt(v) && v > 0) &&
      typeof a.loop === 'boolean' &&
      Array.isArray(a.anchor) &&
      a.anchor.length === 2 &&
      a.anchor.every(isInt) &&
      PINS.includes(a.pin);
    if (!ok) throw new Error(`anims['${name}'] 모양`);
  }
  return m as PropFxMeta;
}

/** 모습 줄에 얹을 수 있는 효과인가(반복 + 물건 상자 자리). `tests/art/prop-fx.test.ts`가 배포 시트 전부를 같은 규칙으로 본다(빌드는 문자열인지만 본다). */
export function isStillProp(a: PropFxAnim | undefined): a is PropFxAnim {
  return a !== undefined && a.loop && a.pin !== 'source';
}

/** 물건 상자에서 `pin` 자리 점(화면 좌표). */
export function pinPoint(pin: Exclude<PropPin, 'source'>, box: { left: number; top: number; width: number; height: number }): { x: number; y: number } {
  const cx = box.left + Math.floor(box.width / 2);
  if (pin === 'bottom') return { x: cx, y: box.top + box.height };
  if (pin === 'top') return { x: cx, y: box.top };
  return { x: box.left + box.width, y: box.top };
}

/** 반복 시간표의 지금 칸 번호. */
function loopIndex(ms: readonly number[], t: number): number {
  const total = ms.reduce((a, b) => a + b, 0);
  let rest = ((t % total) + total) % total;
  for (let i = 0; i < ms.length; i++) {
    rest -= ms[i]!;
    if (rest < 0) return i;
  }
  return ms.length - 1;
}

/**
 * 효과 `name`을 물건 그림 상자 `box`에 얹을 칸(시트 자르기 `src`)과 왼쪽 위(`x`·`y`, 화면 좌표). `ms`는 그 모습이 된 뒤 지난 시간.
 * 시트에 없거나 얹을 수 없는 효과면 null.
 */
export function propPlace(
  meta: PropFxMeta,
  name: string,
  box: { left: number; top: number; width: number; height: number },
  ms: number,
): { src: Rect; x: number; y: number } | null {
  const a = meta.anims[name];
  if (!isStillProp(a)) return null;
  const src = a.frames[loopIndex(a.ms, ms)]!;
  const p = pinPoint(a.pin as Exclude<PropPin, 'source'>, box);
  return { src, x: p.x - a.anchor[0], y: p.y - a.anchor[1] };
}

/**
 * 부는 쪽에서 나가는 한 번짜리 효과(`pin: source`, 지금은 바람 `wind`, #1157)인가. 모습 줄에는 못 붙이고 show의 `fx` 줄로만 뜬다.
 * 시트에 없거나 반복 효과면 null.
 */
export function sourceFx(meta: PropFxMeta | undefined, name: string): PropFxAnim | null {
  const a = meta?.anims[name];
  return a !== undefined && a.pin === 'source' && !a.loop ? a : null;
}

/**
 * 바람 다음 줄이 겹쳐 시작하는 칸(#1157, Luna 그림 조건 #1156): 칸 1 = 퍼짐. 원인(바람이 퍼짐)과 결과(보풀 날림)가 같은 틱이다.
 * 칸이 하나뿐인 효과면 0번 칸(효과 시작)이다.
 */
export const SOURCE_CUE_FRAME = 1;

/** 그 칸이 시작되는 시각(ms, 효과 시작 기준). */
export function sourceCueMs(a: PropFxAnim): number {
  const k = Math.min(SOURCE_CUE_FRAME, a.frames.length - 1);
  return a.ms.slice(0, k).reduce((x, y) => x + y, 0);
}

/** 효과 전체 길이(ms). */
export function sourceTotalMs(a: PropFxAnim): number {
  return a.ms.reduce((x, y) => x + y, 0);
}

/**
 * 부는 쪽 점 `at`(부리 점, 픽셀 경계)에 효과 칸을 놓는 자리. 시트 칸은 오른쪽으로 부는 그림이고, 왼쪽이면 `anchor` x로 뒤집는다
 * (그림 결정 682a4a40): 뒤집은 칸에서 anchor는 칸 왼쪽에서 `w − anchor x`에 온다. `ms`는 효과 시작 뒤 지난 시간이고, 다 지났으면 null.
 */
export function sourcePlace(
  meta: PropFxMeta,
  name: string,
  at: { x: number; y: number; facing: 1 | -1 },
  ms: number,
): { src: Rect; x: number; y: number; flip: boolean } | null {
  const a = sourceFx(meta, name);
  if (!a || ms < 0) return null;
  let rest = ms;
  let i = 0;
  for (; i < a.frames.length; i++) {
    rest -= a.ms[i]!;
    if (rest < 0) break;
  }
  if (i >= a.frames.length) return null;
  const src = a.frames[i]!;
  const w = src[2];
  const flip = at.facing === -1;
  const ax = flip ? w - a.anchor[0] : a.anchor[0];
  return { src, x: Math.round(at.x - ax), y: Math.round(at.y - a.anchor[1]), flip };
}
