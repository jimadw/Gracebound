import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearApiCache, getCached, getCacheStats, setCached } from '../cache';

describe('client-side API cache', () => {
  beforeEach(() => {
    clearApiCache();
    vi.useRealTimers();
  });

  it('stores and retrieves values from memory and localStorage', () => {
    setCached('weapons:test', [{ name: 'Uchigatana' }], 60_000);
    expect(getCached<Array<{ name: string }>>('weapons:test')).toEqual([{ name: 'Uchigatana' }]);
    expect(getCacheStats().storageEntries).toBeGreaterThanOrEqual(1);
  });

  it('expires cached entries past TTL', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    setCached('short-lived', { ok: true }, 1000);
    expect(getCached('short-lived')).toEqual({ ok: true });

    vi.advanceTimersByTime(1500);
    expect(getCached('short-lived')).toBeNull();
  });

  it('clears all app-prefixed entries without throwing', () => {
    setCached('a', 1);
    setCached('b', 2);
    const removed = clearApiCache();
    expect(removed).toBeGreaterThanOrEqual(2);
    expect(getCached('a')).toBeNull();
    expect(getCached('b')).toBeNull();
  });
});
