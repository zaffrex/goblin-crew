// 설계 G3 "칸당 21px 안"을 배포 시트 전부에 건다 (#1570).
// 전에는 `docs/design/screens/*-preview.mjs`에서만 봐서, 테두리 빵을 6px 내리는 안(#1567)이 끝 칸 27px를 뛰어도 vitest가 다 통과했다.
// 그림 쪽 고정 검사는 tests/art/ vitest에 둔다(결정 6182ce95).
//
// 재는 법: 이웃 두 칸의 그린 상자(`at` + `src` 크기)에서 왼·오른 끝 중 덜 움직인 쪽(dx), 위·아래 끝 중 덜 움직인 쪽(dy)의 큰 값.
// 평행 이동이면 이동 거리 그대로이고, 늘어나기·기울기면 작게 나온다.
// 범위(Luna #1570 답 1): 화면 물건 시트의 모든 anim(`variants` 포함)과 멈춘 모습의 반복(`loop`, 끝 → 처음 포함). 캐릭터 시트는 밖이다.
//
// 넘는 anim은 MOTION_ALLOW에 이유 낱말·최대 뜀(px)·넘는 칸 중 가장 긴 도착 칸(ms)을 **지금 값 그대로** 적는다.
// 늘면 실패, 줄면 목록을 고치라고 실패한다. 새 anim은 목록에 없으면 바로 실패한다.

import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isFxObject, parseSceneArt, type SceneArtMeta } from '../../src/core/sceneArt';

const ROOT = join(import.meta.dirname, '..', '..');
const SCENES = join(ROOT, 'public', 'scenes');

/** 설계 G3: 눈이 따라가는 한 칸 거리(공원 분수 v2 1번 떨어지는 빵에서 정함, Luna #1570). */
const G3_MAX_PX = 21;
/** Luna #1570 제안: `run`이 아닌 예외의 넘는 칸은 도착 칸이 이 안이어야 움직임으로 읽힌다(느린 큰 걸음은 순간이동). */
const FAST_ARRIVAL_MS = 90;

/**
 * 이유 낱말(Luna #1570 답 1 표). 새 예외를 넣는 리뷰어가 낱말로 판단한다.
 * - `flight` 새 날기·급강하 / `fall` 떨어짐 / `throw` 일부러 던지는 포물선 / `shake` 흔들림이 부분을 타고 감 / `run` 칸마다 달리기 자세가 바뀜
 * - `bug` 사라졌다 나타나 보이는 알려진 문제. `issue`에 고칠 곳을 적는다.
 */
type Reason = 'flight' | 'fall' | 'throw' | 'shake' | 'run' | 'bug';

interface Allow {
  reason: Reason;
  /** 이 anim의 이웃 칸 최대 뜀(px). */
  px: number;
  /** 21px를 넘는 칸들 중 가장 긴 도착 칸(ms). */
  ms: number;
  /** `run`이 아닌데 `ms`가 FAST_ARRIVAL_MS를 넘으면 왜 두는지 적는다. 없으면 실패. */
  slow?: string;
  issue?: string;
}

/** 키 = `<화면>/<anim>`. main `a2cdc1a` 실측. */
const MOTION_ALLOW: Record<string, Allow> = {
  'magpie_nest/magpie.fly_down': { reason: 'flight', px: 40, ms: 90 },
  'magpie_nest/magpie.fly_up': { reason: 'flight', px: 40, ms: 90 },
  'magpie_nest/magpie.peck': { reason: 'flight', px: 40, ms: 180, slow: '#1570 이전 값. 1→2 칸 도착 180ms(빈 틈 21px), Luna 사진 판단 대기' },
  'magpie_nest/magpie.twist': { reason: 'flight', px: 50, ms: 120, slow: '#1570 이전 값. 끝 칸(멈춘 모습) 도착 120ms, Luna 사진 판단 대기' },
  'park_fountain/guest.run_in': { reason: 'run', px: 34, ms: 120 },
  'park_fountain/jacket.slide': { reason: 'fall', px: 28, ms: 400, slow: '끝 칸 = 멈춘 모습(400ms). 상자 빈 틈 2px라 이어져 보임' },
  'laundromat/dryer_3.duct_shake': { reason: 'shake', px: 60, ms: 120, slow: '칸마다 다른 덕트 부분이라 상자 재기 오탐(Luna #1570)' },
  'laundromat/hanger.drop': { reason: 'fall', px: 47, ms: 40 },
  'laundromat/gap.lean': { reason: 'throw', px: 81, ms: 80 },
  'laundromat/magpie.key_drop': { reason: 'fall', px: 32, ms: 40 },
  'laundromat/gap.key_slip': { reason: 'fall', px: 26, ms: 60 },
  'laundromat/soap_vending.spill_coin': { reason: 'bug', px: 31, ms: 120, issue: '#1574 p2: 122→123 동전이 120ms 칸에서 26px를 건너 사라져 보임(Luna). 고칠 안 = 사이 칸 하나 + 60+60' },
  'shop_tree/bucket.fall': { reason: 'fall', px: 32, ms: 100, slow: '끝 칸 = 멈춘 모습 N6\'(100ms, 착지 뒤 그대로). 설계 3-3 50·50·100 = 12틱(#1649 실측)' },
};

type Box = { left: number; top: number; right: number; bottom: number };

function boxOf(meta: SceneArtMeta, frame: number): Box {
  const f = meta.frames[frame];
  if (!f) throw new Error(`${meta.screen}: 칸 ${frame} 없음`);
  return { left: f.at[0], top: f.at[1], right: f.at[0] + f.src[2], bottom: f.at[1] + f.src[3] };
}

