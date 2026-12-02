// 빨래방 v3 R4 벽에 기댄 납작 옷걸이 + 대롱 열쇠 1칸 미리보기·검사 (#1181, laundromat-v3-story.md 7-1·7-2절). 원본: art/scenes/laundromat.lean-hanger.mjs
// 실행: node docs/design/screens/laundromat-v3-lean-preview.mjs
// 출력(같은 폴더):
//   laundromat-v3-lean-4x.png       벽 둘레 60×52, 기댄 칸 → 작은 별 → 큰 별 → 쓰러짐(`gap.lean_glint` 세 칸 + `gap.lean_fall`) 4배
//   laundromat-v3-lean-1x.png       진짜 배경 + 잠긴 셔터 + x 137에 선 쭉이(발 y 244, 머리가 제일 높은 자리) 위에
//                                   챔질 다섯 자리를 겹쳐 찍은 1배 한 장 + 기댄 칸만 1배 한 장(글·표시 없음)
//   laundromat-v3-lean-gray-4x.png  4배 네 모습의 명도(흑백) (ADR-0007 결정 3-6)
// 검사(어기면 종료 코드 1):
//   - 기댄 칸: 그린 픽셀(외곽선 포함)이 x 160~200, y 204~241 안(셔터 밖 벽, 설계 7-2 "x 160~200, 위 끝 약 y 206")
//   - 열쇠 금색이 y 206~224 안이고 전부 보인다(갈고리 끝은 고리 앞테 뒤로 지난다)
//   - 고리 구멍 2×2 윗줄이 철사 white = 갈고리가 고리를 꿰었다, 갈고리 끝 심은 구멍 밖에서 0px 보인다
//   - 명도: 금색·철사 심·끈 vs 그 자리 배경(plum 띠 또는 가게 바닥) 가장 작은 차 ≥ 30 (결정 fac85337)
//   - 챔질: 다섯 자리 모두 화면 안. p1은 고리가 틈 근처(x 88~121), p2는 칸 아래 끝 < 180(x 137 쭉이 머리 위 끝 180 위로 지남)
//   - 반짝: 큰 별 가운데 white 1px가 LEAN_STAR, 별이 금색·끈·패를 덮는 픽셀 0
//   - 쓰러짐: x 158~198 · y 240~245, R4_keep 바닥 열쇠(204,237 30×8)와 겹침 0·간격 ≥ 5px, 바닥 위 철사 획 명도 차 ≥ 30(H3 잣대)
//   - anim ms: lean 330(5자리), lean_glint 316 = 19틱, lean_fall 16 = 1틱

import { readFileSync, writeFileSync } from "node:fs";
import { inflateSync, deflateSync } from "node:zlib";
import { Buffer } from "node:buffer";
import console from "node:console";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import {
  C,
  PALETTE,
  EMPTY,
  Image,
  indexedPng,
} from "../../../art/lib/pixel.mjs";
import { shutter } from "../../../art/scenes/laundromat.shutter.mjs";
import { keyTag } from "../../../art/scenes/laundromat.objects.mjs";
import {
  leanHanger,
  leanFallen,
  leanKeyOnly,
  leanWire,
  LEAN_ANIM,
  LEAN_FLIGHT,
  LEAN_HOLE,
  LEAN_STAR,
  LEAN_STRING,
  LEAN_FALLEN,
} from "../../../art/scenes/laundromat.lean-hanger.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const Y = PALETTE.map(([r, g, b]) =>
  Math.round(0.299 * r + 0.587 * g + 0.114 * b),
);
const TICK = 1000 / 60;

function readIndexedPng(file) {
  const buf = readFileSync(file);
  let p = 8,
    w = 0,
    h = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p),
      type = buf.toString("ascii", p + 4, p + 8);
    if (type === "IHDR") {
      w = buf.readUInt32BE(p + 8);
      h = buf.readUInt32BE(p + 12);
    }
    if (type === "IDAT") idat.push(buf.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const img = new Image(w, h);
  for (let y = 0; y < h; y++) {
    if (raw[y * (w + 1)] !== 0)
      throw new Error(`필터 ${raw[y * (w + 1)]} 줄은 못 읽음`);
    for (let x = 0; x < w; x++) {
      const i = raw[y * (w + 1) + 1 + x];
      img.c[y * w + x] = i >= 32 ? EMPTY : i;
    }
  }
  return img;
}
const crop = (img, x0, y0, w, h) => {
  const o = new Image(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) o.set(x, y, img.get(x0 + x, y0 + y));
  return o;
};

