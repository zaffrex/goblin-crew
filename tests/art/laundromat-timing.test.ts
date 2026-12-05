// 화면 3 `laundromat` 연출 길이 상한 (#764, ADR-0761 H5: 붙인 엉뚱함은 담백한 판보다 1.5초 안 · H6: 클리어 8초 안).
// `park-fountain-timing.test.ts`와 같은 방식이다. 붙인 엉뚱함 대부분이 시트 칸 시간이라 그림 쪽에서 늘리면 H5를 조용히 넘는다.
//
// v2(#1031, 설계 docs/design/screens/laundromat-v2.md): 옛 판 정답 길 H5 검사(3-2 빈 부리 멍 + 깃털, ★① 양말 혹)는 그 연출이
// 시트에서 빠져서(설계 9-3) 지웠다. 남은 3번 건조기 장난감(O5 문 벌컥 → 머리 위 양말)만 본다.
// 시트에 칸이 아직 없는 anim은 그 줄을 건너뛴다. 상한을 고치고 싶으면 이 파일을 고치는 PR에서 replay로 다시 재서 본문에 적는다.
//
// v3(#1181, 설계 laundromat-v3.md): 화면 JSON이 v3로 바뀌었다. 건조기 장난감·셔터·클리어 전체 길이는 v3로 잰다.
// v2 수건 줄(① 같이 떨어짐, 클리어 수건 한 장, C7 ⓒ 동전 튐)은 이야기에서 빠져서 지웠다.
// C7 ⑥(walkUp + 바람 + keep 상자)은 엔진 기능 회귀라 얼려 둔 v2 데이터(`src/core/testdata/`)로 계속 본다.

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TICK_MS } from '../../src/core/config';
import { CHARACTERS } from '../../src/core/characters';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types';
import { activeFx, boardDrop, bodies, carried, charFacing, charPose, createScene, isBusy, sceneArtView, sceneLayout, sceneTap, sceneTick, shownFlags, type SceneData, type SceneState } from '../../src/core/scene';
import { animFrameBox, animTicks, objectOf, parseSceneArt, sceneDraws } from '../../src/core/sceneArt';
import { parseSpriteMeta, spriteBeak, spriteCarry, spriteFacing } from '../../src/core/sprite';
import { parsePropFxMeta, sourcePlace } from '../../src/core/propFx';
import { decodeIndexed } from './png';
import { CASES_BY_SCREEN } from '../../scripts/playtest/cases/index';
import { planAction, type Input } from '../../scripts/playtest/plan';
import { stillBusy } from '../../src/core/testkit';

const ROOT = join(import.meta.dirname, '..', '..');
const sheet = parseSceneArt(JSON.parse(readFileSync(join(ROOT, 'public', 'scenes', 'laundromat-objects.json'), 'utf8')));

/** ADR-0761 H5. */
const H5_MAX_MS = 1500;

const has = (...names: string[]): boolean => names.every((n) => n in sheet.anims);

const msOf = (name: string): number[] => {
  const anim = sheet.anims[name];
  if (!anim) throw new Error(`시트에 ${name} 없음`);
  const ms = anim.ms as number | number[];
  return Array.isArray(ms) ? ms : anim.frames.map(() => ms);
};
const totalMs = (name: string): number => msOf(name).reduce((a, b) => a + b, 0);

describe('laundromat 장난감 길이 (H5)', () => {
  // 3번 건조기 × ズッシー(9-3절 O5 재사용): 문 벌컥 행렬 + 머리 위 양말이 붙인 엉뚱함이다. 옛 판 양말 혹(`duct.sock_through`)은 v2에서 뺐다.
  it.skipIf(!has('dryer_3.burst', 'dryer_3.sock_head'))(`3번 건조기 쿵: 문 벌컥 행렬 + 머리 위 양말 ≤ ${H5_MAX_MS}ms`, () => {
    const burst = totalMs('dryer_3.burst');
    const sock = totalMs('dryer_3.sock_head');
    expect(burst + sock, `burst ${burst}ms + sock_head ${sock}ms`).toBeLessThanOrEqual(H5_MAX_MS);
  });


  it.skipIf(!has('dryer_3.burst', 'dryer_3.burst#2'))('두 번째부터: `burst#2`가 첫 판보다 짧다(H5 짧은 판)', () => {
    expect(totalMs('dryer_3.burst#2')).toBeLessThan(totalMs('dryer_3.burst'));
  });
});

// ADR-0761 H6(클리어 연출 8초 안): 빨래방 클리어는 이미 넘는다(#802 (d), 11/25 replay 10.95초). 셔터 올라감(`shutter.roll_up`, 2/2-c1)은
// 시트에 없을 때 엔진 폴백 0.5초였다. 그림이 붙으면서 클리어가 더 길어지지 않게 폴백 길이 안으로 묶는다. 줄이는 건 Kai (d) 몫이다.
const ENGINE_FALLBACK_MS = 500;

describe('laundromat 클리어 길이 (H6, 그림이 늘리지 않음)', () => {
  it.skipIf(!has('shutter.roll_up'))(`클리어 마지막 박자 셔터 올라감 ≤ 엔진 폴백 ${ENGINE_FALLBACK_MS}ms`, () => {
    expect(totalMs('shutter.roll_up')).toBeLessThanOrEqual(ENGINE_FALLBACK_MS);
  });
});

// ADR-0761 H6 전체 길이: 마지막 탭 → 대기열이 빔(클리어 카드). `aha-10-clear` 사례(v2 #1086, 전 `aha-s6-clear`)를 실제 scene.ts에 넣고 틱으로 잰다(#802 (d)).
// 엔진과 같은 재료를 쓴다: 물건 시트 메타, 캐릭터 시트 메타(`public/sprites/*-base.json`), 글 파일(말풍선 길이 = 글자 수).
// 시트 알파는 안 넣는다(누를 대상 고르기에만 쓰여 길이와 상관없음).
//
// 8초를 넘던 동안은 상한이 그때 잰 길이(`KNOWN_OVER_TICKS`)였다. #802 (d)로 8초 안에 들어와 null이고, 이제 H6 480틱으로 잠겨 있다.
// 다시 숫자로 되돌리지 않는다. 클리어에 박자를 더하려면 다른 박자를 뺀다(설계 laundromat.md 8-2).
const H6_TICKS = Math.round(8000 / TICK_MS);
/** 11/26 main(`120b465`, #963 뒤) 10.77초(646틱)였다. #802 (d)(PR #966)로 7.77초(466틱)가 되어 null, H6 480틱으로 잠근다. */
const KNOWN_OVER_TICKS: number | null = null;

const characters = JSON.parse(readFileSync(join(ROOT, 'content', 'characters.json'), 'utf8')) as CharactersData;
const texts = Object.fromEntries(
  Object.entries(JSON.parse(readFileSync(join(ROOT, 'content', 'text', 'ja.json'), 'utf8')) as Record<string, unknown>).filter(
    (e): e is [string, string] => typeof e[1] === 'string',
  ),
);
const sprites = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, parseSpriteMeta(JSON.parse(readFileSync(join(ROOT, 'public', 'sprites', `${c.id}-base.json`), 'utf8')))]),
);
const sceneData: SceneData = {
  screen: JSON.parse(readFileSync(join(ROOT, 'content', 'screens', 'laundromat.json'), 'utf8')) as ScreenData,
  characters,
  art: sheet,
  sprites,
  texts,
  // 바람(`wind`, #1157) 길이·칸 1 신호. 엔진 `screenData`와 같은 재료.
  propFx: parsePropFxMeta(JSON.parse(readFileSync(join(ROOT, 'public', 'ui', 'prop-fx.json'), 'utf8'))),
};

