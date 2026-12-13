import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../../config/index';
import { IIdempotencyStore, IdempotencyRecord } from '../../domain/interfaces/IIdempotencyStore';
import { idempotencyStore } from '../../infrastructure/repositories/SharedUserRepository';

// Local fallback in-flight set used ONLY when a custom mock store omits `tryReserve`.
const localInFlightKeys = new Set<string>();
const IN_PROGRESS_LEASE_MS = 2 * 60 * 1000;
const COMPLETED_TTL_MS = 24 * 60 * 60 * 1000;

interface ScopedRequest extends Request {
  user?: { userId?: string; orgId?: string };
  account?: { id?: string };
  tenant?: { orgId?: string };
}

function resolveVerifiedCallerScope(req: ScopedRequest): { userId: string | null; orgId: string | null; scopePrefix: string } {
  const existingUserId = req.account?.id || req.user?.userId || null;
  const existingOrgId = req.tenant?.orgId || req.user?.orgId || null;
  if (existingUserId) {
    return {
      userId: existingUserId,
      orgId: existingOrgId,
      scopePrefix: `u:${existingUserId}:o:${existingOrgId ?? 'none'}`,
    };
  }

  const authHeader = req.headers.authorization;
  const cookieToken = req.cookies?.access ?? req.cookies?.token;
  let token: string | undefined;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (cookieToken && typeof cookieToken === 'string') {
    token = cookieToken;
  }

  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET) as { userId?: string; orgId?: string; purpose?: string };
      if (payload?.userId && !payload.purpose) {
        const requestedOrg =
          (typeof req.headers['x-organization-id'] === 'string' && req.headers['x-organization-id']) ||
          (typeof req.cookies?.active_org_id === 'string' && req.cookies.active_org_id) ||
          payload.orgId ||
          null;
        return {
          userId: payload.userId,
          orgId: requestedOrg,
          scopePrefix: `u:${payload.userId}:o:${requestedOrg ?? 'none'}`,
        };
      }
    } catch {
      return { userId: null, orgId: null, scopePrefix: 'anon' };
    }
  }

  return { userId: null, orgId: null, scopePrefix: 'anon' };
}

function shouldCacheStatus(statusCode: number): boolean {
  if (statusCode === 401 || statusCode === 403 || statusCode === 429) return false;
  return statusCode >= 200 && statusCode < 500;
}

function handleExistingRecord(
  existing: IdempotencyRecord,
  callerScope: { userId: string | null; orgId: string | null },
  requestHash: string,
  idempotencyKey: string,
  res: Response
): boolean {
  // Defense-in-depth tenant/user verification before replay
  if (
    (existing.userId && existing.userId !== callerScope.userId) ||
    (existing.orgId && existing.orgId !== callerScope.orgId)
  ) {
    res.status(403).json({
      message: 'Idempotency-Key belongs to another tenant or actor.',
      code: 'IDEMPOTENCY_FORBIDDEN',
    });
    return true;
  }

  if (existing.requestHash !== requestHash) {
    res.status(422).json({
      message: 'Idempotency-Key already used with different request payload.',
      code: 'IDEMPOTENCY_CONFLICT',
    });
    return true;
  }

  if (existing.status === 'in_progress') {
    res.status(409).json({
      message: 'A request with this Idempotency-Key is already in progress.',
      code: 'IDEMPOTENCY_IN_PROGRESS',
    });
    return true;
  }

  res.setHeader('Idempotency-Replayed', 'true');
  res.setHeader('Idempotency-Key', idempotencyKey);
  res.status(existing.responseStatus);

  try {
    const parsed = JSON.parse(existing.responseBody);
    res.json(parsed);
  } catch {
    res.send(existing.responseBody);
  }
  return true;
}

