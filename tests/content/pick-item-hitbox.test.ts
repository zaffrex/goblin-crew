// 바닥에 놓인 들 물건(규칙 `do.pick` 대상)의 클릭 상자가 그 물건 그림을 아래쪽까지 감싸는지(#1093 묶음 2-3 #9).
// 마우스는 여유(slop) 0이다. 빨래방 동전은 그림(395,239 7×5) 아래로 상자가 1px뿐이라, 동전 바로 밑을 누르면
// 바닥 걷기가 됐다(Mia: 「自販機側へ歩いただけ」). 작은 물건은 그림보다 조금 아래를 누르기 쉽다.
// 규칙: 상자 아래 끝은 그림 아래 끝보다 MIN_BELOW 이상 아래이거나, 걷기 영역 아래 끝(포함)까지 덮는다.
// 상태는 그 물건을 집는 규칙 `when.flags` + 핫스팟 `present.flags`, 그리고 `variants[].when.flags`를 하나씩 더한 것이다.
// 상자는 첫 일치 `variants`(엔진 `hotspotBox`), 그림은 첫 일치 `states`(`pictureOf`)를 쓴다. 내려놓은 자리(`placed`)는 안 본다.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HIGH_TARGET_LINE, WALK_AREA } from '../../src/core/config';

type Box = [number, number, number, number];
type Flags = Record<string, boolean>;
type When = { flags?: Flags };
interface Screen {
  walkArea?: { bottom?: number };
  hotspots: Record<string, { box: Box; present?: When; variants?: { when?: When; box?: Box }[] }>;
  rules: { target: string; when?: When; do?: { pick?: boolean } }[];
}
interface Sheet {
  frames: { src: Box; at: [number, number] }[];
  objects: { ids?: string[]; default: { frame: number | null }; states?: { when: When; frame: number | null }[] }[];
}

/** 그림 아래 끝에서 상자 아래 끝까지 최소 여유(내부 px). 손가락 반지름 12px의 반(ui-interaction.md 5절 근거). */
const MIN_BELOW = 6;

const load = <T>(rel: string): T => JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf8')) as T;
const ORDER = load<string[]>('../../content/screens/order.json');
const matches = (w: When | undefined, f: Flags): boolean => Object.entries(w?.flags ?? {}).every(([k, v]) => (f[k] ?? false) === v);

describe('바닥 들 물건 상자 × 그림 (#1093)', () => {
  it.each(ORDER)('%s: 들 물건 상자가 그림을 감싸고 아래로 여유가 있다', (id) => {
    const sheetUrl = new URL(`../../public/scenes/${id}-objects.json`, import.meta.url);
    if (!existsSync(sheetUrl)) return;
    const s = load<Screen>(`../../content/screens/${id}.json`);
    const sheet = JSON.parse(readFileSync(sheetUrl, 'utf8')) as Sheet;
    const walkBottom = s.walkArea?.bottom ?? WALK_AREA.bottom;
    let checked = 0;

    for (const rule of s.rules.filter((r) => r.do?.pick)) {
      const h = s.hotspots[rule.target]!;
      const obj = sheet.objects.find((o) => o.ids?.includes(rule.target));
      expect(obj, `${id} ${rule.target}: 시트 물건`).toBeDefined();
      const base: Flags = { ...h.present?.flags, ...rule.when?.flags };
      const cases: Flags[] = [base, ...(h.variants ?? []).map((v) => ({ ...base, ...v.when?.flags }))];
      for (const f of cases) {
        if (!matches(h.present, f) || !matches(rule.when, f)) continue;
        const [left, top, width, height] = (h.variants ?? []).find((v) => v.box && matches(v.when, f))?.box ?? h.box;
        const pic = obj!.states?.find((st) => matches(st.when, f)) ?? obj!.default;
        if (pic.frame === null) continue;
        const fr = sheet.frames[pic.frame]!;
        const [x, y] = fr.at;
        const [, , w, ht] = fr.src;
        const tag = `${id} ${rule.target} ${JSON.stringify(f)}: 상자 ${[left, top, width, height]} 그림 ${[x, y, w, ht]}`;
        if (top + height <= HIGH_TARGET_LINE) continue; // 높은 대상(덕트 위 등)은 아래가 바닥 걷기가 아니다
        expect(x >= left && y >= top && x + w <= left + width && y + ht <= top + height, `${tag}: 그림이 상자 안`).toBe(true);
        const below = top + height - (y + ht);
        expect(below >= MIN_BELOW || top + height > walkBottom, `${tag}: 아래 여유 ${below}px`).toBe(true);
        checked++;
      }
    }
    // 집는 규칙이 있는 화면은 적어도 한 상태를 실제로 봤다(조건이 다 빠져 헛통과하지 않게)
    if (s.rules.some((r) => r.do?.pick)) expect(checked, id).toBeGreaterThan(0);
  });
});
