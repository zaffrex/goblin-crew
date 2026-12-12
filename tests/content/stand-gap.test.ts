// 서는 자리(협동 위치)와 핫스팟 사이 32px 검사(#1362, ADR-0007 6절 리스크 2차).
// 캐릭터 히트 영역이 커서(묵직이 39×61) 서는 자리에 선 사람 몸이 뒤 핫스팟을 가리면, 그 핫스팟을 누르려다 사람이 골라진다.
// 그래서 ADR-0007은 "협동 위치(서는 자리)와 핫스팟 사이를 32px 이상 띄운다"고 정했다. 이 파일이 그 숫자를 잰다.
//
// - 서는 자리: `free`가 아닌 자리(`hold` 또는 정원 있는 자리. 정원 기본 1). 사람은 자리 점(x, y)에 발을 두고 선다(엔진 `spotPoint`).
// - 몸: 세 사람 × 두 방향의 `characterHitBox`. 누가 그 자리에 갈 수 있는지는 안 가린다(보수적으로 다 본다).
// - 핫스팟: 처음 상태 + `variants`·`present`의 `when` 플래그를 하나씩 얹은 상태에서 엔진 `hotspotBox`(첫 일치 변형 상자).
//   그 자리를 `approach`로 쓰는 핫스팟은 뺀다(그 자리에 서서 쓰라는 대상이라 가까운 게 설계다).
//   `approach` 값(문자열·동사별 맵·`from` 키와 값) 어디든 그 자리 ID가 있으면 "쓴다"로 본다. 변형의 `approach`도 본다.
// - 사이: 두 사각형 사이 최단 거리(겹치면 0). 클릭 판정 `distanceToBox`와 같은 유클리드 거리다.
//   가로 거리만 쓰면 시소 끝 위 하늘에 있는 둥지처럼 세로로 떨어진 대상도 0으로 잡힌다.
// - 쌍(화면, 자리, 핫스팟)마다 사람·방향·상태 중 가장 가까운 값을 쓴다.
//
// 지금 32px 미만인 쌍은 KNOWN에 고정한다. 새로 생기면 실패하고, 고쳐서 32px 이상이 되면 KNOWN에서 지우라고 실패한다.
// 배포 순서 화면 전체를 `node:fs`로 읽는다(결정 8501c1d2).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHARACTERS, characterHitBox } from '../../src/core/characters';
import type { HitBox } from '../../src/core/hit';
import { hotspotBox } from '../../src/core/interact';
import { initialState } from '../../src/core/puzzle/step';
import type { Approach, ScreenData } from '../../src/core/puzzle/types';

/** ADR-0007 6절: 협동 위치(서는 자리)와 핫스팟 사이 최소 거리(내부 px). */
const MIN_STAND_GAP = 32;

/**
 * 지금 32px 미만인 쌍(`화면:자리>핫스팟`)과 잰 값. 늘어나는 것만 막는다.
 * 값이 바뀌어도 32 미만이면 통과한다(숫자는 사람이 읽는 기록이다).
 */
const KNOWN: Readonly<Record<string, number>> = {
  // 공원 분수 테두리 자리(236,200, #1499에서 220 → 236). 실제로 앉는 건 ズッシー뿐이고(UI는 stomp approach로만 감),
  // 몸 상자는 세 사람 × 두 방향 서 있기 기준이라 그림보다 넓다.
  'park_fountain:fountain_seat>crumbs_rim': 0, // 테두리 빵 상자(199,158 24×24)와 ノビー 몸 상자가 맞닿음. 그림은 ズッシー 서 있기·앉기 칸과 2px 넘게 떨어짐(#1499 Luna 표)
  'park_fountain:fountain_seat>pigeons': 4, // 비둘기(196,204 72×24)가 발 바로 아래 4px
  'park_fountain:fountain_seat>jacket': 12, // 동상 손 위 재킷(249,100), jacket.on_hand 상태
  'park_fountain:fountain_seat>duck': 15, // 오리(175,156 24×24), 220일 땐 0
  'park_fountain:fountain_seat>guest': 30, // 클리어(jacket.taken) 뒤 재회 자리 손님(288,188). 카드가 떠 있어 누를 일이 없다
  // 튜토리얼 시소 왼쪽 끝(220,214). 바구니(144,212 32×24)와 가로로 22px(ズッシー 오른쪽 볼 때).
  'magpie_nest:seesaw_left>basket': 22,
};

const load = <T>(rel: string): T => JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf8')) as T;
const ORDER = load<string[]>('../../content/screens/order.json');

