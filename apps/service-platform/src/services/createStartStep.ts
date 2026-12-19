import type { IStartStep } from "../interfaces/IStartStep.ts";

/**
 * A start step that has not completed yet.
 *
 * @returns The step.
 */
export function createStartStep(): IStartStep {
  let isDone = false;
  return {
    isDone: () => isDone,
    complete: () => {
      isDone = true;
    },
  };
}
