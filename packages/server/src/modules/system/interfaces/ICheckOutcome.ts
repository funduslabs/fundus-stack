/**
 * Result of one readiness check in the health document.
 */
export interface ICheckOutcome {
  /** `pass` or `fail`. */
  readonly status: "pass" | "fail";
  /** Why the check failed. */
  readonly output?: string;
}
