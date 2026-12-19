/**
 * Work a module runs beside the HTTP server once the database is
 * migrated, such as the webhook delivery worker.
 */
export interface IBackgroundWorker {
  /** Stops it and waits for the work in flight. */
  readonly stop: () => Promise<void>;
}
