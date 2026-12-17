// 이음새 표(#1703 ①, 아이디어 장 #1575 12/16 Theo 안). 화면 정답 길을 실제 엔진(`planAction` → `sceneTap` → `sceneTick`)으로 매 틱 재생해서
// 물건 anim(시트 `art`가 있는 이벤트)마다 시작·끝 틱과 시작 계기를 적는다. 브라우저 없이 돈다. `src/` 변경 0.
//   ① 같은 물건 겹침: 한 물건 칸에 물건 anim 둘 이상이 같은 틱에 도는 틱 수(#1685 트리 두 바퀴 같은 버그. #1687 뒤 0틱이 정상).
//   ② 물건 사이 이음새: 바로 앞 물건 anim이 끝난 틱부터 다음 물건 anim이 시작할 때까지 빈 틱 수 + 그동안 돈 것 + 시작 계기
//      (`칸 신호` 캐릭터 연출·바람 칸이 겹쳐 띄움 / `with`·`with 칸 n` show 줄 묶음 / `<방금 끝난 줄> 끝` 대기열 차례,
//      겹쳐 뜬 같은 물건 anim을 기다렸으면 `(같은 물건)`).
//   몸 가림 표(#1703 ②, Luna 정의): 그 행동에서 물건 anim이 한 번이라도 돈 물건(장식 물건 포함, 머리 위 `anchor` 빼고)을
//      anim이 끝난 틱부터 대기열이 빌 때까지 매 틱, 지금 칸(붙든 칸이든 멈춘 모습이든)이 `back` 층이면 세 사람 몸 상자
//      (`characterHitBox`, `sceneReactCover.test.ts`와 같은 셈) 밖으로 몇 % 나오는지 센다. 행동한 사람은 자기 캐릭터 연출
//      (`current`가 그 사람 `anim`)인 틱에만 뺀다. `sceneReactCover`가 못 보는 두 곳(끝난 뒤 멈춘 모습, 최댓값만 봄)을 메우는 참고표다.
//      상자 셈이라 실루엣보다 크게 가린다(상한). 줄이 나오면 말풍선 끈 사진으로 확인한다.
//      물건 상자는 칸 `at` 그대로다. 엔진이 그릴 때 더하는 놓은 물건 옮김(`placedShifts`)·fx 옮김(`fxNudges`)은 안 더한다
//      (#1714 리뷰: 지금 정답 길에서 걸리는 곳 0. 쭉이가 놓은 물건에 anim이 걸리는 판이 생기면 이 표만 틀린다).
//
// 쓰는 곳: **정답지 그림 줄 채울 때 참고**로만 쓴다. 통과·불통과로 안 쓴다. ②의 빈 틱 0은 "좋음"이 아니고,
// 숫자만 보고 웃음 박자를 고치지 않는다(#1703). ①은 버그 모양이라 0이 아니면 이슈로 본다.
//
// 실행: node --import ./scripts/playtest/register.mjs scripts/playtest/seams.ts [--screen <id>]...
// 기본은 `content/screens/`의 화면 전부(order.json 뺌). 결과는 표준 출력 markdown. 틱 = 1/60초, 시각은 그 행동 첫 탭 기준.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { CHARACTERS, characterDef, characterHitBox } from '../../src/core/characters.ts';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types.ts';
import { charFacing, createScene, sceneArtView, sceneLayout, sceneTap, sceneTick, type Playing, type SceneData, type SceneState } from '../../src/core/scene.ts';
import { parseSceneArt, sceneDraws } from '../../src/core/sceneArt.ts';
import { parseSpriteMeta } from '../../src/core/sprite.ts';
import { parsePropFxMeta } from '../../src/core/propFx.ts';
import { stillBusy } from '../../src/core/testkit.ts';
import { planAction } from './plan.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const load = (...p: string[]): unknown => JSON.parse(readFileSync(join(ROOT, ...p), 'utf8'));

/** `content/screens/`의 화면 id 전부(order.json 뺌, 이름 순). */
export function screenIds(): string[] {
  return readdirSync(join(ROOT, 'content', 'screens'))
    .filter((f) => f.endsWith('.json') && f !== 'order.json')
    .map((f) => f.slice(0, -5))
    .sort();
}

