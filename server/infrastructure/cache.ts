import { ICache } from '../domain/interfaces/ICache';
import { getRedisClient } from './redis';
import { logger } from './observability';

interface MemoryEntry {
  serialized: string;
  expiresAt: number;
}

/**
 * In-memory LRU-bounded Cache-Aside adapter with singleflight request coalescing.
 * Used automatically when `REDIS_URL` is unset (dev/test/single-instance).
 */
export class InMemoryCache implements ICache {
  private readonly store = new Map<string, MemoryEntry>();
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private hits = 0;
  private misses = 0;

  constructor(private readonly maxEntries = 2000) {}

  async get<T>(key: string): Promise<T | null> {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses += 1;
      return null;
    }
    if (Date.now() >= entry.expiresAt) {
      this.store.delete(key);
      this.misses += 1;
      return null;
    }
    // Refresh recency for simple LRU eviction
    this.store.delete(key);
    this.store.set(key, entry);
    this.hits += 1;
    return JSON.parse(entry.serialized) as T;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    if (ttlSeconds <= 0) return;
    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) this.store.delete(oldestKey);
    }
    this.store.set(key, {
      serialized: JSON.stringify(value),
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  async getOrSet<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;

    const existingFlight = this.inFlight.get(key) as Promise<T> | undefined;
    if (existingFlight) return existingFlight;

    const promise = (async () => {
      try {
        const fresh = await loader();
        await this.set(key, fresh, ttlSeconds);
        return fresh;
      } finally {
        this.inFlight.delete(key);
      }
    })();

    this.inFlight.set(key, promise);
    return promise;
  }

  async invalidatePrefix(prefix: string): Promise<void> {
    for (const k of this.store.keys()) {
      if (k.startsWith(prefix)) this.store.delete(k);
    }
  }

  getStats(): { hits: number; misses: number; hitRate: number } {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? Number((this.hits / total).toFixed(4)) : 0,
    };
  }

  clear(): void {
    this.store.clear();
    this.inFlight.clear();
    this.hits = 0;
    this.misses = 0;
  }
}

/**
 * Redis-backed Cache-Aside adapter with fail-soft fallback and per-process
 * singleflight request coalescing (System Design §2.1, §2.2).
 */
export class RedisCache implements ICache {
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private readonly prefix = 'cache:';
  private hits = 0;
  private misses = 0;

  async get<T>(key: string): Promise<T | null> {
    const redis = getRedisClient();
    if (!redis) {
      this.misses += 1;
      return null;
    }
    try {
      const raw = await redis.get(this.prefix + key);
      if (raw === null) {
        this.misses += 1;
        return null;
      }
      this.hits += 1;
      return JSON.parse(raw) as T;
    } catch (err) {
      logger.warn('[cache:redis] get failed (fail-soft)', { error: (err as Error).message });
      this.misses += 1;
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    if (ttlSeconds <= 0) return;
    const redis = getRedisClient();
    if (!redis) return;
    try {
      await redis.set(this.prefix + key, JSON.stringify(value), 'EX', Math.ceil(ttlSeconds));
    } catch (err) {
      logger.warn('[cache:redis] set failed (fail-soft)', { error: (err as Error).message });
    }
  }

  async del(key: string): Promise<void> {
    const redis = getRedisClient();
    if (!redis) return;
    try {
      await redis.del(this.prefix + key);
    } catch (err) {
      logger.warn('[cache:redis] del failed (fail-soft)', { error: (err as Error).message });
    }
  }

  async getOrSet<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;

    const existingFlight = this.inFlight.get(key) as Promise<T> | undefined;
    if (existingFlight) return existingFlight;

    const promise = (async () => {
      try {
        const fresh = await loader();
        await this.set(key, fresh, ttlSeconds);
        return fresh;
      } finally {
        this.inFlight.delete(key);
      }
    })();

    this.inFlight.set(key, promise);
    return promise;
  }

  async invalidatePrefix(prefix: string): Promise<void> {
    const redis = getRedisClient();
    if (!redis) return;
    try {
      let cursor = '0';
      const pattern = `${this.prefix}${prefix}*`;
      do {
        const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = nextCursor;
        if (keys.length > 0) {
          await redis.del(...keys);
        }
      } while (cursor !== '0');
    } catch (err) {
      logger.warn('[cache:redis] invalidatePrefix failed', { error: (err as Error).message });
    }
  }

  getStats(): { hits: number; misses: number; hitRate: number } {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? Number((this.hits / total).toFixed(4)) : 0,
    };
  }
}

export function createCache(): ICache {
  return getRedisClient() ? new RedisCache() : new InMemoryCache();
}
