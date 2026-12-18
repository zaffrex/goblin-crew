import { describe, expect, it } from 'vitest';
import { clicksFromStepsLog, fastClickCount, fastReplayDrift, MAX_SHOTS, MAX_WAIT_MS, midShotPath, parseSteps, SETTLE_MS } from './steps.ts';

describe('parseSteps (#603)', () => {
  it('reads a file body and an inline --steps string the same way', () => {
    const file = 'wait 2000\n# memo\nclick 640 360\n';
    const inline = 'wait 2000; # memo; click 640 360';
    const want = [{ cmd: 'wait', ms: 2000 }, { cmd: 'click', x: 640, y: 360 }];
    expect(parseSteps(file)).toEqual(want);
    expect(parseSteps(inline)).toEqual(want);
  });

  it('allows wait up to 5000ms and an empty list', () => {
    expect(parseSteps('wait 5000')).toEqual([{ cmd: 'wait', ms: MAX_WAIT_MS }]);
    expect(parseSteps('wait 0')).toEqual([{ cmd: 'wait', ms: 0 }]);
    expect(parseSteps('')).toEqual([]);
    expect(parseSteps(' ; ;\n')).toEqual([]);
  });

  it('rejects a wait over 5000ms instead of silently cutting it, and says how to split it (#772)', () => {
    expect(() => parseSteps('click 1 2; wait 14000')).toThrow('wait 5000; wait 5000; wait 4000');
    expect(() => parseSteps('wait 5001')).toThrow('wait 5000; wait 1');
    expect(() => parseSteps('wait 99999')).toThrow('한 번에 5000ms까지');
  });

  it('rejects anything that is not a plain click or wait', () => {
    for (const bad of ['eval 1', 'click 1', 'click a b', 'click 1 2 3', 'wait', 'wait -1', 'goto http://x', 'shot', 'shot a b']) {
      expect(() => parseSteps(bad)).toThrow('모르는 동작');
    }
  });

  it('reads shot <name> mid-run steps (#643)', () => {
    expect(parseSteps('click 640 360; wait 1500; shot intro; wait 4000; shot walk_2')).toEqual([
      { cmd: 'click', x: 640, y: 360 },
      { cmd: 'wait', ms: 1500 },
      { cmd: 'shot', name: 'intro' },
      { cmd: 'wait', ms: 4000 },
      { cmd: 'shot', name: 'walk_2' },
    ]);
  });

  it('rejects shot names that could escape the shot folder or are not file-safe', () => {
    for (const bad of ['../x', 'a/b', 'a.png', '..', 'あ', 'a'.repeat(25), 'a$b']) {
      expect(() => parseSteps(`shot ${bad}`)).toThrow('모르는 동작');
    }
  });

  it('caps shots per run and rejects duplicate names', () => {
    const many = (n: number) => Array.from({ length: n }, (_, i) => `shot s${i}`).join(';');
    expect(parseSteps(many(MAX_SHOTS))).toHaveLength(MAX_SHOTS);
    expect(() => parseSteps(many(MAX_SHOTS + 1))).toThrow(`${MAX_SHOTS}장까지`);
    expect(() => parseSteps('shot a; wait 100; shot a')).toThrow('겹쳐요: a');
  });

  it('puts a mid-run shot next to the final shot file', () => {
    expect(midShotPath('qa-work/d5.png', 'peck')).toBe('qa-work/d5-peck.png');
    expect(midShotPath('qa-work/D5.PNG', 'peck')).toBe('qa-work/D5-peck.png');
    expect(midShotPath('qa-work/d5', 'peck')).toBe('qa-work/d5-peck.png');
  });

  it('reads speed 1·2·4 and requires the run to end at speed 1 so new actions are logged (#1093)', () => {
    expect(parseSteps('speed 4; click 1 2; wait 5000; speed 1; click 3 4')).toEqual([
      { cmd: 'speed', rate: 4 },
      { cmd: 'click', x: 1, y: 2 },
      { cmd: 'wait', ms: 5000 },
      { cmd: 'speed', rate: 1 },
      { cmd: 'click', x: 3, y: 4 },
    ]);
    expect(parseSteps('speed 2; wait 100; speed 1')).toHaveLength(3);
    for (const bad of ['speed 3', 'speed 8', 'speed 0', 'speed 0.5', 'speed x']) expect(() => parseSteps(bad)).toThrow('1·2·4 중 하나');
    expect(() => parseSteps('speed')).toThrow('모르는 동작');
    expect(() => parseSteps('speed 4; click 1 2')).toThrow('`speed 1`로 끝내세요');
    expect(() => parseSteps('speed 4; speed 1; speed 2')).toThrow('`speed 1`로 끝내세요');
  });
});

