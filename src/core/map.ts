// 깬 판 맵의 자리·썸네일·잠금 줄 판단(#792 3/3, 설계 `docs/design/title-and-map.md` 3절). DOM·캔버스를 모른다.
// 어느 카드가 깸/잠금인지, 누르면 무엇을 하는지는 `title.ts` `mapCards`·`mapPress`다. 여기는 그리는 숫자만.

/** 3절 표(내부 px). 목업 `docs/design/title-map-mock.mjs` `MAP`과 같은 숫자다. */
export const MAP_LAYOUT = {
  back: { x: 8, y: 8, w: 72, h: 28 },
  card: { w: 128, h: 100, y: 76, xs: [24, 176, 328] },
  /** 판이 4~6개일 때 두 줄(3-5절). 둘째 줄은 오른쪽 → 왼쪽(뱀 모양, 4번이 3번 바로 밑). 목업 `MAP2.rows`와 같다. */
  rows2: [
    { y: 44, xs: [24, 176, 328] },
    { y: 158, xs: [328, 176, 24] },
  ],
  thumb: { dx: 4, dy: 4, w: 120, h: 68 },
  name: { dy: 78, h: 16 },
  /** 깸 도장 보이는 16×16(외곽선 포함). 썸네일 오른쪽 위에서 2px 안쪽. */
  stamp: { size: 16, inset: 2 },
  /** 잠긴 카드 `？` 가운데. 썸네일 가운데와 같다. */
  locked: { y: 200, h: 14, w: 280 },
  /** 두 줄일 때 잠금 안내 줄 y(3-5절). y 200은 둘째 줄 `？`를 덮어서 돌아가기 버튼 높이로 올린다. */
  locked2Y: 15,
  /** 한 줄일 때 길 y(= 카드 가운데 76 + 50). 두 줄이면 각 줄 카드 가운데다(`mapPathDots`). */
  pathY: 126,
  /** 길 점 2×2, 6px 간격(3절 표). */
  dot: { size: 2, step: 6 },
} as const;

/** BOSONG-32 번호(3절 표 "0번 ink" 등). */
export const MAP_COLORS = { ink: 0, plum: 1, dusk: 2, lav: 3, lint: 4, cotton: 5, yel: 15 } as const;

/** 잠긴 카드 썸네일 위 ink 덮개(3-1절). 단서가 안 읽히는 진하기. */
export const MAP_LOCKED_DIM = 0.8;

/** 잠금 안내 줄이 떠 있는 시간(ms, 3-2절). 다른 잠긴 카드를 누르면 다시 센다. */
export const MAP_LOCKED_MS = 2000;

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** 카드 자리 수. 판이 이보다 많으면 `mapCardBox` null → `mapReady` false(동네 지도 2단계, 3-5절). */
export const MAP_MAX_CARDS = MAP_LAYOUT.rows2.reduce((n, r) => n + r.xs.length, 0);

/**
 * 판이 `n`개일 때 `k`번째 카드 상자(배포 순서). `n` ≤ 3이면 한 줄(3절 표), 4~6이면 두 줄 뱀 모양(3-5절).
 * 자리가 없으면(`n` > 6, `k`가 범위 밖) null. 그 판은 지금 그릴 자리가 없으니 맵이 아니라 설계부터 다시 본다.
 */
export function mapCardBox(k: number, n: number): Box | null {
  const c = MAP_LAYOUT.card;
  if (!Number.isInteger(k) || k < 0 || k >= n || n > MAP_MAX_CARDS) return null;
  if (n <= c.xs.length) return { left: c.xs[k]!, top: c.y, width: c.w, height: c.h };
  let i = k;
  for (const row of MAP_LAYOUT.rows2) {
    if (i < row.xs.length) return { left: row.xs[i]!, top: row.y, width: c.w, height: c.h };
    i -= row.xs.length;
  }
  return null;
}

/** 판이 `n`개일 때 잠금 안내 줄 y(내부 px). 한 줄 200, 두 줄 15(3-5절). */
export function mapLockedY(n: number): number {
  return n <= MAP_LAYOUT.card.xs.length ? MAP_LAYOUT.locked.y : MAP_LAYOUT.locked2Y;
}

/** 카드 안 썸네일 상자(내부 px). */
export function mapThumbBox(card: Box): Box {
  const t = MAP_LAYOUT.thumb;
  return { left: card.left + t.dx, top: card.top + t.dy, width: t.w, height: t.h };
}

/**
 * 깸 도장 시트 칸(20×20)을 놓을 왼쪽 위. 보이는 16×16이 썸네일 오른쪽 위 2px 안쪽에 오고,
 * 칸은 보이는 자리보다 (2, 2) 앞에서 시작한다(3-1절 "칸을 (sx − 2, sy − 2)에").
 */
