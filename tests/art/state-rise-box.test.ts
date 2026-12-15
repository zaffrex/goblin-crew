// 상태 그림이 기본 그림보다 위로 솟으면 클릭 상자도 같이 올라가야 한다(#1093 묶음 3-1).
// 빨래방 낀 동전(N5, `coin.stuck`)은 세탁기 윗선 위로 7px 솟는데 상자(`washer` 177,180)는 그대로였다.
// Mia 3-1 #20: 「洗濯機1の上の灰色の小さい物」을 눌렀는데 상자 밖이라 바닥 걷기만 됐다. 정답(プピ × 세탁기)을 품은 그림인데
// 눌러도 이름이 안 뜨면 "장식"으로 읽힌다. 상자는 첫 일치 `variants[].box`(엔진 `hotspotBox`), 그림은 시트 모습 줄(`states`)이다.
// 기본 그림이 원래 상자 위로 나가는 것(외곽선 1px, 나무 둥지 가지 등)은 그대로 두고, 상태 그림이 그보다 더 솟는 것만 막는다.
// 배포 순서(order.json)만 보면 새 판은 요청 PR에서야 걸린다(옥상 깔판 1px, #1584 12/15 리허설). 그래서 시트가 있는 화면 전부를 본다.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Box = [number, number, number, number];
type When = { flags?: Record<string, boolean> };
interface Screen {
  hotspots: Record<string, { box: Box; variants?: { when?: When; box?: Box }[] }>;
}
interface Sheet {
  frames: { src: Box; at: [number, number] }[];
  objects: { ids?: string[]; default: { frame: number | null }; states?: { when: When; frame: number | null }[] }[];
}

const load = <T>(rel: string): T => JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf8')) as T;
const SCREENS = readdirSync(new URL('../../content/screens/', import.meta.url))
  .filter((f) => f.endsWith('.json') && f !== 'order.json')
  .map((f) => f.slice(0, -'.json'.length))
  .sort();
const matches = (w: When | undefined, f: Record<string, boolean>): boolean => Object.entries(w?.flags ?? {}).every(([k, v]) => (f[k] ?? false) === v);

describe('상태 그림이 솟으면 상자도 (#1093)', () => {
  it.each(SCREENS)('%s: 상태 그림 위끝이 기본 그림보다 더 상자 위로 나가지 않는다', (id) => {
    const sheetUrl = new URL(`../../public/scenes/${id}-objects.json`, import.meta.url);
    if (!existsSync(sheetUrl)) return;
    const s = load<Screen>(`../../content/screens/${id}.json`);
    const sheet = JSON.parse(readFileSync(sheetUrl, 'utf8')) as Sheet;
    const bad: string[] = [];
    for (const [hid, h] of Object.entries(s.hotspots)) {
      for (const o of sheet.objects.filter((ob) => (ob.ids ?? []).includes(hid))) {
        const base = o.default.frame === null ? null : sheet.frames[o.default.frame]!;
        const baseOver = base ? Math.max(0, h.box[1] - base.at[1]) : 0;
        for (const st of o.states ?? []) {
          if (st.frame === null) continue;
          const f = sheet.frames[st.frame]!;
          const flags = st.when.flags ?? {};
          const box = (h.variants ?? []).find((v) => v.box && matches(v.when, flags))?.box ?? h.box;
          const over = box[1] - f.at[1];
          if (over > baseOver) bad.push(`${hid} ${JSON.stringify(flags)}: 그림 위끝 ${f.at[1]} < 상자 위끝 ${box[1]} (${over}px, 기본 ${baseOver}px)`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
