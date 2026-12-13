import { logger } from '../observability';

// ============================================================================
// Circuit Breaker (System Design §5.1) + Bounded Concurrency Semaphore (§3.1).
//
// States:
//   - closed:    normal execution; tracks rolling consecutive failures.
//   - open:      fails fast immediately without touching the struggling provider
//                until `resetTimeoutMs` elapses.
//   - half-open: permits up to `halfOpenMaxProbes` recovery probes; closes on
//                success, re-opens immediately on failure.
// ============================================================================

export type CircuitState = 'closed' | 'open' | 'half-open';

export class CircuitOpenError extends Error {
  readonly statusCode = 503;
  readonly code = 'CIRCUIT_OPEN';

  constructor(
    public readonly circuitName: string,
    public readonly retryAfterMs: number
  ) {
    super(`Circuit breaker "${circuitName}" is open; failing fast for ${Math.ceil(retryAfterMs / 1000)}s`);
    this.name = 'CircuitOpenError';
  }
}

export interface CircuitBreakerOptions {
  /** Number of consecutive failures to trip from closed -> open (default 5). */
  failureThreshold?: number;
  /** Cooldown before transitioning open -> half-open (default 30_000 ms). */
  resetTimeoutMs?: number;
  /** Max simultaneous recovery probes allowed in half-open state (default 1). */
  halfOpenMaxProbes?: number;
  /** Predicate to decide whether an error counts as a dependency failure (default: true). */
  isFailure?: (err: unknown) => boolean;
}

export interface CircuitSnapshot {
  name: string;
  state: CircuitState;
  consecutiveFailures: number;
  openedAt: number | null;
  halfOpenProbes: number;
}

export class CircuitBreaker {
  private state: CircuitState = 'closed';
  private consecutiveFailures = 0;
  private openedAt: number | null = null;
  private halfOpenProbes = 0;

  private readonly failureThreshold: number;
  private readonly resetTimeoutMs: number;
  private readonly halfOpenMaxProbes: number;
  private readonly isFailure: (err: unknown) => boolean;

  constructor(
    public readonly name: string,
    options: CircuitBreakerOptions = {}
  ) {
    this.failureThreshold = Math.max(1, options.failureThreshold ?? 5);
    this.resetTimeoutMs = Math.max(50, options.resetTimeoutMs ?? 30_000);
    this.halfOpenMaxProbes = Math.max(1, options.halfOpenMaxProbes ?? 1);
    this.isFailure = options.isFailure ?? (() => true);
  }

  getState(): CircuitState {
    if (this.state === 'open' && this.openedAt !== null) {
      if (Date.now() - this.openedAt >= this.resetTimeoutMs) {
        this.state = 'half-open';
        this.halfOpenProbes = 0;
      }
    }
    return this.state;
  }

  snapshot(): CircuitSnapshot {
    return {
      name: this.name,
      state: this.getState(),
      consecutiveFailures: this.consecutiveFailures,
      openedAt: this.openedAt,
      halfOpenProbes: this.halfOpenProbes,
    };
  }

  reset(): void {
    this.state = 'closed';
    this.consecutiveFailures = 0;
    this.openedAt = null;
    this.halfOpenProbes = 0;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    const current = this.getState();

    if (current === 'open') {
      const elapsed = this.openedAt ? Date.now() - this.openedAt : 0;
      const retryAfterMs = Math.max(0, this.resetTimeoutMs - elapsed);
      throw new CircuitOpenError(this.name, retryAfterMs);
    }

    if (current === 'half-open') {
      if (this.halfOpenProbes >= this.halfOpenMaxProbes) {
        throw new CircuitOpenError(this.name, 1000);
      }
      this.halfOpenProbes += 1;
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (err) {
      if (this.isFailure(err)) {
        this.onFailure(err);
      } else if (current === 'half-open') {
        this.halfOpenProbes = Math.max(0, this.halfOpenProbes - 1);
      }
      throw err;
    }
  }

  private onSuccess(): void {
    if (this.state !== 'closed') {
      logger.info('[circuit-breaker] recovered and closed', { circuit: this.name });
    }
    this.state = 'closed';
    this.consecutiveFailures = 0;
    this.openedAt = null;
    this.halfOpenProbes = 0;
  }

  private onFailure(err: unknown): void {
    this.consecutiveFailures += 1;
    if (this.state === 'half-open' || this.consecutiveFailures >= this.failureThreshold) {
      const prevState = this.state;
      this.state = 'open';
      this.openedAt = Date.now();
      this.halfOpenProbes = 0;
      if (prevState !== 'open') {
        logger.warn('[circuit-breaker] opened', {
          circuit: this.name,
          consecutiveFailures: this.consecutiveFailures,
          resetTimeoutMs: this.resetTimeoutMs,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  }
}

/**
 * Bounded concurrency semaphore for worker pools & outbound I/O (System Design §3.1).
 */
export class Semaphore {
  private active = 0;
  private readonly waiters: Array<() => void> = [];

  constructor(private readonly maxConcurrent: number) {
    if (maxConcurrent < 1) throw new Error('Semaphore maxConcurrent must be >= 1');
  }

  async run<T>(fn: () => Promise<T>): Promise<T> {
    if (this.active >= this.maxConcurrent) {
      await new Promise<void>((resolve) => this.waiters.push(resolve));
    }
    this.active += 1;
    try {
      return await fn();
    } finally {
      this.active -= 1;
      const next = this.waiters.shift();
      if (next) next();
    }
  }

  get inUse(): number {
    return this.active;
  }

  get queued(): number {
    return this.waiters.length;
  }
}

/** Global registry of named circuit breakers for observability / health inspection. */
const breakerRegistry = new Map<string, CircuitBreaker>();

export function getOrCreateCircuitBreaker(name: string, options?: CircuitBreakerOptions): CircuitBreaker {
  let b = breakerRegistry.get(name);
  if (!b) {
    b = new CircuitBreaker(name, options);
    breakerRegistry.set(name, b);
  }
  return b;
}

export function getCircuitBreakerSnapshots(): CircuitSnapshot[] {
  return Array.from(breakerRegistry.values()).map((b) => b.snapshot());
}

export function resetAllCircuitBreakers(): void {
  for (const b of breakerRegistry.values()) {
    b.reset();
  }
}
