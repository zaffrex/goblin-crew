import { describe, expect, it } from 'vitest';
import { Browser, Page, SEND_TIMEOUT_MS } from './cdp.ts';

/** Chrome 없이 `Browser`를 만든다. 보낸 요청은 `sent`에 쌓이고, `reply`로 답을 흉내 낸다. */
function fakeBrowser(): {
  browser: Browser;
  sent: { id: number; method: string }[];
  reply: (id: number, result?: object) => void;
  emit: (method: string, params: object, sessionId: string) => void;
} {
  const ws = new EventTarget() as EventTarget & { send: (s: string) => void };
  const sent: { id: number; method: string }[] = [];
  ws.send = (s) => sent.push(JSON.parse(s) as { id: number; method: string });
  const Ctor = Browser as unknown as new (ws: unknown, proc: unknown, dir: string) => Browser;
  const browser = new Ctor(ws, null, '/nonexistent');
  const reply = (id: number, result: object = {}) =>
    ws.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ id, result }) }));
  const emit = (method: string, params: object, sessionId: string) =>
    ws.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ method, params, sessionId }) }));
  return { browser, sent, reply, emit };
}

describe('CDP send 상한 (#1093 cover.ts 멈춤)', () => {
  it('기본 상한은 60초', () => {
    expect(SEND_TIMEOUT_MS).toBe(60_000);
    expect(fakeBrowser().browser.sendTimeoutMs).toBe(SEND_TIMEOUT_MS);
  });

  it('답이 안 오면 상한 뒤 그 요청만 메서드 이름을 달고 실패한다', async () => {
    const { browser, sent, reply } = fakeBrowser();
    browser.sendTimeoutMs = 30;
    const stuck = browser.send('Runtime.evaluate');
    const ok = browser.send('Page.enable');
    reply(sent[1]!.id, { done: true });
    await expect(ok).resolves.toEqual({ done: true });
    await expect(stuck).rejects.toThrow(/Runtime\.evaluate: 30ms/);
  });

  it('상한 뒤 늦게 온 답은 무시한다(이미 실패한 요청을 다시 풀지 않음)', async () => {
    const { browser, sent, reply } = fakeBrowser();
    browser.sendTimeoutMs = 10;
    const p = browser.send('Page.captureScreenshot');
    await expect(p).rejects.toThrow(/captureScreenshot/);
    expect(() => reply(sent[0]!.id, { data: '' })).not.toThrow();
  });

  it('상한 전에 답이 오면 그대로 받는다', async () => {
    const { browser, sent, reply } = fakeBrowser();
    browser.sendTimeoutMs = 1_000;
    const p = browser.send('Target.createTarget');
    reply(sent[0]!.id, { targetId: 't1' });
    await expect(p).resolves.toEqual({ targetId: 't1' });
  });
});

describe('콘솔 오류·경고 나눠 담기 (#1574 FE 점검 한계 6)', () => {
  function fakePage() {
    const fake = fakeBrowser();
    const Ctor = Page as unknown as new (b: Browser, sid: string, t: object) => Page;
    return { ...fake, page: new Ctor(fake.browser, 'S1', { targetId: 'T1', browserContextId: 'C1' }) };
  }

  it('console.error는 errors, console.warn은 warnings로 간다', () => {
    const { page, emit } = fakePage();
    emit('Runtime.consoleAPICalled', { type: 'error', args: [{ value: 'boom' }] }, 'S1');
    emit('Runtime.consoleAPICalled', { type: 'warning', args: [{ value: 'thumb' }, { value: 1 }] }, 'S1');
    emit('Runtime.consoleAPICalled', { type: 'log', args: [{ value: 'hi' }] }, 'S1');
    expect(page.errors).toEqual([{ source: 'console', text: 'boom' }]);
    expect(page.warnings).toEqual([{ source: 'console', text: 'thumb 1' }]);
  });

  it('Log 도메인도 error·warning을 나누고 info는 버린다', () => {
    const { page, emit } = fakePage();
    emit('Log.entryAdded', { entry: { level: 'error', text: '404', url: '/a.png' } }, 'S1');
    emit('Log.entryAdded', { entry: { level: 'warning', text: 'deprecated' } }, 'S1');
    emit('Log.entryAdded', { entry: { level: 'info', text: 'x' } }, 'S1');
    expect(page.errors).toEqual([{ source: 'log', text: '404 (/a.png)' }]);
    expect(page.warnings).toEqual([{ source: 'log', text: 'deprecated' }]);
  });

  it('다른 세션 경고는 안 담는다', () => {
    const { page, emit } = fakePage();
    emit('Runtime.consoleAPICalled', { type: 'warning', args: [{ value: 'other' }] }, 'S2');
    expect(page.warnings).toEqual([]);
  });
});