export function createIdempotencyMiddleware(store: IIdempotencyStore) {
  let requestCounter = 0;

  return function idempotencyMiddleware(req: Request, res: Response, next: NextFunction): void {
    if (req.method !== 'POST') {
      next();
      return;
    }

    const rawKey = req.headers['idempotency-key'] || req.headers['x-idempotency-key'];
    if (!rawKey) {
      next();
      return;
    }

    const idempotencyKey = String(rawKey).trim();
    if (idempotencyKey.length === 0 || idempotencyKey.length > 255) {
      res.status(400).json({ message: 'Invalid Idempotency-Key header length. Must be between 1 and 255 characters.' });
      return;
    }

    const callerScope = resolveVerifiedCallerScope(req);
    const scopedKey = `${callerScope.scopePrefix}:${idempotencyKey}`;

    const bodyString = req.body ? JSON.stringify(req.body) : '';
    const requestHash = crypto
      .createHash('sha256')
      .update(`${req.method}:${req.originalUrl || req.url}:${bodyString}`)
      .digest('hex');

    const now = new Date();
    const nowIso = now.toISOString();

    (async () => {
      let reservedInDb = false;
      try {
        // Opportunistic expired-row cleanup every 100 idempotent requests (§3.6 retention)
        requestCounter += 1;
        if (requestCounter % 100 === 0 && store.pruneExpired) {
          void store.pruneExpired(nowIso).catch(() => {});
        }

        if (typeof store.tryReserve === 'function') {
          // Distributed atomic reservation across multiple instances (§3.6, §1.4)
          const reserveRes = await store.tryReserve({
            key: scopedKey,
            orgId: callerScope.orgId,
            userId: callerScope.userId,
            requestPath: req.originalUrl || req.url,
            requestHash,
            createdAt: nowIso,
            expiresAt: new Date(now.getTime() + IN_PROGRESS_LEASE_MS).toISOString(),
          });

          if (reserveRes.outcome === 'existing') {
            const expiresAt = new Date(reserveRes.record.expiresAt);
            if (expiresAt > now) {
              handleExistingRecord(reserveRes.record, callerScope, requestHash, idempotencyKey, res);
              return;
            }
          }
          reservedInDb = true;
        } else {
          // Fallback path for legacy mock stores without `tryReserve`
          const existing = await store.get(scopedKey);
          if (existing && new Date(existing.expiresAt) > now) {
            handleExistingRecord(existing, callerScope, requestHash, idempotencyKey, res);
            return;
          }
          if (localInFlightKeys.has(scopedKey)) {
            res.status(409).json({
              message: 'A request with this Idempotency-Key is already in progress.',
              code: 'IDEMPOTENCY_IN_PROGRESS',
            });
            return;
          }
          localInFlightKeys.add(scopedKey);
        }

        const originalSend = res.send;
        let bodySent: unknown = null;
        let persisted = false;

        res.send = function (chunk: unknown) {
          bodySent = chunk;
          return originalSend.apply(this, arguments as unknown as [unknown]);
        };

        const cleanupAborted = () => {
          localInFlightKeys.delete(scopedKey);
          if (reservedInDb && !persisted && store.release) {
            void store.release(scopedKey).catch(() => {});
          }
        };

        res.on('close', cleanupAborted);
        res.on('finish', () => {
          localInFlightKeys.delete(scopedKey);
          if (shouldCacheStatus(res.statusCode) && bodySent != null) {
            persisted = true;
            const bodyToStore = typeof bodySent === 'string' ? bodySent : JSON.stringify(bodySent);
            const expiresAt = new Date(Date.now() + COMPLETED_TTL_MS);
            const scopedReq = req as ScopedRequest;
            const orgId = scopedReq.tenant?.orgId || callerScope.orgId || null;
            const userId = scopedReq.user?.userId || scopedReq.account?.id || callerScope.userId || null;

            void store.upsert({
              key: scopedKey,
              orgId,
              userId,
              requestPath: req.originalUrl || req.url,
              requestHash,
              responseStatus: res.statusCode,
              responseBody: bodyToStore,
              status: 'completed',
              createdAt: nowIso,
              expiresAt: expiresAt.toISOString(),
            });
          } else if (reservedInDb && store.release) {
            void store.release(scopedKey).catch(() => {});
          }
        });

        next();
      } catch (err) {
        localInFlightKeys.delete(scopedKey);
        if (reservedInDb && store.release) {
          void store.release(scopedKey).catch(() => {});
        }
        next(err);
      }
    })();
  };
}

export const idempotency = createIdempotencyMiddleware(idempotencyStore);
