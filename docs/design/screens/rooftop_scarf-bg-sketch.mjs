// 스테이지 4 `rooftop_scarf`(가칭) 배경 **구도 시안** (#1584, 설계 초안 PR #1589). 완성 그림이 아니다.
// 목적: 12/16 종이 시험(정답 모르는 테스터에게 흑백 그림만 보여 주기)과 초안 2 좌표 잡기에 쓸 배치 한 장.
//       #1589 Luna 리뷰 1번 안 A를 그린다: 평상 → 바닥 나무 깔판, 빨랫줄 → 낮은 건조대. 캐릭터는 바닥에만 서고(결정 5049a733),
//       ズッシー는 깔판 위 수건을 바닥에서 밟는다. 스카프 세 자리는 왼쪽 → 오른쪽 바람 순서(안테나 → 건조대 → 물탱크 환기관).
// 실행: node docs/design/screens/rooftop_scarf-bg-sketch.mjs
// 출력(같은 폴더):
//   rooftop_scarf-bg-sketch-1x.png        시안 1배(480×270). 종이 시험용(테스터가 보는 크기)
//   rooftop_scarf-bg-sketch-2x.png        같은 그림 2배
//   rooftop_scarf-bg-sketch-notes-2x.png  번호(배경 자리 1~4, 물건 A~E) + 스카프 세 자리 점선·날아가는 길
//   rooftop_scarf-bg-sketch-gray-2x.png   명도(흑백) 버전 (ADR-0007 3-6)
// 검사(어기면 종료 코드 1):
//   - 배경에 ink(0)·hint(31) 없음 (ADR-0007 3-1)
//   - 하늘 주색 명도 ≥ 218 (#1584 Luna 조건 4: 마른 수건 tealL이 하늘에 녹지 않게)
//   - 바닥 주색과 세 사람 주색 명도 차 ≥ 30 (3-4)
//   - 스카프(red) vs 세 자리 뒤 배경 주색 명도 차 ≥ 30, 마른 수건(tealL) vs 건조대 뒤 배경 ≥ 30
//   - 스카프 자리 사이 거리 ≤ 120px (#1584 조건 3, G3 21px × 6칸 안)
//   - 대야 가운데 x = 관 끝 x (떨어지는 선이 세로, #1589 리뷰 2번)
//   - 깔판이 건조대 스카프 바로 밑 (#1589 리뷰 1번 A)
//   - 깔판 상자와 떨어진 대야 상자 x 간격 ≥ 4 (대야 히트 상자를 24×24로 키워도, #1593 Kai 1번)
//   - 안테나 왼쪽 바닥 30px에 물건 없음 (#1589 리뷰 6번: プピ·ノビー가 스카프 왼쪽에 선다)
// 좌표는 아직 화면 JSON이 없어서 이 파일이 임시 원본이다. 초안 2가 이 숫자를 가져가면 그다음부터는 화면 JSON이 진실이다.
// 빌드에 들어가지 않는 설계 자료다.

import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { C, PALETTE, EMPTY, Image, indexedPng } from '../../../art/lib/pixel.mjs';
import { hash, bay, fill, ellipse, line, stamp, outlined } from '../../../art/lib/texture.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const W = 480, H = 270;
const FLOOR_TOP = 198; // 옥상 바닥 시작(걷기 영역 위 끝 200보다 2px 위)
const Y = PALETTE.map(([r, g, b]) => Math.round(0.299 * r + 0.587 * g + 0.114 * b));
const R = (img, x, y, w, h, c) => img.rect(x, y, w, h, c);

