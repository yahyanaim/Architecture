export type IdempotencyRecordStatus = 'in_progress' | 'completed';

export interface IdempotencyRecord {
  key: string;
  orgId: string | null;
  userId: string | null;
  requestPath: string;
  requestHash: string;
  responseStatus: number;
  responseBody: string;
  status?: IdempotencyRecordStatus;
  createdAt: string;
  expiresAt: string;
}

export type ReserveIdempotencyResult =
  | { outcome: 'acquired' }
  | { outcome: 'existing'; record: IdempotencyRecord };

export interface IIdempotencyStore {
  get(key: string): Promise<IdempotencyRecord | null>;
  upsert(record: IdempotencyRecord): Promise<void>;
  /**
   * Atomically reserves an `in_progress` idempotency row across multiple server
   * instances (System Design §3.6). Optional so simple unit-test mocks still work.
   */
  tryReserve?(record: Omit<IdempotencyRecord, 'responseStatus' | 'responseBody' | 'status'>): Promise<ReserveIdempotencyResult>;
  /** Removes an uncompleted `in_progress` reservation on transient/auth failure. */
  release?(key: string): Promise<void>;
  /** Removes expired idempotency rows. */
  pruneExpired?(nowIso: string): Promise<number>;
}
