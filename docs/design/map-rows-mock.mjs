// 깬 판 맵 두 줄 배치 목업 (#1716, 설계 docs/design/title-and-map.md 3-5절). 판 4~6개일 때 카드 자리를 본다.
// 실행: node docs/design/map-rows-mock.mjs
// 입력: public/scenes/<id>-bg.png + <id>-objects.{json,png}(시작 상태 장면 = 배경 + 화면 JSON 처음 플래그의 물건 모습),
//       content/map.json thumbOrigin, public/ui/hud-icons.* (깸 도장)
// 출력: docs/design/art/map-rows-mock-2x.png (960×1620 = 2배 맵 세 장을 위아래로: 판 4개 / 5개 / 6개)
// 글자는 그리지 않는다(막대 = 글자 예산 × 글자 크기). 빌드에 들어가지 않는 설계 자료다.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../..');
const PAL = readFileSync(join(HERE, 'art/bosong-32.hex'), 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)
  .map((h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);
const C = { ink: 0, plum: 1, dusk: 2, lav: 3, lint: 4, cotton: 5, white: 6, yel: 15 };
const W = 480, H = 270;
const THUMB = JSON.parse(readFileSync(join(ROOT, 'content/map.json'), 'utf8')).thumbOrigin;
// 배포 순서 세 판 + 스테이지 4·5·6(ADR-1635 끝에 붙임). 6은 그림 전이라 썸네일이 dusk 한 색이다.
const ORDER = ['magpie_nest', 'park_fountain', 'laundromat', 'rooftop_scarf', 'shop_tree', 'fish_alley'];

// ── 문서 숫자 (title-and-map.md 3-5절) ──
export const MAP2 = {
  back: { x: 8, y: 8, w: 72, h: 28 },
  card: { w: 128, h: 100 },
  /** 판 k번째 카드 왼쪽 위. 위 줄은 왼쪽 → 오른쪽, 아래 줄은 오른쪽 → 왼쪽(뱀 길). */
  slots: [[24, 44], [176, 44], [328, 44], [328, 156], [176, 156], [24, 156]],
  thumb: { dx: 4, dy: 4, w: 120, h: 68 },
  name: { dy: 78, h: 16 },
  stamp: { size: 16, inset: 2 },
  /** 잠금 안내 줄: 위 띠(돌아가기 버튼과 같은 높이 가운데). 손가락이 카드 아래를 가리므로 카드 아래에 두지 않는다. */
  locked: { x: 100, y: 15, w: 280, h: 14 },
  dot: { size: 2, step: 6 },
};

// ── 아주 작은 PNG 읽기(8비트 인덱스, 인터레이스 없음만). title-map-mock.mjs와 같다 ──
function readIndexedPng(path) {
  const d = readFileSync(path);
  let p = 8, w = 0, h = 0, plte = null, trns = null; const idat = [];
  while (p < d.length) {
    const len = d.readUInt32BE(p), type = d.toString('ascii', p + 4, p + 8), body = d.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = body.readUInt32BE(0); h = body.readUInt32BE(4); if (body[8] !== 8 || body[9] !== 3 || body[12] !== 0) throw new Error(`${path}: 8비트 인덱스만`); }
    if (type === 'PLTE') plte = body;
    if (type === 'tRNS') trns = body;
    if (type === 'IDAT') idat.push(body);
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat)), out = new Uint8Array(w * h);
  let prev = new Uint8Array(w);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (w + 1)], row = raw.subarray(y * (w + 1) + 1, (y + 1) * (w + 1)), cur = new Uint8Array(w);
    for (let x = 0; x < w; x++) {
      const a = x ? cur[x - 1] : 0, b = prev[x], c = x ? prev[x - 1] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      const pr = f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : f === 3 ? (a + b) >> 1 : f === 2 ? b : f === 1 ? a : 0;
      cur[x] = (row[x] + pr) & 255;
    }
    out.set(cur, y * w); prev = cur;
  }
  return {
    w, h,
    px: (x, y) => { const i = out[y * w + x] * 3; return [plte[i], plte[i + 1], plte[i + 2]]; },
    clear: (x, y) => { const k = out[y * w + x]; return trns !== null && k < trns.length && trns[k] === 0; },
  };
}

