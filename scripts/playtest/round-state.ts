// 회차 재생 표(아이디어 장 #1575 12/20 Theo 안, PM 판정 "도구는 넣음"). Mia 회차의 `rN.steps.txt` 하나를 브라우저 없이
// 실제 엔진(`createScene` → 클릭마다 `sceneTap` → 기다린 만큼 `sceneTick`)에 그대로 넣어, 클릭마다
// "무슨 결과 · 누가 무슨 행동 · 바뀐 퍼즐 상태 · 뜬 대사 키"를 표로 뽑는다. `src/` 변경 0, 번들 0B.
//
// 쓰는 곳: PM 상태 검사(결정 de9429d1) 옆에 나란히 붙이는 참고표다. 지금은 검사를 갈음하지 않는다(PM, #1575).
//   - "플래그 바뀐 클릭" 줄은 Luna 사진 대조에서 열 사진 번호를 고를 때 쓴다. 그림(칸)은 못 본다.
//   - "걷기만"은 물건처럼 보이는 곳을 눌렀는데 핫스팟이 아니라 바닥 걷기가 된 클릭이다(진마씨 요청 글 "알고 있는 것 ②" 셈, 기록 줄).
//
// 한계(표를 믿기 전에 볼 것):
//   - 시간은 게임 시간이다. 클릭 뒤 400ms, `wait`, 빨리 감기에서 `speed 1`로 돌아오기 전 `SETTLE_MS`를 browse.ts와 같게 센다.
//     실제 브라우저는 CDP 왕복·프레임 경계만큼 늦어서, 연출 끝에 딱 걸린 클릭은 먹힘/안 먹힘이 갈릴 수 있다(결정 5e149cb8 자리).
//     그래서 표의 "대사" 칸을 Mia 보고서 "화면에 뜬 글" 순서와 맞대 보고, 처음 어긋난 클릭부터는 사람이 본다.
//   - 데스크톱(1280×720, dpr 1)만 잰다. 캔버스 자리는 Mia 사진에서 잰 값(왼쪽 160 · 위 45 · 960×540)이다.
//     휴대폰은 비정수 배율이라 `--rect`로 따로 줘야 하고, browse.ts가 자리를 적게 하는 건 휴대폰 회차가 생길 때 따로 한다.
//   - 화면 하나(`?playtest=1&order=<id>` 또는 `?screen=<id>`)만 돈다. 시작 카드는 첫 클릭으로 닫는다(잠금 1.0초 뒤).
//     호버 라벨·안내 글(`交代` 등)은 엔진 밖(main.ts)이라 안 나온다.
//
// 실행: node --import ./scripts/playtest/register.mjs scripts/playtest/round-state.ts --screen <id> <rN.steps.txt> [--rect l,t,w,h]
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { INTERNAL_HEIGHT, INTERNAL_WIDTH, TICK_HZ } from '../../src/core/config.ts';
import type { PuzzleState } from '../../src/core/puzzle/types.ts';
import { createScene, sceneTap, sceneTick, takeHeldTap, type SceneData, type SceneState } from '../../src/core/scene.ts';
import { screenToInternal, type Point, type Rect } from '../../src/core/viewport.ts';
import { SETTLE_MS, type Step } from '../qa/steps.ts';
import { loadSceneData } from './seams.ts';

/** browse.ts `desktop`(1280×720, dpr 1)에서 캔버스 자리. Mia 사진(묶음 2-2 r24.png)의 레터박스 경계로 쟀다. */
export const DESKTOP_RECT: Rect = { left: 160, top: 45, width: 960, height: 540 };
/** browse.ts: 페이지를 연 뒤 첫 동작 전 기다림(배수 1). */
const PAGE_LOAD_MS = 1500;
/** browse.ts: 클릭 뒤 쉼(게임 시간). */
const AFTER_CLICK_MS = 400;
/** 시작 카드 잠금 1.0초(`card.ts`, #285). 그 전 클릭은 카드가 버린다. */
const CARD_LOCK_TICKS = 60;

