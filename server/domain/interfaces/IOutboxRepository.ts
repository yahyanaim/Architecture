import { OutboxEvent } from '../entities/OutboxEvent';

export interface IOutboxRepository {
  save(event: OutboxEvent): Promise<void>;
  fetchPending(limit?: number): Promise<OutboxEvent[]>;
  markProcessing(id: string, workerId?: string): Promise<boolean>;
  markPublished(id: string): Promise<void>;
  markFailed(id: string, error: string, maxRetries?: number, nextAttemptAt?: Date): Promise<void>;
  reclaimStaleProcessing?(staleBeforeIso: string): Promise<number>;
  prunePublished?(olderThanIso: string): Promise<number>;
}
