import { AppError } from '../exceptions/AppError';

export interface JobEnqueueOptions {
  runAt?: Date;
  maxAttempts?: number;
  orgId?: string | null;
  /** Optional overall deadline in milliseconds from enqueue time; expired jobs move to DLQ. */
  deadlineMs?: number;
}

export interface QueueStats {
  pending: number;
  running: number;
  dead: number;
  oldestQueuedAgeMs: number;
}

export interface DeadJobSummary {
  id: number;
  type: string;
  orgId: string | null;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Thrown when queue admission control rejects excess work (System Design §4.4).
 * Maps to HTTP 429 (per-tenant fairness cap) or 503 (global saturation) with `Retry-After`.
 */
export class QueueBackpressureError extends AppError {
  constructor(
    message: string,
    statusCode: 429 | 503 = 503,
    public readonly retryAfterSec = 10
  ) {
    super(message, statusCode);
    this.name = 'QueueBackpressureError';
  }
}

export interface IJobQueue {
  enqueue(type: string, payload: Record<string, unknown>, options?: JobEnqueueOptions): Promise<number>;
  getStats?(): Promise<QueueStats> | QueueStats;
  listDeadJobs?(limit?: number, orgId?: string): Promise<DeadJobSummary[]> | DeadJobSummary[];
  replayDeadJob?(id: number, orgId?: string): Promise<boolean> | boolean;
}
