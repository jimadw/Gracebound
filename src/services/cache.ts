const CACHE_PREFIX = 'er_companion_v1:';
const DEFAULT_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

interface CacheEnvelope<T> {
  value: T;
  timestamp: number;
  ttl: number;
}

const memoryCache = new Map<string, CacheEnvelope<unknown>>();

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isExpired(envelope: CacheEnvelope<unknown>, now = Date.now()): boolean {
  return now - envelope.timestamp > envelope.ttl;
}

export function getCached<T>(key: string): T | null {
  const fullKey = `${CACHE_PREFIX}${key}`;
  const now = Date.now();

  const inMem = memoryCache.get(fullKey) as CacheEnvelope<T> | undefined;
  if (inMem) {
    if (!isExpired(inMem, now)) {
      return inMem.value;
    }
    memoryCache.delete(fullKey);
  }

  const storage = getStorage();
  if (!storage) return null;

  try {
    const raw = storage.getItem(fullKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    if (!parsed || typeof parsed.timestamp !== 'number' || typeof parsed.ttl !== 'number') {
      storage.removeItem(fullKey);
      return null;
    }
    if (isExpired(parsed, now)) {
      storage.removeItem(fullKey);
      return null;
    }
    memoryCache.set(fullKey, parsed);
    return parsed.value;
  } catch {
    return null;
  }
}

export function setCached<T>(key: string, value: T, ttl = DEFAULT_TTL_MS): void {
  const fullKey = `${CACHE_PREFIX}${key}`;
  const envelope: CacheEnvelope<T> = {
    value,
    timestamp: Date.now(),
    ttl,
  };

  memoryCache.set(fullKey, envelope);

  const storage = getStorage();
  if (!storage) return;

  try {
    storage.setItem(fullKey, JSON.stringify(envelope));
  } catch {
    // Storage quota exceeded: evict oldest app cache entries and retry once
    try {
      const ownKeys: Array<{ k: string; ts: number }> = [];
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (k && k.startsWith(CACHE_PREFIX)) {
          try {
            const parsed = JSON.parse(storage.getItem(k) || '{}') as Partial<CacheEnvelope<unknown>>;
            ownKeys.push({ k, ts: parsed.timestamp ?? 0 });
          } catch {
            ownKeys.push({ k, ts: 0 });
          }
        }
      }
      ownKeys.sort((a, b) => a.ts - b.ts);
      const removeCount = Math.max(1, Math.ceil(ownKeys.length / 3));
      for (let i = 0; i < removeCount && i < ownKeys.length; i++) {
        storage.removeItem(ownKeys[i].k);
      }
      storage.setItem(fullKey, JSON.stringify(envelope));
    } catch {
      // Fall back silently to memory cache only
    }
  }
}

export function clearApiCache(): number {
  let cleared = memoryCache.size;
  memoryCache.clear();

  const storage = getStorage();
  if (storage) {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (k && k.startsWith(CACHE_PREFIX)) {
          keysToRemove.push(k);
        }
      }
      for (const k of keysToRemove) {
        storage.removeItem(k);
      }
      cleared = Math.max(cleared, keysToRemove.length);
    } catch {
      // Ignore storage errors
    }
  }
  return cleared;
}

export function getCacheStats(): { memoryEntries: number; storageEntries: number } {
  let storageEntries = 0;
  const storage = getStorage();
  if (storage) {
    try {
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (k && k.startsWith(CACHE_PREFIX)) {
          storageEntries++;
        }
      }
    } catch {
      // Ignore
    }
  }
  return {
    memoryEntries: memoryCache.size,
    storageEntries,
  };
}