/** 두 사각형 사이 최단 거리. 겹치거나 맞닿으면 0. */
function boxGap(a: HitBox, b: HitBox): number {
  const dx = Math.max(b.left - (a.left + a.width), a.left - (b.left + b.width), 0);
  const dy = Math.max(b.top - (a.top + a.height), a.top - (b.top + b.height), 0);
  return Math.hypot(dx, dy);
}

/** `approach` 어디든(문자열, 동사별 값, `from` 키와 값) 자리 ID가 있으면 참. */
function approachUses(a: Approach | undefined, spot: string): boolean {
  if (a === undefined) return false;
  if (typeof a === 'string') return a === spot;
  return Object.entries(a).some(([k, v]) => {
    if (k !== 'from') return v === spot;
    return Object.entries(v as Record<string, Approach>).some(([from, inner]) => from === spot || approachUses(inner, spot));
  });
}

/** 처음 상태 + 핫스팟 `variants`·`present`의 `when` 플래그를 하나씩 얹은 상태(같은 조합은 한 번). */
function flagStates(screen: ScreenData): Record<string, boolean>[] {
  const out: Record<string, boolean>[] = [{}];
  const seen = new Set(['{}']);
  const add = (flags: Record<string, boolean> | undefined): void => {
    if (!flags) return;
    const key = JSON.stringify(flags);
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ ...flags });
  };
  for (const hs of Object.values(screen.hotspots)) {
    add(hs.present?.flags);
    for (const v of hs.variants ?? []) add(v.when.flags);
  }
  return out;
}

interface GapRow {
  key: string;
  gap: number;
  /** 가장 가까웠던 경우. */
  char: string;
  face: 1 | -1;
  flags: string;
}

/** 화면 하나의 (서는 자리, 핫스팟) 쌍마다 가장 가까운 거리. */
function standGaps(screen: ScreenData): GapRow[] {
  const rows = new Map<string, GapRow>();
  const base = initialState(screen);
  for (const [spotId, spot] of Object.entries(screen.spots)) {
    if (spot.free) continue;
    const bodies = CHARACTERS.flatMap((c) => ([1, -1] as const).map((face) => ({ char: c.id, face, box: characterHitBox(c, spot.x, spot.y, face) })));
    for (const flags of flagStates(screen)) {
      const puzzle = { ...base, flags: { ...base.flags, ...flags } };
      for (const [hsId, hs] of Object.entries(screen.hotspots)) {
        if (approachUses(hs.approach, spotId) || (hs.variants ?? []).some((v) => approachUses(v.approach, spotId))) continue;
        const hb = hotspotBox(screen, puzzle, hsId);
        if (!hb) continue;
        const key = `${screen.id}:${spotId}>${hsId}`;
        for (const b of bodies) {
          const gap = boxGap(b.box, hb);
          const old = rows.get(key);
          if (!old || gap < old.gap)
            rows.set(key, { key, gap, char: b.char, face: b.face, flags: Object.entries(flags).map(([k, v]) => `${k}=${v}`).join(',') || '처음' });
        }
      }
    }
  }
  return [...rows.values()];
}

describe('서는 자리 × 핫스팟 32px (ADR-0007 6절, #1362)', () => {
  const all = ORDER.flatMap((id) => standGaps(load<ScreenData>(`../../content/screens/${id}.json`)));

  it.each(ORDER)('%s: 새로 32px 미만인 쌍이 없다', (id) => {
    const close = all.filter((r) => r.key.startsWith(`${id}:`) && r.gap < MIN_STAND_GAP);
    const fresh = close.filter((r) => !(r.key in KNOWN)).map((r) => `${r.key} ${r.gap.toFixed(1)}px (${r.char} ${r.face === 1 ? '→' : '←'}, ${r.flags})`);
    expect(fresh, `서는 자리와 핫스팟을 ${MIN_STAND_GAP}px 이상 띄우세요`).toEqual([]);
  });

  it('KNOWN에 있는 쌍은 아직 32px 미만이다(고쳤으면 목록에서 지운다)', () => {
    const byKey = new Map(all.map((r) => [r.key, r.gap]));
    const fixed = Object.keys(KNOWN).filter((k) => !((byKey.get(k) ?? Infinity) < MIN_STAND_GAP));
    expect(fixed).toEqual([]);
  });

  it('잰 쌍이 0개가 아니다(검사가 헛돌지 않음)', () => {
    expect(all.length).toBeGreaterThan(0);
    // 표 확인용: STAND_GAP_TABLE=1 npx vitest run tests/content/stand-gap.test.ts
    if (process.env.STAND_GAP_TABLE)
      for (const r of [...all].sort((a, b) => a.gap - b.gap)) console.log(`${r.key}\t${r.gap.toFixed(1)}\t${r.char}\t${r.face}\t${r.flags}`);
  });
});
