// 타이틀과 깬 판 맵의 순수 판단(#792, 설계 `docs/design/title-and-map.md`). DOM·저장소를 모른다.
// main.ts가 타이틀·맵 DOM을 그릴 때 어떤 버튼을 어떤 순서로 둘지, 버튼을 누르면 어느 화면에서 어떤 세이브로 시작할지를 여기서 고른다.
// 세이브 규칙은 `progress.ts` 그대로다(`startFromSave`, `saveOnCard`의 다시 하기 경로). 스키마는 안 바꾼다.

import { CHARACTERS, type CharacterId } from './characters';
import { FLOW_TIMING } from './flow';
import { isAllCleared, startFromSave, type Resume } from './progress';
import { RESTART_ARM_MS } from './restart';
import type { SaveData } from './save/schema';
import { cueMs, type SpriteMeta } from './sprite';
import { SIGNATURES, SIGNATURE_TICKS } from './fx';
import { TICK_MS } from './config';

/** 타이틀 버튼(문서 1절 자리 이름). 실제 글은 `ui.title.continue|new|map`(Kai). */
export type TitleButton = 'continue' | 'new' | 'map';

export interface TitleMenu {
  /** 위 → 아래. 맨 위가 주 버튼이고 y 132에 고정한다(2-1절). */
  buttons: TitleButton[];
  /** `つづき`가 갈 곳. 버튼이 없으면 `new`. */
  resume: Resume;
  /** 이번 판 클리어 카드가 이어 쓸 세이브(`startFromSave`). `はじめ`는 이걸 버리고 null로 시작한다. */
  prev: SaveData | null;
  /** `はじめ`를 두 번 눌러야 하나(지울 세이브가 있을 때만, 2-3절). */
  newNeedsConfirm: boolean;
}

/**
 * 2-1절 표. 세이브는 `startFromSave`를 거친 `prev`로 본다. checkpoint 화면이 배포 순서에 없는 옛 세이브는 이미 버리기로
 * 했으니(결정 기록 2026-11-22 save-start) 타이틀에서도 "세이브 없음"과 같다. `はじめ` 한 번에 시작하고, 첫 카드가 덮어쓴다.
 * - 없음 → `はじめ`
 * - 다 깸 → `マップ` / `はじめ` (다 깬 사람이 `はじめ`를 잘못 누를 길을 줄인다)
 * - 그 밖 → `つづき` / `はじめ` / `マップ`(배포 순서 안의 깬 판이 1개 이상일 때만)
 */
export function titleMenu(loaded: SaveData | null, order: readonly string[]): TitleMenu {
  const { resume, prev } = startFromSave(loaded, order);
  if (!prev) return { buttons: ['new'], resume, prev, newNeedsConfirm: false };
  if (isAllCleared(prev, order)) return { buttons: ['map', 'new'], resume, prev, newNeedsConfirm: true };
  const buttons: TitleButton[] = [];
  if (resume.kind === 'continue') buttons.push('continue');
  buttons.push('new');
  if (mapCards(prev, order).some((c) => c.state === 'cleared')) buttons.push('map');
  return { buttons, resume, prev, newNeedsConfirm: true };
}

/** 버튼을 누른 결과. `start`면 main.ts가 `order[index]`부터 `prev`로 판을 시작한다. */
export type TitleAction =
  | { kind: 'start'; index: number; prev: SaveData | null; activeCharacter: string | null }
  | { kind: 'arm' }
  | { kind: 'map' };

/**
 * `はじめ` 두 번 누르기 상태(2-3절). 처음부터 버튼(`restart.ts`)과 같은 3초(`RESTART_ARM_MS`).
 * 다른 버튼을 누르거나 3초가 지나면 풀린다.
 */
export interface TitleState {
  menu: TitleMenu;
  armedAt: number | null;
}

/** `はじめ` 두 번째 누름은 첫 누름 뒤 이만큼 지나야 먹는다(ms, #876 Luna 리뷰). 휴대폰 더블 탭 간격(약 300ms)보다 길다. */
export const TITLE_SECOND_PRESS_MIN_MS = 400;