/** 행동 하나를 실제 탭으로 누르고, 마지막 탭부터 연출이 끝날 때까지 틱 수. */
function tapAndWait(s: SceneState, a: Action, input: Input, d: SceneData = sceneData): number {
  const plan = planAction(d.screen, sceneLayout(d, s), a, input, {});
  expect(plan.warnings).toEqual([]);
  let ticks = 0;
  for (const t of plan.taps) {
    expect(sceneTap(d, s, t.at, input === 'touch' ? 8 : 0, input === 'touch').kind).toBe('intent');
    ticks = 0;
    while (isBusy(s) && ticks < 20_000) {
      sceneTick(d, s);
      ticks++;
    }
  }
  return ticks;
}

function clearTicks(input: Input): number {
  const c = CASES_BY_SCREEN.laundromat!.find((x) => x.id === 'aha-10-clear')!;
  const s = createScene(sceneData);
  while (stillBusy(s)) sceneTick(sceneData, s);
  for (const a of c.pre ?? []) tapAndWait(s, a, input);
  const ticks = tapAndWait(s, c.action!, input);
  expect(s.cleared, '사례가 클리어까지 안 감').toBe(true);
  return ticks;
}

const secs = (t: number): string => `${((t * TICK_MS) / 1000).toFixed(2)}초(${t}틱)`;

describe('laundromat 클리어 전체 길이 (H6, 마지막 탭 → 카드)', () => {
  for (const input of ['mouse', 'touch'] as const) {
    it(`${input}: 지금 길이보다 길어지지 않는다 (8초 안이면 H6 ${H6_TICKS}틱)`, () => {
      const t = clearTicks(input);
      expect(t, `클리어 ${secs(t)}`).toBeLessThanOrEqual(KNOWN_OVER_TICKS ?? H6_TICKS);
    });
  }

  it.skipIf(KNOWN_OVER_TICKS === null)('8초 안에 들어왔으면 KNOWN_OVER_TICKS를 null로 바꿔 H6로 잠근다', () => {
    const t = clearTicks('mouse');
    expect(t, `클리어 ${secs(t)}로 8초 안이에요. 이 파일 KNOWN_OVER_TICKS를 null로 바꿔 주세요(#802 (d))`).toBeGreaterThan(H6_TICKS);
  });
});

// ── v2 픽스처(엔진 기능 회귀) ───────────────────────────────────────────────
// v3는 walkUp·바람·keep 상자 겹침을 안 쓴다(#1181). 엔진 기능은 남아 있어서 v2 빨래방을 얼려 둔 데이터로 실제 탭을 돌린다.
// ⑥ 앞까지 = v2 정답 앞 6개(까치 깨우기 → 동전 → 수건 집기 → 통에 → 동전 집기 → 낀 동전), ⑥ = 7번째(プピ × 세탁기).
const TESTDATA = join(ROOT, 'src', 'core', 'testdata');
const v2Sheet = parseSceneArt(JSON.parse(readFileSync(join(TESTDATA, 'laundromat-v2.objects.json'), 'utf8')));
const v2Screen = JSON.parse(readFileSync(join(TESTDATA, 'laundromat-v2.screen.json'), 'utf8')) as ScreenData;
const v2Data: SceneData = {
  ...sceneData,
  screen: v2Screen,
  art: v2Sheet,
  texts: { ...texts, ...(JSON.parse(readFileSync(join(TESTDATA, 'laundromat-v2.ja.json'), 'utf8')) as Record<string, string>) },
};
const V2_GO = { pre: v2Screen.solution!.slice(0, 6), action: v2Screen.solution![6]! };
const v2Has = (n: string): boolean => n in v2Sheet.anims;
const v2TotalMs = (n: string): number => {
  const anim = v2Sheet.anims[n]!;
  const ms = anim.ms as number | number[];
  return Array.isArray(ms) ? ms.reduce((a, b) => a + b, 0) : ms * anim.frames.length;
};

/** v2 픽스처에서 ⑥ 앞까지 실제 탭으로 가고 ⑥ 탭을 넣은 장면(연출은 아직 안 돎). `before`는 ⑥ 탭 직전 상태를 본다. */
function v2AtGo(before?: (s: SceneState) => void): SceneState {
  const s = createScene(v2Data);
  while (stillBusy(s)) sceneTick(v2Data, s);
  for (const a of V2_GO.pre) tapAndWait(s, a, 'mouse', v2Data);
  before?.(s);
  const plan = planAction(v2Data.screen, sceneLayout(v2Data, s), V2_GO.action, 'mouse', {});
  expect(plan.warnings).toEqual([]);
  for (const t of plan.taps) sceneTap(v2Data, s, t.at, 0, false);
  return s;
}

// C7 다시 짜기 ⑥(#1093, 설계 16-13-4·16-13-5): 낀 동전 상태에서 プピ × 세탁기는 오른쪽 옆까지 걸어가(`walkUp`) 꽉 쥐고,
// 보풀이 홈에서 날아가며 동전이 가라앉는다(`washer.lint_blow`). "왜 들어갔나"의 원인(보풀 띠)이 날림 직전까지 화면에 있어야 한다.
// 탭 → 걷기 → 쥐기 동안 세탁기 그림이 이미 낀 동전 아닌 모습으로 바뀌면 원인과 결과가 시간에서 떨어진다(Luna #1154 조건).
describe('laundromat v2 픽스처 C7 ⑥ 보풀 날림: 걸어가서 불고, 날림 직전까지 낀 동전·보풀이 보인다 (#1093)', () => {
  const rule = v2Screen.rules.find((r) => r.id === 'washer_go');

  it('washer.lint_blow가 시트에 있고 500ms 안·hold다', () => {
    expect(v2Has('washer.lint_blow')).toBe(true);
    expect(v2TotalMs('washer.lint_blow')).toBeLessThanOrEqual(500);
    expect(v2Sheet.anims['washer.lint_blow']!.hold).toBe(true);
  });

  it('washer_go show: 쥐기 뒤, 부르르·회전·대사 앞에 lint_blow', () => {
    const show = (rule?.show ?? []).map((s) => JSON.stringify(s));
    const at = (line: object): number => show.indexOf(JSON.stringify(line));
    const blow = at({ anim: ['washer', 'lint_blow'] });
    expect(blow, 'lint_blow 줄이 없음').toBeGreaterThanOrEqual(0);
    expect(blow).toBeGreaterThan(at({ fx: ['squeak_text', 'ppik'] }));
    expect(blow).toBeLessThan(at({ fx: ['rattle', 'washer'] }));
    expect(blow).toBeLessThan(at({ anim: ['washer', 'spin'] }));
    expect(blow).toBeLessThan(show.findIndex((s) => s.startsWith('{"say"')));
  });

  it('⑥ 탭 → lint_blow 시작: プピ가 세탁기 옆(발 x 236 근처)에 서 있고, 그때까지 세탁기는 낀 동전 모습', () => {
    const s = v2AtGo((b) => expect(b.puzzle.flags['coin.stuck']).toBe(true));
    let startX: number | null = null;
    for (let i = 0; i < 20_000 && isBusy(s); i++) {
      sceneTick(v2Data, s);
      // 바람 칸 1 신호로 겹쳐 뜨므로(#1157) 대기열 차례(`current`)와 겹친 것(`overlays`)을 다 본다.
      const blowing = [s.current, ...s.overlays].some((p) => p?.ev.type === 'anim' && p.ev.target === 'washer' && p.ev.name === 'lint_blow');
      if (blowing) {
        startX = s.walkers.ppik.x;
        break;
      }
      expect(shownFlags(s, 'washer')['coin.stuck'], `날림 전 ${i}틱: 세탁기가 낀 동전 모습이 아님`).toBe(true);
    }
    expect(startX, 'lint_blow가 재생되지 않음').not.toBeNull();
    expect(Math.abs(startX! - 236), `プピ 발 x ${startX}`).toBeLessThanOrEqual(4);
  });
});