export function mapStampAt(card: Box): { x: number; y: number } {
  const th = mapThumbBox(card);
  const { size, inset } = MAP_LAYOUT.stamp;
  const sx = th.left + th.width - size - inset;
  const sy = th.top + inset;
  return { x: sx - 2, y: sy - 2 };
}

/** 길 점 하나의 왼쪽 위(내부 px). 크기는 `MAP_LAYOUT.dot.size`. */
export interface Dot {
  x: number;
  y: number;
}

/**
 * 길 점(배포 순서의 이웃 카드 쌍 k → k+1 사이에만, 3절 표·3-5절). 목업 `drawMap`과 같은 셈이다.
 * - 같은 줄: 카드 가운데 y, x는 6px 눈금, 두 카드 양옆 2px는 비운다.
 * - 위아래(3번 → 4번): 카드 가운데 x − 1, 위 카드 아래 +3부터 6px마다, 아래 카드 위 −3 안.
 * 마지막 카드 뒤로는 잇지 않는다. 끝 카드가 `おしまい！`인데 길이 이어지면 둘이 반대로 말한다(#792).
 * "더 있다"는 잠긴 카드가 맡는다(3-1절).
 */
export function mapPathDots(cards: readonly Box[]): Dot[] {
  const { size, step } = MAP_LAYOUT.dot;
  const gap = 2;
  const out: Dot[] = [];
  for (let i = 0; i + 1 < cards.length; i++) {
    const a = cards[i]!;
    const b = cards[i + 1]!;
    if (a.top === b.top) {
      const y = a.top + a.height / 2;
      const lo = Math.min(a.left, b.left) + a.width + gap;
      const hi = Math.max(a.left, b.left) - gap;
      for (let x = Math.ceil(lo / step) * step; x < hi; x += step) out.push({ x, y });
    } else if (a.left === b.left) {
      const [up, down] = a.top < b.top ? [a, b] : [b, a];
      const x = up.left + up.width / 2 - size / 2;
      for (let y = up.top + up.height + 3; y + size <= down.top - 3; y += step) out.push({ x, y });
    }
  }
  return out;
}

/**
 * 썸네일 자르는 자리(3-3절): 그 판 시작 상태 장면의 왼쪽 위. 숫자는 `content/map.json` 한 곳에만 둔다(화면 데이터 밖).
 * 없거나 틀리면 `origin` null → 썸네일 자리를 dusk 한 색으로 칠한다(그림 전 화면과 같은 모양). 틀린 값은 `error`로 알린다(엔진이 경고).
 */
export function thumbOrigin(raw: unknown, screenId: string, scene: { width: number; height: number }): { origin: { x: number; y: number } | null; error: string | null } {
  const table = (raw as { thumbOrigin?: Record<string, unknown> } | null)?.thumbOrigin;
  const v = table?.[screenId];
  if (v === undefined) return { origin: null, error: null };
  const t = MAP_LAYOUT.thumb;
  const ok =
    Array.isArray(v) &&
    v.length === 2 &&
    v.every((n) => Number.isInteger(n)) &&
    (v[0] as number) >= 0 &&
    (v[1] as number) >= 0 &&
    (v[0] as number) + t.w <= scene.width &&
    (v[1] as number) + t.h <= scene.height;
  if (!ok) return { origin: null, error: `content/map.json thumbOrigin.${screenId}: [x, y] 정수이고 ${t.w}×${t.h}가 화면 안에 들어가야 합니다` };
  return { origin: { x: v[0] as number, y: v[1] as number }, error: null };
}

/** 잠금 안내 줄이 지금 떠 있나. `since`는 마지막으로 잠긴 카드를 누른 시각(ms), 없으면 null. */
export function mapLockedShown(since: number | null, now: number): boolean {
  return since !== null && now - since < MAP_LOCKED_MS;
}

/** 맵이 쓰는 글 키(설계 4절). 판 이름은 `<id>.map.name`. */
export const MAP_TEXT_KEYS = { back: 'ui.map.back', locked: 'ui.map.locked', button: 'ui.title.map' } as const;

/**
 * 맵 글이 다 있나. 없으면 타이틀에서 `マップ`를 뺀다(키 이름이 버튼·카드에 찍히는 판이 기본 링크로 나가지 않게).
 * 카드 자리(6개, 3-5절)보다 판이 많아도 뺀다(`mapCardBox` null).
 */
export function mapReady(text: Readonly<Record<string, string>>, order: readonly string[]): boolean {
  const has = (k: string): boolean => typeof text[k] === 'string' && text[k] !== '';
  return Object.values(MAP_TEXT_KEYS).every(has) && order.every((id, k) => has(`${id}.map.name`) && mapCardBox(k, order.length) !== null);
}
