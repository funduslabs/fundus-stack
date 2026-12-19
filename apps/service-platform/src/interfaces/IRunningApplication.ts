/**
 * What runs in the background after the start: the start steps and the
 * outbox dispatcher.
 */
export interface IRunningApplication {
  /** Stops the start retries and the outbox dispatcher and closes the database pool. */
  readonly stop: () => Promise<void>;
}
