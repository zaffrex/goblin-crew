// QA 동작 목록 파싱 (#603). `--actions` 파일 또는 `--steps` 문자열을 같은 규칙으로 읽는다.
// QA 실행에서 Write 도구 권한이 안 맞아 actions 파일을 못 만들 때도 `--steps`로 플레이할 수 있게 한다.
// 구분자: 줄바꿈 또는 `;`. `#`로 시작하는 항목은 메모.
// `shot <이름>`(#643): 재생 도중 그 순간을 한 장 더 찍는다. 말풍선·라벨은 몇 초 뒤 사라져서 끝 화면 한 장으로는 못 본다.
// `speed <1|2|4>`(#1093): 그 뒤 동작을 그 배수로 빨리 감는다(`clock.ts`). 이미 본 앞부분 앞에 `speed 4`, 새 동작 앞에 `speed 1`.
import { SPEEDS, type Speed } from './clock.ts';

export type Step =
  | { cmd: 'click'; x: number; y: number }
  | { cmd: 'wait'; ms: number }
  | { cmd: 'shot'; name: string }
  | { cmd: 'speed'; rate: Speed };

/**
 * 빨리 감기에서 `speed 1`로 돌아오기 직전에 자동으로 기다리는 게임 시간(#1243 6-2 다시 #26).
 * 사람은 앞 실행 끝 클릭의 연출을 다 보고 나서 다음 클릭을 한다. 그런데 재생에서 빨리 감은 마지막 클릭 뒤
 * 기다림이 연출보다 짧으면, 새 클릭이 연출 중 말풍선 닫기로 먹히거나(busy) 버려져 "무반응"으로 보인다.
 * 6-2 다시는 실행마다 게임 8.4초만 기다렸고 빨래방 도둑질 연출은 10.2초였다. 클리어 연출 상한 12초(ADR-0761
 * `park_fountain` 예외)보다 넉넉하게 15초. 4배속이면 실제 3.75초가 실행마다 는다.
 */
export const SETTLE_MS = 15000;

/** `wait` 한 번의 상한. 넘으면 자르지 않고 거부한다(#772). 더 기다리려면 이어 쓴다. */
export const MAX_WAIT_MS = 5000;

/** 긴 대기를 상한 이하 `wait` 여러 개로 나눈 안내 문자열. 예: 14000 → `wait 5000; wait 5000; wait 4000`. */
function splitWait(ms: number): string {
  const parts: number[] = [];
  for (let left = ms; left > 0; left -= MAX_WAIT_MS) parts.push(Math.min(left, MAX_WAIT_MS));
  return parts.map((p) => `wait ${p}`).join('; ');
}

/** 한 실행에서 중간 스크린샷 상한. 이미지 한 장마다 QA 실행이 읽는 양(=구독 사용량)이 는다. */
export const MAX_SHOTS = 8;
// 파일 이름에 그대로 붙으므로 경로 문자(`/`, `.`)는 받지 않는다.
const SHOT_NAME = /^[A-Za-z0-9_-]{1,24}$/;

export function parseSteps(text: string): Step[] {
  const steps = text
    .split(/[\n;]/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l): Step => {
      const [cmd, a, b, extra] = l.split(/\s+/);
      if (cmd === 'click' && b !== undefined && extra === undefined) {
        const x = Number(a);
        const y = Number(b);
        if (Number.isFinite(x) && Number.isFinite(y)) return { cmd, x, y };
      }
      if (cmd === 'wait' && a !== undefined && b === undefined) {
        const ms = Number(a);
        // 조용히 자르지 않는다(#772): `wait 14000`이 5초로 잘린 줄 모르고 "연출이 끝난 뒤 클릭이 먹힌다"로 읽었다.
        if (Number.isFinite(ms) && ms > MAX_WAIT_MS) throw new Error(`wait는 한 번에 ${MAX_WAIT_MS}ms까지예요 (${l}). 나눠 쓰세요: ${splitWait(ms)}`);
        if (Number.isFinite(ms) && ms >= 0) return { cmd, ms };
      }
      if (cmd === 'shot' && a !== undefined && b === undefined && SHOT_NAME.test(a)) return { cmd, name: a };
      if (cmd === 'speed' && a !== undefined && b === undefined) {
        const rate = SPEEDS.find((r) => String(r) === a);
        if (rate === undefined) throw new Error(`speed는 ${SPEEDS.join('·')} 중 하나예요 (${l})`);
        return { cmd, rate };
      }
      throw new Error(`모르는 동작: ${l}`);
    });
  // 빨리 감은 부분의 글은 기록에서 뺀다(browse.ts). 끝까지 빠르면 새로 본 것까지 빠져서 막는다.
  const speeds = steps.flatMap((s) => (s.cmd === 'speed' ? [s.rate] : []));
  if (speeds.length && speeds.at(-1) !== 1) throw new Error('빨리 감기는 `speed 1`로 끝내세요. 새로 볼 동작은 `speed 1` 뒤에 둬요');
  const names = steps.flatMap((s) => (s.cmd === 'shot' ? [s.name] : []));
  if (names.length > MAX_SHOTS) throw new Error(`shot은 한 실행에 ${MAX_SHOTS}장까지예요 (${names.length}장). 앞에서 이미 본 장면의 shot은 빼고 이어 붙이세요`);
  const dup = names.find((n, i) => names.indexOf(n) !== i);
  if (dup) throw new Error(`shot 이름이 겹쳐요: ${dup}`);
  return steps;
}

/** `qa-work/d5.png` + `peck` → `qa-work/d5-peck.png`. 끝 화면 파일 옆에 나란히 둔다. */
export function midShotPath(finalShot: string, name: string): string {
  const m = /^(.*?)(\.png)?$/i.exec(finalShot)!;
  return `${m[1]}-${name}.png`;
}
