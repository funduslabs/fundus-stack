/**
 * Progress of one step of the start that readiness depends on. Updated by
 * `startApplication` while it retries the step.
 */
export interface StartStep {
  /** Whether the step has completed. */
  done: boolean;
  /** Why the last attempt failed, while it is not done. */
  lastError?: string;
}
