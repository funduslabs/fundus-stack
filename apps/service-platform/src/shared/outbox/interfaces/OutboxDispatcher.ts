/**
 * The running outbox dispatcher loop of this replica.
 */
export interface OutboxDispatcher {
  /** Stops the loop after the current batch and resolves when it ended. */
  readonly stop: () => Promise<void>;
}
