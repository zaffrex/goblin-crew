// 물건 사슬 검사(ADR-1031 2절 C1·C2·C4(b)·C7). 실패 검사라 reportErrors에 들어간다.
import { describe, expect, it } from 'vitest';
import {
  CHAIN_EXEMPT, CHAIN_TUTORIAL, CLICKS_TUTORIAL, NODE_WARN, PICK_MAX, abilityShare, abilityWarnings, chainErrors, chainShape, chainSummary, chainWarnings, checkScreen,
  formatReport, reportErrors, type ChainShape,
} from './check';
import type { RuleDef, ScreenData } from './types';

// 일반 화면 모형: 묵직이 쿵으로 양말 납작(변화) → 쭉이가 집어 건조기에 넣음(결합) → 삑삑이 소리로 물통이 뒤집혀 비누가 젖음(변화)
// → 쭉이가 젖은 비누를 건조기에 넣음(결합) → 삑삑이 소리로 건조기 켜기(쓰기). 결합+쓰기 3, 묵직이·삑삑이 각 1 이상.
function generalScreen(): ScreenData {
  return {
    id: 'chain_fixture',
    spots: { floor: { x: 0, y: 240, free: true } },
    hotspots: {
      sock: { box: [100, 220, 24, 16], present: { flags: { 'sock.used': false } } },
      soap: { box: [140, 220, 24, 16], present: { flags: { 'soap.used': false } } },
      bucket: { box: [180, 200, 24, 24] },
      dryer: { box: [240, 180, 40, 48] },
    },
    flags: {
      'sock.flat': false, 'sock.used': false, 'soap.wet': false, 'soap.used': false,
      'dryer.sock': false, 'dryer.soap': false, 'dryer.on': false,
    },
    start: { at: { jjuk: 'floor', mukjik: 'floor', ppik: 'floor' }, items: [] },
    exitFlag: 'dryer.on',
    rules: [
      { id: 'pick_sock', target: 'sock', verb: 'stretch', do: { pick: true } },
      { id: 'pick_soap', target: 'soap', verb: 'stretch', do: { pick: true } },
      // 내려놓기가 없으면 마르지 않은 비누를 들었을 때 막다른 상태가 된다(S3).
      { id: 'put_sock', target: 'sock', verb: 'item', when: { item: 'sock' }, do: { put: true } },
      { id: 'put_soap', target: 'soap', verb: 'item', when: { item: 'soap' }, do: { put: true } },
      { id: 'flatten_sock', target: 'sock', verb: 'stomp', chain: 'change', when: { flags: { 'sock.flat': false } }, do: { set: { 'sock.flat': true } } },
      { id: 'tip_bucket', target: 'bucket', verb: 'squeak', chain: 'change', when: { flags: { 'soap.wet': false } }, do: { set: { 'soap.wet': true } } },
      {
        id: 'load_sock', target: 'dryer', verb: 'item', chain: 'combine',
        when: { item: 'sock', flags: { 'sock.flat': true } }, do: { set: { 'dryer.sock': true, 'sock.used': true }, take: ['sock'] },
      },
      {
        id: 'load_soap', target: 'dryer', verb: 'item', chain: 'combine',
        when: { item: 'soap', flags: { 'soap.wet': true } }, do: { set: { 'dryer.soap': true, 'soap.used': true }, take: ['soap'] },
      },
      { id: 'start_dryer', target: 'dryer', verb: 'squeak', chain: 'use', when: { flags: { 'dryer.sock': true, 'dryer.soap': true } }, do: { set: { 'dryer.on': true } } },
    ],
    solution: [
      { char: 'mukjik', verb: 'stomp', target: 'sock' },
      { char: 'jjuk', verb: 'stretch', target: 'sock' },
      { char: 'jjuk', verb: 'item', target: 'dryer', item: 'sock' },
      { char: 'ppik', verb: 'squeak', target: 'bucket' },
      { char: 'jjuk', verb: 'stretch', target: 'soap' },
      { char: 'jjuk', verb: 'item', target: 'dryer', item: 'soap' },
      { char: 'ppik', verb: 'squeak', target: 'dryer' },
    ],
  };
}

const rule = (s: ScreenData, id: string): RuleDef => s.rules.find((r) => r.id === id)!;
const errs = (s: ScreenData): string[] => chainErrors(s, chainSummary(s));

