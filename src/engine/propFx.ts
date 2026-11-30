// 성질 효과 시트(prop-fx) 로드와 그리기 (ADR-1031 5절, 형식 기록 18절 개정 15). 자리 계산은 core/propFx.ts.
// 메타 JSON은 번들에 넣고, 이미지는 assetUrl()로만 읽는다(fxText.ts와 같은 방식).
// 시트가 없거나 아직이면 아무것도 안 그린다. 효과는 덤이라 임시 그림을 두지 않는다(물건 그림·라벨 낱말이 성질을 먼저 말한다).

import raw from '../../public/ui/prop-fx.json';
import type { Loaded } from '../core/fallbacks';
import { parsePropFxMeta, propPlace, type PropFxMeta } from '../core/propFx';
import { assetUrl } from './assets';

interface PropSheet {
  meta: PropFxMeta;
  image: HTMLImageElement;
  ready: boolean;
}

function loadSheet(): PropSheet | null {
  let meta: PropFxMeta;
  try {
    meta = parsePropFxMeta(raw);
  } catch (e) {
    console.warn(`public/ui/prop-fx.json: ${(e as Error).message}`);
    return null;
  }
  const sheet: PropSheet = { meta, image: new Image(), ready: false };
  sheet.image.onload = () => {
    sheet.ready = true;
  };
  sheet.image.src = assetUrl(`ui/${meta.image}`);
  return sheet;
}

const SHEET = loadSheet();

/** 시트 상태(재생 도구용). */
export function propFxState(): Loaded {
  return !SHEET ? 'none' : SHEET.ready ? 'ready' : 'loading';
}

/** 효과 `name`을 물건 그림 상자 `box`에 얹는다. `ms`는 그 모습이 된 뒤 지난 시간. 그렸으면 true. */
export function drawPropFx(
  ctx: CanvasRenderingContext2D,
  name: string,
  box: { left: number; top: number; width: number; height: number },
  ms: number,
): boolean {
  if (!SHEET?.ready) return false;
  const p = propPlace(SHEET.meta, name, box, ms);
  if (!p) return false;
  const [sx, sy, w, h] = p.src;
  ctx.drawImage(SHEET.image, sx, sy, w, h, p.x, p.y, w, h);
  return true;
}
