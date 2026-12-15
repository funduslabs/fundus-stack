import type { Logger } from "@fundusstack/core";

/**
 * What {@link startPollingWorker} runs.
 */
export interface PollingWorkerInput {
  /** One round of work; `more` runs the next round at once, `idle` waits. */
  readonly runRound: () => Promise<"more" | "idle">;
  /** Runs once a round found nothing more to do, before waiting (e.g. purging old rows). */
  readonly whenIdle?: () => Promise<void>;
  /** How long to wait after an idle round, in milliseconds. */
  readonly intervalMs: number;
  /** Where a failed round is reported (`warn`). */
  readonly logger: Logger;
  /** Log message of a failed round, e.g. `outbox dispatch failed`. */
  readonly failureMessage: string;
}
