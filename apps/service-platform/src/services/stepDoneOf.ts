import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IStartStep } from "../interfaces/IStartStep.ts";

/**
 * Whether a start step has completed, for a readiness check: `err` while it
 * has not. Why its last attempt failed is in the log, not in the detail,
 * which anyone who asks sees (policy § 10.6 (3)).
 *
 * @param step - The start step.
 * @param description - What the step does, for the reason.
 * @returns `ok`, or why the step is not done.
 */
export function stepDoneOf(
  step: IStartStep,
  description: string,
): IResult<void, { readonly detail: string }> {
  if (step.isDone()) return ok(undefined);
  return err({ detail: `${description} not done yet` });
}