// #1157 바람 걸음: `プピッ`과 바람은 꽉 쥔 칸(squeeze 칸 1, 200ms) 신호에 같이 뜨고, 보풀 날림(`lint_blow`)은
// 바람 칸 1(퍼짐, +100ms)이 뜨는 틱에 겹쳐 시작한다(Luna 그림 조건 #1156). ⑥은 위로 부는 `wind_up`(투입 홈 보풀 쪽, #1093)이다. 바람·날림은 닭 연출 1000ms 안에 끝나 ⑥ 길이에 더하지 않는다.
describe('laundromat v2 픽스처 C7 ⑥ 바람: 꽉 쥔 칸에 プピッ+바람, 바람 퍼짐 틱에 보풀 날림 (#1157)', () => {
  it('시작 틱: squeak_text = wind_up = 쥐기 + 12, lint_blow = wind_up + 6, 바람 22틱, 다 닭 연출(60틱) 안', () => {
    const s = v2AtGo();
    const first: Record<string, number> = {};
    let windLast = -1;
    for (let i = 0; i < 20_000 && isBusy(s); i++) {
      sceneTick(v2Data, s);
      for (const p of [s.current, ...s.overlays]) {
        if (!p) continue;
        const ev = p.ev;
        const key = ev.type === 'anim' ? `${ev.target}.${ev.name}` : ev.type === 'fx' ? `fx:${ev.effect}` : null;
        if (key && p.t === 0 && first[key] === undefined) first[key] = s.tick;
        if (key === 'fx:wind_up') windLast = s.tick;
      }
    }
    const squeeze = first['ppik.common.squeeze_chicken']!;
    expect(squeeze, '쥐기가 재생되지 않음').toBeDefined();
    expect(first['fx:squeak_text']).toBe(squeeze + 12);
    expect(first['fx:wind_up']).toBe(squeeze + 12);
    expect(first['washer.lint_blow']).toBe(first['fx:wind_up']! + 6);
    expect(windLast - first['fx:wind_up']! + 1).toBe(22);
    expect(windLast).toBeLessThan(squeeze + 60);
    // 바람 다음 줄 신호는 물건 줄만 당긴다: 부르르(`rattle washer`, fx)는 lint_blow 뒤 같은 줄 차례라 닭 연출이 끝난 뒤다.
    expect(first['fx:rattle']).toBeGreaterThanOrEqual(squeeze + 60);
  });
});

// ⑥ 바람 끝 ↔ 낀 동전 keep 상자(#1172 Theo 리뷰 우려). 바람 가운데 줄은 보풀을 "가리켜야" 하지만, 낀 동전·보풀 띠
// (그림 keep 상자, 결정 2a6853af)를 덮으면 원인이 바람 그림에 묻힌다. #1172 배포본에서 줄 끝(y 183)은 상자 아래끝(y 180) 밑 세로 2px다.
// 가로 범위는 상자 안이라 "바로 밑에서 위를 가리킴"이다. 멀어지면(빈 줄 > 5px) 보풀을 안 가리키는 그림이 된다.
// 그림(`wind_up` 칸 모양·anchor), プピ 부리 점(`beak`), 걸어가는 자리(`walkUp` 설 곳)가 바뀌면 이 거리가 같이 움직여서 한 곳에서 막는다.
// 부는 점은 엔진 `main.ts` `beakAt`과 같은 식이다(바람이 시작된 틱의 칸 부리 점, 판 위면 발 내림).
describe('laundromat v2 픽스처 C7 ⑥ 바람 끝: 낀 동전 keep 상자를 안 덮고 가까이서 멈춘다 (#1172)', () => {
  const fxMeta = sceneData.propFx!;
  const fxPng = decodeIndexed(readFileSync(join(ROOT, 'public', 'ui', 'prop-fx.png')));
  const stuck = v2Sheet.objects.find((o) => o.key === 'washer')!.states!.find((p) => p.when?.flags?.['coin.stuck'] === true);
  const keep = (stuck && 'keep' in stuck ? stuck.keep : undefined)?.[0];
  if (!keep) throw new Error('washer 낀 동전 모습 줄에 keep 상자 없음');

  /** 화면에 칠해지는 바람 픽셀(알파 > 0). 뒤집힌 칸은 엔진 `drawSourceFx`처럼 좌우를 뒤집는다. */
  function windPixels(p: { src: readonly number[]; x: number; y: number; flip: boolean }): [number, number][] {
    const [sx, sy, w, h] = p.src as [number, number, number, number];
    const out: [number, number][] = [];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (fxPng.rgba[((sy + y) * fxPng.width + sx + x) * 4 + 3]! > 0) out.push([p.x + (p.flip ? w - 1 - x : x), p.y + y]);
    return out;
  }

  it('바람이 도는 매 틱: keep 상자 안 픽셀 0, 칸 1 줄 끝과 상자 사이 빈 줄 1~5px(#1172 배포본 세로 2px)', () => {
    const s = v2AtGo();
    const [kx, ky, kw, kh] = keep;
    const inKeep = ([x, y]: [number, number]) => x >= kx && x < kx + kw && y >= ky && y < ky + kh;
    let drawn = 0;
    let frame1Gap: number | null = null;
    for (let i = 0; i < 20_000 && isBusy(s); i++) {
      sceneTick(v2Data, s);
      const f = activeFx(s).find((x) => x.effect === 'wind_up');
      if (!f) continue;
      const pose = charPose(v2Data, s, 'ppik');
      const then = pose.event ? { ...pose, event: { ...pose.event, ms: Math.round(pose.event.ms - f.t * TICK_MS) } } : pose;
      const w = s.walkers.ppik;
      const at = spriteBeak(sprites.ppik!, then, w.x, w.y + boardDrop(v2Data, s, 'ppik'), spriteFacing(sprites.ppik!, then, w.facing));
      expect(at, `${f.t}틱: 부리 점 없음(바람이 안 그려짐)`).not.toBeNull();
      const p = sourcePlace(fxMeta, 'wind_up', at!, f.t * TICK_MS);
      if (!p) continue;
      drawn++;
      const px = windPixels(p);
      expect(px.filter(inKeep), `${f.t}틱 바람 픽셀이 keep [${keep}] 안`).toEqual([]);
      // 칸 1(퍼짐): 바람 픽셀과 상자 사이 빈 픽셀 줄 수(가로·세로 중 큰 쪽, 맞닿으면 0). 위로 부는 줄 끝은 상자 바로 아래에 온다.
      if (p.src === fxMeta.anims.wind_up!.frames[1]) {
        const gap = Math.min(...px.map(([x, y]) => Math.max(kx - x, x - (kx + kw - 1), ky - y, y - (ky + kh - 1)) - 1));
        frame1Gap = frame1Gap === null ? gap : Math.min(frame1Gap, gap);
      }
    }
    expect(drawn, '바람 칸이 한 번도 안 그려짐').toBeGreaterThan(0);
    expect(frame1Gap, '칸 1이 안 그려짐').not.toBeNull();
    expect(frame1Gap!).toBeGreaterThanOrEqual(1);
    expect(frame1Gap!, '칸 1 줄 끝이 보풀에서 멀어짐(보풀을 안 가리킴)').toBeLessThanOrEqual(5);
  });
});

