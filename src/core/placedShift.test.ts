// 내려놓은 물건 그림 옮김을 놓인 동안 붙잡기(#1669). 옥상 바닥 수건은 흠뻑(칸 12, 44×16, 웅덩이 포함)과 젖음(칸 14, 32×12)의
// 칸 상자가 달라서, 모습마다 아래 가운데를 다시 맞추면 밟는 첫 칸(T5 `towel.splash`)에 더미가 오른쪽 2px·아래 4px 튀었다.
import { describe, expect, it } from 'vitest';
import sheetJson from '../../public/scenes/rooftop_scarf-objects.json';
import { parseSceneArt, placedShifts } from './sceneArt';

const art = parseSceneArt(sheetJson);
const SOAKED = { 'towel.picked': true, 'towel.soaked': true };
const WET = { 'towel.picked': true, 'towel.wet': true };
const AT = { x: 197, y: 240 };

/** 칸 `frame`의 그림 원본 왼쪽 위가 화면에 그려지는 자리. */
const drawnAt = (frame: number, sh: { dx: number; dy: number }) => ({ x: art.frames[frame]!.at[0] + sh.dx, y: art.frames[frame]!.at[1] + sh.dy });

describe('placedShifts 붙잡기 (#1669)', () => {
  it('시트 전제: 흠뻑 12와 젖음 14는 칸 상자가 다르다(이게 같아지면 이 테스트는 할 일이 없다)', () => {
    expect(art.frames[12]!.src.slice(2)).toEqual([44, 16]);
    expect(art.frames[14]!.src.slice(2)).toEqual([32, 12]);
  });

  it('흠뻑으로 놓고 젖음으로 바뀌어도 옮김이 같아서 그림 원본 속 상대 자리 그대로 그린다(더미 차이 0px)', () => {
    const first = placedShifts(art, { towel: AT }, () => SOAKED);
    const later = placedShifts(art, { towel: AT }, () => WET, first);
    expect(later.towel).toEqual(first.towel);
    // 원본에서 젖음 칸 왼쪽 위 = 흠뻑 칸 왼쪽 위 + (4, 0). 화면에서도 같은 차이다.
    const soaked = drawnAt(12, first.towel!);
    const wet = drawnAt(14, later.towel!);
    expect({ x: wet.x - soaked.x, y: wet.y - soaked.y }).toEqual({ x: 4, y: 0 });
  });

  it('붙잡지 않으면(kept 없음) 예전처럼 지금 모습으로 센다: 오른쪽 2px·아래 4px 차이가 이 테스트가 막는 튐이다', () => {
    const soaked = placedShifts(art, { towel: AT }, () => SOAKED).towel!;
    const wet = placedShifts(art, { towel: AT }, () => WET).towel!;
    expect({ dx: wet.dx - soaked.dx, dy: wet.dy - soaked.dy }).toEqual({ dx: 2, dy: 4 });
  });

  it('놓인 점이 바뀌면(다시 놓음) 붙잡은 값을 버리고 지금 모습으로 새로 센다', () => {
    const first = placedShifts(art, { towel: AT }, () => SOAKED);
    const moved = { x: 300, y: 240 };
    expect(placedShifts(art, { towel: moved }, () => WET, first)).toEqual(placedShifts(art, { towel: moved }, () => WET));
  });

  it('놓인 물건에서 빠지면 결과에서도 빠진다(다음 놓기는 새로 센다)', () => {
    const first = placedShifts(art, { towel: AT }, () => SOAKED);
    expect(placedShifts(art, {}, () => WET, first)).toEqual({});
  });
});