/** 테스트·브라우저 없이 게임과 같은 장면 데이터(시트·스프라이트·글·prop-fx). 시트가 없는 화면은 `art` 없이. */
export function loadSceneData(id: string): SceneData {
  const screen = load('content', 'screens', `${id}.json`) as ScreenData;
  let art: SceneData['art'];
  try {
    art = parseSceneArt(load('public', 'scenes', `${id}-objects.json`));
  } catch {
    art = undefined;
  }
  return {
    screen,
    characters: load('content', 'characters.json') as CharactersData,
    ...(art ? { art } : {}),
    sprites: Object.fromEntries(CHARACTERS.map((c) => [c.id, parseSpriteMeta(load('public', 'sprites', `${c.id}-base.json`))])),
    texts: Object.fromEntries(
      Object.entries(load('content', 'text', 'ja.json') as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === 'string'),
    ),
    propFx: parsePropFxMeta(load('public', 'ui', 'prop-fx.json')),
  };
}

/** 한 틱에 돌던 이벤트 하나(관찰값). */
export interface Seen {
  seq: number;
  label: string;
  /** 물건 anim이면 그 물건 칸(`art.object`). 아니면 null. */
  object: string | null;
  /** `current`면 'current', 겹쳐 뜬 것이면 'overlay'. */
  slot: 'current' | 'overlay';
  /** show 줄 `with`(앞 줄과 같은 틱 묶음 `true`, 또는 앞 캐릭터 연출 칸 `{ frame }`). 없으면 null. */
  bundle: string | null;
}

/** 틱마다 돌던 이벤트들. `tick`은 행동 첫 탭 기준(첫 `sceneTick` 뒤가 1). */
export interface Frame {
  tick: number;
  seen: Seen[];
}

export function labelOf(p: Playing): string {
  const e = p.ev;
  if (e.type === 'anim') return `anim ${e.target}.${e.name}`;
  if (e.type === 'fx') return `fx ${e.effect}@${e.target}`;
  if (e.type === 'say') return `say ${e.speaker}`;
  if (e.type === 'walk') return `walk ${e.char}`;
  return e.type;
}

function snapshot(s: SceneState): Seen[] {
  const out: Seen[] = [];
  const add = (p: Playing, slot: Seen['slot']) => {
    const w = p.ev.type === 'anim' || p.ev.type === 'fx' ? p.ev.with : undefined;
    const bundle = w === undefined ? null : w === true ? 'with' : `with 칸 ${w.frame}`;
    out.push({ seq: p.seq, label: labelOf(p), object: p.art?.object ?? null, slot, bundle });
  };
  if (s.current) add(s.current, 'current');
  for (const o of s.overlays) add(o, 'overlay');
  return out;
}

export interface ObjSpan {
  seq: number;
  label: string;
  object: string;
  start: number;
  /** 안 보이게 된 첫 틱(끝 틱 = end − 1). */
  end: number;
  trigger: string;
  /** 바로 앞(시작 순서) 물건 anim들이 다 끝난 틱 → 이 anim 시작 틱까지 빈 틱. 앞이 없으면 null, 겹쳐 시작하면 0. */
  gap: number | null;
  /** 빈 틱 동안 돈 이벤트(물건 anim 말고). */
  during: string[];
}

export interface SeamReport {
  spans: ObjSpan[];
  /** ① 같은 물건 칸에 물건 anim이 둘 이상 돈 틱: 물건 → 틱 수, 겹친 줄. */
  overlaps: { object: string; ticks: number; labels: string[] }[];
}