// v3 R1(#1181 시트 PR 1/3, 이야기 글 7-2 R1): プピ × 자는 까치 → `magpie.gya`(hold) → `magpie.fall_hook`(object hanger) → `magpie.fly_shelf`.
// PM #1219 리뷰: ギャッ 칸이 `fall_hook` 끝까지 남는지. Luna 7-2: 날기는 걸린 옷걸이를 가로지르지 않는다(오른쪽 밖으로 돌아 아래로).
describe('laundromat v3 R1 까치 깸: ギャッ → 옷걸이 걸림 → 바구니로 (#1181)', () => {
  type Box = { left: number; top: number; width: number; height: number };
  const frameBox = (i: number): Box => {
    const f = sheet.frames[i]!;
    return { left: f.at[0], top: f.at[1], width: f.src[2], height: f.src[3] };
  };
  const overlaps = (a: Box, b: Box): boolean =>
    a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
  const center = (b: Box): [number, number] => [b.left + b.width / 2, b.top + b.height / 2];

  /** R1 직전(정답 첫 수 R5까지)에서 R1을 탭하고, 틱마다 (재생 중 이벤트, 까치 칸, 옷걸이 칸, 옷걸이 없음)을 모은다. */
  function r1Ticks(): { ev: string; magpie: Box | null; hanger: Box | null; hangerAbsent: boolean }[] {
    const s = createScene(sceneData);
    while (stillBusy(s)) sceneTick(sceneData, s);
    const [r5, r1] = sceneData.screen.solution!;
    tapAndWait(s, r5!, 'mouse');
    const plan = planAction(sceneData.screen, sceneLayout(sceneData, s), r1!, 'mouse', {});
    const out: ReturnType<typeof r1Ticks> = [];
    for (const t of plan.taps) {
      expect(sceneTap(sceneData, s, t.at, 0, false).kind).toBe('intent');
      while (stillBusy(s)) {
        sceneTick(sceneData, s);
        const ev = s.current?.ev;
        const view = sceneArtView(sceneData, s);
        const absent = view.absent!;
        out.push({
          ev: !ev ? 'idle' : ev.type === 'anim' ? `${ev.target}.${ev.name}` : ev.type,
          magpie: animFrameBox(sheet, view, 'magpie'),
          hanger: animFrameBox(sheet, view, 'hanger'),
          hangerAbsent: absent('hanger'),
        });
      }
    }
    return out;
  }

  it.skipIf(!has('magpie.gya', 'magpie.fall_hook', 'magpie.fly_shelf'))('ギャッ은 1틱 hold이고, fall_hook 내내 둥지에 입 벌린 채 남는다', () => {
    expect(animTicks(sheet.anims['magpie.gya']!)).toBe(1);
    expect(sheet.anims['magpie.gya']!.hold).toBe(true);
    const gya = frameBox(sheet.anims['magpie.gya']!.frames[0]!);
    const ticks = r1Ticks();
    const fall = ticks.filter((t) => t.ev === 'magpie.fall_hook');
    expect(fall.length).toBe(animTicks(sheet.anims['magpie.fall_hook']!));
    for (const t of fall) expect(t.magpie).toEqual(gya);
    // 옷걸이는 fall_hook 전에는 안 그리고(까치 그림의 일부), 첫 틱은 반쯤 떨어진 칸이다(부리 옷걸이와 한 틱 두 개 0).
    const firstFall = ticks.findIndex((t) => t.ev === 'magpie.fall_hook');
    for (const t of ticks.slice(0, firstFall)) expect(t.hangerAbsent && t.hanger === null, t.ev).toBe(true);
    expect(fall[0]!.hanger).toEqual(frameBox(sheet.anims['magpie.fall_hook']!.frames[0]!));
  });

  it.skipIf(!has('magpie.fall_hook', 'magpie.fly_shelf'))('날기 칸은 걸린 옷걸이(까딱 칸 포함)와 안 겹치고, 칸 사이 가운데 이동 ≤ 21px(R3)', () => {
    // 걸린 칸 넷만(새 R1, 설계 14-4): 칸 0 빠진 거꾸로·칸 1 옆으로 누움은 둥지 ギャッ(날기 칸 0 = gya hold) 옆을 지나고,
    //   fly_shelf는 fall_hook이 끝나야 시작해서 실제로 겹치는 틱은 0이다(Theo #1326 리뷰 1). 그 두 칸의 둥지·까치 겹침은 미리보기 검사가 본다.
    const hooked = sheet.anims['magpie.fall_hook']!.frames.slice(2).map(frameBox);
    const fly = sheet.anims['magpie.fly_shelf']!.frames.map(frameBox);
    for (const [i, b] of fly.entries()) for (const h of hooked) expect(overlaps(b, h), `fly_shelf 칸 ${i}`).toBe(false);
    for (let i = 1; i < fly.length; i++) {
      const [ax, ay] = center(fly[i - 1]!), [bx, by] = center(fly[i]!);
      expect(Math.hypot(bx - ax, by - ay), `fly_shelf 칸 ${i - 1} → ${i}`).toBeLessThanOrEqual(21);
    }
    // 마지막 칸 = 빈 바구니 위 앉은 까치(멈춘 모습)라 끝나도 안 튄다.
    const ticks = r1Ticks();
    const flyTicks = ticks.filter((t) => t.ev === 'magpie.fly_shelf');
    expect(flyTicks.at(-1)!.magpie).toEqual(fly.at(-1));
  });

  it.skipIf(!has('magpie.gya', 'magpie.fall_hook', 'magpie.fly_shelf'))(`R1 까치·옷걸이 연출 합 ≤ H5 ${H5_MAX_MS}ms`, () => {
    const sum = totalMs('magpie.gya') + totalMs('magpie.fall_hook') + totalMs('magpie.fly_shelf');
    expect(sum).toBeLessThanOrEqual(H5_MAX_MS);
  });

  it.skipIf(!has('hanger.drop'))('R2 옷걸이 떨어짐은 설계 330ms(이야기 글 2-1 R2)', () => {
    expect(totalMs('hanger.drop')).toBe(330);
  });
});

