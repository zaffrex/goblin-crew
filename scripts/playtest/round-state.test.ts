import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { INTERNAL_HEIGHT, INTERNAL_WIDTH } from '../../src/core/config';
import { createScene, sceneLayout, sceneTap, sceneTick } from '../../src/core/scene';
import { stillBusy } from '../../src/core/testkit';
import { internalToScreen } from '../../src/core/viewport';
import type { Step } from '../qa/steps';
import { planAction } from './plan';
import { DESKTOP_RECT, replayRound, roundMarkdown, stepsFromLog, tally } from './round-state';
import { loadSceneData } from './seams';

const fixture = (name: string) => stepsFromLog(readFileSync(join(import.meta.dirname, 'fixtures', name), 'utf8'));
const shopTree = loadSceneData('shop_tree');

describe('stepsFromLog: browse.ts 기록 읽기', () => {
  it('머리 줄·(안 함) 줄은 빼고 한 동작만 순서대로 읽는다', () => {
    const steps = stepsFromLog(['# parsed 5 actions', '1: speed 4', '2: wait 2000', '3: click 640 435', '4: shot a', '5 (안 함): click 1 2'].join('\n'));
    expect(steps).toEqual([
      { cmd: 'speed', rate: 4 },
      { cmd: 'wait', ms: 2000 },
      { cmd: 'click', x: 640, y: 435 },
      { cmd: 'shot', name: 'a' },
    ]);
  });
});

describe('replayRound: Mia shop_tree 묶음 2 회차 (#1711, 배포 c95f7c2·f165294)', () => {
  it('2-2 r24: 40클릭 못 깸, 물통 고리까지 와서 양말 든 채 가게 문 쪽 걷기로 끝난다(Luna 사진 대조와 같음)', () => {
    const r = replayRound(shopTree, fixture('shop_tree-2-2-r24.steps.txt'));
    expect(r.rows).toHaveLength(40);
    expect(r.cleared).toBe(false);
    expect(r.rows[0]!.outcome).toBe('card');
    const changed = r.rows.filter((x) => x.changed.length).map((x) => [x.n, x.what, x.changed]);
    expect(changed).toEqual([
      [11, 'ppik squeak mailbox', ['plug.out']],
      [14, 'jjuk stretch plug', ['손 빈손→plug']],
      [17, 'jjuk item bucket(plug)', ['bucket.tied', '손 plug→빈손']],
      [27, 'mukjik stomp bucket', ['bucket.down', 'tree.spun', 'sock_a.awning', 'sock_b.slot']],
      [31, 'mukjik stomp sock_awning', ['sock_a.in_bucket']],
      [36, 'ppik squeak mailbox', ['sock_b.slot=false', 'sock_b.floor']],
      [39, 'jjuk stretch sock_floor', ['손 빈손→sock_floor']],
    ]);
    expect(r.final.hands).toBe('sock_floor');
    expect(r.rows.at(-1)!.outcome).toBe('walk');
    expect(tally(r.rows)).toEqual({ act: 20, actChanged: 7, walk: 3, switch: 15, card: 1, other: 1 });
  });

  it('2-1 r24: 바닥에 떨어진 물통에 플러그를 묶으려다(bucket_tie_floor) 다시 거는 자리가 나온다', () => {
    const r = replayRound(shopTree, fixture('shop_tree-2-1-r24.steps.txt'));
    expect(r.rows).toHaveLength(40);
    expect(r.cleared).toBe(false);
    const row = (n: number) => r.rows[n - 1]!;
    expect([row(29).what, row(29).changed]).toEqual(['mukjik stomp bucket', ['bucket.down']]);
    expect([row(32).what, row(32).changed, row(32).says]).toEqual(['jjuk item bucket(plug)', [], ['shop_tree.bucket_tie_floor']]);
    expect([row(34).what, row(34).changed]).toEqual(['jjuk stretch bucket', ['bucket.down=false']]);
  });

  it('표에 클릭마다 한 줄, 머리에 갈래 셈', () => {
    const md = roundMarkdown('shop_tree', replayRound(shopTree, fixture('shop_tree-2-2-r24.steps.txt')));
    expect(md).toContain('클릭 40번 · 못 깸 · 행동 20 (플래그 바뀜 7) · 걷기만 3');
    expect(md.split('\n').filter((l) => /^\| \d+ \|/.test(l))).toHaveLength(40);
  });
});

/**
 * 정답 길을 browse.ts 기록 모양(페이지 클릭 + 연출이 끝날 만큼 wait)으로 만든다. 판마다 핫스팟 이름을 하드코딩하지 않고
 * 화면 JSON에서 읽는지 보려고(PM #1575), 회차 fixture가 없는 판에 쓴다.
 */
function solutionSteps(id: string): Step[] {
  const data = loadSceneData(id);
  const s = createScene(data);
  const internal = { width: INTERNAL_WIDTH, height: INTERNAL_HEIGHT };
  const steps: Step[] = [{ cmd: 'wait', ms: 2000 }, { cmd: 'click', x: 640, y: 300 }];
  const waitFor = (ticks: number) => {
    for (let ms = Math.ceil((ticks * 1000) / 60) + 200; ms > 0; ms -= 5000) steps.push({ cmd: 'wait', ms: Math.min(ms, 5000) });
  };
  const settle = () => {
    let t = 0;
    for (; stillBusy(s); t++) sceneTick(data, s);
    waitFor(t);
  };
  settle();
  for (const a of data.screen.solution ?? []) {
    for (const tap of planAction(data.screen, sceneLayout(data, s), a, 'mouse', {}).taps) {
      // 내부 픽셀 가운데를 누른다(경계에서 반 픽셀 밀리지 않게).
      const p = internalToScreen({ x: tap.at.x + 0.5, y: tap.at.y + 0.5 }, DESKTOP_RECT, internal);
      steps.push({ cmd: 'click', x: Math.round(p.x), y: Math.round(p.y) });
      sceneTap(data, s, tap.at, 0, false);
      settle();
    }
  }
  return steps;
}

describe('replayRound: 다른 판도 화면 JSON만으로 읽는다', () => {
  it.each(['rooftop_scarf', 'magpie_nest'])('%s 정답 길을 페이지 클릭으로 바꿔 넣으면 클리어하고, 행동 이름이 그 화면 solution과 같다', (id) => {
    const data = loadSceneData(id);
    const r = replayRound(data, solutionSteps(id));
    expect(r.cleared).toBe(true);
    const acts = r.rows.filter((x) => x.outcome === 'act').map((x) => x.what);
    expect(acts).toEqual((data.screen.solution ?? []).map((a) => `${a.char} ${a.verb} ${a.target}${a.item ? `(${a.item})` : ''}`));
  });
});