// 시작 상태 장면(3-3절): 배경 + 물건마다 처음 플래그로 첫 일치 모습(없으면 default). 효과 자리·안 그리는 모습은 뺀다.
function startScene(id) {
  const metaPath = join(ROOT, `public/scenes/${id}-objects.json`);
  if (!existsSync(metaPath)) return null;
  const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  const flags = JSON.parse(readFileSync(join(ROOT, `content/screens/${id}.json`), 'utf8')).flags ?? {};
  const bg = readIndexedPng(join(ROOT, 'public/scenes', meta.bg)), sheet = readIndexedPng(join(ROOT, 'public/scenes', meta.image));
  const px = Array.from({ length: W * H }, (_, i) => bg.px(i % W, (i / W) | 0));
  const hit = (when) => Object.entries(when?.flags ?? {}).every(([k, v]) => (flags[k] ?? false) === v);
  for (const layer of ['back', 'front']) for (const ob of meta.objects) {
    if (ob.effect) continue;
    const st = (ob.states ?? []).find((s) => hit(s.when)) ?? ob.default;
    if (!st || st.frame == null || (st.layer ?? 'back') !== layer) continue;
    const { src: [sx, sy, fw, fh], at: [ax, ay] } = meta.frames[st.frame];
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const X = ax + x, Y = ay + y;
      if (X >= 0 && Y >= 0 && X < W && Y < H && !sheet.clear(sx + x, sy + y)) px[Y * W + X] = sheet.px(sx + x, sy + y);
    }
  }
  return (x, y) => px[y * W + x];
}

// ── 그리기 ──
const PANELS = [4, 5, 6];
const img = new Uint8Array(W * H * PANELS.length * 3);
const put = (x, y, rgb, a = 1) => {
  if (x < 0 || x >= W || y < 0 || y >= H * PANELS.length) return;
  const i = (y * W + x) * 3;
  for (let k = 0; k < 3; k++) img[i + k] = Math.round(img[i + k] * (1 - a) + rgb[k] * a);
};
const rect = (x, y, w, h, c, a = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, PAL[c], a); };
const frame = (x, y, w, h, c, t = 1) => { rect(x, y, w, t, c); rect(x, y + h - t, w, t, c); rect(x, y, t, h, c); rect(x + w - t, y, t, h, c); };
const ICON_META = JSON.parse(readFileSync(join(ROOT, 'public/ui/hud-icons.json'), 'utf8'));
const ICON_SHEET = readIndexedPng(join(ROOT, 'public/ui/hud-icons.png'));
const blitIcon = (id, x0, y0) => {
  const [cw, ch] = ICON_META.cell, ox = ICON_META.icons[id] * cw;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (!ICON_SHEET.clear(ox + x, y)) put(x0 + x, y0 + y, ICON_SHEET.px(ox + x, y));
};
const SCENES = Object.fromEntries(ORDER.map((id) => [id, startScene(id)]));

/**
 * 길 점(3-5절): 이웃한 두 카드 사이만 잇는다. 같은 줄이면 카드 가운데 높이 가로, 줄이 바뀌면 같은 x 가운데 세로.
 * 카드(양옆 2px 포함) 위는 뺀다. 마지막 카드 뒤로는 잇지 않는다(3절 표).
 */
