import type { StartStep } from "./StartStep.ts";

/**
 * A start step `retryStartStep` repeats until it succeeds.
 */
export interface RetryStepInput {
  /** Name for the log, e.g. `database migrations`. */
  readonly name: string;
  /** Where its progress is recorded. */
  readonly step: StartStep;
  /** The step itself. */
  readonly run: () => Promise<void>;
  /** Ends the retries at shutdown. */
  readonly signal: AbortSignal;
}
