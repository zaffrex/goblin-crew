import { describe, expect, it, vi } from 'vitest';
import fixture from '../../../tests/fixtures/saves/v1.json';
import { startFromSave } from '../progress';
import { parseSave } from './schema';
import { LocalSaveStore, MemoryStorage, dropReason, probeStorage } from './store';
import { BACKUP_KEY, MAX_SAVE_BYTES, SAVE_KEY } from './schema';

const v1 = JSON.stringify(fixture);

describe('parseSave', () => {
  it('loads the v1 fixture', () => {
    expect(parseSave(v1)?.checkpoint.screenId).toBe('s02');
  });
  it('rejects bad json, unknown versions, bad ranges, oversize', () => {
    expect(parseSave('{')).toBeNull();
    expect(parseSave(v1.replace('"version":1', '"version":99'))).toBeNull();
    expect(parseSave(v1.replace('"gauge":80', '"gauge":-1'))).toBeNull();
    expect(parseSave(v1.replace('"gauge":80', '"gauge":1e9'))).toBeNull();
    expect(parseSave(' '.repeat(60_000) + v1)).toBeNull();
  });
  it('rejects __proto__ keys and strips unknown keys', () => {
    expect(parseSave(v1.replace('{"version":1', '{"__proto__":{"x":1},"version":1'))).toBeNull();
    const extra = parseSave(v1.replace('{"version":1', '{"evil":1,"version":1'));
    expect(extra && 'evil' in extra).toBe(false);
  });
});

describe('LocalSaveStore', () => {
  it('round-trips and clears', async () => {
    const st = new LocalSaveStore(new MemoryStorage());
    const d = parseSave(v1)!;
    await st.save(d);
    expect(await st.load()).toEqual(d);
    await st.clear();
    expect(await st.load()).toBeNull();
  });
  it('rejects invalid save and keeps the existing one', async () => {
    const st = new LocalSaveStore(new MemoryStorage());
    const d = parseSave(v1)!;
    await st.save(d);
    await expect(st.save({ ...d, checkpoint: { ...d.checkpoint, gauge: 999 } })).rejects.toThrow();
    expect(await st.load()).toEqual(d);
  });
  it('backs up corrupt data instead of overwriting', async () => {
    const m = new MemoryStorage();
    m.setItem(SAVE_KEY, 'garbage');
    expect(await new LocalSaveStore(m).load()).toBeNull();
    expect(m.getItem(BACKUP_KEY)).toBe('garbage');
  });
  it('reports why a save was dropped, and resets on the next load', async () => {
    const m = new MemoryStorage();
    const st = new LocalSaveStore(m);
    expect(st.dropped).toBeNull();
    m.setItem(SAVE_KEY, 'garbage');
    await st.load();
    expect(st.dropped).toBe('corrupt');
    m.setItem(SAVE_KEY, v1.replace('"version":1', '"version":2'));
    await st.load();
    expect(st.dropped).toBe('version');
    m.setItem(SAVE_KEY, v1.replace('"gauge":80', '"gauge":-1'));
    await st.load();
    expect(st.dropped).toBe('corrupt');
    m.setItem(SAVE_KEY, v1);
    expect(await st.load()).not.toBeNull();
    expect(st.dropped).toBeNull();
    m.removeItem(SAVE_KEY);
    await st.load();
    expect(st.dropped).toBeNull(); // 빈 세이브는 버린 게 아니다
  });
  describe('backupStale (#1704)', () => {
    const rooftop = JSON.parse(v1);
    rooftop.checkpoint.screenId = 'rooftop_scarf';
    const standing = JSON.stringify(rooftop);
    rooftop.progress.solvedScreens = [...rooftop.progress.solvedScreens, 'rooftop_scarf'];
    const cleared = JSON.stringify(rooftop);
    for (const [name, text] of [['standing on 4', standing], ['cleared 4', cleared]] as const) {
      it(`keeps the original text in backup: ${name}`, async () => {
        const m = new MemoryStorage();
        m.setItem(SAVE_KEY, text);
        const st = new LocalSaveStore(m);
        const start = startFromSave(await st.load(), ['s01', 's02']);
        expect(start.dropped).toBe('stale');
        st.backupStale();
        expect(m.getItem(BACKUP_KEY)).toBe(text);
        expect(m.getItem(SAVE_KEY)).toBe(text);
      });
    }
    it('latest wins over an existing backup, corrupt or stale', async () => {
      const m = new MemoryStorage();
      m.setItem(BACKUP_KEY, 'garbage');
      m.setItem(SAVE_KEY, standing);
      const st = new LocalSaveStore(m);
      await st.load();
      st.backupStale();
      expect(m.getItem(BACKUP_KEY)).toBe(standing);
      m.setItem(SAVE_KEY, cleared);
      await st.load();
      st.backupStale();
      expect(m.getItem(BACKUP_KEY)).toBe(cleared);
    });
    it('does nothing without a loaded save, and ignores quota errors', async () => {
      const m = new MemoryStorage();
      m.setItem(BACKUP_KEY, 'keep');
      const st = new LocalSaveStore(m);
      await st.load();
      st.backupStale();
      expect(m.getItem(BACKUP_KEY)).toBe('keep');
      m.setItem(SAVE_KEY, standing);
      await st.load();
      m.setItem = () => { throw new Error('Quota'); };
      expect(() => st.backupStale()).not.toThrow();
    });
  });
  it('dropReason: null/array/non-numeric version are corrupt', () => {
    for (const t of ['null', '[]', '{"version":"2"}', '{"version":0}']) expect(dropReason(t)).toBe('corrupt');
  });
  it('dropReason: over the 50KB cap is corrupt without parsing, even with a newer version', () => {
    const big = `{"version":99,"pad":"${'x'.repeat(MAX_SAVE_BYTES)}"}`;
    const parse = vi.spyOn(JSON, 'parse');
    expect(dropReason(big)).toBe('corrupt');
    expect(parse).not.toHaveBeenCalled();
    parse.mockRestore();
    expect(dropReason('{"version":99}')).toBe('version');
  });
  it('probeStorage falls back to memory when storage throws', () => {
    const bad = { getItem: () => null, removeItem() {}, setItem() { throw new Error('Quota'); } };
    expect(probeStorage(() => bad).persistent).toBe(false);
    expect(probeStorage(() => { throw new Error('SecurityError'); }).persistent).toBe(false);
    expect(probeStorage(() => undefined).persistent).toBe(false);
    expect(probeStorage(() => new MemoryStorage()).persistent).toBe(true);
  });
});
