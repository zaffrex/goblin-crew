// "왜" 관문 그림 줄 표(#1181). 정답 길 행동마다 멈춘 물건 그림이 얼마나, 어디서 바뀌었나를 찍는다. 판정 없음.
//   node --import ./scripts/playtest/register.mjs scripts/layout/why-px.ts              # 시트 있는 모든 화면
//   node --import ./scripts/playtest/register.mjs scripts/layout/why-px.ts laundromat   # 하나만
// 칸: 바뀐 px(사라짐/생김/색) · 덩어리 상자(w×h, 두께 = 짧은 변) · 누른 대상과 빈 거리 · 화면 끝까지 · 지나가는 연출·효과 자리 모드
//     · 대상 그림(누른 물건의 행동 전 멈춘 그림만, 큰 덩어리 두께) · prop 변화(성질 효과 이름, 픽셀로 안 셈).
// 멈춘 그림만 비교한다: 캐릭터·배경·효과 자리·anim 중간 칸은 안 센다(그건 frames.ts 모음으로 본다).
import console from 'node:console';
import process from 'node:process';
import { screenIds } from './load.ts';
import { loadWhyPx, type StepPx } from './whyPx.ts';

const fmtBox = (b: readonly number[] | null): string => (b ? `${b[0]},${b[1]} ${b[2]}×${b[3]}` : '—');
const act = (r: StepPx): string => `${r.action.char} ${r.action.verb}${r.action.item ? `(${r.action.item})` : ''} → ${r.action.target}`;

const ids = process.argv.slice(2).filter((a) => !a.startsWith('--'));
for (const id of ids.length ? ids : screenIds()) {
  const rows = loadWhyPx(id);
  if (!rows) {
    console.log(`\n== ${id}: 시트 없음(그림 전), 건너뜀`);
    continue;
  }
  console.log(`\n== ${id}: 정답 길 ${rows.length}행동`);
  console.log('| # | 행동 | 규칙 | 누른 상자 | 대상 그림 (큰 덩어리, 두께) | 바뀐 px (−/+/색) | 덩어리 (큰 순 3개, 두께) | 대상과 거리 | 화면 끝까지 | 지나가는 연출 |');
  console.log('|---|---|---|---|---|---|---|---|---|---|');
  for (const r of rows) {
    const total = r.gone + r.added + r.recolored;
    const partsTxt = r.parts.length
      ? r.parts.slice(0, 3).map((p) => `${fmtBox(p.box)} (${Math.min(p.box[2], p.box[3])}) ${p.px}px`).join('<br>') + (r.parts.length > 3 ? `<br>외 ${r.parts.length - 3}` : '')
      : '—';
    const fx = r.fx.length ? ` · 효과 ${r.fx.join(', ')}` : '';
    const hands = r.hands ? ` · 손 ${r.hands[0] ?? '빈손'}→${r.hands[1] ?? '빈손'}` : '';
    const props = r.props.length ? ` · prop ${r.props.join(', ')}` : '';
    const big = r.targetArt?.parts[0];
    const art = r.targetArt && big ? `${fmtBox(big.box)} (${Math.min(big.box[2], big.box[3])}) ${r.targetArt.px}px${r.targetArt.parts.length > 1 ? ` · 덩어리 ${r.targetArt.parts.length}` : ''}` : '—';
    console.log(
      `| ${r.n} | ${act(r)} | ${r.ruleId ?? '—'} | ${fmtBox(r.target)} | ${art} | ${total ? `${total} (${r.gone}/${r.added}/${r.recolored})` : '0'} | ${partsTxt} | ${r.gap ?? '—'} | ${r.edge ?? '—'} | ${r.anims.join(', ') || '—'}${fx}${hands}${props} |`,
    );
  }
}