const ticksOf = (ms: number): number => Math.round((ms * TICK_HZ) / 1000);

/** browse.ts가 남긴 `*.steps.txt` → 실제로 한 동작(`(안 함)` 줄과 머리 줄은 뺀다). */
export function stepsFromLog(text: string): Step[] {
  const out: Step[] = [];
  for (const raw of text.split('\n')) {
    const m = /^\d+: (.+)$/.exec(raw.trim());
    if (!m) continue;
    const [cmd, a, b] = m[1]!.split(/\s+/);
    if (cmd === 'click') out.push({ cmd, x: Number(a), y: Number(b) });
    else if (cmd === 'wait') out.push({ cmd, ms: Number(a) });
    else if (cmd === 'shot') out.push({ cmd, name: a! });
    else if (cmd === 'speed') out.push({ cmd, rate: Number(a) as 1 | 2 | 4 });
  }
  return out;
}

export type Outcome =
  | 'card' // 시작 카드 닫음
  | 'card-locked' // 카드 잠금 중이라 버림
  | 'outside' // 캔버스 밖
  | 'act' // 퍼즐 행동(step)
  | 'walk' // 바닥 걷기만(step 안 부름)
  | 'switch' // 캐릭터 전환(얼굴 칸·화면 속 몸)
  | 'none' // 아무 일 없음(HUD 빈 띠 등)
  | 'skipSay' // 말풍선 넘김
  | 'skipWalk' // 걷기 건너뜀
  | 'skipClear'
  | 'held' // 말풍선 잠금 전 클릭을 맡김(풀리면 그 자리에서 다시 누름)
  | 'ignored'; // 연출 중이라 버림

export interface Row {
  /** 클릭 번호(1부터, Mia 표와 같음). */
  n: number;
  page: Point;
  /** 내부 px. 캔버스 밖이면 null. */
  at: Point | null;
  /** 누른 게임 시각(틱, 카드 닫은 뒤 장면 틱). */
  tick: number;
  outcome: Outcome;
  /** 맡겼다가 나중에 다시 눌렸으면 그 결과(`held`일 때만). */
  heldThen?: Outcome;
  /** `act`면 `<char> <verb> <target>(<item>)`, `switch`면 바뀐 캐릭터. */
  what: string;
  /** 이 클릭으로 바뀐 퍼즐 상태(플래그·손·자리·게이지·아이템). */
  changed: string[];
  /** 이 클릭 뒤 다음 클릭 전까지 뜬 대사 키(말풍선 순서). */
  says: string[];
}

export interface RoundState {
  rows: Row[];
  /** 시작 연출(onEnter) 대사 키. */
  introSays: string[];
  cleared: boolean;
  /** 클리어한 클릭 번호. */
  clearedAt: number | null;
  final: PuzzleState;
}

function diffPuzzle(a: PuzzleState, b: PuzzleState): string[] {
  const out: string[] = [];
  for (const k of new Set([...Object.keys(a.flags), ...Object.keys(b.flags)])) {
    const x = a.flags[k];
    const y = b.flags[k];
    if (x !== y) out.push(y === true ? k : `${k}=${String(y)}`);
  }
  if (a.hands !== b.hands) out.push(`손 ${a.hands ?? '빈손'}→${b.hands ?? '빈손'}`);
  for (const c of Object.keys(b.at)) if (a.at[c as keyof typeof a.at] !== b.at[c as keyof typeof b.at]) out.push(`${c}@${b.at[c as keyof typeof b.at]}`);
  if (a.gauge !== b.gauge) out.push(`게이지 ${a.gauge}→${b.gauge}`);
  const ai = new Set(a.items);
  const bi = new Set(b.items);
  for (const i of b.items) if (!ai.has(i)) out.push(`+${i}`);
  for (const i of a.items) if (!bi.has(i)) out.push(`-${i}`);
  return out;
}

