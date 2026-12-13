/**
 * Domain Unit of Work port for ACID transactional boundaries (System Design §2.4, §3.4).
 *
 * ARCHITECTURE: Pure domain interface — zero driver or framework imports.
 * Infrastructure adapters (`SqliteUnitOfWork` / `PgUnitOfWork`) execute `work()`
 * inside a single database transaction and retry transient deadlock / serialization
 * failures (`40P01`, `40001`, `SQLITE_BUSY`) with bounded randomized jitter.
 */
export interface IUnitOfWork {
  run<T>(work: () => Promise<T>): Promise<T>;
}

/**
 * Default pass-through UnitOfWork for isolated unit tests using in-memory mocks.
 */
export const noopUnitOfWork: IUnitOfWork = {
  async run<T>(work: () => Promise<T>): Promise<T> {
    return work();
  },
};
