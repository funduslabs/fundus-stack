/**
 * How far the scenarios cover one operation.
 */
export interface IOperationCoverage {
  /** The `operationId`. */
  readonly operationId: string;
  /** HTTP method. */
  readonly method: string;
  /** Path template. */
  readonly path: string;
  /** The documented status codes the gate counts (no `default`, no ranges). */
  readonly documented: readonly string[];
  /** Documented statuses some scenario received. */
  readonly hit: readonly string[];
  /** Documented statuses no scenario received. */
  readonly missing: readonly string[];
  /** Statuses received that the document does not list for the operation (`501` excluded). */
  readonly undocumented: readonly string[];
  /** `true` when some scenario received `501`: the operation is not built yet. */
  readonly isNotImplemented: boolean;
  /**
   * `complete`: every documented status hit. `implemented`: a documented
   * success status (2xx, 3xx) was hit but others are missing. `pending`:
   * no success yet, the operation is not built or has no scenario. Only
   * `complete` passes the gate.
   */
  readonly state: "complete" | "implemented" | "pending";
}