// v3 시트 PR 2/3: R4 끌어오기 → 벽에 기댐 → (R4') 까치가 채 감 / (R4_keep) 바닥으로 떨어짐, R6 거래, T7 등 돌림.
// 열쇠는 이 사이 여러 물건 그림(틈·기댄 옷걸이·까치 부리·바닥 열쇠)을 옮겨 다닌다. 매 틱 화면에 열쇠가 딱 하나인지 본다(두 개·0개면 "튀었다").
// R4_keep은 `カシャン`(30틱)이 쓰러짐과 열쇠 떨어짐 사이에 있으면 열쇠가 0.5초 안 보여서, show를 쓰러짐 → 열쇠 떨어짐 → カシャン으로 둔다.
describe('laundromat v3 R4·R6 열쇠는 매 틱 딱 하나 (#1181 시트 PR 2/3)', () => {
  const framesOf = (name: string): number[] => sheet.anims[name]?.frames ?? [];
  const pic = (target: string) => objectOf(sheet, target)!;
  const restFrames = (target: string, pickState: (flags: Record<string, boolean>) => boolean = () => true): number[] => {
    const o = pic(target);
    const out: number[] = [];
    if (typeof o.default.frame === 'number' && pickState({})) out.push(o.default.frame);
    for (const st of o.states ?? []) if (typeof st.frame === 'number' && pickState(st.when.flags ?? {})) out.push(st.frame);
    return out;
  };
  /** 열쇠가 그려진 칸 전부. 열쇠 없는 칸: gap.lean_fall, peek, snatch 날기 셋, gya_basket, bite_coin, 빈 부리·100엔 까치. */
  const keyFrames = (): Set<number> =>
    new Set([
      ...['gap.hook_drag', 'gap.lean', 'gap.lean_glint', 'gap.key_fall', 'magpie.key_drop', 'magpie.fly_basket', 'magpie.snub'].flatMap(framesOf),
      framesOf('magpie.snatch').at(-1)!,
      ...restFrames('gap'),
      ...restFrames('key'),
      ...restFrames('magpie', (f) => f['key.stolen'] === true),
    ]);

  /** 사례 pre까지 가고 action을 탭한 뒤, 틱마다 (재생 중 이벤트, 그린 칸 중 열쇠 칸 수). */
  function keyCounts(caseId: string): { ev: string; keys: number }[] {
    const c = CASES_BY_SCREEN.laundromat!.find((x) => x.id === caseId)!;
    const s = createScene(sceneData);
    while (stillBusy(s)) sceneTick(sceneData, s);
    for (const a of c.pre ?? []) tapAndWait(s, a, 'mouse');
    const keys = keyFrames();
    const plan = planAction(sceneData.screen, sceneLayout(sceneData, s), c.action!, 'mouse', {});
    const out: { ev: string; keys: number }[] = [];
    for (const t of plan.taps) {
      expect(sceneTap(sceneData, s, t.at, 0, false).kind).toBe('intent');
      while (stillBusy(s)) {
        sceneTick(sceneData, s);
        const ev = s.current?.ev;
        const d = sceneDraws(sheet, sceneArtView(sceneData, s));
        const drawn = [...d.back.filter((f): f is number => typeof f === 'number'), ...d.front, ...d.overlays.map((o) => o.frame)];
        out.push({ ev: !ev ? 'idle' : ev.type === 'anim' ? `${ev.target}.${ev.name}` : ev.type, keys: drawn.filter((f) => keys.has(f)).length });
      }
    }
    return out;
  }
  /** 같은 (이벤트, 열쇠 수)가 이어지는 구간으로 줄인 글. 실패 메시지용. */
  const runs = (ts: { ev: string; keys: number }[]): string => {
    const out: string[] = [];
    let prev = '', n = 0;
    for (const t of ts) {
      const k = `${t.ev}:${t.keys}`;
      if (k === prev) n++;
      else {
        if (prev) out.push(`${prev}×${n}`);
        prev = k;
        n = 1;
      }
    }
    if (prev) out.push(`${prev}×${n}`);
    return out.join(' → ');
  };

  const NEED = ['gap.hook_drag', 'gap.lean', 'gap.lean_glint', 'gap.lean_fall', 'gap.key_fall', 'magpie.peek', 'magpie.snatch', 'magpie.fly_basket', 'magpie.gya_basket', 'magpie.key_drop', 'magpie.bite_coin', 'magpie.snub'];
  it.skipIf(!has(...NEED)).each([
    ['aha-6-hook', "R4 + R4' 채 감"],
    ['aha-hook-keep', 'R4_keep 바닥으로'],
    ['aha-8-trade', 'R6 거래'],
    ['try-t7-snub', 'T7 등 돌림'],
  ])('%s (%s)', (caseId) => {
    const ts = keyCounts(caseId);
    // 한 틱(16ms)만 봐준다: R4' 채 가는 칸(부리·갈고리 둘, 결정 82501dad), 쓰러짐 1틱(R4_keep), ギャッ 1틱(R6, 결정 efe78680).
    expect(ts.filter((t) => t.keys !== 1).length, runs(ts)).toBeLessThanOrEqual(1);
  });
});

// v3 시트 PR 3/3: 진입(설계 4-6, 결정 228e7e0d). 셔터 열림·장대 끝 열쇠로 시작 → 시코 → ピッ → 셔터 내려옴 → 엉덩방아 → 열쇠 미끄러짐 → 반짝.
// 열쇠는 장대 끝(gap이 붙든 칸) → 떨어짐·미끄러짐(gap.key_slip) → 길바닥(gap 멈춘 모습)으로 한 물건 안에서 옮겨 간다.
describe('laundromat v3 진입: 장대 끝 열쇠가 쿵에 튀어 틈 밖으로 (#1181 시트 PR 3/3)', () => {
  const NEED = ['shutter.intro_open', 'key.intro_carry', 'shutter.roll_down', 'gap.key_slip'];
  const framesOf = (name: string): number[] => sheet.anims[name]?.frames ?? [];
  const keyFrames = (): Set<number> => {
    const gap = objectOf(sheet, 'gap')!;
    return new Set([...['key.intro_carry', 'gap.key_slip', 'gap.glint'].flatMap(framesOf), gap.default.frame as number]);
  };
  type Tick = { tick: number; ev: string; keys: number; drawn: number[]; bumpMs: number | null };
  /** 판을 만든 틱(0)부터 대기열이 빌 때까지 매 틱 그린 칸. */
  function introTicks(): Tick[] {
    const s = createScene(sceneData);
    const keys = keyFrames();
    const out: Tick[] = [];
    const snap = (): void => {
      const ev = s.current?.ev;
      const d = sceneDraws(sheet, sceneArtView(sceneData, s));
      const drawn = [...d.back.filter((f): f is number => typeof f === 'number'), ...d.front, ...d.overlays.map((o) => o.frame)];
      const pose = charPose(sceneData, s, 'jjuk');
      out.push({
        tick: s.tick,
        ev: !ev ? 'idle' : ev.type === 'anim' ? `${ev.target}.${ev.name}` : ev.type,
        keys: drawn.filter((f) => keys.has(f)).length,
        drawn,
        bumpMs: pose.event?.name === 'common.bump_bottom' ? pose.event.ms : null,
      });
    };
    snap();
    while (stillBusy(s)) {
      sceneTick(sceneData, s);
      snap();
    }
    return out;
  }

  it.skipIf(!has(...NEED))('시작 모습 둘은 1틱 hold, 셔터 내려옴은 roll_up과 같은 29틱이고 끝 칸이 잠긴 셔터(멈춘 모습)', () => {
    for (const n of ['shutter.intro_open', 'key.intro_carry']) {
      expect(sheet.anims[n]!.hold, n).toBe(true);
      expect(animTicks(sheet.anims[n]!), n).toBe(1);
    }
    expect(sheet.anims['key.intro_carry']!.object).toBe('gap');
    expect(animTicks(sheet.anims['shutter.roll_down']!)).toBe(animTicks(sheet.anims['shutter.roll_up']!));
    expect(framesOf('shutter.roll_down').at(-1)).toBe(objectOf(sheet, 'shutter')!.default.frame);
    expect(framesOf('gap.key_slip').at(-1)).toBe(objectOf(sheet, 'gap')!.default.frame);
  });

  it.skipIf(!has(...NEED))('장대 끝 열쇠는 쭉이 시작 자리 서 있기 carry 점에 아래 가운데를 맞춘다', () => {
    const s = createScene(sceneData);
    const w = s.walkers.jjuk;
    const c = spriteCarry(sprites.jjuk!, charPose(sceneData, s, 'jjuk'), w.x, w.y, charFacing(sceneData, s, 'jjuk'));
    expect(c).not.toBe('rest');
    const f = sheet.frames[framesOf('key.intro_carry')[0]!]!;
    const { x, y } = c as { x: number; y: number };
    expect([f.at[0], f.at[1]]).toEqual([Math.round(x - f.src[2] / 2), y - f.src[3]]);
  });

  it.skipIf(!has(...NEED))('판을 만든 틱부터 끝까지 열쇠는 매 틱 딱 하나이고, 길바닥 열쇠는 미끄러짐 전에 안 보인다', () => {
    const ts = introTicks();
    expect(ts.filter((t) => t.keys !== 1).map((t) => `${t.tick}:${t.ev}:${t.keys}`)).toEqual([]);
    const street = objectOf(sheet, 'gap')!.default.frame as number;
    const slip0 = framesOf('gap.key_slip')[0]!;
    const firstSlip = ts.findIndex((t) => t.drawn.includes(slip0));
    expect(firstSlip).toBeGreaterThan(0);
    for (const t of ts.slice(0, firstSlip)) expect(t.drawn.includes(street), `${t.tick}:${t.ev}`).toBe(false);
    // 틱 0(밝아짐·카드 동안)부터 열린 셔터 + 장대 끝 열쇠
    expect(ts[0]!.drawn).toContain(framesOf('shutter.intro_open')[0]!);
    expect(ts[0]!.drawn).toContain(framesOf('key.intro_carry')[0]!);
  });

  it.skipIf(!has(...NEED))('열쇠 미끄러짐은 엉덩방아 칸 1(쿵, 100ms)에 겹쳐 시작한다(Luna PR #1233 조건)', () => {
    const ts = introTicks();
    const slip0 = framesOf('gap.key_slip')[0]!;
    const first = ts.find((t) => t.drawn.includes(slip0))!;
    expect(first.bumpMs, '엉덩방아 중이 아님').not.toBeNull();
    expect(first.bumpMs!).toBeGreaterThanOrEqual(100);
    expect(first.bumpMs!).toBeLessThan(100 + TICK_MS);
  });

  it.skipIf(!has(...NEED))('진입 전체 ≤ 10초(600틱, 넘으면 E3부터 줄임, 이야기 글 2-1)', () => {
    const ts = introTicks();
    expect(ts.at(-1)!.tick).toBeLessThanOrEqual(600);
  });
});