// ───────────── 자리(초안 2가 가져갈 숫자) ─────────────
// 스카프 걸린 점(hook): 스카프는 이 점에서 오른쪽으로 날린다(S1·S2, 그림 폭 약 24×12).
const SPOT = {
  antenna: [104, 108], // 1 안테나 위 가로대 오른쪽 끝
  rack: [184, 178], //    2 건조대 위 봉 오른쪽 끝(스카프 아래 끝이 바닥 y 200에서 약 10~24px 위). #1593 Kai 1번: 묶음째 왼쪽 16px
  vent: [284, 118], //    3 물탱크 환기관 꼭지
};
const ANTENNA_X = 80;
const RACK = { x0: 140, x1: 198, bar: 178, foot: 204 };
const PALLET = [162, 212, 50, 14]; // C 깔판(수건 놓는 자리, 핫스팟). 걷기 영역 안, 높이 0. 깊이 14 = "스카프 밑 바닥 = 깔판"(#1593 Kai 4번)
const TANK = [236, 136, 60, 40]; // D 물탱크 몸(핫스팟은 관 포함)
const PIPE_X = 234; // 관 세로 줄 가운데 x(관 폭 5: 232~236). 탱크 옆구리에 바로 붙음(#1593 Kai 2번)
const PIPE_END = 206; // 관 끝(공이 끼어 있음) 아래 y
const BASIN = [223, 126, 22, 10]; // E 대야: 물탱크 위 왼쪽 가장자리에 똑바로 선 채 걸침(엎지 않음, 리뷰 2번). 걸친 폭 9/22
const BASIN_LANDED = [223, 214, 22, 10]; // 떨어진 뒤 자리(관 끝 바로 밑 바닥)
const BALL = C.yel; // 관에 낀 공 몸 색(밝은 면 yelL)
const TOWEL = [148, 180, 18, 16]; // B 마른 수건(건조대 왼쪽에 늘어짐, 빨래방 N1 모양을 대충)
const START = { jjuk: [348, 244], mukjik: [392, 244], ppik: [436, 244] }; // 시작: 오른쪽 계단실 앞, 왼쪽을 봄

const bg = new Image(W, H, C.aqua); // 배경(만질 수 없음): ink·hint 금지
const fg = new Image(W, H); // 만질 수 있는 것(핫스팟 물건): 바깥 ink 외곽선
const notes = []; // [x, y, 표]

// ═════════════ 배경 ═════════════

// ① 하늘: 맑은 낮. 위 aqua(Y233) → 아래 yelL(Y237) 사이 cotton. 셋 다 명도 218 이상(조건 4).
fill(bg, 0, 0, W, 170, (x, y) => (y < 60 ? C.aqua : y < 120 ? bay(x, y, (y - 60) / 60, C.aqua, C.cotton) : bay(x, y, (y - 120) / 50, C.cotton, C.yelL)));
for (const [cx, cy, rx] of [[160, 30, 28], [420, 52, 34]]) {
  ellipse(bg, cx, cy, rx, 6, (x, y) => (y < cy - 1 ? C.white : C.cotton));
  ellipse(bg, cx - rx * 0.35, cy - 4, rx * 0.45, 6, C.white);
}

// ② 먼 동네 지붕(담 너머): 하늘보다 한 단만 어둡게. 스카프 세 자리(y 108~190) 뒤에는 높이 오지 않게 y 146 아래에만.
for (const [x0, w, top] of [[0, 46, 150], [46, 30, 146], [120, 40, 152], [300, 36, 148], [336, 28, 154]]) {
  fill(bg, x0, top, w, 170 - top, (x) => (x === x0 + w - 1 ? C.lint : C.cotton));
  for (let y = top + 4; y < 166; y += 8) for (let x = x0 + 3; x < x0 + w - 4; x += 7) R(bg, x, y, 3, 3, C.lint);
}

// ③ 옥상 난간 벽(담): cotton(Y222) 면 + lint 윗갓. 건조대 스카프(red Y104)·수건(tealL Y188) 뒤가 이 면이다.
fill(bg, 0, 166, W, FLOOR_TOP - 166, (x, y) => {
  if (y < 169) return y === 166 ? C.white : C.lint; // 윗갓
  if (y === 169) return C.lav; // 갓 그늘
  return (x % 40 === 39) ? C.lint : hash(x >> 1, y >> 1, 3) < 0.06 ? C.lint : C.cotton; // 블록 줄눈 + 얼룩
});

