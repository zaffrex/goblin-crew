// 변형 가림 검사(#1031): `variants`는 첫 일치만 쓰니, 넓은 줄이 앞이면 뒤 줄이 화면에 안 나온다.
// 빨래방 v2 수건 모양(laundromat-v2.md 5절): 떨어지면 `towel.down`, 빨면 `towel.wet`(`towel.down`도 참인 채).
import { describe, expect, it } from 'vitest';
import { checkScreen, formatReport, reportErrors, variantErrors } from './check';
import type { HotspotVariant, ScreenData } from './types';

const DOWN: HotspotVariant = { when: { flags: { 'towel.down': true } }, box: [156, 236, 32, 12] };
const WET: HotspotVariant = { when: { flags: { 'towel.wet': true } }, box: [156, 236, 32, 12], name: 'towel_wet' };

function towelScreen(variants: HotspotVariant[]): ScreenData {
  return {
    id: 'variant_fixture',
    spots: { floor: { x: 0, y: 240, free: true } },
    hotspots: {
      towel: { box: [116, 40, 32, 36], variants },
      washer: { box: [200, 180, 40, 48] },
      gap: { box: [300, 240, 24, 8] },
    },
    flags: { 'towel.down': false, 'towel.wet': false, 'key.back': false },
    start: { at: { jjuk: 'floor', mukjik: 'floor', ppik: 'floor' }, items: [] },
    exitFlag: 'key.back',
    rules: [
      { id: 'towel_drop', target: 'towel', verb: 'stomp', when: { flags: { 'towel.down': false } }, do: { set: { 'towel.down': true } } },
      { id: 'washer_go', target: 'washer', verb: 'squeak', when: { flags: { 'towel.down': true, 'towel.wet': false } }, do: { set: { 'towel.wet': true } } },
      { id: 'gap_drag', target: 'gap', verb: 'stretch', when: { flags: { 'towel.wet': true } }, do: { set: { 'key.back': true } } },
    ],
    solution: [
      { char: 'mukjik', verb: 'stomp', target: 'towel' },
      { char: 'ppik', verb: 'squeak', target: 'washer' },
      { char: 'jjuk', verb: 'stretch', target: 'gap' },
    ],
  };
}

describe('variant shadowing check (#1031)', () => {
  it('narrow row first: no error', () => {
    const r = checkScreen(towelScreen([WET, DOWN]));
    expect(r.variantErrors).toEqual([]);
    // 사슬(C1 등) 오류는 이 작은 화면에선 나지만 이 테스트 몫이 아니다.
    expect(reportErrors(r).filter((e) => e.startsWith('hotspots.'))).toEqual([]);
  });

  it('wide row first: the wet row is shadowed and fails the report', () => {
    const screen = towelScreen([DOWN, WET]);
    const r = checkScreen(screen);
    expect(r.variantErrors).toEqual([
      'hotspots.towel.variants[1]: 맞는 상태마다 앞 줄 variants[0]가 먼저 맞음(첫 일치). 좁은 줄을 앞으로',
    ]);
    expect(reportErrors(r)).toContain(r.variantErrors[0]);
    expect(formatReport(screen, r)).toContain('  변형: hotspots.towel.variants[1]');
  });

  it('a row no reached state matches is reported too', () => {
    const never: HotspotVariant = { when: { flags: { 'towel.down': false, 'towel.wet': true } }, box: [0, 0, 8, 8] };
    expect(checkScreen(towelScreen([WET, DOWN, never])).variantErrors).toEqual([
      'hotspots.towel.variants[2]: 닿는 상태 중 맞는 곳 없음',
    ]);
  });

  it('states where the hotspot is absent (`present` off) do not count', () => {
    const screen = towelScreen([WET, DOWN]);
    screen.hotspots.towel!.present = { flags: { 'towel.wet': false } };
    // 젖으면 수건이 없어지니 WET 줄은 화면에서 맞을 곳이 없다.
    expect(variantErrors(screen, [
      { 'towel.down': false, 'towel.wet': false, 'key.back': false },
      { 'towel.down': true, 'towel.wet': false, 'key.back': false },
      { 'towel.down': true, 'towel.wet': true, 'key.back': false },
    ])).toEqual(['hotspots.towel.variants[0]: 닿는 상태 중 맞는 곳 없음']);
  });

  it('truncated search does not judge', () => {
    expect(checkScreen(towelScreen([DOWN, WET]), undefined, 1).variantErrors).toEqual([]);
  });
});