/** 프레임 목록(한 행동) → 물건 anim 구간·계기·이음새·같은 물건 겹침. 순수 함수. */
export function seamsOf(frames: Frame[]): SeamReport {
  const first = new Map<number, { frame: number; seen: Seen }>();
  const last = new Map<number, number>();
  frames.forEach((f, i) => {
    for (const x of f.seen) {
      if (!first.has(x.seq)) first.set(x.seq, { frame: i, seen: x });
      last.set(x.seq, i);
    }
  });
  const endTick = (seq: number) => {
    const i = last.get(seq)!;
    return frames[i + 1]?.tick ?? frames[i]!.tick + 1;
  };

  /** 그 프레임 바로 앞까지 마지막으로 본 current. */
  const prevCurrent = (i: number, seq: number): Seen | null => {
    for (let j = i - 1; j >= 0; j--) {
      const c = frames[j]!.seen.find((x) => x.slot === 'current' && x.seq !== seq);
      if (c) return c;
    }
    return null;
  };

  /**
   * current로 시작한 물건 anim의 계기: 바로 앞 틱에 돌다가 이 틱에 끝난 것. 겹쳐 뜬 같은 물건 anim이 끝나서 시작했으면
   * `(같은 물건)`을 붙인다(#1687 기다림). 이 틱에 끝난 게 없으면 마지막 current.
   */
  const queueTrigger = (i: number, seen: Seen): string => {
    const now = new Set(frames[i]!.seen.map((x) => x.seq));
    const ended = i > 0 ? frames[i - 1]!.seen.filter((x) => !now.has(x.seq)) : [];
    const same = ended.find((x) => x.object === seen.object && x.slot === 'overlay');
    if (same) return `${same.label} 끝 (같은 물건)`;
    const cur = ended.find((x) => x.slot === 'current') ?? ended[0];
    if (cur) return `${cur.label} 끝`;
    const p = prevCurrent(i, seen.seq);
    return p ? `${p.label} 끝` : '행동 시작';
  };

  const starts = [...first.values()].filter((v) => v.seen.object !== null).sort((a, b) => a.seen.seq - b.seen.seq);
  const spans: ObjSpan[] = [];
  let doneBy: number | null = null;
  for (const { frame, seen } of starts) {
    const start = frames[frame]!.tick;
    const end = endTick(seen.seq);
    let trigger: string;
    if (seen.bundle) trigger = seen.slot === 'overlay' ? `${seen.bundle} · 칸 신호` : seen.bundle;
    else if (seen.slot === 'overlay') trigger = '칸 신호';
    else trigger = queueTrigger(frame, seen);
    let gap: number | null = null;
    const during: string[] = [];
    if (doneBy !== null) {
      gap = Math.max(0, start - doneBy);
      for (const f of frames) {
        if (f.tick < doneBy || f.tick >= start) continue;
        for (const x of f.seen) if (x.object === null && !during.includes(x.label)) during.push(x.label);
      }
    }
    spans.push({ seq: seen.seq, label: seen.label, object: seen.object!, start, end, trigger, gap, during });
    doneBy = doneBy === null ? end : Math.max(doneBy, end);
  }

  const over = new Map<string, { ticks: number; labels: Set<string> }>();
  for (const f of frames) {
    const by = new Map<string, Seen[]>();
    for (const x of f.seen) if (x.object !== null) by.set(x.object, [...(by.get(x.object) ?? []), x]);
    for (const [obj, xs] of by) {
      if (xs.length < 2) continue;
      const o = over.get(obj) ?? { ticks: 0, labels: new Set<string>() };
      o.ticks++;
      for (const x of xs) o.labels.add(x.label);
      over.set(obj, o);
    }
  }
  const overlaps = [...over].map(([object, o]) => ({ object, ticks: o.ticks, labels: [...o.labels] }));
  return { spans, overlaps };
}

/** 몸 가림 표: 칸 상자가 이 비율 미만으로 몸 밖에 나온 틱을 센다(`sceneReactCover.test.ts` `MIN_VISIBLE`와 같은 절반). */
export const BODY_LOW = 0.5;

export type Rect = { left: number; top: number; width: number; height: number };

/** 칸 상자 중 몸 상자들 밖에 있는 픽셀 비율(`sceneReactCover.test.ts` `visibleShare`와 같은 셈). */
export function visibleShare(r: Rect, bodies: readonly Rect[]): number {
  let out = 0;
  for (let y = r.top; y < r.top + r.height; y++) {
    for (let x = r.left; x < r.left + r.width; x++) {
      if (!bodies.some((b) => x >= b.left && x < b.left + b.width && y >= b.top && y < b.top + b.height)) out++;
    }
  }
  return out / (r.width * r.height);
}

const overlapsRect = (a: Rect, b: Rect) => a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;

