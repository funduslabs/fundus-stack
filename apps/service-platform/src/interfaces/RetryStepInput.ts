import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { StartStep } from "./StartStep.ts";

/**
 * A start step `retryStartStep` repeats until it succeeds.
 */
export interface RetryStepInput {
  /** Name for the log, e.g. `database migrations`. */
  readonly name: string;
  /** Where its progress is recorded. */
  readonly step: StartStep;
  /** The step itself; it fails by returning `err(…)` or by rejecting. */
  readonly run: () => Promise<IResult<void, IRequestError>>;
  /** Ends the retries at shutdown. */
  readonly signal: AbortSignal;
}