/** 이웃 두 칸 뜀(px). */
export function stepPx(a: Box, b: Box): number {
  const dx = Math.min(Math.abs(b.left - a.left), Math.abs(b.right - a.right));
  const dy = Math.min(Math.abs(b.top - a.top), Math.abs(b.bottom - a.bottom));
  return Math.max(dx, dy);
}

interface Measure {
  px: number;
  /** 21px를 넘는 칸들 중 가장 긴 도착 칸(ms). 넘는 칸이 없으면 0. */
  ms: number;
  pairs: string[];
}

function measure(meta: SceneArtMeta, runs: { frames: number[]; ms: number[]; wrap: boolean }[]): Measure {
  const m: Measure = { px: 0, ms: 0, pairs: [] };
  for (const { frames, ms, wrap } of runs) {
    const n = frames.length;
    const last = wrap && n > 1 ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const j = (i + 1) % n;
      const px = stepPx(boxOf(meta, frames[i]!), boxOf(meta, frames[j]!));
      m.px = Math.max(m.px, px);
      if (px > G3_MAX_PX) {
        m.ms = Math.max(m.ms, ms[j]!);
        m.pairs.push(`${frames[i]}→${frames[j]} ${px}px/${ms[j]}ms`);
      }
    }
  }
  return m;
}

const sheets = readdirSync(SCENES)
  .filter((f) => f.endsWith('-objects.json'))
  .sort()
  .map((f) => parseSceneArt(JSON.parse(readFileSync(join(SCENES, f), 'utf8'))));

/** 키 → 실측. anim은 `<화면>/<anim>`, 반복은 `<화면>/<물건 ids 또는 #순번>:loop`. */
function measureAll(): Map<string, Measure> {
  const out = new Map<string, Measure>();
  for (const meta of sheets) {
    for (const [name, anim] of Object.entries(meta.anims)) {
      const runs = [anim, ...(anim.variants ?? [])].map((a) => ({ frames: a.frames, ms: a.ms, wrap: false }));
      out.set(`${meta.screen}/${name}`, measure(meta, runs));
    }
    meta.objects.forEach((o, idx) => {
      if (isFxObject(o)) return;
      const loops = [o.default, ...(o.states ?? [])].flatMap((p) => (p.loop ? [{ frames: p.loop.frames, ms: p.loop.ms, wrap: true }] : []));
      if (loops.length === 0) return;
      const id = o.ids.length ? o.ids.join(',') : `#${idx}`;
      out.set(`${meta.screen}/${id}:loop`, measure(meta, loops));
    });
  }
  return out;
}

const measured = measureAll();

describe('G3 칸당 21px (#1570)', () => {
  it('배포 시트를 다 읽는다', () => {
    // 스테이지 4 `rooftop_scarf`는 시트 1/2(#1584)부터. 스테이지 5 `shop_tree`는 시트 1/2(#1585)부터이고 2/2-a가 트리 쪽 7개, 2/2-b가 나머지 11개를 붙였다.
    expect(sheets.map((s) => s.screen)).toEqual(['laundromat', 'magpie_nest', 'park_fountain', 'rooftop_scarf', 'shop_tree']);
    expect(measured.size).toBeGreaterThan(80);
  });

  it('stepPx: 평행 이동은 거리 그대로, 늘어나기는 덜 움직인 끝', () => {
    const a = { left: 0, top: 0, right: 10, bottom: 10 };
    expect(stepPx(a, { left: 30, top: 0, right: 40, bottom: 10 })).toBe(30);
    expect(stepPx(a, { left: 0, top: -40, right: 10, bottom: 10 })).toBe(0);
    expect(stepPx(a, { left: 0, top: 22, right: 10, bottom: 32 })).toBe(22);
  });

  it('목록 밖 anim·반복은 이웃 칸이 21px 안이다', () => {
    const over = [...measured].filter(([k, m]) => !(k in MOTION_ALLOW) && m.px > G3_MAX_PX).map(([k, m]) => `${k}: ${m.pairs.join(', ')}`);
    expect(over, '새 예외면 MOTION_ALLOW에 이유 낱말과 함께 적고 디자이너 리뷰를 받는다').toEqual([]);
  });

  it('허용 목록은 지금 값 그대로다(늘면 실패, 줄면 목록 정리)', () => {
    const now = Object.fromEntries(
      Object.keys(MOTION_ALLOW).map((k) => {
        const m = measured.get(k);
        return [k, m ? { px: m.px, ms: m.ms } : '시트에 없음'];
      }),
    );
    const listed = Object.fromEntries(Object.entries(MOTION_ALLOW).map(([k, a]) => [k, a.px > G3_MAX_PX ? { px: a.px, ms: a.ms } : '21px 안이면 목록에서 뺌']));
    expect(now).toEqual(listed);
  });

  it('run이 아닌 예외는 넘는 칸 도착이 90ms 안이거나, 느린 이유를 적는다', () => {
    const bad = Object.entries(MOTION_ALLOW)
      .filter(([, a]) => a.reason !== 'run' && a.reason !== 'bug' && a.ms > FAST_ARRIVAL_MS && !a.slow)
      .map(([k, a]) => `${k} ${a.ms}ms`);
    expect(bad).toEqual([]);
  });

  it('bug 예외는 고칠 곳(issue)을 적는다', () => {
    const bad = Object.entries(MOTION_ALLOW)
      .filter(([, a]) => a.reason === 'bug' && !a.issue)
      .map(([k]) => k);
    expect(bad).toEqual([]);
  });
});