// ④ 계단실(오른쪽 끝, 볼거리): 옥상으로 올라온 문. 세 사람이 여기서 나왔다.
fill(bg, 392, 112, 80, FLOOR_TOP - 112, (x, y) => (x > 466 ? C.lint : (y - 112) % 12 === 11 ? C.lint : C.cotton));
R(bg, 388, 106, 88, 6, C.lav); R(bg, 388, 106, 88, 1, C.lint); // 지붕 처마
R(bg, 410, 140, 30, FLOOR_TOP - 140, C.lav); R(bg, 412, 142, 26, FLOOR_TOP - 142, C.purL); // 철문(열려 있지 않음)
R(bg, 432, 168, 3, 3, C.dusk); // 손잡이
R(bg, 450, 124, 12, 10, C.lav); R(bg, 451, 125, 10, 8, C.aqua); // 작은 환기창
notes.push([426, 100, '4']);

// ⑤ 안테나(배경, 스카프 자리 1): 담 위에 볼트로 선 기둥 + 가로대 셋. 위로 갈수록 짧다.
R(bg, ANTENNA_X, 84, 2, 86, C.dusk); R(bg, ANTENNA_X, 84, 1, 86, C.lav);
R(bg, ANTENNA_X - 4, 164, 10, 4, C.dusk); // 받침
for (const [y, l, r] of [[96, 66, 96], [108, 60, SPOT.antenna[0]], [122, 56, 108]]) {
  R(bg, l, y, r - l + 1, 1, C.dusk);
  for (let x = l; x <= r; x += 6) bg.set(x, y + 1, C.dusk); // 가로대 끝 돌기
}
line(bg, ANTENNA_X + 1, 132, 40, 166, C.lav); // 지지 줄
notes.push([ANTENNA_X - 10, 80, '1']);

// ⑥ 낮은 빨래 건조대(배경, 스카프 자리 2): 기둥 둘 + 위 봉. 바닥 뒤쪽에 선다.
for (const x of [RACK.x0, RACK.x1]) { R(bg, x, RACK.bar, 2, RACK.foot - RACK.bar, C.lav); bg.set(x - 1, RACK.foot - 1, C.lav); bg.set(x + 2, RACK.foot - 1, C.lav); }
R(bg, RACK.x0 - 2, RACK.bar, RACK.x1 - RACK.x0 + 6, 2, C.dusk); R(bg, RACK.x0 - 2, RACK.bar, RACK.x1 - RACK.x0 + 6, 1, C.lav);
// 빨래집게 둘: 수건 위에만 둔다(T10 "수건은 집게가 잡고 있다"). 스카프 걸린 점 옆에 빈 집게를 두면
// T10을 본 사람이 "저 집게로 스카프를 집자"로 가는데 그런 물건은 없다(#1589 Luna 재리뷰). 수건을 집어 가면 이 둘만 빈 채 남는다.
const PINS = [151, 161];
for (const x of PINS) R(bg, x, RACK.bar - 3, 1, 3, C.lav);
notes.push([RACK.x0 - 8, RACK.bar - 10, '2']);

// ⑦ 옥상 바닥: 콘크리트 lint(Y178). 세 사람 주색과 모두 30 이상(검사).
fill(bg, 0, FLOOR_TOP, W, H - FLOOR_TOP, (x, y) => {
  if (y === FLOOR_TOP) return C.lav; // 담 밑 그늘
  if (y >= 258) return y === 258 ? C.lav : C.purL; // 앞 가장자리
  if (x % 64 === 0 || (y - FLOOR_TOP) % 30 === 29) return C.purL; // 신축 줄눈
  return hash(x, y, 20) < 0.04 ? C.purL : C.lint;
});
// 배수구 + 오래된 물 자국(물이 있는 옥상이라는 것)
R(bg, 300, 250, 8, 3, C.lav); R(bg, 301, 251, 6, 1, C.dusk);
ellipse(bg, 304, 246, 12, 2, (x, y) => (hash(x, y, 21) < 0.5 ? C.purL : undefined));

// ═════════════ 물건 (핫스팟, 외곽선) — 시안 수준 ═════════════
const obj = (body) => { const t = new Image(W, H); body(t); fg.blit(outlined(t), 0, 0); };

