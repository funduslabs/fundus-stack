import type { StartStep } from "../interfaces/StartStep.ts";

/**
 * Fails while a start step has not completed, with the reason of its last
 * attempt.
 */
export function assertStepDone(step: StartStep, description: string): void {
  if (step.done) return;
  throw new Error(`${description} not done yet${step.lastError === undefined ? "" : `: ${step.lastError}`}`);
}
