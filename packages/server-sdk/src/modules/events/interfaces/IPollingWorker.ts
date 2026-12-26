/**
 * A running background loop of this replica, such as the outbox dispatcher.
 */
export interface IPollingWorker {
  /** Stops the loop after the round in flight and resolves when it ended. */
  readonly stop: () => Promise<void>;
}
