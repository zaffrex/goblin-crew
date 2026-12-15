// 같은 물건 anim은 겹쳐 돌지 않는다(#1685, scene.ts `waitsForSameObject`).
// 같은 물건 이어 붙이기(#955)로 겹쳐 뜬 줄이 캐릭터 연출보다 늦게 끝나면, 그 물건의 다음 줄이 `current`가 되어 같이 돌았다.
// 양말 트리 R4에서 쿵 끝 틱에 `tree.spin`이 이어 붙고 `tree.spin_more`가 같은 틱에 시작해 트리가 3바퀴 대신 2바퀴 돌았다.
import { describe, expect, it } from 'vitest';
import charactersJson from '../../content/characters.json';
import laundromatJson from '../../content/screens/laundromat.json';
import shopTreeJson from '../../content/screens/shop_tree.json';
import laundromatArtJson from '../../public/scenes/laundromat-objects.json';
import shopTreeArtJson from '../../public/scenes/shop_tree-objects.json';
import jjukJson from '../../public/sprites/jjuk-base.json';
import mukjikJson from '../../public/sprites/mukjik-base.json';
import ppikJson from '../../public/sprites/ppik-base.json';
import { TICK_MS } from './config';
import type { CharactersData, RuleShowItem, ScreenData } from './puzzle/types';
import { createScene, isBusy, sceneTick, type PlayEvent, type SceneData, type SceneState } from './scene';
import { parseSceneArt } from './sceneArt';
import { parseSpriteMeta } from './sprite';

const sprites = { jjuk: parseSpriteMeta(jjukJson), mukjik: parseSpriteMeta(mukjikJson), ppik: parseSpriteMeta(ppikJson) };
const characters = charactersJson as CharactersData;
const shopTree: SceneData = { screen: shopTreeJson as unknown as ScreenData, characters, art: parseSceneArt(shopTreeArtJson), sprites };
const laundromat: SceneData = { screen: laundromatJson as unknown as ScreenData, characters, art: parseSceneArt(laundromatArtJson), sprites };

function ready(data: SceneData): SceneState {
  const s = createScene(data);
  for (let i = 0; i < 3000 && isBusy(s); i++) sceneTick(data, s);
  expect(isBusy(s)).toBe(false);
  return s;
}

/** 규칙 show의 anim·fx 줄을 대기열 이벤트로(say 앞에서 끊는다. 이 테스트는 말풍선 전 박자만 본다). */
function showHead(data: SceneData, ruleId: string): PlayEvent[] {
  const rule = data.screen.rules.find((r) => r.id === ruleId);
  if (!rule) throw new Error(`규칙 없음: ${ruleId}`);
  const out: PlayEvent[] = [];
  for (const item of rule.show as RuleShowItem[]) {
    if ('say' in item) break;
    if ('anim' in item) out.push({ type: 'anim', target: item.anim[0], name: item.anim[1], ...(item.with === undefined ? {} : { with: item.with }) });
    else if ('fx' in item) out.push({ type: 'fx', effect: item.fx[0], target: item.fx[1], ...(item.with === undefined ? {} : { with: item.with }) });
  }
  return out;
}

/** 이 틱에 도는(current 또는 겹쳐 뜬) `target.name` anim·fx 이름들. */
function running(s: SceneState): string[] {
  const out: string[] = [];
  for (const p of [s.current, ...s.overlays]) {
    if (p?.ev.type === 'anim') out.push(`${p.ev.target}.${p.ev.name}`);
    else if (p?.ev.type === 'fx') out.push(`fx:${p.ev.effect}`);
  }
  return out;
}

/** 이름마다 처음·마지막으로 돈 틱. */
function trace(data: SceneData, s: SceneState, limit = 1200): Map<string, { first: number; last: number }> {
  const seen = new Map<string, { first: number; last: number }>();
  for (let i = 0; i < limit && isBusy(s); i++) {
    sceneTick(data, s);
    for (const name of running(s)) {
      const r = seen.get(name);
      if (r) r.last = s.tick;
      else seen.set(name, { first: s.tick, last: s.tick });
    }
  }
  return seen;
}

const ticks = (ms: number[]): number => Math.round(ms.reduce((a, b) => a + b, 0) / TICK_MS);
const animMs = (data: SceneData, key: string): number[] => {
  const a = (data.art?.anims as Record<string, { ms: number[] }> | undefined)?.[key];
  if (!a) throw new Error(`시트 anim 없음: ${key}`);
  return a.ms;
};

describe('같은 물건 anim은 겹쳐 돌지 않는다 (#1685, scene.ts waitsForSameObject)', () => {
  it('양말 트리 R4: tree.spin이 끝난 다음 틱에 tree.spin_more가 시작해 트리가 spin + spin_more 길이만큼 돈다', () => {
    const s = ready(shopTree);
    s.queue.push(...showHead(shopTree, 'bucket_drop_spin'));
    const seen = trace(shopTree, s);
    const spin = seen.get('tree.spin');
    const more = seen.get('tree.spin_more');
    const fly = seen.get('sock_awning.fly');
    expect(spin, 'tree.spin이 한 번은 돌아야 한다').toBeDefined();
    expect(more).toBeDefined();
    expect(fly).toBeDefined();
    // 겹치지 않고 빈 틱 없이 이어진다.
    expect(more!.first - spin!.last).toBe(1);
    // 트리가 도는 전체 틱 = 두 줄 시트 길이 합(지금 24 + 48 = 72틱, 고치기 전엔 spin_more 48틱만 보였다).
    expect(more!.last - spin!.first + 1).toBe(ticks(animMs(shopTree, 'tree.spin')) + ticks(animMs(shopTree, 'tree.spin_more')));
    // 양말은 다 돈 뒤에 날아간다.
    expect(fly!.first).toBeGreaterThan(more!.last);
  });

  // 막는 건 같은 물건 **anim**뿐이다. 이어 붙은 `gap.lean` 위에 같은 물건 대상 fx(`snap_text`)는 지금처럼 같은 틱에 뜬다(배포 판 그대로).
  it('빨래방 gap_hook: gap.lean과 snap_text가 hook_drag 바로 다음 틱에 같이 시작한다(fx는 안 막음)', () => {
    for (const ruleId of ['gap_hook', 'gap_hook_keep']) {
      const s = ready(laundromat);
      s.queue.push(...showHead(laundromat, ruleId));
      const seen = trace(laundromat, s);
      const drag = seen.get('gap.hook_drag');
      const lean = seen.get('gap.lean');
      const snap = seen.get('fx:snap_text');
      expect(drag, `${ruleId}: hook_drag`).toBeDefined();
      expect(lean, `${ruleId}: lean`).toBeDefined();
      expect(snap, `${ruleId}: snap_text`).toBeDefined();
      expect(lean!.first - drag!.last, `${ruleId}: 장대 끌어오기 뒤 기댐이 멈춤 없이`).toBe(1);
      // fx까지 막으면 lean 길이(20틱 = 330ms)만큼 늦게 뜬다.
      expect(snap!.first, `${ruleId}: 釣れた 글자가 기댐과 같은 틱`).toBe(lean!.first);
    }
  });
});