export function createTitle(menu: TitleMenu): TitleState {
  return { menu, armedAt: null };
}

/** 지금 `はじめ` 두 번째 누름을 기다리는 중인가(확인 줄·노란 바탕을 그릴지). 시간이 지났으면 풀어 둔다. */
export function titleArmed(t: TitleState, now: number): boolean {
  if (t.armedAt !== null && now - t.armedAt >= RESTART_ARM_MS) t.armedAt = null;
  return t.armedAt !== null;
}

/**
 * 버튼 누름. 메뉴에 없는 버튼은 null(DOM에 없는 버튼이 눌릴 일은 없지만 키보드·재생 도구 대비).
 * - `つづき` → `resume` 화면, `prev` 이어 씀, 캐릭터는 세이브 것(main.ts가 `enterCharacter`로 그 화면에 맞춘다)
 * - `はじめ` → 세이브 있으면 첫 누름은 `arm`, 3초 안 두 번째에 `order[0]`·`prev = null`(맵 기록까지 지움, 2-2절 ①)
 * - `マップ` → 맵
 */
export function titlePress(t: TitleState, button: TitleButton, now: number): TitleAction | null {
  if (!t.menu.buttons.includes(button)) return null;
  const armed = titleArmed(t, now);
  // 더블 탭·키 반복 한 번에 맵 기록까지 날아가지 않게(#876 Luna 리뷰). 너무 이른 두 번째 누름은 버리고 arm을 그대로 둔다.
  if (button === 'new' && armed && now - t.armedAt! < TITLE_SECOND_PRESS_MIN_MS) return null;
  t.armedAt = null;
  if (button === 'map') return { kind: 'map' };
  if (button === 'continue') {
    const r = t.menu.resume;
    // 메뉴에 `continue`가 있으면 resume은 늘 continue다(titleMenu). 타입만 좁힌다.
    if (r.kind !== 'continue') return null;
    return { kind: 'start', index: r.index, prev: t.menu.prev, activeCharacter: r.activeCharacter };
  }
  if (t.menu.newNeedsConfirm && !armed) {
    t.armedAt = now;
    return { kind: 'arm' };
  }
  return { kind: 'start', index: 0, prev: null, activeCharacter: null };
}

/** 맵 카드 하나(3-1절). 배포 순서대로 왼쪽 → 오른쪽. */
export interface MapCard {
  screenId: string;
  index: number;
  state: 'cleared' | 'locked';
}

/** 깬 판만 연다(3-1절). 순서 밖의 `solvedScreens` id는 카드가 없다. */
export function mapCards(save: SaveData | null, order: readonly string[]): MapCard[] {
  const solved = new Set(save?.progress.solvedScreens ?? []);
  return order.map((screenId, index) => ({ screenId, index, state: solved.has(screenId) ? 'cleared' : 'locked' }));
}

/**
 * 깬 카드를 누르면 그 판 처음부터 다시 한다(3-4절). `prev`를 그대로 넘겨서 `saveOnCard`가 "다시 하기"로 읽고
 * `checkpoint`를 안 바꾼다. 잠긴 카드는 null(main.ts가 잠금 안내 줄을 2초 띄운다).
 */
export function mapPress(card: MapCard, prev: SaveData | null): TitleAction | null {
  if (card.state !== 'cleared') return null;
  return { kind: 'start', index: card.index, prev, activeCharacter: null };
}

/**
 * 쿼리가 있으면 타이틀을 건너뛰고 지금처럼 바로 게임이다(1절). 쿼리는 팀 도구용이다
 * (`?screen=`, `?playtest=1&order=`, 재생 훅은 `playtest=1`). 기본 링크(쿼리 없음)는 늘 타이틀부터.
 */
