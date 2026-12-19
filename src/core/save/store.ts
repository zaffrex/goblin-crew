import { BACKUP_KEY, CURRENT_VERSION, MAX_SAVE_BYTES, SAVE_KEY, parseSave, validateSave, type SaveData } from './schema';

/** 읽다가 버린 세이브의 사유. `version` = 상위 버전(옛 클라이언트가 새 세이브를 만남), `corrupt` = 그 밖의 읽기 실패. */
export type DropReason = 'corrupt' | 'version';

/** 버린 세이브 텍스트의 사유를 가른다. 파싱돼서 version이 지금보다 큰 숫자면 `version`, 나머지는 `corrupt`.
 *  `parseSave`와 같은 50KB 상한을 먼저 본다. 넘으면 파싱하지 않고 `corrupt`(부팅 때 수 MB를 파싱하지 않게). */
export function dropReason(text: string): DropReason {
  if (text.length > MAX_SAVE_BYTES) return 'corrupt';
  try {
    const v = (JSON.parse(text) as { version?: unknown } | null)?.version;
    if (typeof v === 'number' && v > CURRENT_VERSION) return 'version';
  } catch { /* 파싱 실패 = 손상 */ }
  return 'corrupt';
}

/** 계약: save/clear 실패 시 reject하며 기존 세이브는 유지된다. 원격 구현체도 같은 규칙을 따른다. */
export interface SaveStore {
  load(): Promise<SaveData | null>;
  save(d: SaveData): Promise<void>;
  clear(): Promise<void>;
}

/** localStorage와 같은 모양의 최소 인터페이스. Node 테스트에서 주입한다. */
export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export class MemoryStorage implements StorageLike {
  private m = new Map<string, string>();
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
}

/** 쓰기를 시험해 보고 실패(SecurityError/Quota)하면 메모리 저장소로 대체한다. persistent=false면 UI가 안내를 띄운다. */
export function probeStorage(get: () => StorageLike | undefined): { storage: StorageLike; persistent: boolean } {
  try {
    const s = get(); // 쿠키 차단 시 프로퍼티 접근 자체가 SecurityError를 던진다
    if (!s) throw new Error('no storage');
    s.setItem('goblincrew.probe', '1');
    s.removeItem('goblincrew.probe');
    return { storage: s, persistent: true };
  } catch {
    return { storage: new MemoryStorage(), persistent: false };
  }
}

export class LocalSaveStore implements SaveStore {
  /** 가장 최근 `load()`가 세이브를 버렸으면 그 사유, 아니면 null. `SaveStore` 인터페이스(ADR-0006)는 바꾸지 않는다. */
  dropped: DropReason | null = null;

  /** 마지막으로 읽어 파싱된 세이브의 원문. `backupStale`이 그대로 옮긴다(재직렬화로 모르는 필드를 잃지 않게). */
  private lastText: string | null = null;

  constructor(private s: StorageLike) {}

  async load(): Promise<SaveData | null> {
    this.dropped = null;
    this.lastText = null;
    const text = this.s.getItem(SAVE_KEY);
    if (text === null) return null;
    const data = parseSave(text);
    if (data) { this.lastText = text; return data; }
    this.dropped = dropReason(text);
    // 손상/상위 버전: 덮어쓰지 않고 백업에 보관한 뒤 새 세이브로 시작한다.
    try { this.s.setItem(BACKUP_KEY, text); } catch { /* 백업 실패는 무시 */ }
    return null;
  }

  /** `startFromSave`가 'stale'(checkpoint 화면이 배포 순서에 없음)로 버리기로 한 세이브를 백업 키로 옮긴다(#1704).
   *  백업은 한 칸: 가장 최근에 버린 것이 이긴다(손상·상위 버전 백업도 덮는다). 원본 세이브 키는 건드리지 않는다
   *  (13d50386 "새로 쓴다"는 다음 `save`가 그대로 한다). 마지막 `load()`가 읽은 세이브가 없으면 아무것도 안 한다. */
  backupStale(): void {
    if (this.lastText === null) return;
    try { this.s.setItem(BACKUP_KEY, this.lastText); } catch { /* 백업 실패는 무시 */ }
  }

  async save(d: SaveData): Promise<void> {
    const v = validateSave(d);
    if (!v) throw new Error('invalid SaveData');
    this.s.setItem(SAVE_KEY, JSON.stringify(v));
  }

  async clear(): Promise<void> {
    this.s.removeItem(SAVE_KEY);
  }
}
