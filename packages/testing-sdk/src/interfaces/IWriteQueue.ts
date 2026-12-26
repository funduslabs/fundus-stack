/**
 * The queue of relationship writes of the fake platform.
 */
export interface IWriteQueue {
  /** Runs `work` once every write queued before it has finished. */
  enqueue<TValue>(work: () => Promise<TValue>): Promise<TValue>;
}