// 도구용 쿼리를 새로 만들면 여기에 같이 넣는다. 빠지면 그 도구만 타이틀에서 멈춘다(#876 Luna 리뷰).
export const TITLE_SKIP_KEYS = ['screen', 'playtest', 'order'] as const;

/**
 * 예외 하나: `?playtest=1&title=1`이면 타이틀을 띄운다. 재생 도구가 훅을 켠 채 타이틀 → 맵 → 다시 하기 길을 실제 클릭으로
 * 타야 해서다(`solve.ts --via-map`, #792 완료 조건 4). `title=1`만 있거나 `playtest`가 없으면 예외가 아니다(기본 링크 동작 변화 0).
 * `?screen=`·`?order=`와 같이 오면 순서·세이브가 없는 판이라 main.ts가 어차피 타이틀을 안 띄운다.
 */
export function skipsTitle(query: (key: string) => string | null): boolean {
  if (query('playtest') === '1' && query('title') === '1') return false;
  return TITLE_SKIP_KEYS.some((k) => query(k) !== null);
}

/**
 * 타이틀 자리(내부 px, 설계 2절 표). 목업 `docs/design/title-map-mock.mjs` `TITLE`과 같은 숫자다.
 * 로고 칸(`public/ui/title-logo.json`, #874)은 `ja`·`en` 상자 가운데에 1배로 놓는다.
 */
export const TITLE_LAYOUT = {
  /** 배포 순서 첫 화면 배경 위 ink 덮개 투명도. */
  dim: 0.55,
  ja: { x: 90, y: 46, w: 300, h: 36 },
  en: { x: 160, y: 88, w: 160, h: 14 },
  buttons: { x: 174, y: 132, w: 132, h: 28, gap: 8 },
  confirm: { y: 240, w: 280, h: 14 },
  /**
   * 캐릭터 셋: 그리는 순서(뒤 → 앞), 몸 상자 왼끝, 발 y. 셋을 합친 폭이 100px이라 겹쳐 세운다(#880 Luna 리뷰).
   * 제일 넓은 묵직이를 가운데 한 발(3px) 뒤에 두어 세 얼굴이 다 보이고, 오른끝 63+33=96이 확인 줄 왼끝 x 100과 안 겹친다.
   */
  crew: [
    { id: 'mukjik', left: 32, footY: 249 },
    { id: 'jjuk', left: 8, footY: 252 },
    { id: 'ppik', left: 63, footY: 252 },
  ],
} as const;

/** `k`번째 버튼 상자(위 → 아래). 맨 위는 버튼 수와 상관없이 y 132다(2-1절). */
export function titleButtonBox(k: number): { left: number; top: number; width: number; height: number } {
  const b = TITLE_LAYOUT.buttons;
  return { left: b.x, top: b.y + k * (b.h + b.gap), width: b.w, height: b.h };
}

/** 로고 칸(w×h)을 상자 가운데에 놓을 왼쪽 위. 정수 px(1배 픽셀 그림이라 반 px이면 번진다). */
export function centerIn(box: { x: number; y: number; w: number; h: number }, w: number, h: number): { x: number; y: number } {
  return { x: box.x + Math.floor((box.w - w) / 2), y: box.y + Math.floor((box.h - h) / 2) };
}

/** 캐릭터 셋 발 자리. 몸 상자 왼끝이 `crew[].left`가 되게 `CHARACTERS` 히트 상자(dx)만큼 민다. 그리는 순서 = 배열 순서(`CHARACTERS` 키 순서와 다르다). */
export function titleCrew(): { id: CharacterId; x: number; y: number }[] {
  return TITLE_LAYOUT.crew.map((m) => {
    const c = CHARACTERS.find((k) => k.id === m.id)!;
    return { id: c.id, x: m.left - c.hit.dx, y: m.footY };
  });
}

/** 버튼 글 키(일본어는 Kai, 설계 4절). */
export const TITLE_TEXT_KEYS: Readonly<Record<TitleButton, string>> = { continue: 'ui.title.continue', new: 'ui.title.new', map: 'ui.title.map' };
export const TITLE_CONFIRM_KEY = 'ui.title.new_confirm';