// D 물탱크 + 관: 흰 플라스틱 탱크(cotton) + 다리 넷, 환기관(스카프 자리 3), 왼쪽 옆구리에서 나와 내려오는 관.
obj((t) => {
  const [x0, y0, w, h] = TANK;
  fill(t, x0, y0, w, h, (x, y) => (y === y0 ? C.white : x > x0 + w - 6 ? C.lint : (y - y0) % 10 === 9 ? C.lint : C.cotton)); // 가로 테
  for (const x of [x0 + 4, x0 + w - 8]) R(t, x, y0 + h, 4, 204 - (y0 + h), C.lav); // 다리
  R(t, x0 + 2, y0 + h, w - 4, 3, C.lav); // 받침틀
  // 환기관: 탱크 위 오른쪽, 꼭지에 버섯 모양 덮개
  const [vx, vy] = SPOT.vent;
  R(t, vx - 3, vy + 2, 4, y0 - vy - 2, C.lav); R(t, vx - 3, vy + 2, 1, y0 - vy - 2, C.lint);
  R(t, vx - 6, vy, 10, 3, C.dusk); R(t, vx - 6, vy, 10, 1, C.lav);
  // 관: 탱크 왼쪽 옆구리(y 166)에 바로 붙어 아래로(가로 토막은 이음매 4px만). 끝에 공(노랑, S4 전 모습)이 끼어 있다.
  R(t, PIPE_X - 2, 166, x0 - PIPE_X + 2, 5, C.lav); R(t, PIPE_X - 2, 166, x0 - PIPE_X + 2, 1, C.lint);
  R(t, PIPE_X - 2, 166, 5, PIPE_END - 166, C.lav); R(t, PIPE_X - 2, 166, 1, PIPE_END - 166, C.lint);
  // 끼인 공 6×5: 관 입구 밖으로 반쯤 삐져나옴(#1593 Kai 3번, 1배에서 "막혔다"가 보이게). 테를 나중에 그려 공 윗줄을 문다.
  // 공 색은 빨강이 아니다: 빨강은 손님 스카프 하나만(B' 셋업). R2 뒤 공이 대야에 떠도 ★ 사진에서 빨강 두 점이 눈을 나누지 않게(#1589 Luna 재리뷰 Q9).
  stamp(t, PIPE_X - 3, PIPE_END - 1, ['.rrrr.', 'rLLrrr', 'rLrrrr', 'rrrrrr', '.rrrr.'], { r: BALL, L: C.yelL });
  R(t, PIPE_X - 3, PIPE_END - 2, 7, 2, C.dusk); // 관 끝 테
});
notes.push([TANK[0] + 30, TANK[1] + 20, 'D']);

// E 대야(빈 것): 탱크 위 왼쪽 가장자리에 똑바로 서서 반쯤 튀어나와 있다(엎지 않음 = 새 칸 0).
const basin = (t, [x0, y0, w, h]) => {
  fill(t, x0, y0, w, h, (x, y) => {
    const inset = Math.floor((y - y0) / 3); // 아래로 좁아지는 사다리꼴
    if (x < x0 + inset || x >= x0 + w - inset) return undefined;
    if (y === y0) return C.lint; // 테
    return x < x0 + inset + 3 ? C.tealM : C.teal;
  });
};
obj((t) => basin(t, BASIN));
notes.push([BASIN[0] - 6, BASIN[1] - 6, 'E']);

// C 나무 깔판: 바닥에 깐 낮은 판(높이 0, ズッシー가 바닥에서 밟는다). 판 넷 + 틈.
obj((t) => {
  const [x0, y0, w, h] = PALLET;
  fill(t, x0, y0, w, h, (x, y) => (y === y0 ? C.woodL : (x - x0) % 13 === 12 ? C.woodD : y === y0 + h - 1 ? C.woodD : C.wood));
});
notes.push([PALLET[0] - 6, PALLET[1] + 4, 'C']);