// K7·K8(#1243, 팀 기록 docs/decisions/2026-12-05-laundromat-v3-k7-k8-composite-feather.md 5): R1·R2 결과 뒤 정지 화면에 원인이 남는지.
// 깃털 = 옷걸이 칸 안에서 집은 뒤 바닥 세모 칸(`hanger.picked`, 깃털 없음)에 없는 색 픽셀(깃 tealD·깃대 tealM. 철사 white·lint·lav와 ink는 그 칸에 다 있다).
describe('laundromat v3 K7·K8 정지 화면 깃털·비켜 서기 (#1243)', () => {
  const png = decodeIndexed(readFileSync(join(ROOT, 'public', 'scenes', sheet.image)));
  const rgbAt = (i: number): string | null => (png.rgba[i * 4 + 3] === 0 ? null : `${png.rgba[i * 4]},${png.rgba[i * 4 + 1]},${png.rgba[i * 4 + 2]}`);
  const framePx = (frame: number): { x: number; y: number; rgb: string }[] => {
    const f = sheet.frames[frame]!;
    const [sx, sy, w, h] = f.src;
    const out: { x: number; y: number; rgb: string }[] = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const rgb = rgbAt((sy + y) * png.width + sx + x);
      if (rgb) out.push({ x: f.at[0] + x, y: f.at[1] + y, rgb });
    }
    return out;
  };
  const pickedFloor = objectOf(sheet, 'hanger')?.states?.find((st) => st.when.flags?.['hanger.picked'] === true && st.when.flags?.['hanger.flat'] === undefined)?.frame;
  const WIRE_RGB = new Set(typeof pickedFloor === 'number' ? framePx(pickedFloor).map((p) => p.rgb) : []);
  type Box = { left: number; top: number; width: number; height: number };
  /** 사례 끝(대기열 빔)까지 가서 옷걸이 그림 칸 상자·화면 깃털 픽셀·세 사람 몸 상자. */
  function endOf(caseId: string): { hanger: Box | null; feather: [number, number][]; bodies: Record<string, Box> } {
    const c = CASES_BY_SCREEN.laundromat!.find((x) => x.id === caseId)!;
    const s = createScene(sceneData);
    while (stillBusy(s)) sceneTick(sceneData, s);
    for (const a of [...(c.pre ?? []), c.action!]) tapAndWait(s, a, 'mouse');
    const o = objectOf(sheet, 'hanger')!;
    const drawnNow = (): number[] => {
      const dr = sceneDraws(sheet, sceneArtView(sceneData, s));
      return [...dr.back.filter((f): f is number => typeof f === 'number'), ...dr.front, ...dr.overlays.map((x) => x.frame)];
    };
    // 덕트에 걸린 옷걸이는 멈춘 모습 loop(걸림 칸 `default.frame` → 흔들림 칸들)로 돈다. 대사 길이에 따라 끝 틱이 흔들림 칸에
    // 걸리면 칸 상자 왼쪽이 달라 깃털 상대 x가 어긋나므로, loop가 걸림 칸으로 돌아올 때까지 빈 틱을 더 돌린다(#1323).
    // 흔들림 칸의 깃털 자리는 아래 'R1 걸림 loop 칸 전부' 검사가 따로 본다.
    const loopFrames = new Set(o.default.loop?.frames ?? []);
    const swinging = (): boolean => drawnNow().some((f) => loopFrames.has(f) && f !== o.default.frame);
    // 상한 = loop 두 바퀴. loop ms를 바꿔도 숫자를 따로 맞출 일이 없다(#1331 리뷰).
    const maxTicks = 2 * Math.ceil((o.default.loop?.ms ?? []).reduce((a, b) => a + b, 0) / TICK_MS);
    for (let i = 0; i < maxTicks && swinging(); i++) sceneTick(sceneData, s);
    expect(swinging(), `${caseId}: ${maxTicks}틱(loop 두 바퀴) 안에 옷걸이 loop가 걸림 칸(default.frame)으로 안 돌아옴`).toBe(false);
    const drawn = drawnNow();
    const restOf = new Set<number>([o.default.frame, ...(o.default.loop?.frames ?? []), ...(o.states ?? []).map((st) => st.frame)].filter((f): f is number => typeof f === 'number'));
    const frame = drawn.find((f) => restOf.has(f));
    if (frame === undefined) return { hanger: null, feather: [], bodies: bodies(sceneData, s) };
    const f = sheet.frames[frame]!;
    const feather = framePx(frame).filter((p) => !WIRE_RGB.has(p.rgb)).map((p): [number, number] => [p.x, p.y]);
    return { hanger: { left: f.at[0], top: f.at[1], width: f.src[2], height: f.src[3] }, feather, bodies: bodies(sceneData, s) };
  }
  const overlapX = (a: Box, b: Box): number => Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left));
  const overlapY = (a: Box, b: Box): boolean => a.top < b.top + b.height && b.top < a.top + a.height;
  const inBox = ([x, y]: [number, number], b: Box): boolean => x >= b.left && x < b.left + b.width && y >= b.top && y < b.top + b.height;
  /** 걸린 옷걸이 목 꼬임 x(결정 58832d3a 갈고리 x 229). 깃털은 꼭짓점 밑 이 줄 둘레에 매달린다. */
  const NECK_X = 229;

  it.skipIf(!has('magpie.fall_hook', 'hanger.drop') || pickedFloor === undefined)('R1 끝: 덕트에 걸린 옷걸이 꼭짓점 밑에 깃털이 남는다(K7-2)', () => {
    const e = endOf('aha-2-wake');
    expect(e.hanger, 'R1 뒤 옷걸이 칸 없음').not.toBeNull();
    expect(e.hanger!.top + e.hanger!.height, '덕트 자리(바닥 아님)').toBeLessThan(120);
    expect(e.feather.length, '깃털 픽셀').toBeGreaterThanOrEqual(10);
    for (const [x, y] of e.feather) {
      expect(Math.abs(x - NECK_X), `깃털 (${x},${y})가 목 줄에서 멂`).toBeLessThanOrEqual(4);
      expect(y, `깃털 (${x},${y})가 꼭짓점 위`).toBeGreaterThanOrEqual(66);
    }
  });

  // 정지 화면은 걸림 칸에 멈춰 있지 않고 loop로 흔들린다. 플레이어가 보는 칸이 흔들림 칸이어도 깃털이 목 줄 밑에 있어야 한다
  // (K7·K8 결정 2 "걸림 3칸"). endOf는 걸림 칸만 재므로 흔들림 칸은 여기서 칸마다 본다(#1323, #1330 리뷰).
  it.skipIf(!has('magpie.fall_hook', 'hanger.drop') || pickedFloor === undefined)('R1 걸림 loop 칸 전부: 흔들려도 깃털이 목 줄 밑에 있다(K7-2)', () => {
    const o = objectOf(sheet, 'hanger')!;
    const loop = [...new Set([o.default.frame, ...(o.default.loop?.frames ?? [])].filter((f): f is number => typeof f === 'number'))];
    expect(loop.length, '걸림 칸 수(결정 2: 걸림 3칸)').toBeGreaterThanOrEqual(2);
    const restCount = framePx(o.default.frame as number).filter((p) => !WIRE_RGB.has(p.rgb)).length;
    // 흔들림 칸은 목이 229에서 ±3 움직인다. 고정 229가 아니라 그 칸의 목 줄을 기준으로 봐야 깃털만 걸림 칸 자리에 남아
    // 허공에 떠 보이는 경우(`laundromat.hanger.mjs` 머리 주석)를 잡는다. y 66 줄은 ink·철사·ink 3픽셀이고 가운데가 목이다(#1331 리뷰).
    const neckOf = (frame: number): number => {
      const row = framePx(frame).filter((p) => p.y === 66).map((p) => p.x).sort((a, b) => a - b);
      expect(row.length, `칸 ${frame} y 66 목 줄(ink·철사·ink)`).toBe(3);
      return row[1]!;
    };
    for (const frame of loop) {
      const f = sheet.frames[frame]!;
      expect(f.at[1] + f.src[3], `칸 ${frame} 덕트 자리(바닥 아님)`).toBeLessThan(120);
      const feather = framePx(frame).filter((p) => !WIRE_RGB.has(p.rgb));
      expect(feather.length, `칸 ${frame} 깃털 픽셀이 걸림 칸과 같은 수`).toBe(restCount);
      const neck = neckOf(frame);
      const top = feather.reduce((a, b) => (b.y < a.y ? b : a));
      expect(top.x, `칸 ${frame} 깃대 맨 위가 목 줄(${neck}) 바로 밑이 아님`).toBe(neck);
      for (const { x, y } of feather) {
        expect(Math.abs(x - neck), `칸 ${frame} 깃털 (${x},${y})가 그 칸 목 줄(${neck})에서 멂`).toBeLessThanOrEqual(3);
        expect(y, `칸 ${frame} 깃털 (${x},${y})가 꼭짓점 위`).toBeGreaterThanOrEqual(66);
      }
    }
  });

  // 집은 뒤 바닥 칸은 깃털이 없다(`hanger.picked`). 내려놓은 세모를 밟는 `hanger.flatten`도 그 칸을 써야 깃털이 다시 안 생긴다.
  it.skipIf(!has('hanger.flatten') || pickedFloor === undefined)('집었다 내려놓은 세모를 밟아도 납작해지는 동안 깃털이 다시 안 나타난다', () => {
    const o = objectOf(sheet, 'hanger')!;
    const hangerFrames = new Set<number>(
      [
        ...Object.entries(sheet.anims).filter(([k, a]) => a.object === 'hanger' || k.startsWith('hanger.')).flatMap(([, a]) => [...a.frames, ...(a.variants ?? []).flatMap((v) => v.frames)]),
        o.default.frame, ...(o.default.loop?.frames ?? []), ...(o.states ?? []).map((st) => st.frame),
      ].filter((f): f is number => typeof f === 'number'),
    );
    const s = createScene(sceneData);
    while (stillBusy(s)) sceneTick(sceneData, s);
    const [coin, wake, stomp] = sceneData.screen.solution!;
    const pick: Action = { char: 'jjuk', verb: 'stretch', target: 'hanger' };
    const put: Action = { char: 'jjuk', verb: 'item', target: 'hanger', item: 'hanger' };
    for (const a of [coin!, wake!, stomp!, pick, put]) tapAndWait(s, a, 'mouse');
    expect(s.puzzle.flags['hanger.picked'] && !s.puzzle.flags['hanger.flat'] && s.puzzle.hands === undefined, '내려놓은 세모').toBe(true);
    const plan = planAction(sceneData.screen, sceneLayout(sceneData, s), stomp!, 'mouse', {});
    let flattenTicks = 0;
    for (const t of plan.taps) {
      expect(sceneTap(sceneData, s, t.at, 0, false).kind).toBe('intent');
      while (stillBusy(s)) {
        sceneTick(sceneData, s);
        const ev = s.current?.ev;
        if (ev?.type === 'anim' && `${ev.target}.${ev.name}` === 'hanger.flatten') flattenTicks++;
        const dr = sceneDraws(sheet, sceneArtView(sceneData, s));
        const drawn = [...dr.back.filter((f): f is number => typeof f === 'number'), ...dr.front, ...dr.overlays.map((x) => x.frame)].filter((f) => hangerFrames.has(f));
        const n = drawn.flatMap(framePx).filter((p) => !WIRE_RGB.has(p.rgb)).length;
        expect(n, `${s.tick}틱 ${ev?.type ?? 'idle'} 옷걸이 깃털 픽셀`).toBe(0);
      }
    }
    expect(s.puzzle.flags['hanger.flat'], '납작해짐').toBe(true);
    expect(flattenTicks, 'hanger.flatten이 안 돎').toBeGreaterThan(0);
  });

  for (const caseId of ['aha-3-shake', 'aha-3-shake-dryer']) {
    it.skipIf(!has('hanger.drop') || pickedFloor === undefined)(`R2 끝(${caseId}): 깃털이 바닥 세모와 같이 있고, 세 사람 누구도 세모를 반 넘게 덮거나 깃털을 덮지 않는다(K8, hold)`, () => {
      expect(sheet.anims['hanger.drop']!.hold, 'hanger.drop hold(K7·K8 결정 5)').toBe(true);
      const r1 = endOf('aha-2-wake');
      const e = endOf(caseId);
      expect(e.hanger, 'R2 뒤 옷걸이 칸 없음').not.toBeNull();
      const h = e.hanger!;
      expect(h.top, '바닥 자리').toBeGreaterThanOrEqual(200);
      expect(e.feather.length, '덕트에서와 같은 깃털').toBe(r1.feather.length);
      expect(e.feather.map(([x]) => x - h.left).sort(), '옷걸이에 대한 자리가 덕트와 같음').toEqual(r1.feather.map(([x]) => x - r1.hanger!.left).sort());
      for (const [id, b] of Object.entries(e.bodies)) {
        if (!overlapY(b, h)) continue;
        expect(overlapX(b, h), `${id}가 세모 폭 ${h.width}px 중 덮은 px`).toBeLessThanOrEqual(Math.floor(h.width / 2));
        expect(e.feather.filter((p) => inBox(p, b)).length, `${id} 몸 상자 안 깃털 픽셀`).toBe(0);
      }
    });
  }
});