/** 세이브 안내 줄 글 키(#1395, 일본어는 Kai). 확인 줄과 같은 자리(2절 표 y 240)에 늘 떠 있다. */
export const SAVE_NOTICE_KEYS = { memoryOnly: 'ui.save.memory_only', discarded: 'ui.save.discarded' } as const;

/**
 * 타이틀에 띄울 세이브 안내 글 키. 없으면 null.
 * - `persistent: false`(저장소를 못 써 메모리 대체, ADR-0006): `memoryOnly`. 닫으면 사라진다는 앞일이 더 쓸모 있어서 `discarded`보다 먼저다(Kai #1395).
 *   지금 코드에선 둘이 같이 참일 수 없다: 메모리 저장소는 페이지마다 비어 있어 읽을 옛 세이브가 없다. 그래도 순서를 여기 고정한다.
 * - `dropped`(손상·상위 버전·순서 밖 세이브를 버림, ADR-0005 4절): `discarded`. 신호는 Ben `SaveStore` 쪽(#1395).
 * 글 키가 글 파일에 없으면 안 띄운다(키 이름이 화면에 찍히지 않게, `titleTextReady`와 같은 버릇).
 */
export function saveNoticeKey(text: Readonly<Record<string, string>>, save: { persistent: boolean; dropped: boolean }): string | null {
  const key = !save.persistent ? SAVE_NOTICE_KEYS.memoryOnly : save.dropped ? SAVE_NOTICE_KEYS.discarded : null;
  return key && typeof text[key] === 'string' && text[key] !== '' ? key : null;
}

/**
 * 1단계 타이틀이 쓰는 글이 글 파일에 다 있나. 없으면 타이틀을 건너뛰고 지금처럼 바로 게임이다.
 * 글 키 이름(`ui.title.new`)이 버튼에 그대로 찍히는 판이 기본 링크로 나가지 않게 한다. Kai 글 PR이 들어오면 코드 수정 없이 켜진다.
 * `マップ`는 맵 PR(#792 3/3)이 붙이므로 여기서 보지 않는다.
 */
export function titleTextReady(text: Readonly<Record<string, string>>): boolean {
  return [TITLE_TEXT_KEYS.continue, TITLE_TEXT_KEYS.new, TITLE_CONFIRM_KEY].every((k) => typeof text[k] === 'string' && text[k] !== '');
}

/** 맵을 못 띄우는 판(맵 글이 없거나 카드 자리보다 판이 많음, `core/map.ts` `mapReady`)의 메뉴: `マップ`를 뺀다. 다 깬 세이브는 `はじめ`만 남는다(두 번 누르기는 그대로). */
export function withoutMap(menu: TitleMenu): TitleMenu {
  return { ...menu, buttons: menu.buttons.filter((b) => b !== 'map') };
}

/**
 * 타이틀 → 게임 사이(2-4절): 11-1절과 같은 어두워짐 0.3초 → 밝아짐 0.3초. 새 연출은 없다.
 * 타이틀은 고정 틱 루프 전에 돌아서 어두워짐은 벽시계 ms로 센다. 밝아짐은 게임 루프 틱으로 센다(`entryFadeCover`).
 */
export const TITLE_FADE_OUT_MS = (FLOW_TIMING.fadeOut * 1000) / 60;

/** 타이틀 어두워짐 덮개(ink 불투명도 0~1). 1이 된 프레임을 그린 뒤 게임으로 넘긴다. */
export function titleFadeCover(elapsedMs: number): number {
  return Math.min(1, Math.max(0, elapsedMs / TITLE_FADE_OUT_MS));
}

/**
 * 타이틀 뒤 밝아짐에 쓸 틱 수. 로딩이 끝난 틱부터 하나씩 줄고, 0이 되면 시작 카드가 뜬다(카드 잠금도 그때부터 센다).
 * `flowTick`의 fadeIn과 덮개 칸 수를 맞춘다: 덮개 1인 칸은 앞(어두워짐 끝·로딩)이 맡고, 덮개 0인 칸은 카드가 맡는다.
 */
