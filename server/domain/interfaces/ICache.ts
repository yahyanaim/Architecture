/**
 * Tenant-safe Cache-Aside Port (System Design §2.1, §2.2).
 *
 * SECURITY RULE:
 * - Never store authoritative authorization/session-revocation or payment
 *   balance decisions in a stale cache.
 * - All private tenant cache keys MUST include `orgId` (and authz scope when
 *   role-dependent) via `tenantCacheKey()`.
 * - Invalidate cache keys ONLY AFTER the database transaction commits.
 */
export interface ICache {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
  /**
   * Cache-aside helper with singleflight request coalescing to prevent
   * cache stampedes on hot keys.
   */
  getOrSet<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T>;
  /** Invalidates all keys matching a namespace prefix (e.g. `org:<orgId>:sub:`). */
  invalidatePrefix(prefix: string): Promise<void>;
  getStats(): { hits: number; misses: number; hitRate: number };
}

/** Builds a strictly tenant-scoped versioned cache key. */
export function tenantCacheKey(orgId: string, namespace: string, identifier: string, version = 1): string {
  return `v${version}:org:${orgId}:${namespace}:${identifier}`;
}
