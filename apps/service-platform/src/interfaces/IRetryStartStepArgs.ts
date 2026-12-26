import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IStartStep } from "./IStartStep.ts";

/**
 * A start step `retryStartStep` repeats until it succeeds.
 */
export interface IRetryStartStepArgs {
  /** Name for the log, e.g. `database migrations`. */
  readonly name: string;
  /** Where its progress is recorded. */
  readonly step: IStartStep;
  /** The step itself; it fails by returning `err(…)` or by rejecting. */
  readonly run: () => Promise<IResult<void, IRequestError>>;
  /** Ends the retries at shutdown. */
  readonly signal: AbortSignal;
}
