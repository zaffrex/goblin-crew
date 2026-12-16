import { describe, expect, it } from 'vitest';
import { loadSceneData, replaySeams, screenIds, seamsMarkdown, seamsOf, type Frame, type Seen } from './seams';

const obj = (seq: number, label: string, object: string, slot: Seen['slot'] = 'current', bundle: string | null = null): Seen => ({
  seq,
  label,
  object,
  slot,
  bundle,
});
const ch = (seq: number, label: string, slot: Seen['slot'] = 'current'): Seen => ({ seq, label, object: null, slot, bundle: null });

/** 틱 1부터 n개 프레임. `at(t)`가 그 틱에 돌던 것. */
const frames = (n: number, at: (t: number) => Seen[]): Frame[] => Array.from({ length: n }, (_, i) => ({ tick: i + 1, seen: at(i + 1) }));

describe('seamsOf: 이음새·계기·같은 물건 겹침 (#1703 ①)', () => {
  it('#1685 모양: 칸 신호로 뜬 tree.spin이 도는 중에 대기열 tree.spin_more가 current로 시작하면 ①에 겹친 틱을 센다', () => {
    const stomp = ch(1, 'anim mukjik.common.stomp');
    const spin = obj(2, 'anim tree.spin', 'tree', 'overlay');
    const more = obj(3, 'anim tree.spin_more', 'tree');
    const r = seamsOf(
      frames(12, (t) => [
        ...(t <= 4 ? [stomp] : []),
        ...(t >= 3 && t <= 8 ? [spin] : []),
        ...(t >= 5 && t <= 10 ? [more] : []),
      ]),
    );
    expect(r.overlaps).toEqual([{ object: 'tree', ticks: 4, labels: ['anim tree.spin', 'anim tree.spin_more'] }]);
    expect(r.spans.map((s) => [s.label, s.start, s.end, s.trigger])).toEqual([
      ['anim tree.spin', 3, 9, '칸 신호'],
      ['anim tree.spin_more', 5, 11, 'anim mukjik.common.stomp 끝'],
    ]);
  });

  it('#1687 뒤 모양: 겹쳐 뜬 같은 물건 anim이 끝난 틱에 시작하면 계기에 (같은 물건)을 붙이고 ①은 0이다', () => {
    const spin = obj(2, 'anim tree.spin', 'tree', 'overlay');
    const more = obj(3, 'anim tree.spin_more', 'tree');
    const r = seamsOf(frames(10, (t) => [...(t <= 2 ? [ch(1, 'anim mukjik.common.stomp')] : []), ...(t <= 4 ? [spin] : []), ...(t >= 5 ? [more] : [])]));
    expect(r.overlaps).toEqual([]);
    expect(r.spans[1]).toMatchObject({ trigger: 'anim tree.spin 끝 (같은 물건)', gap: 0 });
  });

  it('빈 틱은 앞 물건 anim들이 다 끝난 틱부터 세고, 그동안 돈 물건 아닌 줄을 적는다. with 묶음은 계기 with', () => {
    const a = obj(1, 'anim duck.turn', 'duck');
    const b = obj(2, 'anim gate.open', 'gate', 'current', null);
    const bWith = obj(3, 'anim gate.creak', 'gate_sign', 'overlay', 'with');
    const fx = ch(4, 'fx quack_text@duck');
    const say = ch(5, 'say keeper');
    const r = seamsOf(
      frames(20, (t) => [
        ...(t <= 3 ? [a] : []),
        ...(t >= 4 && t <= 6 ? [fx] : []),
        ...(t >= 7 && t <= 9 ? [say] : []),
        ...(t >= 10 ? [b, bWith] : []),
      ]),
    );
    expect(r.spans.map((s) => [s.label, s.gap, s.trigger, s.during])).toEqual([
      ['anim duck.turn', null, '행동 시작', []],
      ['anim gate.open', 6, 'say keeper 끝', ['fx quack_text@duck', 'say keeper']],
      ['anim gate.creak', 0, 'with · 칸 신호', []],
    ]);
  });
});

describe('replaySeams: content/screens 화면 전부를 정답 길로 끝까지 재생한다', () => {
  it.each(screenIds())('%s', (id) => {
    const steps = replaySeams(loadSceneData(id));
    expect(steps[0]!.name).toBe('onEnter');
    expect(steps.length).toBe(1 + (loadSceneData(id).screen.solution ?? []).length);
    const md = seamsMarkdown(id, steps);
    expect(md).toMatch(/① 같은 물건 겹침: \*\*\d+틱\*\*/);
  });
});