describe('chain checks (ADR-1031 C1·C2·C4(b)·C7)', () => {
  it('passes a general screen that meets C1·C2·C4(b)·C7, and the BFS report has no errors', () => {
    const s = generalScreen();
    const c = chainSummary(s);
    expect(c.uses).toBe(3);
    expect(c.picks).toBe(2);
    expect(c.changeIntoCombine).toEqual([[0, 2, 'sock.flat'], [3, 5, 'soap.wet']]);
    expect(c.stateChangers).toEqual({ mukjik: 1, ppik: 1 });
    expect(c.pickIds).toEqual(['soap', 'sock']);
    expect(errs(s)).toEqual([]);
    expect(reportErrors(checkScreen(s))).toEqual([]);
  });

  it('C1: fewer than 3 combine+use rules on the solution fails', () => {
    const s = generalScreen();
    rule(s, 'start_dryer').chain = 'change';
    expect(errs(s)).toEqual(['C1 solution의 결합+쓰기(chain combine·use) 2개 < 3']);
  });

  it('C1 counts rules that fired on the solution, not rules that exist', () => {
    const s = generalScreen();
    s.rules.push({ id: 'unused_use', target: 'bucket', verb: 'look', chain: 'use' });
    rule(s, 'start_dryer').chain = undefined;
    expect(errs(s)[0]).toMatch(/^C1 .* 2개 < 3$/);
  });

  it('C1 counts distinct rules: the same use rule fired three times is one link', () => {
    const s = generalScreen();
    rule(s, 'start_dryer').chain = undefined;
    rule(s, 'load_soap').chain = undefined;
    s.rules.push({ id: 'ring_bucket', target: 'bucket', verb: 'look', chain: 'use' });
    const ring = { char: 'jjuk' as const, verb: 'look' as const, target: 'bucket' };
    s.solution!.splice(6, 0, ring, ring, ring);
    expect(chainSummary(s).fired.filter((f) => f.rule.id === 'ring_bucket')).toHaveLength(3);
    expect(chainSummary(s).uses).toBe(2); // 행동 수로 세면 load_sock 1 + ring_bucket 3 = 4
    expect(errs(s)).toEqual(['C1 solution의 결합+쓰기(chain combine·use) 2개 < 3']);
  });

  it('C2: a change whose flag no later combine reads fails, and so does a change after the combine', () => {
    const s = generalScreen();
    rule(s, 'load_sock').when = { item: 'sock' };
    rule(s, 'load_soap').when = { item: 'soap' };
    expect(errs(s)).toEqual(['C2 변화가 켠 플래그를 그 뒤 결합 규칙이 보지 않음(when.flags true·재료 물건 present true 어디에도 없음, 변화된 물건이 결합 재료가 아님)']);
  });

  it('C2: a combine that only names a made item (when.item) reads that item\'s present flags', () => {
    const s = generalScreen();
    // 묵직이가 양말을 밟으면 양말이 사라지고 새 물건 pad가 나타난다. 결합은 when.item만 적는다(PR #1051 Kai 리뷰).
    s.hotspots.pad = { box: [120, 220, 24, 16], present: { flags: { 'pad.made': true, 'pad.used': false } } };
    Object.assign(s.flags, { 'pad.made': false, 'pad.used': false });
    rule(s, 'flatten_sock').do = { set: { 'sock.flat': true, 'sock.used': true, 'pad.made': true } };
    s.rules = s.rules.filter((r) => r.id !== 'load_sock');
    s.rules.push(
      { id: 'pick_pad', target: 'pad', verb: 'stretch', do: { pick: true } },
      { id: 'put_pad', target: 'pad', verb: 'item', when: { item: 'pad' }, do: { put: true } },
      {
        id: 'load_pad', target: 'dryer', verb: 'item', chain: 'combine',
        when: { item: 'pad' }, do: { set: { 'dryer.sock': true, 'pad.used': true }, take: ['pad'] },
      },
    );
    rule(s, 'load_soap').when = { item: 'soap' }; // 비누 쪽 간선은 끊는다. pad 간선만 남는다.
    s.solution![1] = { char: 'jjuk', verb: 'stretch', target: 'pad' };
    s.solution![2] = { char: 'jjuk', verb: 'item', target: 'dryer', item: 'pad' };
    expect(chainSummary(s).changeIntoCombine).toEqual([[0, 2, 'pad.made']]);
    expect(errs(s)).toEqual([]);
  });

  it('C2: no change or no combine on the solution fails', () => {
    const s = generalScreen();
    rule(s, 'flatten_sock').chain = undefined;
    rule(s, 'tip_bucket').chain = undefined;
    // 묵직이·삑삑이의 변화 고리도 같이 사라져 C4(b)도 둘 다 걸린다.
    expect(errs(s)).toEqual([
      'C2 solution에 변화(chain change) 0개',
      'C4(b) mukjik가 solution에서 물건 상태를 바꾸는 고리(change·combine) 0개',
      'C4(b) ppik가 solution에서 물건 상태를 바꾸는 고리(change·combine) 0개',
    ]);
  });

  it('C2 false conditions are not edges', () => {
    const s = generalScreen();
    rule(s, 'load_sock').when = { item: 'sock', flags: { 'sock.flat': true } };
    rule(s, 'flatten_sock').do = { set: { 'sock.flat': true } };
    const c = chainSummary(s);
    expect(c.changeIntoCombine.some(([, , k]) => k === 'sock.flat')).toBe(true);
    rule(s, 'load_soap').when = { item: 'soap', flags: { 'dryer.on': false } };
    expect(chainSummary(s).changeIntoCombine.some(([, , k]) => k === 'soap.wet')).toBe(false);
  });

  it('C4(b): a non-picker with no change/combine on the solution fails (a use alone is not enough)', () => {
    const s = generalScreen();
    // 삑삑이의 변화를 쭉이 장대로 옮긴다. 삑삑이는 쓰기(start_dryer)만 남는다.
    rule(s, 'tip_bucket').verb = 'stretch';
    s.solution![3] = { char: 'jjuk', verb: 'stretch', target: 'bucket' };
    expect(errs(s)).toEqual(['C4(b) ppik가 solution에서 물건 상태를 바꾸는 고리(change·combine) 0개']);
  });

  it('C7: more than 4 distinct pickable items fails, even on exempt screens', () => {
    const s = generalScreen();
    for (const id of ['a', 'b', 'c']) {
      s.hotspots[id] = { box: [0, 0, 24, 24] };
      s.rules.push({ id: `pick_${id}`, target: id, verb: 'stretch', do: { pick: true } });
    }
    expect(PICK_MAX).toBe(4);
    expect(errs(s)).toEqual(['C7 들 물건 5개 > 4: a,b,c,soap,sock']);
    expect(errs({ ...s, id: 'laundromat' })).toEqual(['C7 들 물건 5개 > 4: a,b,c,soap,sock']);
  });

  it('exempt screens and the tutorial skip C1·C2·C4(b); the tutorial needs no pick (ADR-1590)', () => {
    const bare = { ...generalScreen(), rules: [], solution: [] } as ScreenData;
    // 예외 목록을 돌며 본다(#1533, Ben #1499): `[0]!`은 목록이 비는 날 `undefined` id로 엉뚱하게 깨진다. park_fountain은 v2(#802)에서 나왔다.
    for (const id of [...CHAIN_EXEMPT, ...CHAIN_TUTORIAL]) expect(errs({ ...bare, id })).toEqual([]);
    expect(errs({ ...bare, id: 'not_exempt' })).not.toEqual([]); // 같은 빈 판이 예외 밖에선 걸려야 위 줄이 빈 검사가 아니다
    // ADR-1590 1절: 튜토리얼 C1 "집기 ≥1"은 지웠다. 예외 목록에서 빠져도 집기 0은 실패가 아니다.
    for (const id of CHAIN_TUTORIAL) {
      const tutorial = { ...generalScreen(), id };
      expect(chainErrors(tutorial, { ...chainSummary(tutorial), picks: 0 })).toEqual([]);
    }
  });

  it('the tutorial still gets C7', () => {
    const s = { ...generalScreen(), id: CHAIN_TUTORIAL[0]! };
    for (const id of ['a', 'b', 'c']) {
      s.hotspots[id] = { box: [0, 0, 24, 24] };
      s.rules.push({ id: `pick_${id}`, target: id, verb: 'stretch', do: { pick: true } });
    }
    expect(errs(s)).toEqual(['C7 들 물건 5개 > 4: a,b,c,soap,sock']);
  });

  // ADR-1590 1절: 예외 목록은 진마씨가 통과시킨 튜토리얼 `magpie_nest` 하나로 굳었다. 새 화면은 여기에 못 넣는다.
  it('CHAIN_EXEMPT is exactly the tutorial magpie_nest', () => {
    expect(CHAIN_EXEMPT).toEqual(['magpie_nest']);
    expect(CHAIN_TUTORIAL).toEqual(['magpie_nest']);
  });
});