export function pathDots(boxes) {
  const { size, step } = MAP2.dot, out = [];
  for (let k = 0; k + 1 < boxes.length; k++) {
    const a = boxes[k], b = boxes[k + 1];
    if (a.y === b.y) {
      const y = a.y + MAP2.card.h / 2, x0 = Math.min(a.x, b.x) + MAP2.card.w + 2, x1 = Math.max(a.x, b.x) - 2;
      for (let x = x0 + ((x1 - x0) % step) / 2 | 0; x + size <= x1; x += step) out.push([x, y]);
    } else {
      const x = a.x + MAP2.card.w / 2 - 1, y0 = Math.min(a.y, b.y) + MAP2.card.h + 2, y1 = Math.max(a.y, b.y) - 2;
      for (let y = y0 + ((y1 - y0 - size) % step) / 2 | 0; y + size <= y1; y += step) out.push([x, y]);
    }
  }
  return out;
}

PANELS.forEach((n, p) => {
  const oy = p * H, { back, card, thumb, name, stamp, locked } = MAP2;
  rect(0, oy, W, H, C.ink);
  rect(back.x, oy + back.y, back.w, back.h, C.ink); frame(back.x, oy + back.y, back.w, back.h, C.lav);
  rect(back.x + 8, oy + back.y + 7, 56, 14, C.white); // 4자 × 14px
  const boxes = MAP2.slots.slice(0, n).map(([x, y]) => ({ x, y }));
  for (const [x, y] of pathDots(boxes)) rect(x, oy + y, 2, 2, C.lint);
  const cleared = n - 1; // 목업: 마지막 판만 잠금
  ORDER.slice(0, n).forEach((id, i) => {
    const { x: cx } = boxes[i], cy = oy + boxes[i].y, st = i < cleared ? 'cleared' : 'locked';
    rect(cx, cy, card.w, card.h, C.plum);
    const org = THUMB[id], scene = SCENES[id];
    for (let y = 0; y < thumb.h; y++) for (let x = 0; x < thumb.w; x++)
      put(cx + thumb.dx + x, cy + thumb.dy + y, org && scene ? scene(org[0] + x, org[1] + y) : PAL[C.dusk]);
    if (st === 'locked') { rect(cx + thumb.dx, cy + thumb.dy, thumb.w, thumb.h, C.ink, 0.8); rect(cx + 52, cy + 26, 24, 24, C.cotton, 0.9); }
    frame(cx, cy, card.w, card.h, st === 'cleared' ? C.yel : C.lint, st === 'cleared' ? 2 : 1);
    rect(cx + (card.w - 96) / 2, cy + name.dy, 96, name.h - 4, st === 'locked' ? C.lint : C.white); // 이름 8자 × 12px
    if (st === 'cleared') { const sx = cx + thumb.dx + thumb.w - stamp.size - stamp.inset, sy = cy + thumb.dy + stamp.inset; blitIcon('stamp', sx - 2, sy - 2); }
  });
  rect(locked.x, oy + locked.y, locked.w, locked.h, C.cotton, 0.5); // 잠긴 카드를 눌렀을 때만 2초 뜨는 줄
});

// ── 2배로 키워 RGB PNG로 쓰기 ──
const S = 2, OW = W * S, OH = H * PANELS.length * S, rows = [];
for (let y = 0; y < OH; y++) {
  const r = Buffer.alloc(1 + OW * 3);
  for (let x = 0; x < OW; x++) { const i = ((y / S | 0) * W + (x / S | 0)) * 3; r[1 + x * 3] = img[i]; r[2 + x * 3] = img[i + 1]; r[3 + x * 3] = img[i + 2]; }
  rows.push(r);
}
const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (t, b) => { const l = Buffer.alloc(4); l.writeUInt32BE(b.length); const tb = Buffer.concat([Buffer.from(t, 'ascii'), b]); const cb = Buffer.alloc(4); cb.writeUInt32BE(crc(tb)); return Buffer.concat([l, tb, cb]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(OW, 0); ihdr.writeUInt32BE(OH, 4); ihdr[8] = 8; ihdr[9] = 2;
const out = join(HERE, 'art/map-rows-mock-2x.png');
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))]));
console.log(`wrote ${out} (${OW}×${OH})`);