const bg = readIndexedPng(join(ROOT, "public/scenes/laundromat-bg.png"));
const base = new Image(bg.w, bg.h);
base.blit(bg, 0, 0);
shutter(base, "locked");
const shot = (draw) => {
  const s = new Image(base.w, base.h);
  s.blit(base, 0, 0);
  draw(s);
  return s;
};
const layer = (draw) => {
  const t = new Image(base.w, base.h);
  draw(t);
  return t;
};
const pixels = (img) => {
  const o = [];
  for (let y = 0; y < img.h; y++)
    for (let x = 0; x < img.w; x++)
      if (img.get(x, y) !== EMPTY) o.push([x, y, img.get(x, y)]);
  return o;
};
const span = (px) => ({
  x0: Math.min(...px.map((p) => p[0])),
  x1: Math.max(...px.map((p) => p[0])),
  y0: Math.min(...px.map((p) => p[1])),
  y1: Math.max(...px.map((p) => p[1])),
});
const GOLD = new Set([C.yelL, C.yel, C.yelD]);

const problems = [];
const check = (ok, msg) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${msg}`);
  if (!ok) problems.push(msg);
};

// ── 기댄 칸
const rest = shot((s) => leanHanger(s));
const restOnly = layer((t) => leanHanger(t));
const r = span(pixels(restOnly));
check(
  r.x0 >= 160 && r.x1 <= 200 && r.y0 >= 204 && r.y1 <= 241,
  `기댄 칸: 그린 x ${r.x0}~${r.x1} · y ${r.y0}~${r.y1} ⊂ x 160~200 · y 204~241`,
);
const keyLayer = layer((t) => leanKeyOnly(t));
const gold = pixels(keyLayer).filter(([, , c]) => GOLD.has(c));
const g = span(gold);
check(
  g.y0 >= 206 && g.y1 <= 224,
  `열쇠 금색 y ${g.y0}~${g.y1} ⊂ 206~224 (설계 "약 206~222")`,
);
const goldSeen = gold.filter(([x, y, c]) => rest.get(x, y) === c).length;
check(
  goldSeen === gold.length,
  `열쇠 금색 ${goldSeen}/${gold.length}px 보임 (갈고리 끝이 고리 앞테 뒤로 지남)`,
);
const { tip, rest: body } = leanWire();
const inHole = (x, y) =>
  x >= LEAN_HOLE.x &&
  x <= LEAN_HOLE.x + 1 &&
  y >= LEAN_HOLE.y &&
  y <= LEAN_HOLE.y + 1;
const holeTop = [0, 1].map((i) => rest.get(LEAN_HOLE.x + i, LEAN_HOLE.y));
check(
  holeTop.every((c) => c === C.white),
  `고리 구멍 윗줄 ${LEAN_HOLE.x}~${LEAN_HOLE.x + 1},${LEAN_HOLE.y} = 철사 white (꿰임이 보임)`,
);
const tipOut = tip.filter(
  ([x, y, ch]) =>
    !inHole(x, y) && rest.get(x, y) === { W: C.white, l: C.lint }[ch],
);
check(
  tipOut.length === 0,
  `갈고리 끝 심이 구멍 밖에서 보이는 픽셀 ${tipOut.length} (0, 고리 앞테 뒤)`,
);
const contrast = (pts, what) => {
  const low = Math.min(
    ...pts.map(([x, y, c]) => Math.abs(Y[c] - Y[base.get(x, y)])),
  );
  check(low >= 30, `${what} vs 그 자리 배경 가장 작은 차 ${low} ≥ 30`);
};
contrast(gold, "열쇠 금색");
const WIRE_C = { W: C.white, l: C.lint, v: C.lav };
contrast(
  body
    .filter(([x, y, ch]) => rest.get(x, y) === WIRE_C[ch])
    .map(([x, y, ch]) => [x, y, WIRE_C[ch]]),
  "철사 심(보이는 것)",
);
contrast(
  LEAN_STRING.map(([x, y]) => [x, y, C.red]),
  "끈 red",
);

// ── 챔질 다섯 자리
const flight = LEAN_FLIGHT.map((o) =>
  span(pixels(layer((t) => leanHanger(t, o)))),
);
check(
  flight.every((f) => f.x0 >= 0 && f.x1 < base.w && f.y0 >= 0 && f.y1 < base.h),
  `챔질 다섯 자리 모두 화면 안 (${flight.map((f) => `${f.x0}~${f.x1}×${f.y0}~${f.y1}`).join(" / ")})`,
);
const ring1 = span(
  pixels(
    layer((t) => leanKeyOnly(t, LEAN_FLIGHT[0].dx, LEAN_FLIGHT[0].dy)),
  ).filter(([, , c]) => GOLD.has(c)),
);
check(
  ring1.x0 >= 88 && ring1.x1 <= 121,
  `p1 틈 앞: 열쇠 금색 x ${ring1.x0}~${ring1.x1} ⊂ 88~121 (G2 끌려옴 열쇠 자리 위)`,
);
check(
  flight[1].y1 < 180 && flight[1].x0 <= 137 && flight[1].x1 >= 137,
  `p2 꼭대기: x ${flight[1].x0}~${flight[1].x1}가 x 137을 지나고 아래 끝 y ${flight[1].y1} < 180 (쭉이 발 y 244일 때 머리 위 끝)`,
);
check(
  LEAN_FLIGHT.at(-1).dx === 0 &&
    LEAN_FLIGHT.at(-1).dy === 0 &&
    LEAN_FLIGHT.at(-2).dy === -1,
  "마지막 두 자리 = 1px 튕김 → 기댄 자리(hold가 기댄 칸을 붙듦)",
);

// ── 반짝
const big = layer((t) => leanHanger(t, { glint: "big" }));
check(
  big.get(LEAN_STAR.x, LEAN_STAR.y) === C.white,
  `큰 별 가운데 ${LEAN_STAR.x},${LEAN_STAR.y} = white`,
);
const keyPx = pixels(keyLayer);
const covered = keyPx.filter(([x, y, c]) => big.get(x, y) !== c).length;
check(covered === 0, `큰 별이 열쇠·끈·패를 덮는 픽셀 ${covered} (0)`);

// ── 쓰러짐
const fallen = pixels(layer(leanFallen));
const fs = span(fallen);
check(
  fs.x0 === 158 && fs.x1 <= 198 && fs.y0 === 240 && fs.y1 <= 245,
  `쓰러짐: x ${fs.x0}~${fs.x1} · y ${fs.y0}~${fs.y1} (158,240 40×6)`,
);
const keep = span(pixels(layer((t) => keyTag(t, 204, 237))));
check(
  keep.x0 - fs.x1 >= 5,
  `R4_keep 바닥 열쇠 x ${keep.x0}~${keep.x1}와 쓰러진 옷걸이 끝 ${fs.x1} 간격 ${keep.x0 - fs.x1 - 1}px ≥ 5`,
);
const fallenShot = shot(leanFallen);
// H3 그대로라 laundromat-v3-hanger-preview.mjs와 같은 "획" 잣대: 심마다 (심 ↔ 뒤)·(ink ↔ 뒤) 중 큰 쪽 ≥ 30.
//   lint 아랫줄은 woodL과 29지만 위아래 ink 외곽선(124 차)에 싸여 있다. 심만 잰 30 미만 수는 참고로 찍는다.
const fallenCore = fallen.filter(([, , c]) => c !== C.ink);
const stroke = Math.min(
  ...fallenCore.map(([x, y, c]) =>
    Math.max(
      Math.abs(Y[c] - Y[base.get(x, y)]),
      Math.abs(Y[C.ink] - Y[base.get(x, y)]),
    ),
  ),
);
check(
  stroke >= 30,
  `쓰러진 철사 획(심·ink 중 큰 쪽) vs 가게 바닥 가장 작은 차 ${stroke} ≥ 30 (참고: 심만 30 미만 ${fallenCore.filter(([x, y, c]) => Math.abs(Y[c] - Y[base.get(x, y)]) < 30).length}px, H3과 같음)`,
);
check(
  LEAN_FALLEN.x === 158 && LEAN_FALLEN.y === 240,
  "쓰러진 자리 상수 = #1228 Luna 리뷰 5절 158,240",
);

// ── anim 시간
const sum = (a) => a.reduce((s, v) => s + v, 0);
const ticks = (a) => Math.ceil(sum(a) / TICK - 1e-9);
check(
  sum(LEAN_ANIM.lean.ms) === 330 &&
    LEAN_ANIM.lean.frames.length === 5 &&
    LEAN_ANIM.lean.hold,
  `lean ${LEAN_ANIM.lean.ms.join("·")} = ${sum(LEAN_ANIM.lean.ms)}ms (330, 5자리, hold)`,
);
check(
  sum(LEAN_ANIM.lean_glint.ms) === 316 &&
    ticks(LEAN_ANIM.lean_glint.ms) === 19 &&
    LEAN_ANIM.lean_glint.hold,
  `lean_glint ${LEAN_ANIM.lean_glint.ms.join("·")} = ${sum(LEAN_ANIM.lean_glint.ms)}ms = ${ticks(LEAN_ANIM.lean_glint.ms)}틱 (316, 19, hold)`,
);
check(
  sum(LEAN_ANIM.lean_fall.ms) === 16 && ticks(LEAN_ANIM.lean_fall.ms) === 1,
  `lean_fall ${LEAN_ANIM.lean_fall.ms[0]}ms = ${ticks(LEAN_ANIM.lean_fall.ms)}틱 (16, 1)`,
);
console.log(
  "새 칸: 벽에 기댄 납작 옷걸이 + 대롱 열쇠 1칸(철사 심 손그림 + O1 고리·몸·이·패 대각선 뒤집기 + 끈 4px). 챔질 자리·별·쓰러짐은 0칸",
);

// ── 출력
const gray = (img, S, file) => {
  const w = img.w * S,
    h = img.h * S;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = img.get(Math.floor(x / S), Math.floor(y / S));
      raw[y * (w + 1) + 1 + x] = c === EMPTY ? 0 : Y[c];
    }
  const crcT = new Int32Array(256).map((_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
  });
  const crc = (b) => {
    let c = -1;
    for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (t, d) => {
    const l = Buffer.alloc(4);
    l.writeUInt32BE(d.length);
    const td = Buffer.concat([Buffer.from(t), d]);
    const k = Buffer.alloc(4);
    k.writeUInt32BE(crc(td));
    return Buffer.concat([l, td, k]);
  };
  const ih = Buffer.alloc(13);
  ih.writeUInt32BE(w, 0);
  ih.writeUInt32BE(h, 4);
  ih[8] = 8;
  ih[9] = 0;
  writeFileSync(
    join(HERE, file),
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", ih),
      chunk("IDAT", deflateSync(raw, { level: 9 })),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
};
const AREA = { x: 150, y: 196, w: 60, h: 52 },
  SEP = 4;
const seq = [
  rest,
  shot((s) => leanHanger(s, { glint: "small" })),
  shot((s) => leanHanger(s, { glint: "big" })),
  fallenShot,
];
const strip = new Image(AREA.w * seq.length + SEP * (seq.length - 1), AREA.h);
seq.forEach((img, i) =>
  strip.blit(crop(img, AREA.x, AREA.y, AREA.w, AREA.h), i * (AREA.w + SEP), 0),
);
writeFileSync(join(HERE, "laundromat-v3-lean-4x.png"), indexedPng(strip, 4));
gray(strip, 4, "laundromat-v3-lean-gray-4x.png");

// 1배: 쭉이(idle 첫 칸, 칸 48×64, anchor 25,64)를 x 137 · 발 y 244에 세우고 챔질 다섯 자리를 겹친다
const jjuk = readIndexedPng(join(ROOT, "public/sprites/jjuk-base.png"));
const meta = JSON.parse(
  readFileSync(join(ROOT, "public/sprites/jjuk-base.json"), "utf8"),
);
const [cw, ch] = meta.cell,
  [ax, ay] = meta.anchor;
const onion = shot((s) => {
  const cols = Math.floor(jjuk.w / cw),
    f = meta.anims.idle.frames[0];
  s.blit(
    crop(jjuk, (f % cols) * cw, Math.floor(f / cols) * ch, cw, ch),
    137 - ax,
    244 - ay,
  );
  LEAN_FLIGHT.slice(0, 3).forEach((o) => leanHanger(s, o));
});
const ONE = { x: 60, y: 130, w: 160, h: 125 };
const pair = new Image(ONE.w * 2 + SEP, ONE.h);
[onion, rest].forEach((img, i) =>
  pair.blit(crop(img, ONE.x, ONE.y, ONE.w, ONE.h), i * (ONE.w + SEP), 0),
);
writeFileSync(join(HERE, "laundromat-v3-lean-1x.png"), indexedPng(pair, 1));
if (problems.length) {
  console.error(`${problems.length}개 검사 실패`);
  process.exit(1);
}