// 사슬 모양 경고(ADR-1031 2절 C6·C4(a), 3절 노드 수, #1361). 경고라 reportErrors에 안 들어간다.
describe('chain shape warnings (ADR-1031 C6·C4(a)·nodes)', () => {
  // 위 모형이 지키는 모양: 8클릭, 깊이 5, 폭 2, 쭉이 4/8 = 50%. 경고마다 한 숫자만 넘긴다.
  const ok: ChainShape = { clicks: 8, pickerClicks: 4, depth: 5, width: 2, depths: [] };
  const warn = (s: Partial<ChainShape>, nodes = 100, id = 'chain_fixture'): string[] =>
    chainWarnings({ ...generalScreen(), id }, { ...ok, ...s }, nodes);

  it('counts the fixture: clicks, picker share, depth through picks, width of the first layer', () => {
    const s = generalScreen();
    // 0 쿵(1) → 1 집기(통과, 0) → 2 양말 넣기(sock.flat·집은 sock → 2) / 3 소리(1) → 4 집기(0) → 5 비누 넣기(2) → 6 켜기(dryer.sock·dryer.soap → 3)
    const shape = chainShape(s);
    expect(shape).toEqual({ clicks: 7, pickerClicks: 4, depth: 3, width: 2, depths: [1, 0, 2, 1, 0, 2, 3] });
    expect(chainWarnings(s, shape, 100)).toEqual(['C6 클릭 7: 일반 화면 8~12 밖', 'C6 의존 깊이 3 < 5']);
    // 경고는 실패가 아니다. 리포트에는 숫자 줄과 경고 줄이 찍힌다.
    const r = checkScreen(s);
    expect(reportErrors(r)).toEqual([]);
    expect(formatReport(s, r)).toContain('  모양 C6 클릭 7 깊이 3 폭 2, C4(a) 쭉이 4/7 = 57%');
    expect(formatReport(s, r)).toContain('  경고(사슬 모양): C6 의존 깊이 3 < 5');
  });

  it('a shape inside every bound has no warnings', () => {
    expect(warn({})).toEqual([]);
    expect(warn({ clicks: 12, pickerClicks: 7 })).toEqual([]); // 7/12 = 58%
    expect(warn({ clicks: 10, pickerClicks: 6 })).toEqual([]); // 60%는 경계 안(빨래방 v3, 결정 273fa50d)
  });

  it('C6 clicks: more than 12 warns', () => {
    expect(warn({ clicks: 13 })).toEqual(['C6 클릭 13: 일반 화면 8~12 밖']);
  });

  it('C6 depth: below 5 warns', () => {
    expect(warn({ depth: 4 })).toEqual(['C6 의존 깊이 4 < 5']);
  });

  it('C6 width: a straight line (width 1) warns', () => {
    expect(warn({ width: 1 })).toEqual(['C6 한 층 폭 1 < 2']);
  });

  it('C4(a): picker clicks over 60% warn', () => {
    expect(warn({ clicks: 10, pickerClicks: 7 })).toEqual(['C4(a) 쭉이 7/10 = 70% > 60%']);
  });

  it('nodes over half of maxStates warn on every screen, exempt ones too; C6·C4(a) skip exempt screens', () => {
    const big = `노드 ${NODE_WARN + 1} > ${NODE_WARN}(maxStates 절반): 설계를 줄일지 Theo와 본다(ADR-1031 3절)`;
    expect(warn({}, NODE_WARN)).toEqual([]);
    expect(warn({}, NODE_WARN + 1)).toEqual([big]);
    for (const id of CHAIN_EXEMPT) expect(warn({ clicks: 3, depth: 1, width: 1, pickerClicks: 3 }, NODE_WARN + 1, id)).toEqual([big]);
  });

  // ADR-1590 3절: 튜토리얼 M6 클릭 2~4 경고는 `CHAIN_EXEMPT` 리턴 앞에서 돈다. 전에는 예외 리턴에 막혀 한 번도 안 돌았다.
  it('M6: the tutorial warns outside 2~4 clicks even though it is in CHAIN_EXEMPT', () => {
    const id = CHAIN_TUTORIAL[0]!;
    expect(CHAIN_EXEMPT).toContain(id);
    expect(CLICKS_TUTORIAL).toEqual([2, 4]);
    const thin = { depth: 1, width: 1, pickerClicks: 3 }; // C6 깊이·폭·C4(a)는 튜토리얼에 안 건다
    expect(warn({ ...thin, clicks: 2 }, 100, id)).toEqual([]);
    expect(warn({ ...thin, clicks: 4 }, 100, id)).toEqual([]);
    expect(warn({ ...thin, clicks: 1 }, 100, id)).toEqual(['M6 클릭 1: 튜토리얼 2~4 밖']);
    expect(warn({ ...thin, clicks: 5 }, 100, id)).toEqual(['M6 클릭 5: 튜토리얼 2~4 밖']);
  });

  it('false conditions are not edges, and a free-spot walk is not a click', () => {
    const s = generalScreen();
    // 켜기가 false 조건을 하나 더 봐도 깊이는 그대로다(순서 제약이지 의존이 아님).
    rule(s, 'start_dryer').when!.flags!['dryer.on'] = false;
    s.spots.bench = { x: 60, y: 240, free: true };
    s.solution!.unshift({ char: 'ppik', verb: 'move', target: 'bench' });
    const shape = chainShape(s);
    expect(shape.clicks).toBe(7);
    expect(shape.depths).toEqual([0, 1, 0, 2, 1, 0, 2, 3]);
  });

  it('an item that appears by a present flag is an edge into its pick (the laundromat key on the floor)', () => {
    const s = generalScreen();
    // 비누가 물통이 뒤집혀야 나타나면, 비누 집기는 소리(3번)에 기대고 넣기·켜기가 한 층씩 내려간다.
    s.hotspots.soap!.present = { flags: { 'soap.wet': true, 'soap.used': false } };
    rule(s, 'load_soap').when = { item: 'soap' };
    expect(chainShape(s).depths).toEqual([1, 0, 2, 1, 1, 2, 3]);
  });
});

