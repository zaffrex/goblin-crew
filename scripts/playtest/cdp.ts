// 아주 작은 Chrome DevTools Protocol 클라이언트. 의존성 없음 (Node 22 내장 WebSocket).
// 게임은 실제 입력 이벤트(Input.dispatchMouseEvent / dispatchTouchEvent)로만 움직인다.
// Runtime.evaluate는 관찰(좌표, DOM 상태 읽기)에만 쓴다 (docs/team/m1-acceptance.md 판정 1).

import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Point } from './coords.ts';

const CHROME_CANDIDATES = [
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

export function findChrome(): string {
  const fromEnv = process.env.CHROME_PATH;
  if (fromEnv) return fromEnv;
  const found = CHROME_CANDIDATES.find((p) => existsSync(p));
  if (!found) throw new Error('Chrome을 찾지 못했어요. CHROME_PATH로 경로를 주세요.');
  return found;
}

type Json = Record<string, unknown>;
type Listener = (params: Json, sessionId?: string) => void;

const NO_PORT = 'Chrome이 디버깅 포트를 열지 않았어요 (샌드박스 문제면 --no-sandbox)';

/**
 * CDP 요청 하나가 답을 기다리는 상한. 렌더러가 멈추면 Chrome이 답을 안 보내서, 상한이 없으면 도구 전체가 그 자리에서 멈췄다
 * (#1093 PM `cover.ts` 빨래방 전체 `try-t6`에서 20분). 넘으면 그 요청만 실패시켜 사례 하나가 ❗로 남고 다음 사례로 간다.
 * 가장 느린 정상 요청(새 탭 `Page.navigate`·스크린샷)도 몇 초라 60초면 넉넉하다.
 */
export const SEND_TIMEOUT_MS = 60_000;

export class Browser {
  private nextId = 1;
  private readonly pending = new Map<number, { resolve: (v: Json) => void; reject: (e: Error) => void }>();
  private readonly listeners = new Map<string, Listener[]>();

  private readonly ws: WebSocket;
  private readonly proc: ChildProcess;
  private readonly profileDir: string;
  private closed = false;
  /** 요청 하나의 답 상한(ms). 테스트만 줄인다. */
  sendTimeoutMs = SEND_TIMEOUT_MS;

  // 매개변수 프로퍼티는 쓰지 않는다: Node의 타입 제거 실행(--experimental-strip-types)이 지원하지 않는다.
  private constructor(ws: WebSocket, proc: ChildProcess, profileDir: string) {
    this.ws = ws;
    this.proc = proc;
    this.profileDir = profileDir;
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data)) as { id?: number; method?: string; params?: Json; result?: Json; error?: { message: string }; sessionId?: string };
      if (msg.id !== undefined) {
        const p = this.pending.get(msg.id);
        if (!p) return;
        this.pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message));
        else p.resolve(msg.result ?? {});
      } else if (msg.method) {
        for (const fn of this.listeners.get(msg.method) ?? []) fn(msg.params ?? {}, msg.sessionId);
      }
    });
    // Chrome이 중간에 죽으면 기다리던 요청을 모두 실패시킨다 (멈추지 않고 실패).
    ws.addEventListener('close', () => {
      this.closed = true;
      const err = new Error('CDP 연결이 끊겼어요 (Chrome 종료)');
      for (const p of this.pending.values()) p.reject(err);
      this.pending.clear();
    });
  }

  /**
   * headless Chrome을 새 프로필로 띄운다. 캐시 없는 첫 방문을 재기 위해 매번 새 프로필이다.
   * 디버깅 포트를 못 열었을 때만 한 번 다시 띄운다(#473 리뷰: 연달아 띄우면 가끔 첫 실행이 떨어짐).
   * 다른 실패(WebSocket 등)는 다시 띄우지 않는다. 진짜 문제가 재시도에 묻히지 않게.
   */
  static async launch(opts: { noSandbox?: boolean } = {}): Promise<Browser> {
    try {
      return await Browser.launchOnce(opts);
    } catch (e) {
      if (!(e instanceof Error) || e.message !== NO_PORT) throw e;
      console.warn(`⚠️ ${NO_PORT} → 한 번 다시 띄워요`);
      return Browser.launchOnce(opts);
    }
  }

  private static async launchOnce(opts: { noSandbox?: boolean }): Promise<Browser> {
    const profileDir = mkdtempSync(join(tmpdir(), 'gc-playtest-'));
    const args = [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--mute-audio',
      ...(opts.noSandbox ? ['--no-sandbox'] : []),
      'about:blank',
    ];
    const proc = spawn(findChrome(), args, { stdio: 'ignore' });
    try {
      const portFile = join(profileDir, 'DevToolsActivePort');
      const deadline = Date.now() + 15_000;
      while (!existsSync(portFile) || readFileSync(portFile, 'utf8').split('\n').length < 2) {
        if (Date.now() > deadline || proc.exitCode !== null) {
          throw new Error(NO_PORT);
        }
        await sleep(50);
      }
      const [port, path] = readFileSync(portFile, 'utf8').trim().split('\n');
      const ws = new WebSocket(`ws://127.0.0.1:${port}${path}`);
      await new Promise<void>((resolve, reject) => {
        ws.addEventListener('open', () => resolve(), { once: true });
        ws.addEventListener('error', () => reject(new Error('CDP WebSocket 연결 실패')), { once: true });
      });
      return new Browser(ws, proc, profileDir);
    } catch (e) {
      // launch 실패 시에도 프로세스와 프로필 폴더를 남기지 않는다.
      await stopChrome(proc);
      await removeProfile(profileDir);
      throw e;
    }
  }

  send(method: string, params: Json = {}, sessionId?: string): Promise<Json> {
    const id = this.nextId++;
    if (this.closed) return Promise.reject(new Error('CDP 연결이 이미 닫혔어요'));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP ${method}: ${this.sendTimeoutMs}ms 안에 답이 없어요 (렌더러 멈춤?)`));
      }, this.sendTimeoutMs);
      timer.unref();
      this.pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }

  /** 이벤트 듣기. 돌려준 함수를 부르면 그만 듣는다(`Page.close`가 쓴다). */
  on(method: string, fn: Listener): () => void {
    this.listeners.set(method, [...(this.listeners.get(method) ?? []), fn]);
    return () => this.listeners.set(method, (this.listeners.get(method) ?? []).filter((f) => f !== fn));
  }

  /** 새 브라우저 컨텍스트(쿠키·캐시·localStorage 분리)에 탭 하나. 뷰포트마다 따로 쓴다. */
  async newPage(): Promise<Page> {
    const { browserContextId } = (await this.send('Target.createBrowserContext')) as { browserContextId: string };
    const { targetId } = (await this.send('Target.createTarget', { url: 'about:blank', browserContextId })) as { targetId: string };
    const { sessionId } = (await this.send('Target.attachToTarget', { targetId, flatten: true })) as { sessionId: string };
    const page = new Page(this, sessionId, { targetId, browserContextId });
    await page.init();
    return page;
  }

  async close(): Promise<void> {
    try {
      await Promise.race([this.send('Browser.close'), sleep(2000)]);
    } catch {
      // 이미 닫힘
    }
    this.ws.close();
    // Chrome은 SIGTERM 뒤에도 잠시 프로필에 쓴다. 종료를 기다린 뒤 지운다.
    await stopChrome(this.proc);
    await removeProfile(this.profileDir);
  }
}

/** SIGTERM 후 exit를 기다리고, 시간이 지나면 SIGKILL. */
async function stopChrome(proc: ChildProcess, timeoutMs = 3000): Promise<void> {
  if (proc.exitCode !== null || proc.signalCode !== null) return;
  const exited = new Promise<void>((r) => proc.once('exit', () => r()));
  proc.kill('SIGTERM');
  const ok = await Promise.race([exited.then(() => true), sleep(timeoutMs).then(() => false)]);
  if (!ok) {
    proc.kill('SIGKILL');
    await Promise.race([exited, sleep(1000)]);
  }
}

/**
 * 메인 프로세스가 끝난 뒤에도 헬퍼 프로세스가 잠깐 프로필에 파일을 쓴다. 지우는 도중 새 파일이 생기면 ENOTEMPTY가 난다.
 * rmSync의 maxRetries는 같은 순간에 몰려 끝나므로, 쓰기가 잦아들 때까지 간격을 두고 다시 시도한다.
 */
async function removeProfile(dir: string): Promise<void> {
  for (let attempt = 0; ; attempt++) {
    try {
      rmSync(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 50 });
      return;
    } catch (e) {
      if (attempt >= 5) {
        console.warn(`프로필 폴더를 지우지 못했어요: ${dir} (${(e as Error).message})`);
        return;
      }
      await sleep(300);
    }
  }
}

export interface ConsoleError {
  source: 'console' | 'exception' | 'log';
  text: string;
}

export class Page {
  readonly errors: ConsoleError[] = [];
  /** 콘솔 경고(`console.warn`, Log 도메인 warning). 실패로 안 세고 개수·글만 보고한다(#1574 FE 점검 한계 6). */
  readonly warnings: ConsoleError[] = [];
  private loadWaiters: (() => void)[] = [];

  private readonly browser: Browser;
  private readonly sessionId: string;
  private readonly target: { targetId: string; browserContextId: string };
  private readonly unsubscribe: (() => void)[] = [];

  constructor(browser: Browser, sessionId: string, target: { targetId: string; browserContextId: string }) {
    this.browser = browser;
    this.sessionId = sessionId;
    this.target = target;
    this.listen(browser);
  }

  private listen(browser: Browser): void {
    const on = (method: string, fn: Listener) => this.unsubscribe.push(browser.on(method, fn));
    on('Runtime.consoleAPICalled', (p, sid) => {
      if (sid !== this.sessionId || (p.type !== 'error' && p.type !== 'warning')) return;
      const args = (p.args as { value?: unknown; description?: string }[]) ?? [];
      const entry: ConsoleError = { source: 'console', text: args.map((a) => a.description ?? String(a.value)).join(' ') };
      (p.type === 'error' ? this.errors : this.warnings).push(entry);
    });
    on('Runtime.exceptionThrown', (p, sid) => {
      if (sid !== this.sessionId) return;
      const d = p.exceptionDetails as { text?: string; exception?: { description?: string } };
      this.errors.push({ source: 'exception', text: d.exception?.description ?? d.text ?? 'exception' });
    });
    // 네트워크 실패(404 등)는 콘솔 API가 아니라 Log 도메인으로 온다.
    on('Log.entryAdded', (p, sid) => {
      if (sid !== this.sessionId) return;
      const e = p.entry as { level: string; text: string; url?: string };
      const entry: ConsoleError = { source: 'log', text: `${e.text}${e.url ? ` (${e.url})` : ''}` };
      if (e.level === 'error') this.errors.push(entry);
      else if (e.level === 'warning') this.warnings.push(entry);
    });
    on('Page.loadEventFired', (_p, sid) => {
      if (sid !== this.sessionId) return;
      const waiters = this.loadWaiters;
      this.loadWaiters = [];
      for (const w of waiters) w();
    });
  }

  send(method: string, params: Json = {}): Promise<Json> {
    return this.browser.send(method, params, this.sessionId);
  }

  async init(): Promise<void> {
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    await this.send('Log.enable');
    await this.send('Network.enable');
    await this.send('Network.setCacheDisabled', { cacheDisabled: true });
  }

  /** 뷰포트. 모바일이면 터치 이벤트를 켠다(마우스 이벤트를 터치로 바꾸지는 않는다). */
  async setViewport(v: { width: number; height: number; dpr: number; mobile: boolean }): Promise<void> {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width: v.width,
      height: v.height,
      deviceScaleFactor: v.dpr,
      mobile: v.mobile,
    });
    await this.send('Emulation.setTouchEmulationEnabled', { enabled: v.mobile, maxTouchPoints: v.mobile ? 5 : 1 });
  }

  /** 문서가 만들어질 때마다 먼저 돌 스크립트. 관찰용 기록기만 넣는다. */
  async addInitScript(source: string): Promise<void> {
    await this.send('Page.addScriptToEvaluateOnNewDocument', { source });
  }

  async goto(url: string, timeoutMs = 15_000): Promise<void> {
    const loaded = new Promise<void>((resolve, reject) => {
      const t = setTimeout(() => reject(new Error(`load 이벤트 시간 초과: ${url}`)), timeoutMs);
      this.loadWaiters.push(() => {
        clearTimeout(t);
        resolve();
      });
    });
    const res = (await this.send('Page.navigate', { url })) as { errorText?: string };
    if (res.errorText) throw new Error(`이동 실패 ${url}: ${res.errorText}`);
    await loaded;
  }

  /** 관찰 전용. 페이지에서 식을 계산해 JSON 값으로 받는다. */
  async evaluate<T>(expression: string): Promise<T> {
    const r = (await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })) as {
      result: { value?: T };
      exceptionDetails?: { text: string; exception?: { description?: string } };
    };
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value as T;
  }

  /** 마우스 왼쪽 클릭 (CSS px). */
  async click(p: Point): Promise<void> {
    const base = { x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' };
    await this.send('Input.dispatchMouseEvent', { ...base, type: 'mouseMoved' });
    await this.send('Input.dispatchMouseEvent', { ...base, type: 'mousePressed', buttons: 1 });
    await this.send('Input.dispatchMouseEvent', { ...base, type: 'mouseReleased' });
  }

  /** 마우스를 누르지 않고 옮긴다 (CSS px). 화면 밖 점이면 캔버스 `pointerleave`가 나서 호버 라벨이 꺼진다(`frames.ts --mouse-out`). */
  async mouseMove(p: Point): Promise<void> {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y, button: 'none', buttons: 0, pointerType: 'mouse' });
  }

  /** 손가락 한 번 탭 (CSS px). 선택+실행이 "탭 2번"인 UI라면 이걸 두 번 부른다 (ADR-0007 결정 5). */
  async tap(p: Point): Promise<void> {
    await this.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
    await this.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  async screenshot(file: string): Promise<void> {
    const { data } = (await this.send('Page.captureScreenshot', { format: 'png' })) as { data: string };
    writeFileSync(file, Buffer.from(data, 'base64'));
  }

  /**
   * 탭과 그 브라우저 컨텍스트를 닫는다. 사례마다 새 탭을 여는 도구(`cover.ts`·`frames.ts`)가 안 닫으면 탭마다 게임 루프가
   * 계속 돌아 뒤 사례일수록 느려진다(빨래방 52사례×4크기 = 탭 208개). 이미 닫혔거나 브라우저가 죽었어도 던지지 않는다.
   */
  async close(): Promise<void> {
    for (const off of this.unsubscribe.splice(0)) off();
    try {
      await Promise.race([this.browser.send('Target.closeTarget', { targetId: this.target.targetId }), sleep(2000)]);
      await Promise.race([this.browser.send('Target.disposeBrowserContext', { browserContextId: this.target.browserContextId }), sleep(2000)]);
    } catch {
      // 이미 닫힘
    }
  }
}

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