export const ENTRY_FADE_TICKS = FLOW_TIMING.fadeIn - 1;

/** 밝아짐 남은 틱 → 덮개. `flowView` fadeIn과 같은 값(17/18 … 1/18). */
export function entryFadeCover(left: number): number {
  return Math.min(1, Math.max(0, left / FLOW_TIMING.fadeIn));
}

/**
 * 타이틀 뒤 로딩 글(`読み込み中…`)은 0.5초(11-1절 `waitDots`와 같은 값)가 지나야 띄운다.
 * 타이틀에서 이미 그림을 받아 로딩이 몇 프레임이면, 검은 화면에 글이 번쩍이고 사라진다(#880 Luna 리뷰). 타이틀 없이 여는 판은 지금처럼 바로 띄운다.
 */
export const TITLE_LOADING_TEXT_MS = (FLOW_TIMING.waitDots * 1000) / 60;

export function loadingTextShown(afterTitle: boolean, elapsedMs: number): boolean {
  return !afterTitle || elapsedMs >= TITLE_LOADING_TEXT_MS;
}

/**
 * 타이틀 손장난(#1607): 서 있는 셋을 누르면 각자 특기 연출을 한 번 한다. 진행·세이브와 상관없다.
 * 새 그림 칸 0: 판 안 캐릭터 시트 연출을 그대로 쓴다. 글도 0줄이다.
 */
export const TITLE_GAG_ANIM: Readonly<Record<CharacterId, string>> = {
  // `stretch`는 장대를 안 펴는 연출이라(#587) 타이틀에선 장대가 칸 안 길이로만 섰다. `reach_wobble`은 `tip`이 있어 `claw.max`까지 쭉 자란다(Luna #1683).
  jjuk: 'common.reach_wobble',
  mukjik: 'common.stomp',
  ppik: 'common.squeeze_chicken',
};

/** 손장난 중인 사람과 시작 시각(벽시계 ms). 타이틀은 고정 틱 루프 전에 돌아서 ms로 센다(`titleFadeCover`와 같음). */
export type TitleGags = Partial<Record<CharacterId, number>>;

/** 셋의 누르는 상자(`CHARACTERS` 히트 상자, 발 자리 `titleCrew`). 앞뒤는 그리는 순서(배열 뒤가 앞). */
export function titleCrewTargets(): { id: CharacterId; box: { left: number; top: number; width: number; height: number }; z: number }[] {
  return titleCrew().map((m, k) => {
    const { hit } = CHARACTERS.find((c) => c.id === m.id)!;
    return { id: m.id, box: { left: m.x + hit.dx, top: m.y + hit.dy, width: hit.width, height: hit.height }, z: k };
  });
}

/**
 * 누른 사람의 손장난을 시작한다. 그 사람이 아직 연출 중이면 그대로 둔다(연타로 첫 칸만 반복되지 않게).
 * `lengthMs`: 그 사람 연출 길이(시트 ms 합). 시트가 없으면 0이고 아무 일도 안 한다.
 */
export function titleGagPress(gags: TitleGags, id: CharacterId, now: number, lengthMs: number): TitleGags {
  const since = gags[id];
  if (lengthMs <= 0 || (since !== undefined && now - since < lengthMs)) return gags;
  return { ...gags, [id]: now };
}

/** 지금 그 사람에게 그릴 연출(`Pose.event`). 끝났으면 null(서 있기). */
export function titleGagEvent(gags: TitleGags, id: CharacterId, now: number, lengthMs: number): { name: string; ms: number } | null {
  const since = gags[id];
  if (since === undefined) return null;
  const ms = now - since;
  return ms >= 0 && ms < lengthMs ? { name: TITLE_GAG_ANIM[id], ms } : null;
}

