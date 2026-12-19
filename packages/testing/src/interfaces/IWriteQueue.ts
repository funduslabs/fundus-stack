/**
 * The queue of relationship writes of the fake platform.
 */
export interface IWriteQueue {
  /** Settles when the last queued write has finished. */
  tail: Promise<void>;
}