const clone = (p: PuzzleState): PuzzleState => JSON.parse(JSON.stringify(p)) as PuzzleState;

/** 회차 동작 목록을 엔진에 넣어 클릭별 표를 만든다. 순수(파일·브라우저 없음). */
export function replayRound(data: SceneData, steps: Step[], rect: Rect = DESKTOP_RECT): RoundState {
  const internal = { width: INTERNAL_WIDTH, height: INTERNAL_HEIGHT };
  const s: SceneState = createScene(data);
  const rows: Row[] = [];
  const introSays: string[] = [];
  let cardOpen = true;
  let cardTicks = ticksOf(PAGE_LOAD_MS);
  let owner: Row | null = null; // 지금 뜨는 대사를 붙일 클릭
  let heldRow: Row | null = null;
  let lastSay = -1;
  let clearedAt: number | null = null;
  let rate = 1;

  const tapAt = (p: Point, row: Row): Outcome => {
    const before = clone(s.puzzle);
    const r = sceneTap(data, s, p, 0, false);
    let out: Outcome;
    if (r.kind === 'intent') {
      out = r.intent.kind === 'select' ? 'none' : r.intent.kind;
      if (r.intent.kind === 'act') {
        const a = r.intent.action;
        row.what = `${a.char} ${a.verb} ${a.target}${a.item ? `(${a.item})` : ''}`;
      } else if (r.intent.kind === 'switch') row.what = `→ ${r.intent.char}`;
    } else out = r.kind;
    row.changed.push(...diffPuzzle(before, s.puzzle));
    if (s.cleared && clearedAt === null) clearedAt = row.n;
    return out;
  };

  const tick = (): void => {
    if (cardOpen) {
      cardTicks++;
      return;
    }
    sceneTick(data, s);
    const cur = s.current;
    if (cur && cur.ev.type === 'say' && cur.seq !== lastSay) {
      lastSay = cur.seq;
      const keys = Array.isArray(cur.ev.text) ? cur.ev.text : [cur.ev.text];
      (owner ? owner.says : introSays).push(...keys);
    }
    // main.ts와 같은 자리: 말풍선 잠금이 풀리는 틱에 맡아 둔 클릭을 다시 누른다.
    const held = takeHeldTap(data, s);
    if (held && heldRow) {
      heldRow.heldThen = tapAt(held, heldRow);
      owner = heldRow;
      heldRow = null;
    }
  };
  const advance = (ms: number): void => {
    for (let i = 0, n = ticksOf(ms); i < n; i++) tick();
  };

  for (const st of steps) {
    if (st.cmd === 'speed') {
      if (st.rate === 1 && rate > 1) advance(SETTLE_MS);
      rate = st.rate;
    } else if (st.cmd === 'wait') advance(st.ms);
    else if (st.cmd === 'click') {
      const page = { x: st.x, y: st.y };
      const at = screenToInternal(page, rect, internal);
      const row: Row = { n: rows.length + 1, page, at, tick: s.tick, outcome: 'none', what: '', changed: [], says: [] };
      rows.push(row);
      if (cardOpen) {
        // 카드는 창 어디를 눌러도 닫힌다(잠금 뒤). 그 클릭은 캔버스로 안 간다.
        if (cardTicks >= CARD_LOCK_TICKS) {
          cardOpen = false;
          row.outcome = 'card';
        } else row.outcome = 'card-locked';
      } else if (!at) row.outcome = 'outside';
      else {
        row.outcome = tapAt(at, row);
        if (row.outcome === 'held') heldRow = row;
        else if (row.outcome === 'act' || row.outcome === 'walk' || row.outcome === 'switch') owner = row;
      }
      advance(AFTER_CLICK_MS);
    }
  }
  return { rows, introSays, cleared: s.cleared, clearedAt, final: clone(s.puzzle) };
}