describe('SETTLE_MS (#1243 6-2 다시 #26)', () => {
  it('covers the longest cutscene and stays cheap at 4x', () => {
    // ADR-0761: 클리어 연출 8초 안, `park_fountain`만 12초 예외. 빨래방 도둑질 연출은 10.2초였다.
    expect(SETTLE_MS).toBeGreaterThanOrEqual(12000);
    // 실행마다 실제 SETTLE_MS / 4가 는다. 40클릭 회차에서 22번 실행이면 20초 상한일 때 약 110초.
    expect(SETTLE_MS).toBeLessThanOrEqual(20000);
  });
});

describe('fast replay drift (#1757)', () => {
  // #1711 1-1 다시 r10 → r11 모양을 줄였다: r11이 빨리 감기 앞부분에 r10에 없던 클릭 한 쌍을 넣었다.
  const r10Log = [
    '# parsed 9 actions (4 clicks), done 9, clicks sent 4, settle 15000ms before fast→speed 1',
    '1: speed 4',
    '2: click 100 200',
    '3: click 300 400',
    '4: speed 1',
    '5: click 500 600',
    '6: wait 2000',
    '7: click 700 80',
    '8 (안 함): click 9 9',
    '9 (안 함): shot end',
  ].join('\n');

  it('reads only the clicks that were sent from a steps log', () => {
    expect(clicksFromStepsLog(r10Log)).toEqual([{ x: 100, y: 200 }, { x: 300, y: 400 }, { x: 500, y: 600 }, { x: 700, y: 80 }]);
    expect(clicksFromStepsLog('')).toEqual([]);
  });

  it('counts clicks up to the last return from a fast rate to speed 1', () => {
    expect(fastClickCount(parseSteps('click 1 1; click 2 2'))).toBe(0);
    expect(fastClickCount(parseSteps('speed 4; click 1 1; click 2 2; speed 1; click 3 3'))).toBe(2);
    expect(fastClickCount(parseSteps('speed 1; click 1 1'))).toBe(0);
    expect(fastClickCount(parseSteps('speed 4; click 1 1; speed 1; click 2 2; speed 2; click 3 3; speed 1; click 4 4'))).toBe(3);
  });

  it('is quiet when the fast part repeats the previous run and new clicks come after speed 1', () => {
    const prev = clicksFromStepsLog(r10Log);
    expect(fastReplayDrift(prev, parseSteps('speed 4; click 100 200; click 300 400; click 500 600; click 700 80; speed 1; click 1 2'))).toBeNull();
    // 앞 실행 일부만 빨리 감고 나머지를 보통 속도로 다시 보는 것도 괜찮다.
    expect(fastReplayDrift(prev, parseSteps('speed 4; click 100 200; speed 1; click 300 400; click 9 9'))).toBeNull();
    // 빨리 감기가 없으면 글이 다 남으니 안 본다.
    expect(fastReplayDrift(prev, parseSteps('click 5 5'))).toBeNull();
    expect(fastReplayDrift([], parseSteps('click 5 5'))).toBeNull();
  });

  it('flags a click inside the fast part that the previous run did not have', () => {
    const prev = clicksFromStepsLog(r10Log);
    const d = fastReplayDrift(prev, parseSteps('speed 4; click 100 200; click 300 400; click 500 600; click 700 80; click 862 80; speed 1; click 1 2'));
    expect(d).toEqual({ click: 5, reason: expect.stringContaining('click 862 80는 앞 실행에 없던 클릭') });
  });

  it('flags a fast click that differs from the previous run at the same place', () => {
    const prev = clicksFromStepsLog(r10Log);
    const d = fastReplayDrift(prev, parseSteps('speed 4; click 100 200; click 862 80; click 300 400; speed 1; click 1 2'));
    expect(d).toEqual({ click: 2, reason: '앞 실행은 click 300 400, 이번은 click 862 80예요' });
  });
});