/** 한 틱 관찰: 지금 물건 anim이 도는 물건들과, anim이 끝난 물건의 `back` 칸 가림. */
export interface CoverTick {
  playing: string[];
  samples: { object: string; share: number; by: string[] }[];
}

export interface BodyCover {
  object: string;
  /** anim이 끝난 뒤 센 틱 수(그 물건 `back` 칸이 그려진 틱). */
  after: number;
  /** 그중 `BODY_LOW` 미만으로 보인 틱 수. */
  low: number;
  /** 가장 적게 보인 비율. */
  min: number;
  /** 낮은 틱에 칸 상자와 겹친 사람(캐릭터 id). */
  by: string[];
}

/** 틱 관찰 목록(한 행동) → 물건별 끝난 뒤 가림. 한 틱이라도 다시 도는 동안은 안 센다. 순수 함수. */
export function bodyCoverOf(ticks: CoverTick[]): BodyCover[] {
  const out = new Map<string, BodyCover>();
  for (const t of ticks) {
    const now = new Set(t.playing);
    for (const x of t.samples) {
      if (now.has(x.object)) continue;
      const c = out.get(x.object) ?? { object: x.object, after: 0, low: 0, min: 1, by: [] };
      c.after++;
      c.min = Math.min(c.min, x.share);
      if (x.share < BODY_LOW) {
        c.low++;
        for (const b of x.by) if (!c.by.includes(b)) c.by.push(b);
      }
      out.set(x.object, c);
    }
  }
  return [...out.values()];
}

/** 지금 틱의 몸 가림 관찰. `animated`는 이 행동에서 물건 anim이 돈 물건(이 함수가 더한다). */
function coverTick(data: SceneData, s: SceneState, actor: string | null, animated: Set<string>): CoverTick {
  const view = sceneArtView(data, s);
  const playing = [...new Set([...(s.current?.art ? [s.current.art.object] : []), ...Object.keys(view.cued ?? {})])];
  for (const k of playing) animated.add(k);
  const art = data.art;
  if (!art) return { playing, samples: [] };
  const draws = sceneDraws(art, view);
  const back = new Set(draws.back.filter((x): x is number => typeof x === 'number'));
  const actorBusy = actor !== null && s.current?.ev.type === 'anim' && s.current.ev.target === actor;
  const bodies = CHARACTERS.filter((c) => !(actorBusy && c.id === actor)).map((c) => {
    const w = s.walkers[c.id];
    return { id: c.id as string, box: characterHitBox(characterDef(c.id), w.x, w.y, charFacing(data, s, c.id)) };
  });
  const samples: CoverTick['samples'] = [];
  for (const k of animated) {
    if (playing.includes(k)) continue;
    const fr = draws.byObject[k]?.[0];
    if (fr === undefined || !back.has(fr)) continue;
    const f = art.frames[fr];
    if (!f) continue;
    const r = { left: f.at[0], top: f.at[1], width: f.src[2], height: f.src[3] };
    samples.push({ object: k, share: visibleShare(r, bodies.map((b) => b.box)), by: bodies.filter((b) => overlapsRect(r, b.box)).map((b) => b.id) });
  }
  return { playing, samples };
}

export interface StepSeams extends SeamReport {
  /** `onEnter` 또는 `<n>. <char> <verb> <target>`. */
  name: string;
  /** 몸 가림 표(②). 끝난 뒤 센 틱이 있는 물건만. */
  body: BodyCover[];
}

const actionName = (a: Action, i: number) => `${i + 1}. ${a.char} ${a.verb}${a.item && a.item !== a.target ? ` ${a.item} →` : ''} ${a.target}`;

