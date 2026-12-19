// QA용 브라우저 조작 (#516). 상태를 안 남기는 한 번짜리 실행이라, 매번 처음부터 actions 파일을 재생한 뒤 스크린샷을 찍는다.
// 입력은 실제 마우스 클릭/터치 탭뿐이다. 게임 내부 함수 호출, 소스·네트워크·콘솔 조회는 일부러 노출하지 않는다.
// 관찰은 스크린샷과, 재생 중 화면에 뜬 글(말풍선 등) 기록뿐이다(`seen.ts`, 사람 눈에 보인 글만).
// 예외 하나: `speed`는 페이지 시계 배수만 바꾼다(`clock.ts`, #1093). 이미 본 앞부분을 빨리 넘기는 용도이고, 그 부분 글은 기록에서 뺀다.
// 사용: node scripts/qa/browse.ts --url <URL> --viewport desktop|mobile|portrait (--actions <파일> | --steps "<동작>; <동작>") --shot <png> [--no-sandbox]
// 동작 하나: `click <x> <y>` (스크린샷 픽셀 좌표) | `wait <ms>` | `shot <이름>` (그 순간을 `<shot>-<이름>.png`로 한 장 더, #643)
//   | `speed <1|2|4>` (그 뒤 동작을 그 배수로 빨리 감기, `wait`·클릭 뒤 쉼도 게임 시간 기준, #1093).
//   빨리 감다가 `speed 1`로 돌아올 때는 그 전에 게임 시간 `SETTLE_MS`(15초)를 자동으로 더 기다린다(#1243).
// 파일은 한 줄에 하나, `--steps`는 `;`로 구분. `#`로 시작하면 메모.
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { Browser, sleep } from '../playtest/cdp.ts';
import { QA_CLOCK } from './clock.ts';
import { formatSeen, SEEN_RECORDER, type Seen } from './seen.ts';
import { clicksFromStepsLog, fastReplayDrift, midShotPath, parseSteps, SETTLE_MS } from './steps.ts';
import { assertPlayableUrl } from './url-guard.ts';

const { values: args } = parseArgs({
  options: {
    url: { type: 'string', default: 'https://zaffrex.github.io/goblin-crew/' },
    viewport: { type: 'string', default: 'desktop' },
    actions: { type: 'string' },
    steps: { type: 'string' },
    shot: { type: 'string' },
    'no-sandbox': { type: 'boolean', default: true },
  },
});
if (!args.shot) throw new Error('--shot <png> 필요');
// mobile = 휴대폰 가로(ADR-0007: 휴대폰은 가로로 플레이). portrait = 휴대폰 세로(회전 안내 확인용, #624).
const VIEWPORTS = {
  desktop: { width: 1280, height: 720, dpr: 1, mobile: false },
  mobile: { width: 844, height: 390, dpr: 2, mobile: true },
  portrait: { width: 390, height: 844, dpr: 2, mobile: true },
} as const;
const vpName = (args.viewport ?? 'desktop') as keyof typeof VIEWPORTS;
if (!Object.hasOwn(VIEWPORTS, vpName)) throw new Error('--viewport는 desktop, mobile(휴대폰 가로), portrait(휴대폰 세로) 중 하나');
const vp = VIEWPORTS[vpName];
const mobile = vp.mobile;
const url = assertPlayableUrl(args.url);

if (args.actions && args.steps) throw new Error('--actions와 --steps 중 하나만');
const steps = parseSteps(args.actions ? readFileSync(args.actions, 'utf8') : (args.steps ?? ''));
mkdirSync(dirname(args.shot), { recursive: true });