// M5 능력 비율 경고(ADR-0018 1절 M5). 경고라 reportErrors에 안 들어간다.
describe('ability share warning (ADR-0018 M5)', () => {
  it('counts ability verbs only over solution; the fixture is stretch 2 · stomp 1 · squeak 2 / 5', () => {
    const s = generalScreen();
    // `item` 두 번(넣기)은 분모에 안 센다.
    expect(abilityShare(s)).toEqual({ uses: { stretch: 2, stomp: 1, squeak: 2 }, total: 5 });
    const r = checkScreen(s);
    expect(r.abilityWarnings).toEqual([]);
    expect(formatReport(s, r)).toContain('  M5 능력 동사 stretch 2 · stomp 1 · squeak 2 / 5, 최대 40%');
  });

  it('exactly half passes (화면 2 v2 squeak 3/6), over half warns and stays out of reportErrors', () => {
    const at = (uses: Partial<Record<'stretch' | 'stomp' | 'squeak', number>>) => {
      const u = { stretch: 0, stomp: 0, squeak: 0, ...uses };
      return { uses: u, total: u.stretch + u.stomp + u.squeak };
    };
    expect(abilityWarnings(at({ stretch: 2, stomp: 1, squeak: 3 }))).toEqual([]);
    expect(abilityWarnings(at({ stretch: 1, stomp: 1, squeak: 3 }))).toEqual(['M5 squeak 3/5 = 60% > 50%']);
    // ADR-0018 근거 줄의 예: 능력 2개 화면 stomp 2 + squeak 1 = 67%.
    expect(abilityWarnings(at({ stomp: 2, squeak: 1 }))).toEqual(['M5 stomp 2/3 = 67% > 50%']);
    expect(abilityWarnings(at({}))).toEqual([]);

    // 경고는 실패가 아니다(ADR-0018 "CI 판정 구분").
    const r = checkScreen(generalScreen());
    expect(reportErrors({ ...r, abilityWarnings: ['M5 squeak 3/5 = 60% > 50%'] })).toEqual([]);
  });

  it('a no-rule ability click in solution is counted, is not a solution problem, and trips the length warning instead', () => {
    // 규칙 없는 능력 클릭은 폴백으로 끝나 `solutionProblems`(invalid·blocked만)에 안 잡힌다.
    // M5는 `solution` 동사를 그대로 세고, ADR-0018 M5 "길이가 최단과 같은지도 본다"가 막는 곳은 길이 경고다.
    const s = generalScreen();
    const [first, ...rest] = s.solution!;
    s.solution = [first!, { char: 'mukjik', verb: 'stomp', target: 'bucket' }, ...rest];
    expect(abilityShare(s)).toEqual({ uses: { stretch: 2, stomp: 2, squeak: 2 }, total: 6 });
    const r = checkScreen(s);
    expect(r.solutionProblems).toEqual([]);
    expect(r.solutionWarnings).toEqual([expect.stringContaining('solution 8수 > 최단 7수')]);
    expect(r.abilityWarnings).toEqual([]);
  });
});
