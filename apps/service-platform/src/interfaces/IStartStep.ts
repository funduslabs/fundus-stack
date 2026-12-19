/**
 * Progress of one step of the start that readiness depends on. Updated by
 * `startApplication` while it retries the step.
 */
export interface IStartStep {
  /** Whether the step has completed. */
  done: boolean;
}