export interface Tally {
  act: number;
  actChanged: number;
  walk: number;
  switch: number;
  card: number;
  other: number;
}

/** 갈래 셈. 맡긴 클릭은 다시 눌린 결과로 센다. */
export function tally(rows: Row[]): Tally {
  const t: Tally = { act: 0, actChanged: 0, walk: 0, switch: 0, card: 0, other: 0 };
  for (const r of rows) {
    const o = r.outcome === 'held' ? (r.heldThen ?? 'held') : r.outcome;
    if (o === 'act') {
      t.act++;
      if (r.changed.length) t.actChanged++;
    } else if (o === 'walk') t.walk++;
    else if (o === 'switch') t.switch++;
    else if (o === 'card') t.card++;
    else t.other++;
  }
  return t;
}

const OUTCOME_KO: Record<Outcome, string> = {
  card: '시작 카드',
  'card-locked': '카드 잠금(버림)',
  outside: '캔버스 밖',
  act: '행동',
  walk: '걷기만',
  switch: '전환',
  none: '반응 없음',
  skipSay: '말풍선 넘김',
  skipWalk: '걷기 건너뜀',
  skipClear: '클리어 넘김',
  held: '맡김',
  ignored: '버림(연출 중)',
};

export function roundMarkdown(id: string, r: RoundState): string {
  const t = tally(r.rows);
  const lines = [
    `## 회차 재생 표: \`${id}\``,
    '',
    `클릭 ${r.rows.length}번 · ${r.cleared ? `**클리어** (#${r.clearedAt})` : '못 깸'} · 행동 ${t.act} (플래그 바뀜 ${t.actChanged}) · 걷기만 ${t.walk} · 전환 ${t.switch} · 시작 카드 ${t.card} · 그 밖 ${t.other}`,
    '',
    `시작 대사: ${r.introSays.map((k) => `\`${k}\``).join(' ') || '없음'}`,
    '',
    '| # | 페이지 | 내부 | 결과 | 행동 | 바뀐 것 | 대사 |',
    '|---|---|---|---|---|---|---|',
  ];
  for (const row of r.rows) {
    const out = row.outcome === 'held' ? `맡김 → ${OUTCOME_KO[row.heldThen ?? 'held']}` : OUTCOME_KO[row.outcome];
    const at = row.at ? `${row.at.x},${row.at.y}` : '—';
    lines.push(
      `| ${row.n} | ${row.page.x},${row.page.y} | ${at} | ${out} | ${row.what ? `\`${row.what}\`` : ''} | ${row.changed.map((c) => `\`${c}\``).join(' ')} | ${row.says.map((k) => `\`${k}\``).join(' ')} |`,
    );
  }
  lines.push('', '시간은 게임 시간 셈이다. 대사 칸을 Mia "화면에 뜬 글" 순서와 맞대고, 처음 어긋난 클릭부터는 이 표를 쓰지 않는다.');
  return lines.join('\n');
}

function parseRect(v: string): Rect {
  const [left, top, width, height] = v.split(',').map(Number);
  if (![left, top, width, height].every((n) => Number.isFinite(n)) || !(width! > 0 && height! > 0)) throw new Error(`--rect는 left,top,width,height (${v})`);
  return { left: left!, top: top!, width: width!, height: height! };
}

if (import.meta.main) {
  const { values, positionals } = parseArgs({ options: { screen: { type: 'string' }, rect: { type: 'string' } }, allowPositionals: true });
  if (!values.screen || positionals.length !== 1) {
    console.error('사용: round-state.ts --screen <id> <rN.steps.txt> [--rect l,t,w,h]');
    process.exit(2);
  }
  const steps = stepsFromLog(readFileSync(positionals[0]!, 'utf8'));
  const r = replayRound(loadSceneData(values.screen), steps, values.rect ? parseRect(values.rect) : DESKTOP_RECT);
  console.log(roundMarkdown(values.screen, r));
}
