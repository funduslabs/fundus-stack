/**
 * Progress of one step of the start that readiness depends on. Completed by
 * `startApplication` once the step has run.
 */
export interface IStartStep {
  /** Whether the step has completed. */
  readonly isDone: () => boolean;
  /** Records that the step has completed. */
  readonly complete: () => void;
}