/**
 * 손장난에 붙이는 소리 글자(`fx-text` 칸 하나, 새 칸 0). 푸피만: 닭이 18px쯤이라 부리만으로는 "닭이 울었다"가 안 읽힌다(Luna #1683).
 * 노비·즈시는 장대가 자라고 로고가 튀어서 그림으로 읽히니 안 붙인다(셋 다 붙이면 시끄럽다).
 */
export const TITLE_GAG_FX: Readonly<Partial<Record<CharacterId, string>>> = { ppik: SIGNATURES.ppik.fx };

/**
 * 소리 글자를 누르는 상자 위 끝 가운데에서 오른쪽으로 옮기는 폭(내부 px). 타이틀엔 즈시가 푸피 왼쪽에 바짝 서 있어서,
 * 가운데 그대로면 `プ`가 즈시 머리띠 꼬리와 2~3px라 즈시 소리로 읽힐 틈이 있다. 4px 옮기면 글자 가운데가 닭 머리 위로 온다(#1683 Luna 리뷰).
 */
export const TITLE_GAG_FX_DX: Readonly<Partial<Record<CharacterId, number>>> = { ppik: 4 };

/**
 * 그 사람 소리 글자가 지금 몇 틱째인지(`fxTextAt`의 `t`). 연출 칸 신호(`cueMs`)에 떠서 판 안 시그니처와 같은 `SIGNATURE_TICKS` 동안 있다.
 * 글자가 없거나 신호 전·끝난 뒤면 null.
 */
export function titleGagFxTick(gags: TitleGags, id: CharacterId, now: number, cueAtMs: number): number | null {
  const since = gags[id];
  if (since === undefined || !TITLE_GAG_FX[id]) return null;
  const t = Math.floor((now - since - cueAtMs) / TICK_MS);
  return t >= 0 && t < SIGNATURE_TICKS ? t : null;
}

/** 로고 튐(px, 위가 음수). 쿵 칸 신호부터 위로 3px 한 칸, 1px 한 칸, 그다음 제자리. 좌표 이동만이다. */
export const TITLE_LOGO_BUMP: readonly { ms: number; dy: number }[] = [
  { ms: 100, dy: -3 },
  { ms: 100, dy: -1 },
];

/** `stompCueMs`: 묵직이 `common.stomp` 쿵 칸이 시작되는 ms(시트 칸 신호, `cue` 앞 칸 ms 합). */
export function titleLogoDy(gags: TitleGags, now: number, stompCueMs: number): number {
  const since = gags.mukjik;
  if (since === undefined) return 0;
  let t = now - since - stompCueMs;
  if (t < 0) return 0;
  for (const s of TITLE_LOGO_BUMP) {
    if (t < s.ms) return s.dy;
    t -= s.ms;
  }
  return 0;
}

/** 손장난 하나의 길이(ms)와 쿵 칸 신호(ms). 시트가 없거나 연출이 없으면 길이 0(눌러도 아무 일 없음). */
export function titleGagTiming(metas: Readonly<Record<string, SpriteMeta>>): { length: Record<CharacterId, number>; stompCueMs: number; fxCueMs: Record<CharacterId, number> } {
  const len = (id: CharacterId): number => {
    const a = metas[id]?.anims[TITLE_GAG_ANIM[id]];
    return a && 'ms' in a ? a.ms.reduce((x, y) => x + y, 0) : 0;
  };
  return {
    length: { jjuk: len('jjuk'), mukjik: len('mukjik'), ppik: len('ppik') },
    stompCueMs: cueMs(metas.mukjik, TITLE_GAG_ANIM.mukjik)[0] ?? 0,
    fxCueMs: { jjuk: cueMs(metas.jjuk, TITLE_GAG_ANIM.jjuk)[0] ?? 0, mukjik: cueMs(metas.mukjik, TITLE_GAG_ANIM.mukjik)[0] ?? 0, ppik: cueMs(metas.ppik, TITLE_GAG_ANIM.ppik)[0] ?? 0 },
  };
}