// B 마른 수건(건조대 왼쪽): 봉에 반 접혀 늘어진 청록 수건(빨래방 수건 색 tealL·tealM).
obj((t) => {
  const [x0, y0, w, h] = TOWEL;
  fill(t, x0, y0, w, h, (x, y) => (y < y0 + 2 ? C.tealM : (x - x0) % 6 === 5 ? C.tealM : y > y0 + h - 3 ? C.tealM : C.tealL));
});
notes.push([TOWEL[0] - 6, TOWEL[1] + 4, 'B']);

// A 스카프(시작: 안테나). 한 끝이 걸리고 오른쪽으로 펄럭(S1 대충). 빨강 몸 + 밝은 면, 끝에 술.
const scarf = (t, [hx, hy]) => stamp(t, hx, hy - 2, [
  'rr....................',
  'rLrr.......rrr........',
  '.rLLrrr..rrLLrrr...r..',
  '..rrLLLrrLLLrrLLrrrLr.',
  '...rrrrLLLrrr.rrLLLrr.',
  '......rrrr......rrr.r.',
  '...................r..',
], { r: C.red, L: C.redL });
obj((t) => scarf(t, SPOT.antenna));
notes.push([SPOT.antenna[0] + 12, SPOT.antenna[1] - 10, 'A']);

// ═════════════ 세 사람(배포 시트 0칸, 시작 위치에서 왼쪽을 봄) ═════════════
function readIndexedPng(file) {
  const buf = readFileSync(file);
  let p = 8, w = 0, h = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8);
    if (type === 'IHDR') { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); if (buf[p + 17] !== 3) throw new Error('인덱스 PNG만 읽는다'); }
    if (type === 'IDAT') idat.push(buf.subarray(p + 8, p + 8 + len));
    p += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const img = new Image(w, h);
  for (let y = 0; y < h; y++) {
    if (raw[y * (w + 1)] !== 0) throw new Error('필터 0만 읽는다');
    for (let x = 0; x < w; x++) { const i = raw[y * (w + 1) + 1 + x]; img.c[y * w + x] = i >= 32 ? EMPTY : i; }
  }
  return img;
}
const people = new Image(W, H);
for (const [id, [sx, sy]] of Object.entries(START)) {
  const meta = JSON.parse(readFileSync(join(ROOT, 'public/sprites', `${id}-base.json`), 'utf8'));
  const sheet = readIndexedPng(join(ROOT, 'public/sprites', meta.image));
  const [cw, ch] = meta.cell, [ax, ay] = meta.anchor;
  const cell = new Image(cw, ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) cell.set(x, y, sheet.get(x, y));
  people.blit(cell, sx - (cw - ax), sy - ay, { flipAx: cw / 2 }); // 시트는 오른쪽을 본다 → 왼쪽(스카프 쪽)을 보게 뒤집음
}

// ═════════════ 합치기 + 검사 ═════════════
const scene = new Image(W, H);
scene.blit(bg, 0, 0); scene.blit(fg, 0, 0); scene.blit(people, 0, 0);

const problems = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) problems.push(msg); };
const mainColor = (img, x0, y0, w, h) => {
  const n = new Map();
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const c = img.get(x, y); if (c !== EMPTY) n.set(c, (n.get(c) ?? 0) + 1); }
  return [...n].sort((a, b) => b[1] - a[1])[0][0];
};
const dY = (a, b) => Math.abs(Y[a] - Y[b]);

