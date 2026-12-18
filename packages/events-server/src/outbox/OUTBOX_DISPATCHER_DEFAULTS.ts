/** Defaults of the dispatcher settings. */
export const OUTBOX_DISPATCHER_DEFAULTS = {
  batchSize: 20,
  maxAttempts: 10,
  leaseMs: 60_000,
  retryMs: 5000,
  pollMs: 1000,
  /** Seven days. */
  retentionMs: 604_800_000,
} as const;
