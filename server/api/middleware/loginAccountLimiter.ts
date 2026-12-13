import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { getRedisClient } from '../../infrastructure/redis';

// Per-ACCOUNT throttle for credential endpoints (login).
// WHY (defense in depth): the IP rate limiter (`express-rate-limit`) doesn't
// stop distributed guessing (many IPs, one account). This buckets by
// normalized email: 10 attempts / 15 min, then 429. It counts ATTEMPTS, not
// failures, so it also slows credential-stuffing spray.
// Backed by distributed RedisStore (prefix 'rl:login:') via getRedisClient when
// REDIS_URL is configured; falls back to an in-memory Map when REDIS_URL is unset
// (no behavior change single-instance).
const WINDOW_MS = 15 * 60_000;
const MAX_ATTEMPTS = 10;
const hits = new Map<string, number[]>();

export function getNormalizedEmail(req: Request): string | null {
  const email = typeof req.body?.email === 'string' ? req.body.email.toLowerCase().trim() : '';
  return email || null;
}

let cachedRedisClient: ReturnType<typeof getRedisClient> = null;
let redisLimiter: ((req: Request, res: Response, next: NextFunction) => void) | null = null;

function getRedisLimiter(): ((req: Request, res: Response, next: NextFunction) => void) | null {
  const redisClient = getRedisClient();
  if (!redisClient) {
    redisLimiter = null;
    cachedRedisClient = null;
    return null;
  }
  if (redisClient !== cachedRedisClient || !redisLimiter) {
    cachedRedisClient = redisClient;
    redisLimiter = rateLimit({
      windowMs: WINDOW_MS,
      max: MAX_ATTEMPTS,
      standardHeaders: true,
      legacyHeaders: false,
      validate: false,
      passOnStoreError: true,
      keyGenerator: (req: Request) => getNormalizedEmail(req) || 'unknown',
      skip: (req: Request) => !getNormalizedEmail(req),
      handler: (_req: Request, res: Response) => {
        res.setHeader('Retry-After', String(Math.ceil(WINDOW_MS / 1000)));
        res.status(429).json({ message: 'Too many login attempts for this account, please try again later' });
      },
      store: new RedisStore({
        sendCommand: (...args: string[]) => redisClient.call(args[0] || '', ...args.slice(1)) as any,
        prefix: 'rl:login:',
      }),
    });
  }
  return redisLimiter;
}

export function loginAccountLimiter(req: Request, res: Response, next: NextFunction): void {
  const email = getNormalizedEmail(req);
  if (!email) {
    next();
    return;
  }

  const limiter = getRedisLimiter();
  if (limiter) {
    limiter(req, res, next);
    return;
  }

  // Fallback to Map when REDIS_URL unset (single-instance)
  const cutoff = Date.now() - WINDOW_MS;
  const recent = (hits.get(email) ?? []).filter((t) => t > cutoff);
  if (recent.length >= MAX_ATTEMPTS) {
    const oldest = recent[0] ?? Date.now();
    const retryAfterSec = Math.max(1, Math.ceil((oldest + WINDOW_MS - Date.now()) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.status(429).json({ message: 'Too many login attempts for this account, please try again later' });
    return;
  }
  recent.push(Date.now());
  hits.set(email, recent);
  // Opportunistic pruning so the map can't grow unboundedly.
  if (hits.size > 10_000) {
    for (const [k, v] of hits) {
      if (v.length === 0 || v[v.length - 1]! < cutoff) hits.delete(k);
    }
  }
  next();
}

/** Test hook: clears in-memory counters and Redis keys matching rl:login:* if active. */
export async function _resetLoginAccountLimiter(): Promise<void> {
  hits.clear();
  redisLimiter = null;
  cachedRedisClient = null;
  const redisClient = getRedisClient();
  if (redisClient && typeof redisClient.keys === 'function') {
    try {
      const keys = await redisClient.keys('rl:login:*');
      if (keys && keys.length > 0 && typeof redisClient.del === 'function') {
        await redisClient.del(...keys);
      }
    } catch {
      // Ignore cleanup error during test teardown
    }
  }
}

export const _reset = _resetLoginAccountLimiter;
(loginAccountLimiter as any)._reset = _resetLoginAccountLimiter;