check(!bg.c.includes(C.ink) && !bg.c.includes(C.hint), '배경에 ink(0)·hint(31) 없음');
const skyMain = mainColor(bg, 0, 0, W, 166);
check(Y[skyMain] >= 218, `하늘 주색 #${skyMain}(Y${Y[skyMain]}) ≥ 218`);
const floorMain = mainColor(bg, 0, 214, W, 44);
const MAIN = { 'ノビー 셔츠': C.red, 'ノビー 바지': C.dusk, 'ズッシー 멜빵': C.teal, 'ズッシー 셔츠': C.white, 'プピ 우비': C.yel };
for (const [name, c] of Object.entries(MAIN)) check(dY(c, floorMain) >= 30, `바닥 주색 #${floorMain}(Y${Y[floorMain]}) vs ${name} #${c}(Y${Y[c]}) 차 ${dY(c, floorMain)} ≥ 30`);
for (const [name, [hx, hy]] of Object.entries(SPOT)) {
  const back = mainColor(bg, hx, hy - 2, 22, 7);
  check(dY(C.red, back) >= 30, `스카프 red(Y${Y[C.red]}) vs ${name} 자리 뒤 #${back}(Y${Y[back]}) 차 ${dY(C.red, back)} ≥ 30`);
}
const towelBack = mainColor(bg, ...TOWEL);
check(dY(C.tealL, towelBack) >= 30, `마른 수건 tealL(Y${Y[C.tealL]}) vs 뒤 #${towelBack}(Y${Y[towelBack]}) 차 ${dY(C.tealL, towelBack)} ≥ 30`);
const order = ['antenna', 'rack', 'vent'];
for (let i = 0; i < order.length - 1; i++) {
  const [a, b] = [SPOT[order[i]], SPOT[order[i + 1]]];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  check(d <= 120, `스카프 자리 ${order[i]} → ${order[i + 1]} 거리 ${d.toFixed(1)}px ≤ 120`);
}
const basinMid = BASIN[0] + BASIN[2] / 2;
check(Math.abs(basinMid - (PIPE_X + 0.5)) <= 1, `대야 가운데 x ${basinMid} = 관 끝 x ${PIPE_X + 0.5} (±1, 세로로 떨어짐)`);
check(BASIN_LANDED[1] >= PIPE_END + 4 && BASIN_LANDED[1] >= 200, `떨어진 대야 윗면 y ${BASIN_LANDED[1]}: 관 끝(${PIPE_END}) 밑, 걷기 영역 안`);
{
  // 깔판과 떨어진 대야는 같은 ノビー가 R4 → R5로 이어 누른다. 겹치면 "같으면 앞 그림"(ADR-0007 6절)에 깔판 클릭을 뺏긴다(#1593 Kai 1번).
  // 대야 그림이 24보다 좁아 히트 상자를 데이터로 24×24까지 키워도(가운데 기준) 틈이 남아야 한다.
  const palletR = PALLET[0] + PALLET[2]; // 깔판 오른쪽 끝 다음 x
  const basinHitL = Math.min(BASIN_LANDED[0], Math.floor(BASIN_LANDED[0] + BASIN_LANDED[2] / 2 - 12));
  check(BASIN_LANDED[0] - palletR >= 4 && basinHitL - palletR >= 4, `깔판 상자 ~${palletR - 1}와 떨어진 대야 상자 ${BASIN_LANDED[0]}~ x 간격 ${BASIN_LANDED[0] - palletR}(24×24로 키우면 ${basinHitL - palletR}) ≥ 4`);
}
for (const x of PINS) {
  check(TOWEL[0] <= x && x < TOWEL[0] + TOWEL[2], `빨래집게 x ${x}가 수건 x ${TOWEL[0]}~${TOWEL[0] + TOWEL[2] - 1} 위(T10)`);
  check(SPOT.rack[0] - x >= 20, `빨래집게 x ${x}와 건조대 스카프 걸린 점 x ${SPOT.rack[0]} 거리 ${SPOT.rack[0] - x} ≥ 20(빈 집게가 스카프 옆에 안 남음)`);
}
check(BALL !== C.red && BALL !== C.redL && BALL !== C.redD, '관에 낀 공은 빨강 계열이 아님(빨강은 스카프 하나)');
check(dY(BALL, C.lav) >= 30, `공 #${BALL}(Y${Y[BALL]}) vs 관 lav(Y${Y[C.lav]}) 차 ${dY(BALL, C.lav)} ≥ 30`);
const rackScarfMid = SPOT.rack[0] + 11;
check(PALLET[0] <= rackScarfMid && rackScarfMid <= PALLET[0] + PALLET[2], `깔판 x ${PALLET[0]}~${PALLET[0] + PALLET[2]}가 건조대 스카프 가운데 x ${rackScarfMid}를 덮음`);
{
  let any = false;
  for (let y = 200; y <= 252; y++) for (let x = 16; x < 46; x++) if (fg.get(x, y) !== EMPTY) any = true;
  check(!any, '안테나 왼쪽 바닥(x 16~45, y 200~252)에 물건 없음');
}