// R3 T4 세모 걸림(#1243 묶음 6 고칠 안 ②, 설계 v3 16-7, 결정 b0b51aff): ノビー 든 세모 × 틈 → 장대 연출 칸 신호에 `gap.triangle_jam`(J2, hold)이 겹쳐
// 세모가 틈 입구에 걸려 서고, 그동안 장대 끝 세모는 안 그린다(결정 b3b552df). 순서 (가) stretch → jam → rattle → 대사, pull_back 없음.
// 대기열 빔 상한은 PR #1344 시트로 잰 값이다(jam 없는 판 342 / 295틱 + 30틱). 늘리려면 이 줄을 고치는 PR에서 다시 재서 적는다.
describe('laundromat v3 T4 세모 걸림: 매 틱 세모 하나, 걸림 → 덜컹 (#1243)', () => {
  const T4_MAX_TICKS = [372, 325] as const;
  const jamFrame = (): number => sheet.anims['gap.triangle_jam']!.frames[0]!;
  type T = { tick: number; ev: string; hand: 'drawn' | 'hidden' | 'none'; jam: boolean; rattle: boolean; bodies: Record<string, { left: number; top: number; width: number; height: number }> };
  /** `try-t4-triangle` 앞 행동 뒤 T4를 두 번 누르고, 탭마다 틱별 기록. */
  function t4Runs(): T[][] {
    const c = CASES_BY_SCREEN.laundromat!.find((x) => x.id === 'try-t4-triangle')!;
    const s = createScene(sceneData);
    while (stillBusy(s)) sceneTick(sceneData, s);
    for (const a of c.pre ?? []) tapAndWait(s, a, 'mouse');
    const runs: T[][] = [];
    for (let n = 0; n < 2; n++) {
      const plan = planAction(sceneData.screen, sceneLayout(sceneData, s), c.action!, 'mouse', {});
      expect(plan.warnings).toEqual([]);
      const out: T[] = [];
      for (const t of plan.taps) {
        expect(sceneTap(sceneData, s, t.at, 0, false).kind).toBe('intent');
        out.length = 0;
        let tick = 0;
        while (stillBusy(s)) {
          sceneTick(sceneData, s);
          tick++;
          const ev = s.current?.ev;
          const d = sceneDraws(sheet, sceneArtView(sceneData, s));
          const drawn = [...d.back.filter((f): f is number => typeof f === 'number'), ...d.front, ...d.overlays.map((o) => o.frame)];
          const cr = carried(sceneData, s);
          out.push({
            tick,
            ev: !ev ? 'idle' : ev.type === 'anim' ? `${ev.target}.${ev.name}` : ev.type,
            hand: !cr ? 'none' : cr.at ? 'drawn' : 'hidden',
            jam: drawn.includes(jamFrame()),
            rattle: activeFx(s).some((f) => f.effect === 'rattle' && f.target === 'shutter'),
            bodies: bodies(sceneData, s),
          });
        }
      }
      runs.push([...out]);
    }
    return runs;
  }

  it.skipIf(!has('gap.triangle_jam'))('J2 칸: 1칸 hold, gap 물건, 밑변 = 셔터 아래 끝 줄(걷기 영역 위 끝), x는 G1 자리를 덮는다', () => {
    const a = sheet.anims['gap.triangle_jam']!;
    expect(a.frames.length).toBe(1);
    expect(a.hold).toBe(true);
    expect(a.object ?? 'gap').toBe('gap');
    const f = sheet.frames[jamFrame()]!;
    const [x, y] = f.at;
    const [, , w, h] = f.src;
    expect(y + h - 1, '밑변 외곽선 줄 = walkArea.top(셔터 아래 끝 SHUTTER.y + h, 가게 바닥 첫 줄)').toBe(sceneData.screen.walkArea!.top);
    expect(x, 'R4 G1 자리 왼쪽 88을 덮음').toBeLessThanOrEqual(88);
    expect(x + w - 1, 'R4 G1 자리 오른쪽 121을 덮음, 오른쪽 발 쭉이 몸 122와 안 겹침').toBe(121);
  });

  it.skipIf(!has('gap.triangle_jam'))('두 번 다: 매 틱 세모 하나(장대 끝 아니면 J2), 걸림이 덜컹보다 먼저, 대기열 빔 상한 안', () => {
    t4Runs().forEach((ts, i) => {
      const label = i === 0 ? '첫 T4' : '두 번째 T4';
      expect(ts.filter((t) => (t.hand === 'drawn' ? 1 : 0) + (t.jam ? 1 : 0) !== 1).map((t) => `${t.tick}:${t.ev}:${t.hand}:${t.jam}`), label).toEqual([]);
      expect(ts.every((t) => t.hand !== 'none'), `${label}: 손은 계속 세모`).toBe(true);
      const jam0 = ts.findIndex((t) => t.jam);
      const rattle0 = ts.findIndex((t) => t.rattle);
      expect(jam0, `${label}: J2가 안 그려짐`).toBeGreaterThan(0);
      expect(ts[jam0]!.ev, `${label}: 걸림은 장대 연출 칸 신호에 겹쳐 시작`).toBe('jjuk.common.stretch');
      expect(rattle0, `${label}: 덜컹은 걸림 뒤`).toBeGreaterThan(jam0);
      // J2는 대사가 끝날 때까지 붙든다
      const say = ts.filter((t) => t.ev === 'say');
      expect(say.length).toBeGreaterThan(0);
      expect(say.every((t) => t.jam), `${label}: 대사 동안 J2`).toBe(true);
      expect(ts.at(-1)!.hand, `${label}: 대기열이 비면 장대 끝으로`).toBe('drawn');
      expect(ts.at(-1)!.tick, label).toBeLessThanOrEqual(T4_MAX_TICKS[i]!);
    });
  });

  it.skipIf(!has('gap.triangle_jam'))('J2가 보이는 동안 세 사람 몸 상자가 세모 칸과 x로 안 겹친다(Luna #1340 조건 4, x 82)', () => {
    const f = sheet.frames[jamFrame()]!;
    const box = { left: f.at[0], right: f.at[0] + f.src[2] - 1, top: f.at[1], bottom: f.at[1] + f.src[3] - 1 };
    for (const ts of t4Runs()) {
      for (const t of ts.filter((x) => x.jam)) {
        for (const [id, b] of Object.entries(t.bodies)) {
          const yHit = b.top <= box.bottom && b.top + b.height - 1 >= box.top;
          const xHit = b.left <= box.right && b.left + b.width - 1 >= box.left;
          expect(yHit && xHit, `${t.tick}틱 ${t.ev}: ${id} 몸 ${b.left}~${b.left + b.width - 1}이 J2 ${box.left}~${box.right}와 겹침`).toBe(false);
        }
      }
    }
  });
});
