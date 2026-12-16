// 이음새 표(#1703 ①, 아이디어 장 #1575 12/16 Theo 안). 화면 정답 길을 실제 엔진(`planAction` → `sceneTap` → `sceneTick`)으로 매 틱 재생해서
// 물건 anim(시트 `art`가 있는 이벤트)마다 시작·끝 틱과 시작 계기를 적는다. 브라우저 없이 돈다. `src/` 변경 0.
//   ① 같은 물건 겹침: 한 물건 칸에 물건 anim 둘 이상이 같은 틱에 도는 틱 수(#1685 트리 두 바퀴 같은 버그. #1687 뒤 0틱이 정상).
//   ② 물건 사이 이음새: 바로 앞 물건 anim이 끝난 틱부터 다음 물건 anim이 시작할 때까지 빈 틱 수 + 그동안 돈 것 + 시작 계기
//      (`칸 신호` 캐릭터 연출·바람 칸이 겹쳐 띄움 / `with`·`with 칸 n` show 줄 묶음 / `<방금 끝난 줄> 끝` 대기열 차례,
//      겹쳐 뜬 같은 물건 anim을 기다렸으면 `(같은 물건)`).
//
// 쓰는 곳: **정답지 그림 줄 채울 때 참고**로만 쓴다. 통과·불통과로 안 쓴다. ②의 빈 틱 0은 "좋음"이 아니고,
// 숫자만 보고 웃음 박자를 고치지 않는다(#1703). ①은 버그 모양이라 0이 아니면 이슈로 본다.
//
// 실행: node --import ./scripts/playtest/register.mjs scripts/playtest/seams.ts [--screen <id>]...
// 기본은 `content/screens/`의 화면 전부(order.json 뺌). 결과는 표준 출력 markdown. 틱 = 1/60초, 시각은 그 행동 첫 탭 기준.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { CHARACTERS } from '../../src/core/characters.ts';
import type { Action, CharactersData, ScreenData } from '../../src/core/puzzle/types.ts';
import { createScene, sceneLayout, sceneTap, sceneTick, type Playing, type SceneData, type SceneState } from '../../src/core/scene.ts';
import { parseSceneArt } from '../../src/core/sceneArt.ts';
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

export interface StepSeams extends SeamReport {
  /** `onEnter` 또는 `<n>. <char> <verb> <target>`. */
  name: string;
}

const actionName = (a: Action, i: number) => `${i + 1}. ${a.char} ${a.verb}${a.item && a.item !== a.target ? ` ${a.item} →` : ''} ${a.target}`;

/** 화면 정답 길(`solution`)을 엔진으로 재생해 행동마다 이음새 표를 만든다. 첫 줄은 입장 연출(`onEnter`). */
export function replaySeams(data: SceneData): StepSeams[] {
  const s = createScene(data);
  const out: StepSeams[] = [];
  const run = (name: string, go: () => void) => {
    const t0 = s.tick;
    const frames: Frame[] = [];
    go();
    while (stillBusy(s)) {
      sceneTick(data, s);
      frames.push({ tick: s.tick - t0, seen: snapshot(s) });
    }
    out.push({ name, ...seamsOf(frames) });
  };
  run('onEnter', () => {});
  (data.screen.solution ?? []).forEach((a, i) =>
    run(actionName(a, i), () => {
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
  return lines.join('\n') + '\n';
}

function main(): void {
  const { values } = parseArgs({ options: { screen: { type: 'string', multiple: true } } });
  const ids = values.screen?.length ? values.screen : screenIds();
  const head = ['# 이음새 표 (#1703 ①)', '', '틱 = 1/60초. 시작·끝은 그 행동 첫 탭 기준 틱(끝은 마지막으로 돈 틱). 빈 틱 = 앞 물건 anim들이 다 끝난 뒤 이 anim 시작까지.', ''];
  process.stdout.write(head.join('\n') + '\n' + ids.map((id) => seamsMarkdown(id, replaySeams(loadSceneData(id)))).join('\n'));
}

if (import.meta.url === `file://${process.argv[1]}`) main();