// 실행마다 파싱한 동작 목록과 실제로 보낸 클릭 수를 스크린샷 옆에 남긴다(#1258). 어긋난 재생이 절차 탓인지 도구 탓인지 가르는 용도.
// Mia가 넘긴 동작만 적는다(정답 경로 없음). 실패해도 어디까지 갔는지 남도록 finally에서 쓴다.
const stepsFile = args.shot.replace(/\.png$/i, '') + '.steps.txt';
let sent = 0; // 실제로 보낸 클릭·탭 수
let done = 0; // 끝낸 동작 수
// 빨리 감은 클릭이 바로 앞 실행(같은 폴더에서 가장 최근 `*.steps.txt`)과 같은지 본다(#1757). 경고만 하고 재생은 그대로 한다.
// 앞 기록이 없으면(작업 폴더 첫 실행) 안 본다. 읽는 건 Mia 작업 폴더뿐이다(결정 810f81a2).
const prevLog = (() => {
  try {
    const dir = dirname(stepsFile);
    const files = readdirSync(dir)
      .filter((f) => f.endsWith('.steps.txt') && f !== basename(stepsFile))
      .map((f) => ({ f, t: statSync(join(dir, f)).mtimeMs }))
      .sort((a, b) => b.t - a.t);
    return files[0] ? { name: files[0].f, text: readFileSync(join(dir, files[0].f), 'utf8') } : null;
  } catch {
    return null;
  }
})();
const drift = prevLog ? fastReplayDrift(clicksFromStepsLog(prevLog.text), steps) : null;
const driftLine = !prevLog ? 'fast replay vs previous run: no previous log' : drift ? `fast replay vs ${prevLog.name}: differs at click ${drift.click}` : `fast replay vs ${prevLog.name}: same`;
if (drift) {
  console.log(`주의: 빨리 감는 클릭 ${drift.click}번이 앞 실행(${prevLog!.name})과 달라요. ${drift.reason}.`);
  console.log('  빨리 감는 부분에 뜬 글은 기록에서 빠져서, 그 클릭의 반응은 아래 글 목록에 안 나와요. 새로 해 볼 클릭은 `speed 1` 뒤에 두세요. 처음부터 새로 시작한 판이면 이 줄은 무시해도 돼요.');
}
const writeStepsLog = () => {
  const head = `# parsed ${steps.length} actions (${steps.filter((s) => s.cmd === 'click').length} clicks), done ${done}, clicks sent ${sent}, settle ${SETTLE_MS}ms before fast→speed 1\n# ${driftLine}`;
  const body = steps.map((s, i) => `${i + 1}${i < done ? '' : ' (안 함)'}: ${s.cmd === 'click' ? `click ${s.x} ${s.y}` : s.cmd === 'wait' ? `wait ${s.ms}` : s.cmd === 'shot' ? `shot ${s.name}` : `speed ${s.rate}`}`);
  writeFileSync(stepsFile, [head, ...body].join('\n') + '\n');
};

const browser = await Browser.launch({ noSandbox: args['no-sandbox'] });
try {
  const page = await browser.newPage();
  await page.init();
  await page.setViewport(vp);
  await page.addInitScript(QA_CLOCK); // 기록기·게임보다 먼저: 둘 다 이 시계를 읽는다.
  await page.addInitScript(SEEN_RECORDER);
  await page.goto(url.toString());
  await sleep(1500);
  const shots: string[] = [];
  const clicks: number[] = [];
  // 빨리 감기: 배수, 마지막으로 `speed 1`로 돌아온 페이지 시각과 그때까지의 클릭 수. 그 전 글은 이미 본 것이라 안 적는다.
  let rate = 1;
  let fastUntil = -Infinity;
  let fastClicks = 0;
  for (const s of steps) {
    if (s.cmd === 'speed') {
      // 빨리 감은 마지막 클릭의 연출이 다 끝난 뒤에 새 클릭을 받는다(사람이 앞 실행에서 본 상태와 같게, #1243).
      if (s.rate === 1 && rate > 1) await sleep(SETTLE_MS / rate);
      await page.evaluate(`window.__qaSpeed(${s.rate})`);
      if (s.rate === 1 && rate > 1) {
        fastUntil = await page.evaluate<number>('performance.now()');
        fastClicks = clicks.length;
      }
      rate = s.rate;
    } else if (s.cmd === 'shot') {
      const file = midShotPath(args.shot, s.name);
      await page.screenshot(file);
      shots.push(file);
    } else if (s.cmd === 'click') {
      // 스크린샷은 기기 픽셀(모바일 1688x780)이고 입력 이벤트는 CSS 픽셀(844x390)이다. 스크린샷 좌표를 dpr로 나눠 넘긴다.
      const p = { x: s.x / vp.dpr, y: s.y / vp.dpr };
      clicks.push(await page.evaluate<number>('performance.now()'));
      if (mobile) await page.tap(p); else await page.click(p);
      sent++;
      await sleep(400 / rate);
    } else await sleep(s.ms / rate);
    done++;
  }
  await page.screenshot(args.shot);
  const mid = shots.length ? `, mid-run ${shots.join(' ')}` : '';
  console.log(`ok: ${steps.length} actions, screenshot ${args.shot}${mid}`);
  // 스크린샷 사이에 떴다 사라진 글도 사람은 읽는다. 시간 순서로 다 적는다. 빨리 감은 앞부분 글은 이미 본 것이라 뺀다.
  const all = await page.evaluate<Seen[]>('window.__qaSeen ?? []');
  const kept = all.filter((e) => e.start >= fastUntil);
  if (fastClicks > 0) console.log(`빨리 감음: click 1~${fastClicks} (그 사이 뜬 글 ${all.length - kept.length}줄은 아래에서 뺐어요)`);
  const seen = formatSeen(kept, clicks);
  console.log(seen.length ? `화면에 뜬 글 (스크린샷 사이 포함, 시간 순서):\n${seen.map((l) => `  ${l}`).join('\n')}` : '화면에 뜬 글: 없음');
} finally {
  // 기록 쓰기가 실패해도 브라우저는 반드시 닫는다(QA 실행 한 번이 이 기록 때문에 죽지 않게).
  try {
    writeStepsLog();
  } catch (e) {
    console.error(`steps log 쓰기 실패(무시): ${(e as Error).message}`);
  }
  await browser.close();
}
