/**
 * Answers of a bulk check, in the order of the checks.
 */
export interface ICheckBulkPermissionsResult {
  /** Per check whether the subject has the permission. */
  readonly allowed: readonly boolean[];
  /** ZedToken of the revision the answers were computed at. */
  readonly checkedAt: string;
}
