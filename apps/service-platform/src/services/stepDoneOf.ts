import { err, type IResult, ok } from "@fundusstack/core";
import type { StartStep } from "../interfaces/StartStep.ts";

/**
 * Whether a start step has completed, for a readiness check: `err` with the
 * reason of its last attempt while it has not.
 *
 * @param step - The start step.
 * @param description - What the step does, for the reason.
 * @returns `ok`, or why the step is not done.
 */
export function stepDoneOf(step: StartStep, description: string): IResult<void, { readonly detail: string }> {
  if (step.done) return ok(undefined);
  const reason = step.lastError === undefined ? "" : `: ${step.lastError}`;
  return err({ detail: `${description} not done yet${reason}` });
}
