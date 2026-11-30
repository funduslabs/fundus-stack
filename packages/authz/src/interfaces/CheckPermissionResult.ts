/**
 * Answer of one permission check.
 */
export interface CheckPermissionResult {
  /** Whether the subject has the permission. Conditional answers (caveats) count as not allowed. */
  readonly allowed: boolean;
  /** ZedToken of the revision the answer was computed at. */
  readonly checkedAt: string;
}