/** 화면 정답 길(`solution`)을 엔진으로 재생해 행동마다 이음새 표를 만든다. 첫 줄은 입장 연출(`onEnter`). */
export function replaySeams(data: SceneData): StepSeams[] {
  const s = createScene(data);
  const out: StepSeams[] = [];
  const run = (name: string, actor: string | null, go: () => void) => {
    const t0 = s.tick;
    const frames: Frame[] = [];
    const cover: CoverTick[] = [];
    const animated = new Set<string>();
    go();
    while (stillBusy(s)) {
      sceneTick(data, s);
      frames.push({ tick: s.tick - t0, seen: snapshot(s) });
      cover.push(coverTick(data, s, actor, animated));
    }
    out.push({ name, ...seamsOf(frames), body: bodyCoverOf(cover) });
  };
  run('onEnter', null, () => {});
  (data.screen.solution ?? []).forEach((a, i) =>
    run(actionName(a, i), a.char, () => {
      for (const t of planAction(data.screen, sceneLayout(data, s), a, 'mouse', {}).taps) {
        // 탭 사이(전환·동사 고르기)는 연출이 없지만, 있으면 다음 탭 전에 비운다.
        while (stillBusy(s)) sceneTick(data, s);
        sceneTap(data, s, t.at, 0, false);
      }
    }),
  );
  if (!s.cleared) throw new Error(`${data.screen.id}: 정답 길 재생 뒤 클리어가 아님`);
  return out;
}

const cell = (x: string) => x.replace(/\|/g, '\\|');

export function seamsMarkdown(id: string, steps: StepSeams[]): string {
  const overlapTicks = steps.reduce((n, st) => n + st.overlaps.reduce((m, o) => m + o.ticks, 0), 0);
  const seams = steps.flatMap((st) => st.spans.filter((sp) => sp.gap !== null));
  const empty = seams.filter((sp) => sp.gap! > 0);
  const lines = [
    `## ${id}`,
    '',
    `① 같은 물건 겹침: **${overlapTicks}틱**${overlapTicks ? ` (${steps.flatMap((st) => st.overlaps.map((o) => `${st.name}: ${o.object} ${o.ticks}틱 [${o.labels.join(', ')}]`)).join(' / ')})` : ''}`,
    `② 이음새 ${seams.length}곳, 빈 틱 있는 곳 ${empty.length}곳 (참고용, 통과·불통과 아님)`,
    '',
    '| 행동 | 물건 anim | 시작 | 끝 | 계기 | 빈 틱 | 빈 틱 동안 |',
    '|---|---|---|---|---|---|---|',
  ];
  for (const st of steps) {
    for (const sp of st.spans) {
      lines.push(
        `| ${cell(st.name)} | \`${sp.label.replace(/^anim /, '')}\` | ${sp.start} | ${sp.end - 1} | ${cell(sp.trigger)} | ${sp.gap ?? '—'} | ${cell(sp.during.join(', '))} |`,
      );
    }
  }
  const low = steps.flatMap((st) => st.body.filter((b) => b.low > 0).map((b) => ({ st, b })));
  lines.push(
    '',
    `### 몸 가림 (②, 참고용): ${BODY_LOW * 100}% 미만으로 보인 틱이 있는 물건 ${low.length}줄`,
    '',
  );
  if (low.length) {
    lines.push('| 행동 | 물건 | 끝난 뒤 틱 | 50% 미만 틱 | 최소 | 가린 사람 |', '|---|---|---|---|---|---|');
    for (const { st, b } of low) lines.push(`| ${cell(st.name)} | \`${b.object}\` | ${b.after} | ${b.low} | ${Math.round(b.min * 100)}% | ${b.by.join(', ')} |`);
  }
  return lines.join('\n') + '\n';
}

function main(): void {
  const { values } = parseArgs({ options: { screen: { type: 'string', multiple: true } } });
  const ids = values.screen?.length ? values.screen : screenIds();
  const head = [
    '# 이음새 표 (#1703 ①) + 몸 가림 표 (#1703 ②)',
    '',
    '틱 = 1/60초. 시작·끝은 그 행동 첫 탭 기준 틱(끝은 마지막으로 돈 틱). 빈 틱 = 앞 물건 anim들이 다 끝난 뒤 이 anim 시작까지.',
    '몸 가림 = anim이 끝난 뒤 대기열이 빌 때까지 그 물건 `back` 칸 상자가 몸 상자 밖으로 나온 비율(상자 셈, 상한). 정답지 그림 줄 참고로만 쓴다.',
    '',
  ];
  process.stdout.write(head.join('\n') + '\n' + ids.map((id) => seamsMarkdown(id, replaySeams(loadSceneData(id)))).join('\n'));
}

if (import.meta.url === `file://${process.argv[1]}`) main();