// ───────────── 번호 표시판 + 스카프 자리 점선 (notes 그림 전용) ─────────────
const DIG = {
  1: ['010', '110', '010', '010', '111'], 2: ['110', '001', '010', '100', '111'], 3: ['110', '001', '010', '001', '110'],
  4: ['101', '101', '111', '001', '001'],
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'],
};
const tag = (im, x, y, ch, back) => {
  R(im, x - 3, y - 4, 7, 9, back);
  DIG[ch].forEach((row, j) => [...row].forEach((b, i) => b === '1' && im.set(x - 1 + i, y - 2 + j, C.white)));
};
const noted = new Image(W, H);
noted.blit(scene, 0, 0);
// 날아가는 길(점선): 1 → 2 → 3 → 위로 솟아 화면 밖 → 위에서 1 (#1584 조건 2)
const dotted = (x0, y0, x1, y1) => line(noted, x0, y0, x1, y1, (x, y, t) => (Math.floor(t * 40) % 2 ? undefined : C.purD));
const ends = order.map((k) => [SPOT[k][0] + 11, SPOT[k][1]]);
dotted(...ends[0], ...ends[1]); dotted(...ends[1], ...ends[2]);
dotted(ends[2][0], ends[2][1] - 4, ends[2][0] + 20, 2); dotted(ends[0][0] - 20, 2, ends[0][0], ends[0][1] - 6);
// 빈 자리 두 곳: 스카프가 올 자리를 점선 상자로
for (const k of ['rack', 'vent']) {
  const [hx, hy] = SPOT[k];
  for (let x = hx; x < hx + 22; x += 2) { noted.set(x, hy - 3, C.purD); noted.set(x, hy + 5, C.purD); }
  for (let y = hy - 3; y <= hy + 5; y += 2) { noted.set(hx, y, C.purD); noted.set(hx + 21, y, C.purD); }
}
notes.push([SPOT.vent[0] + 8, SPOT.vent[1] - 12, '3']);
// 떨어진 뒤 대야 자리(점선)
for (let x = BASIN_LANDED[0]; x < BASIN_LANDED[0] + BASIN_LANDED[2]; x += 2) { noted.set(x, BASIN_LANDED[1], C.purD); noted.set(x, BASIN_LANDED[1] + BASIN_LANDED[3] - 1, C.purD); }
dotted(PIPE_X - 10, BASIN[1] + BASIN[3] + 2, PIPE_X - 10, BASIN_LANDED[1] - 2);
for (const [x, y, ch] of notes) tag(noted, x, y, ch, /\d/.test(ch) ? C.hint : C.purD);

// ───────────── 출력 ─────────────
writeFileSync(join(HERE, 'rooftop_scarf-bg-sketch-1x.png'), indexedPng(scene, 1));
writeFileSync(join(HERE, 'rooftop_scarf-bg-sketch-2x.png'), indexedPng(scene, 2));
writeFileSync(join(HERE, 'rooftop_scarf-bg-sketch-notes-2x.png'), indexedPng(noted, 2));
{
  const S = 2, w = W * S, h = H * S;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = Y[scene.get(Math.floor(x / S), Math.floor(y / S))];
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const v of b) c = crcT[(c ^ v) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const k = Buffer.alloc(4); k.writeUInt32BE(crc(td)); return Buffer.concat([l, td, k]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  writeFileSync(join(HERE, 'rooftop_scarf-bg-sketch-gray-2x.png'), Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
  ]));
}
console.log(`배경 1배 크기(인덱스 PNG): ${indexedPng(bg, 1).length} bytes`);
if (problems.length) { console.error(`${problems.length}개 검사 실패`); process.exit(1); }
